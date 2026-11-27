import type { Reel } from './types';
import { asset, tr, type Lang, type L10n } from '../i18n';

interface RawReel {
  id: string;
  slug: string;
  title: L10n;
  year: string;
  role: L10n;
  location: L10n;
  thumbnail: string;
  video?: string;
  caption: L10n;
  description: L10n;
}

const raw: RawReel[] = [
  {
    id: 'r4', slug: 'das-balantieng',
    title: { en: 'The Balantieng Watershed', id: 'DAS Balantieng' },
    year: '',
    role: { en: 'Production — Inisiatif Balantideng', id: 'Produksi — Inisiatif Balantideng' },
    location: { en: 'Bentang Alam Balantieng, South Sulawesi', id: 'Bentang Alam Balantieng, Sulawesi Selatan' },
    thumbnail: '/media/reels/reel-04.webp',
    video: '/media/reels/das-balantieng.mp4',
    caption: { en: 'A profile of the Balantieng watershed: 20,235 hectares, a 53.39 km river, and 3,194 hectares of protected forest.', id: 'Profil DAS Balantieng: 20.235 hektar, sungai sepanjang 53,39 km, dan 3.194 hektar hutan lindung.' },
    description: { en: 'Mapping reel of the Balantieng landscape: forest cover, production forest, conservation area, and the villages within it.', id: 'Reel pemetaan bentang DAS Balantieng: tutupan hutan, hutan produksi, kawasan konservasi, dan desa-desa di dalamnya.' },
  },
  {
    id: 'r5', slug: 'program-hibah-kecil-gef-fase-7',
    title: { en: 'GEF Small Grants Programme Phase 7', id: 'Program Hibah Kecil GEF Fase-7' },
    year: '',
    role: { en: 'Production — Inisiatif Balantideng', id: 'Produksi — Inisiatif Balantideng' },
    location: { en: 'Bentang Alam Balantieng, South Sulawesi', id: 'Bentang Alam Balantieng, Sulawesi Selatan' },
    thumbnail: '/media/reels/reel-05.webp',
    video: '/media/reels/program-hibah-kecil-gef.mp4',
    caption: { en: 'Restoring the Balantieng watershed through community-based initiatives.', id: 'Memulihkan DAS Balantieng lewat inisiatif berbasis komunitas.' },
    description: { en: 'Program reel on GEF SGP Phase 7: stronger partner organisations, sustainable watershed management, and community welfare.', id: 'Reel program GEF SGP Fase-7: penguatan kapasitas organisasi mitra, pengelolaan DAS berkelanjutan, dan peningkatan kesejahteraan masyarakat.' },
  },
  {
    id: 'r6', slug: 'tambang-das-balantieng',
    title: { en: 'Quarrying in the Balantieng Watershed', id: 'Tambang di DAS Balantieng' },
    year: '',
    role: { en: 'Production — Inisiatif Balantideng', id: 'Produksi — Inisiatif Balantideng' },
    location: { en: 'Pabbentengan & Longki, DAS Balantieng', id: 'Pabbentengan & Longki, DAS Balantieng' },
    thumbnail: '/media/reels/reel-06.webp',
    video: '/media/reels/tambang-das-balantieng.mp4',
    caption: { en: 'Quarry activity around Pabbentengan and Longki, roughly 50 hectares.', id: 'Aktivitas tambang di sekitar Pabbentengan dan Longki, sekitar 50 hektar.' },
    description: { en: 'Field footage of gravel and stone quarrying along the Balantieng river, shown against the watershed map.', id: 'Rekaman lapangan penambangan batu dan kerikil di sepanjang sungai Balantieng, ditampilkan di atas peta DAS.' },
  },
  {
    id: 'r1', slug: 'seeds-and-soil',
    title: { en: 'Seeds and Soil', id: 'Benih dan Tanah' },
    year: '2023',
    role: { en: 'Director & Sound', id: 'Sutradara & Suara' },
    location: { en: 'Bajiminasa', id: 'Bajiminasa' },
    thumbnail: '/media/reels/reel-01.webp',
    caption: { en: 'A short reflection on preserving seeds and soil.', id: 'Renungan pendek tentang menjaga benih dan tanah.' },
    description: { en: 'Voices from the agricultural frontline, reflecting on organic practice and the future of land.', id: 'Suara dari garis depan pertanian, merenungkan praktik organik dan masa depan tanah.' },
  },
  {
    id: 'r2', slug: 'voices-of-the-coast',
    title: { en: 'Voices of the Coast', id: 'Suara Pesisir' },
    year: '2024',
    role: { en: 'Director', id: 'Sutradara' },
    location: { en: 'South Sulawesi', id: 'Sulawesi Selatan' },
    thumbnail: '/media/reels/reel-02.webp',
    caption: { en: 'A coastal story told by the people who live it.', id: 'Kisah pesisir yang dituturkan oleh warga yang menjalaninya.' },
    description: { en: 'A compact field story about coastal work, memory, and collective stewardship.', id: 'Kisah lapangan singkat tentang kerja pesisir, memori, dan pengelolaan bersama.' },
  },
  {
    id: 'r3', slug: 'field-notes',
    title: { en: 'Field Notes', id: 'Catatan Lapangan' },
    year: '2024',
    role: { en: 'Editor & Camera', id: 'Penyunting & Kamera' },
    location: { en: 'Bantaeng', id: 'Bantaeng' },
    thumbnail: '/media/reels/reel-03.webp',
    caption: { en: 'Small observations from the field.', id: 'Catatan kecil dari lapangan.' },
    description: { en: 'Fragments of observation gathered during community documentation work.', id: 'Serpihan pengamatan yang dihimpun selama kerja dokumentasi komunitas.' },
  },
];

export function getReels(lang: Lang): Reel[] {
  return raw.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: tr(r.title, lang),
    year: r.year,
    role: tr(r.role, lang),
    location: tr(r.location, lang),
    thumbnail: asset(r.thumbnail),
    source: r.video ? { type: 'file', url: asset(r.video) } : { type: 'none' },
    caption: tr(r.caption, lang),
    description: tr(r.description, lang),
    aspectRatio: '9:16',
  }));
}
