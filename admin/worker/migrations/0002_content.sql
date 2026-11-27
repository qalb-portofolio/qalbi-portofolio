-- Tabel konten CMS: menyimpan konten editable situs sebagai JSON.
--
-- Mengapa JSON dan bukan kolom per-field?
--   Bentuk data sudah didefinisikan tegas di src/data/types.ts (sumber
--   kebenaran). Menyalin tiap field ke kolom SQL berarti dua definisi yang
--   bisa berbeda. Dengan JSON, bentuk tetap mengikuti tipe TS; skema DB
--   tidak perlu berubah tiap kali sebuah field ditambah.
--
-- entity: documentary | photography | reels | graphic-design | work-category | site
-- item_id: id item ('site' untuk objek tunggal), slug dipakai bila id kosong
CREATE TABLE IF NOT EXISTS content (
  entity     TEXT NOT NULL,
  item_id    TEXT NOT NULL,
  data       TEXT NOT NULL,            -- JSON
  position   INTEGER NOT NULL DEFAULT 0, -- urutan tampil (untuk galeri)
  updated_at TEXT NOT NULL,
  PRIMARY KEY (entity, item_id)
);

CREATE INDEX IF NOT EXISTS idx_content_entity_pos
  ON content (entity, position);
