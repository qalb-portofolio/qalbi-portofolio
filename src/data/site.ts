import type { Site } from './types';
import { asset, pathFor, tr, ui, logicalPath, type Lang, type L10n } from '../i18n';

interface ExperienceRow {
  period: string;
  org: string;
  role: L10n;
}

const NAME = 'Qalbi Qadrianto';

const content = {
  role: {
    en: 'Community Organizing, Socio-Environmental Research & Advocacy Documentation',
    id: 'Pengorganisiran Komunitas, Riset Sosial-Ekologis & Dokumentasi Advokasi',
  } as L10n,
  location: { en: 'Bantaeng, South Sulawesi', id: 'Bantaeng, Sulawesi Selatan' } as L10n,
  footerIntro: {
    en: 'Let’s connect, share knowledge, and build meaningful collaborations. Together, we can strengthen community voices and advance social and environmental justice.',
    id: 'Mari terhubung, berbagi pengetahuan, dan membangun kolaborasi yang bermakna. Bersama, kita dapat memperkuat suara komunitas serta mendorong keadilan sosial dan lingkungan.',
  } as L10n,
  footerAlt: { en: 'Qalbi Qadrianto in the field', id: 'Qalbi Qadrianto di lapangan' } as L10n,
  aboutAlt: { en: 'Qalbi Qadrianto', id: 'Qalbi Qadrianto' } as L10n,
  cvLabel: { en: 'Download CV', id: 'Unduh CV' } as L10n,
};

const contacts = {
  email: 'Qalbiqadrianto@proton.me',
  instagram: 'Qalbi_qadrianto',
  instagramUrl: 'https://instagram.com/qalbi_qadrianto',
  linkedin: 'Qalbi Qadrianto',
  linkedinUrl: '',
  whatsapp: '+62 813 1345 229',
};

const cvUrl = 'https://example.com/qalbi-qadrianto-cv.pdf';

/** Site-wide content for one language. */
export function getSite(lang: Lang): Site {
  return {
    name: NAME,
    role: tr(content.role, lang),
    location: tr(content.location, lang),
    contacts,
    cv: { label: tr(content.cvLabel, lang), url: cvUrl },
    footer: {
      intro: tr(content.footerIntro, lang),
      photo: { src: asset('/media/footer/Footer-image.png'), alt: tr(content.footerAlt, lang) },
    },
    aboutPhoto: { src: asset('/media/about/about-portrait.webp'), alt: tr(content.aboutAlt, lang) },
    nav: ui[lang].nav.map((n) => ({ label: n.label, href: pathFor(n.path, lang) })),
  };
}

const aboutBio: L10n = {
  en: 'I am a community organizer and socio-environmental practitioner working at the intersection of field research, community organizing, advocacy, documentation, and public communication. My experience includes accompanying affected communities, gathering evidence, documenting socio-ecological issues, and producing campaign materials rooted in community experiences.',
  id: 'Saya pengorganisir komunitas dan praktisi sosial-lingkungan yang bekerja di persimpangan riset lapangan, pengorganisiran komunitas, advokasi, dokumentasi, dan komunikasi publik. Pengalaman saya mencakup mendampingi komunitas terdampak, mengumpulkan bukti, mendokumentasikan isu sosial-ekologis, dan memproduksi materi kampanye yang berakar pada pengalaman komunitas.',
};

const experience: ExperienceRow[] = [
  { period: '2022 - Present', org: 'Balang Institute', role: { en: 'Research, Publication & Communication Staff', id: 'Staf Riset, Publikasi & Komunikasi' } },
  { period: '2024 - Present', org: 'LBH Makassar', role: { en: 'Paralegal', id: 'Paralegal' } },
  { period: '2023 - Present', org: 'KIBA Environmental Advocacy', role: { en: 'Community Organizer & Land Rights Advocate', id: 'Pengorganisir Komunitas & Advokat Hak atas Tanah' } },
];

const tools = ['Adobe Premiere Pro', 'After Effects', 'CapCut', 'Photoshop', 'Canva'];

const capabilities: L10n[] = [
  { en: 'Documentary Filmmaking', id: 'Pembuatan Film Dokumenter' },
  { en: 'Photography', id: 'Fotografi' },
  { en: 'Field Documentation', id: 'Dokumentasi Lapangan' },
  { en: 'Visual Storytelling', id: 'Narasi Visual' },
  { en: 'Research & Fieldwork', id: 'Riset & Kerja Lapangan' },
  { en: 'Video Editing', id: 'Penyuntingan Video' },
  { en: 'Creative Direction', id: 'Arahan Kreatif' },
  { en: 'Visual Communication', id: 'Komunikasi Visual' },
];

const education: L10n = {
  en: '2022 - 2025 · ASMI PUBLIK MAKASSAR · Informatics Management',
  id: '2022 - 2025 · ASMI PUBLIK MAKASSAR · Manajemen Informatika',
};

const languages: { name: L10n; level: L10n }[] = [
  { name: { en: 'Indonesian', id: 'Indonesia' }, level: { en: 'Native', id: 'Penutur asli' } },
  { name: { en: 'English', id: 'Inggris' }, level: { en: 'Basic', id: 'Dasar' } },
];

/** About-page blocks for one language. */
export function getAbout(lang: Lang) {
  return {
    bio: tr(aboutBio, lang),
    experience: experience.map((e) => ({ period: e.period, org: e.org, role: tr(e.role, lang) })),
    tools,
    capabilities: capabilities.map((c) => tr(c, lang)),
    education: tr(education, lang),
    languages: languages.map((l) => [tr(l.name, lang), tr(l.level, lang)] as const),
  };
}

export function activeNav(pathname: string, href: string) {
  const current = logicalPath(pathname).replace(/\/$/, '') || '/';
  const target = logicalPath(href).replace(/\/$/, '') || '/';
  return target === '/work' ? current.startsWith('/work') : current === target;
}

export function externalOrEmpty(url: string) { return url || undefined; }

export function whatsappUrl(phone: string) { return `https://wa.me/${phone.replace(/\D/g, '')}`; }
