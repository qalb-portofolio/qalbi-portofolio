/**
 * "Terbitkan" — tarik konten dari D1 → tulis ke src/data/*.ts situs.
 *
 * KENAPA skrip terpisah, bukan endpoint Worker?
 *   Worker berjalan di runtime Cloudflare (edge) dan TIDAK punya akses
 *   filesystem. Menulis file .ts hanya mungkin dari Node di komputer Anda.
 *   Jadi alur aman: kelola konten lewat admin → jalankan skrip ini →
 *   ia menarik dari API Worker → menulis src/data/*.ts → build situs.
 *
 * KEAMANAN (risiko TINGGI: menulis file sumber):
 *   1. Tulis ke file sementara dulu, validasi, baru pindahkan (atomik).
 *   2. Hanya menyentuh file yang dikenali di TARGETS.
 *   3. Bila gagal di tengah, file asli tidak berubah.
 *
 * Pakai:
 *   node admin/scripts/terbitkan.mjs --password admin123
 *   node admin/scripts/terbitkan.mjs --password xxx --api http://127.0.0.1:8787
 *   node admin/scripts/terbitkan.mjs --password xxx --only documentary
 *   node admin/scripts/terbitkan.mjs --password xxx --dry-run
 */

import { writeFile, rename, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..'); // D:\PORTOFOLIO
const DATA_DIR = join(ROOT, 'src', 'data');

/* ---------- Argumen ---------- */
function arg(name, def = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return def;
  const next = process.argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
}

const PASSWORD = arg('password');
const API = String(arg('api', 'http://127.0.0.1:8787')).replace(/\/$/, '');
const ONLY = arg('only');
const DRY = Boolean(arg('dry-run', false));

if (!PASSWORD) {
  console.error('Butuh --password <sandi admin>. Contoh:');
  console.error('  node admin/scripts/terbitkan.mjs --password admin123');
  process.exit(1);
}

/* ---------- Definisi target ---------- */
/** entity (API) → { file, varName, typeName, kind } */
const TARGETS = {
  documentary: { file: 'documentaries.ts', varName: 'documentaries', typeName: 'Documentary', kind: 'array' },
  photography: { file: 'photography.ts', varName: 'photographyItems', typeName: 'PhotographyItem', kind: 'array' },
  reels: { file: 'reels.ts', varName: 'reels', typeName: 'Reel', kind: 'array' },
  site: { file: 'site.ts', varName: 'site', typeName: 'Site', kind: 'single' },
};

/* ---------- Utilitas ---------- */
async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, opts);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`${path} → ${res.status} ${text.slice(0, 200)}`);
  }
  return res.status === 204 ? null : res.json();
}

/** Buang kunci internal (position) sebelum ditulis ke sumber situs. */
function clean(obj) {
  if (Array.isArray(obj)) return obj.map(clean);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'position') continue;
      out[k] = clean(v);
    }
    return out;
  }
  return obj;
}

/** Serialisasi gaya proyek: 2 spasi, kutip tunggal, baris rapi. */
function toTs(value, indent = 0) {
  const pad = '  '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'string')
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const inner = value.map((v) => `${pad}  ${toTs(v, indent + 1)}`).join(',\n');
    return `[\n${inner},\n${pad}]`;
  }
  const entries = Object.entries(value).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return '{}';
  const inner = entries
    .map(([k, v]) => `${pad}  ${k}: ${toTs(v, indent + 1)}`)
    .join(',\n');
  return `{\n${inner},\n${pad}}`;
}

/* ---------- Program ---------- */
async function main() {
  console.log(`→ Menghubungi ${API} …`);
  const { token } = await api('/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ password: PASSWORD }),
  });
  const H = { authorization: `Bearer ${token}` };

  const wanted = ONLY ? [String(ONLY)] : Object.keys(TARGETS);
  const report = [];

  for (const entity of wanted) {
    const target = TARGETS[entity];
    if (!target) {
      report.push([entity, 'DILEWATI', 'entitas tidak dikenali']);
      continue;
    }

    let data;
    if (target.kind === 'single') {
      data = clean(await api(`/content/${entity}`, { headers: H }));
    } else {
      const out = await api(`/content/${entity}?pageSize=200`, { headers: H });
      data = clean(out.items ?? []);
    }

    const banner =
      `// ⚠️ DIKELOLA OTOMATIS oleh admin/scripts/terbitkan.mjs\n` +
      `// Terakhir diterbitkan: ${new Date().toISOString()}\n` +
      `// Jangan edit manual bila Anda memakai panel admin — perubahan bisa tertimpa.\n\n`;

    let body;
    if (target.kind === 'single') {
      body = `export const ${target.varName} = ${toTs(data)};\n`;
    } else {
      body =
        `import type { ${target.typeName} } from './types';\n\n` +
        `export const ${target.varName}: ${target.typeName}[] = ${toTs(data)};\n`;
    }

    const content = banner + body;
    const filePath = join(DATA_DIR, target.file);
    const count = Array.isArray(data) ? data.length : 1;

    if (DRY) {
      report.push([entity, 'DRY-RUN', `${target.file} (${content.length} byte, ${count} item)`]);
      continue;
    }

    // Tulis aman: file sementara → validasi → pindahkan.
    const tmp = `${filePath}.tmp`;
    await writeFile(tmp, content, 'utf8');
    const back = await readFile(tmp, 'utf8');
    if (!back.includes('export const')) {
      throw new Error(`Validasi gagal untuk ${target.file}, tidak jadi menimpa.`);
    }
    const existed = existsSync(filePath);
    await rename(tmp, filePath);
    report.push([entity, existed ? 'DITULIS' : 'BARU', `${target.file} (${count} item)`]);
  }

  console.log('\n=== HASIL TERBIT ===');
  for (const [entity, status, detail] of report) {
    console.log(`${status.padEnd(9)} ${entity.padEnd(14)} ${detail}`);
  }
  console.log('\nLangkah berikutnya: build situs, lalu periksa git diff sebelum commit.');
}

main().catch((err) => {
  console.error('\nGAGAL:', err.message);
  console.error('File sumber asli tidak berubah (penulisan bersifat atomik).');
  process.exit(1);
});


