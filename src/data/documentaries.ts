import type { Documentary } from './types';

/**
 * Konten documentary dari arsip Balang Institute.
 * Poster & still diambil dari film/foto aslinya (bukan dummy).
 * `hero.video` sengaja "" sampai link YouTube/Instagram tersedia; carousel
 * memakai poster lokal dan tidak membuat URL palsu.
 */
export const documentaries: readonly Documentary[] = [
  {
    id: 'd1',
    slug: 'smelter-yang-merampas-kemerdekaan',
    title: 'Smelter yang Merampas Kemerdekaan',
    subtitle: 'Kawasan industri dan warga Pa’jukukang',
    hero: {
      video: '',
      poster: '/media/documentary/smelter/poster.webp',
    },
    description:
      'Film tentang perluasan kawasan industri di Pa’jukukang, Bantaeng: tanah dan pesisir yang berubah menjadi Kawasan Industri Bantaeng (KIBA), sumur warga yang mengering, debu dan kebisingan, serta ruang hidup yang terus menyempit. Disusun dari rekaman drone, wawancara warga, dan dokumen perencanaan ruang.',
    location: 'Pa’jukukang, Bantaeng, Sulawesi Selatan',
    roles: 'Produksi dokumenter KIBA',
    credits: [
      { role: 'Produksi', name: 'KIBA — Balang Institute' },
    ],
    gallery: [
      { src: '/media/documentary/smelter/still-1.webp', alt: 'Asap smelter di antara permukiman warga Pa’jukukang' },
      { src: '/media/documentary/smelter/still-2.webp', alt: 'Kawasan industri nikel dan kampung di sekitarnya dari udara' },
      { src: '/media/documentary/smelter/still-3.webp', alt: 'Lahan merah bekas penggalian di kawasan industri Bantaeng' },
      { src: '/media/documentary/smelter/still-4.webp', alt: 'Garis pantai Pa’jukukang dan kawasan industri dari udara' },
      { src: '/media/documentary/smelter/still-5.webp', alt: 'Warga membawa spanduk penolakan di depan gerbang perusahaan' },
      { src: '/media/documentary/smelter/still-6.webp', alt: 'Perempuan warga Pa’jukukang berunjuk rasa membawa poster' },
    ],
  },
  {
    id: 'd2',
    slug: 'kembali-ke-alam',
    title: 'Kembali ke Alam',
    subtitle: 'Pertanian Saparuddin',
    hero: {
      video: 'https://youtu.be/lIXftGsdd6E',
      poster: '/media/documentary/pertanian/poster.webp',
    },
    description:
      'Kisah Saparuddin, petani Bajiminasa yang sejak 2015 meninggalkan pupuk dan pestisida kimia lalu beralih ke pertanian alami. Film mengikuti sawahnya di aliran Sungai Balantieng, pembuatan kompos bersama Muhammad Nur, hingga beras merah yang ia jual langsung ke warga. Durasi 21 menit.',
    location: 'Bajiminasa, Bantaeng, Sulawesi Selatan',
    roles: 'Produksi dokumenter Balang Institute',
    credits: [
      { role: 'Produksi', name: 'Balang Institute' },
      { role: 'Program', name: 'GEF SGP Phase 7' },
    ],
    gallery: [
      { src: '/media/documentary/pertanian/still-1.webp', alt: 'Tangan petani memisahkan bibit padi di sawah' },
      { src: '/media/documentary/pertanian/still-2.webp', alt: 'Petani membajak sawah dengan mesin traktor' },
      { src: '/media/documentary/pertanian/still-3.webp', alt: 'Warga menjemur gabah di halaman rumah' },
      { src: '/media/documentary/pertanian/still-4.webp', alt: 'Terrace sawah hijau di Bajiminasa' },
    ],
  },
];
