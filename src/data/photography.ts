import type { PhotographyItem } from './types';
import { asset, tr, type Lang, type L10n } from '../i18n';

interface RawPhoto {
  id: string;
  slug: string;
  title: L10n;
  year: string;
  role: L10n;
  location: L10n;
  image: string;
  caption: L10n;
  description: L10n;
  gallery?: { image: string; alt: L10n }[];
}

const raw: RawPhoto[] = [
  {
    id: 'p1', slug: 'morning-at-the-field',
    title: { en: 'Morning at the Field', id: 'Pagi di Sawah' },
    year: '2024',
    role: { en: 'Photographer', id: 'Fotografer' },
    location: { en: 'Bantaeng, South Sulawesi', id: 'Bantaeng, Sulawesi Selatan' },
    image: '/media/photography/photo-01.webp',
    caption: { en: 'Morning work and inherited knowledge in an agricultural community.', id: 'Kerja pagi dan pengetahuan warisan di komunitas pertanian.' },
    description: { en: 'A quiet study of labor, land, and the everyday gestures that keep community knowledge alive.', id: 'Studi tenang tentang kerja, tanah, dan gerak sehari-hari yang menjaga pengetahuan komunitas tetap hidup.' },
  },
  {
    id: 'p2', slug: 'community-gathering',
    title: { en: 'Community Gathering', id: 'Pertemuan Warga' },
    year: '2023',
    role: { en: 'Documentary Photographer', id: 'Fotografer Dokumenter' },
    location: { en: 'South Sulawesi', id: 'Sulawesi Selatan' },
    image: '/media/photography/photo-02.webp',
    caption: { en: 'Collective conversation as a form of care and resistance.', id: 'Percakapan kolektif sebagai bentuk kepedulian dan perlawanan.' },
    description: { en: 'Documenting a meeting where stories become shared evidence and a path toward action.', id: 'Mendokumentasikan pertemuan tempat cerita menjadi bukti bersama dan jalan menuju tindakan.' },
  },
  {
    id: 'p3', slug: 'coastal-livelihood',
    title: { en: 'Coastal Livelihood', id: 'Penghidupan Pesisir' },
    year: '2024',
    role: { en: 'Photographer', id: 'Fotografer' },
    location: { en: 'Bantaeng, South Sulawesi', id: 'Bantaeng, Sulawesi Selatan' },
    image: '/media/photography/photo-03.webp',
    caption: { en: 'People, coast, and the work of sustaining a place.', id: 'Warga, pesisir, dan kerja menjaga tempat hidup.' },
    description: { en: 'A field portrait of coastal livelihoods and the social ecology surrounding them.', id: 'Potret lapangan penghidupan pesisir dan ekologi sosial di sekitarnya.' },
  },
  {
    id: 'p4', slug: 'atap-daun-kelapa',
    title: { en: 'Palm-Leaf Roof', id: 'Atap Daun Kelapa' },
    year: '2024',
    role: { en: 'Photographer', id: 'Fotografer' },
    location: { en: 'South Sulawesi', id: 'Sulawesi Selatan' },
    image: '/media/photography/atap-daun-kelapa/cover.webp',
    caption: { en: 'A woman weaves palm-leaf roofing panels in a coconut grove.', id: 'Seorang perempuan menganyam atap daun kelapa di antara pohon kelapa.' },
    description: { en: 'From dried palm leaves to layered roof panels: a study of craft, patience, and the small-scale work that keeps vernacular architecture alive.', id: 'Dari daun kelapa kering menjadi lembaran atap berlapis: studi tentang keterampilan, kesabaran, dan kerja kecil yang menjaga arsitektur vernakular tetap hidup.' },
    gallery: [
      { image: '/media/photography/atap-daun-kelapa/gallery-01.webp', alt: { en: 'Layered palm-leaf roofing panels with curled leaf edges.', id: 'Lembaran atap daun kelapa berlapis dengan tepi daun yang menggulung.' } },
      { image: '/media/photography/atap-daun-kelapa/gallery-02.webp', alt: { en: 'Finished roofing panels stacked and tied.', id: 'Atap jadi yang ditumpuk dan diikat.' } },
      { image: '/media/photography/atap-daun-kelapa/gallery-03.webp', alt: { en: 'Coconut palms rising above the work area.', id: 'Pohon-pohon kelapa menjulang di atas tempat kerja.' } },
      { image: '/media/photography/atap-daun-kelapa/gallery-04.webp', alt: { en: 'The weaver joining leaf strips by hand.', id: 'Penganyam menyambung bilah daun dengan tangan.' } },
      { image: '/media/photography/atap-daun-kelapa/gallery-05.webp', alt: { en: 'The weaver working beside a smoking fire.', id: 'Penganyam bekerja di samping api yang berasap.' } },
      { image: '/media/photography/atap-daun-kelapa/gallery-06.webp', alt: { en: 'Threading a leaf strip into the panel.', id: 'Memasukkan bilah daun ke dalam lembaran atap.' } },
    ],
  },
  {
    id: 'p5', slug: 'tenun-kajang',
    title: { en: 'Kajang Weaving: Simplicity in Black Thread', id: 'Tenun Kajang: Kesederhanaan dalam Benang Hitam' },
    year: '2025',
    role: { en: 'Photographer', id: 'Fotografer' },
    location: { en: 'Bulukumba, South Sulawesi', id: 'Bulukumba, Sulawesi Selatan' },
    image: '/media/photography/tenun-kajang/cover.webp',
    caption: { en: 'In the Ammatoa Kajang Indigenous Community, black is more than a color. It is an attitude: resolute, honest, trustworthy, and equal. Kajang women weave tope le’leng beneath their homes using wooden looms made from their own forests, carrying on a skill passed down through generations. Each sarong comes from a spiritual process and respect for nature, in keeping with pasang, ancestral teachings that cannot be compromised. Here, simplicity is not displayed. It is lived.', id: 'Di Komunitas Adat Ammatoa Kajang, Bulukumba, hitam bukan sekadar warna. Hitam adalah sikap: tegas, jujur, amanah, dan setara. Perempuan Kajang menenun tope le\'leng di bawah kolong rumah dengan alat kayu dari hutan mereka sendiri, mewarisi keterampilan yang diturunkan dari generasi ke generasi. Setiap sarung lahir dari proses spiritual dan penghormatan pada alam, sesuai pasang, pesan leluhur yang tidak boleh ditawar. Di sini, kesederhanaan tidak dipamerkan. Ia dijalani.' },
    description: { en: 'In the Ammatoa Kajang Indigenous Community, black is more than a color. It is an attitude: resolute, honest, trustworthy, and equal. Kajang women weave tope le’leng beneath their homes using wooden looms made from their own forests, carrying on a skill passed down through generations. Each sarong comes from a spiritual process and respect for nature, in keeping with pasang, ancestral teachings that cannot be compromised. Here, simplicity is not displayed. It is lived.', id: 'Di Komunitas Adat Ammatoa Kajang, Bulukumba, hitam bukan sekadar warna. Hitam adalah sikap: tegas, jujur, amanah, dan setara. Perempuan Kajang menenun tope le\'leng di bawah kolong rumah dengan alat kayu dari hutan mereka sendiri, mewarisi keterampilan yang diturunkan dari generasi ke generasi. Setiap sarung lahir dari proses spiritual dan penghormatan pada alam, sesuai pasang, pesan leluhur yang tidak boleh ditawar. Di sini, kesederhanaan tidak dipamerkan. Ia dijalani.' },
    gallery: [
      { image: '/media/photography/tenun-kajang/gallery-01.webp', alt: { en: 'Kajang weaving project photograph 1', id: 'Foto 1 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-02.webp', alt: { en: 'Kajang weaving project photograph 2', id: 'Foto 2 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-03.webp', alt: { en: 'Kajang weaving project photograph 3', id: 'Foto 3 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-04.webp', alt: { en: 'Kajang weaving project photograph 4', id: 'Foto 4 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-05.webp', alt: { en: 'Kajang weaving project photograph 5', id: 'Foto 5 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-06.webp', alt: { en: 'Kajang weaving project photograph 6', id: 'Foto 6 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-07.webp', alt: { en: 'Kajang weaving project photograph 7', id: 'Foto 7 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-08.webp', alt: { en: 'Kajang weaving project photograph 8', id: 'Foto 8 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-09.webp', alt: { en: 'Kajang weaving project photograph 9', id: 'Foto 9 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-10.webp', alt: { en: 'Kajang weaving project photograph 10', id: 'Foto 10 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-11.webp', alt: { en: 'Kajang weaving project photograph 11', id: 'Foto 11 proyek Tenun Kajang' } },
      { image: '/media/photography/tenun-kajang/gallery-12.webp', alt: { en: 'Kajang weaving project photograph 12', id: 'Foto 12 proyek Tenun Kajang' } },
    ],
  },
];

export function getPhotography(lang: Lang): PhotographyItem[] {
  return raw.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: tr(p.title, lang),
    year: p.year,
    role: tr(p.role, lang),
    location: tr(p.location, lang),
    image: asset(p.image),
    caption: tr(p.caption, lang),
    description: tr(p.description, lang),
    gallery: p.gallery?.map((g) => ({ src: asset(g.image), alt: tr(g.alt, lang) })),
  }));
}
