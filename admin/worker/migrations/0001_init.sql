-- Tabel kurasi: satu baris = satu keputusan admin pada satu file.
-- kind: 'rating' (Doc/Reels, value 1-10) | 'order' (Fotografi, value=posisi) | 'cover' (value=1)
CREATE TABLE IF NOT EXISTS curation (
  category   TEXT NOT NULL,            -- documentary | reels | photography | logos | posters | social-media
  file_id    TEXT NOT NULL,            -- ID file Google Drive
  kind       TEXT NOT NULL,            -- rating | order | cover
  value      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (category, file_id, kind)
);
