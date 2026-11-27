import type { Documentary } from './types';
import { asset, tr, type Lang, type L10n } from '../i18n';

/**
 * Documentary content from the Balang Institute archive.
 * Poster and stills come from the films themselves. `hero.video` stays empty
 * until a public playback URL exists; the local archive path is not a URL.
 */
interface RawDoc {
  id: string;
  slug: string;
  title: L10n;
  subtitle: L10n;
  video?: string;
  poster: string;
  description: L10n;
  location: L10n;
  roles: L10n;
  credits: { role: L10n; name: string }[];
  gallery: { src: string; alt: L10n }[];
}

const raw: RawDoc[] = [
  {
    id: 'd1',
    slug: 'smelter-yang-merampas-kemerdekaan',
    title: 'Smelter yang Merampas Kemerdekaan',
    subtitle: {
      en: 'The industrial estate and the people of Pa’jukukang',
      id: 'Kawasan industri dan warga Pa’jukukang',
    },
    poster: '/media/documentary/smelter/poster.webp',
    description: {
      en: 'A film about the expansion of the industrial estate in Pa’jukukang, Bantaeng: land and coastline turned into the Bantaeng Industrial Estate (KIBA), villagers’ wells running dry, dust and noise, and a living space that keeps shrinking. Built from drone footage, residents’ testimonies, and spatial-planning documents.',
      id: 'Film tentang perluasan kawasan industri di Pa’jukukang, Bantaeng: tanah dan pesisir yang berubah menjadi Kawasan Industri Bantaeng (KIBA), sumur warga yang mengering, debu dan kebisingan, serta ruang hidup yang terus menyempit. Disusun dari rekaman drone, wawancara warga, dan dokumen perencanaan ruang.',
    },
    location: {
      en: 'Pa’jukukang, Bantaeng, South Sulawesi',
      id: 'Pa’jukukang, Bantaeng, Sulawesi Selatan',
    },
    roles: {
      en: 'KIBA documentary production',
      id: 'Produksi dokumenter KIBA',
    },
    credits: [{ role: { en: 'Production', id: 'Produksi' }, name: 'KIBA — Balang Institute' }],
    gallery: [
      { src: '/media/documentary/smelter/still-1.webp', alt: { en: 'Smelter smoke among residents’ homes in Pa’jukukang', id: 'Asap smelter di antara permukiman warga Pa’jukukang' } },
      { src: '/media/documentary/smelter/still-2.webp', alt: { en: 'Nickel industrial estate and the surrounding village from above', id: 'Kawasan industri nikel dan kampung di sekitarnya dari udara' } },
      { src: '/media/documentary/smelter/still-3.webp', alt: { en: 'Red laterite ground in the Bantaeng industrial estate', id: 'Lahan merah bekas penggalian di kawasan industri Bantaeng' } },
      { src: '/media/documentary/smelter/still-4.webp', alt: { en: 'Pa’jukukang coastline and the industrial estate from above', id: 'Garis pantai Pa’jukukang dan kawasan industri dari udara' } },
      { src: '/media/documentary/smelter/still-5.webp', alt: { en: 'Residents carrying a protest banner at the company gate', id: 'Warga membawa spanduk penolakan di depan gerbang perusahaan' } },
      { src: '/media/documentary/smelter/still-6.webp', alt: { en: 'Women of Pa’jukukang protesting with placards', id: 'Perempuan warga Pa’jukukang berunjuk rasa membawa poster' } },
    ],
  },
  {
    id: 'd2',
    slug: 'kembali-ke-alam',
    title: 'Kembali ke Alam',
    subtitle: {
      en: 'A natural farming story from Bajiminasa',
      id: 'Kisah pertanian alami dari Bajiminasa',
    },
    video: 'https://youtu.be/lIXftGsdd6E',
    poster: '/media/documentary/pertanian/poster.webp',
    description: {
      en: 'In Bajiminasa, farmer Saparuddin has practised natural farming since 2015, moving away from chemical fertilisers and pesticides. Along the Balantieng River, the film follows his use of locally available materials for compost and microbial nutrients, the selection of farm-saved rice seed, and Tudang Sipulung, the farmers’ shared planting-calendar discussion. Saparuddin reflects on soil health, changing seasons, and selling his red rice to local buyers.',
      id: 'Di Bajiminasa, petani Saparuddin menjalankan pertanian alami sejak 2015, beralih dari pupuk dan pestisida kimia. Di sepanjang Sungai Balantieng, film ini mengikuti pemanfaatan bahan sekitar untuk kompos dan nutrisi mikroba, pemilihan benih padi hasil seleksi petani, serta Tudang Sipulung—musyawarah bersama untuk menentukan kalender tanam. Saparuddin bercerita tentang kesuburan tanah, perubahan musim, dan penjualan beras merah kepada pembeli setempat.',
    },
    location: { en: 'Bajiminasa, Bantaeng, South Sulawesi', id: 'Bajiminasa, Bantaeng, Sulawesi Selatan' },
    roles: { en: 'Balang Institute documentary production', id: 'Produksi dokumenter Balang Institute' },
    credits: [
      { role: { en: 'Production', id: 'Produksi' }, name: 'Balang Institute' },
      { role: { en: 'Program', id: 'Program' }, name: 'GEF SGP Phase 7' },
    ],
    gallery: [
      { src: '/media/documentary/pertanian/still-1.webp', alt: { en: 'A farmer’s hands separating rice seedlings in the field', id: 'Tangan petani memisahkan bibit padi di sawah' } },
      { src: '/media/documentary/pertanian/still-2.webp', alt: { en: 'A farmer tilling the field with a machine', id: 'Petani membajak sawah dengan mesin traktor' } },
      { src: '/media/documentary/pertanian/still-3.webp', alt: { en: 'A villager drying rice on a mat', id: 'Warga menjemur gabah di halaman rumah' } },
      { src: '/media/documentary/pertanian/still-4.webp', alt: { en: 'Green rice terraces in Bajiminasa', id: 'Terrace sawah hijau di Bajiminasa' } },
    ],
  },
  {
    id: 'd3',
    slug: 'babangeng-jalan-terakhir-harapan',
    title: {
      en: 'Babangeng: The Last Road of Hope',
      id: 'Babangeng: Jalan Terakhir Harapan',
    },
    subtitle: {
      en: 'Access and basic infrastructure in Babangeng Hamlet',
      id: 'Mini dokumenter keterbatasan akses jalan di Dusun Babangeng',
    },
    video: 'https://youtu.be/7MOllIx7rw4',
    poster: 'https://img.youtube.com/vi/7MOllIx7rw4/hqdefault.jpg',
    description: {
      en: 'For over 50 years, around 60 families in Babangeng Hamlet, Pa’bumbungang Village, Bantaeng, have lived roughly 2 kilometres from the village asphalt road without adequate connecting infrastructure. Navigating rough tracks—especially in bad weather—restricts daily mobility as well as access to healthcare, continuous schooling for children, and local markets. Duration 4 minutes 38 seconds.',
      id: 'Selama lebih dari 50 tahun, sekitar 60 keluarga di Dusun Babangeng, Desa Pa’bumbungang, Bantaeng hidup sekitar 2 kilometer dari jalan aspal desa tanpa akses jalan yang memadai. Medan yang sulit—terutama saat cuaca buruk—menghambat mobilitas warga serta akses menuju layanan kesehatan, pendidikan anak, pasar, dan kebutuhan dasar lainnya. Durasi 4 menit 38 detik.',
    },
    location: {
      en: 'Babangeng Hamlet, Pa’bumbungang, Bantaeng, South Sulawesi',
      id: 'Dusun Babangeng, Desa Pa’bumbungang, Bantaeng, Sulawesi Selatan',
    },
    roles: {
      en: 'Mini documentary production',
      id: 'Produksi mini dokumenter',
    },
    credits: [{ role: { en: 'Production', id: 'Produksi' }, name: 'Qalbi Qadrianto' }],
    gallery: [],
  },
  {
    id: 'd4',
    slug: 'dari-ditolak-kini-ditanam-rumput-laut-tambak',
    title: 'Dari Ditolak, Kini Ditanam: Cerita Rumput Laut Tambak',
    subtitle: {
      en: 'Pond seaweed farming in the Balantideng landscape',
      id: 'Cerita petani rumput laut tambak di Bentang Alam Balantideng',
    },
    video: 'https://youtu.be/1afZF9FkjyQ',
    poster: 'https://img.youtube.com/vi/1afZF9FkjyQ/hqdefault.jpg',
    description: {
      en: 'At first, pond seaweed was not an easy choice for residents to accept: low selling prices made some doubt that the commodity could benefit farmers. Over time, faster growth, a cultivation process people began to understand, and more stable prices gave pond seaweed a place in the community. This mini documentary follows pond seaweed farmers in the Balantideng landscape and how a once-doubted commodity became an increasingly attractive option—one of the outcomes of GEF Small Grants Programme (GEF SGP) Phase 7 in Bentang Alam Balantideng, under Balang Institute with Saukang as field implementor. More than a story about seaweed, the film records how knowledge, experience, market conditions, and a shift in perspective can shape a new choice in pond management. Duration 4 minutes 9 seconds.',
      id: 'Awalnya, rumput laut tambak bukanlah pilihan yang mudah diterima warga. Harga jual yang dianggap rendah membuat sebagian masyarakat meragukan apakah komoditas ini mampu memberikan keuntungan bagi petani. Namun, seiring waktu, keadaan mulai berubah: pertumbuhan yang relatif cepat, proses budidaya yang mulai dipahami, serta harga yang semakin stabil membuat rumput laut tambak perlahan mendapatkan tempat di tengah masyarakat. Mini dokumenter ini mengikuti cerita para petani rumput laut tambak di Bentang Alam Balantideng, melihat bagaimana sebuah komoditas yang sebelumnya diragukan perlahan berubah menjadi pilihan yang semakin diminati—salah satu capaian GEF Small Grants Programme (GEF SGP) Phase 7 di Bentang Alam Balantideng, yang dinaungi oleh Balang Institute dengan Saukang sebagai implementor lapangan. Lebih dari sekadar cerita tentang rumput laut, dokumenter ini merekam bagaimana pengetahuan, pengalaman, kondisi pasar, dan perubahan cara pandang masyarakat dapat membentuk sebuah pilihan baru dalam pengelolaan tambak. Durasi 4 menit 9 detik.',
    },
    location: {
      en: 'Bentang Alam Balantideng, South Sulawesi',
      id: 'Bentang Alam Balantideng, Sulawesi Selatan',
    },
    roles: {
      en: 'Mini documentary production',
      id: 'Produksi mini dokumenter',
    },
    credits: [
      { role: { en: 'Production', id: 'Produksi' }, name: 'Balang Institute' },
      { role: { en: 'Program', id: 'Program' }, name: 'GEF SGP Phase 7' },
      { role: { en: 'Field implementor', id: 'Implementor lapangan' }, name: 'Saukang' },
    ],
    gallery: [],
  },
];

export function getDocumentaries(lang: Lang): Documentary[] {
  return raw.map((d) => ({
    id: d.id,
    slug: d.slug,
    title: tr(d.title, lang),
    subtitle: tr(d.subtitle, lang),
    hero: { video: d.video ?? '', poster: d.poster.startsWith('http') ? d.poster : asset(d.poster) },
    description: tr(d.description, lang),
    location: tr(d.location, lang),
    roles: tr(d.roles, lang),
    credits: d.credits.map((c) => ({ role: tr(c.role, lang), name: c.name })),
    gallery: d.gallery.map((g) => ({ src: asset(g.src), alt: tr(g.alt, lang) })),
  }));
}
