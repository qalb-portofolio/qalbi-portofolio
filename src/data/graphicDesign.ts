import type { GraphicDesignData, GraphicDesignItem } from './types';
import { asset, tr, type Lang, type L10n } from '../i18n';

// Placeholder graphic-design catalogue. Detail fields stay optional so the
// project page renders only what exists. Replace with real work.
interface RawItem {
  id: string;
  title: L10n;
  year: string;
  description: L10n;
  role: L10n;
  image: string;
  slug: string;
  brandName?: L10n;
  meta?: L10n;
  philosophy?: L10n;
  guidelineImage?: { src: string; alt: L10n; ratio?: string };
  logoImage?: { src: string; alt: L10n };
}

/** Build placeholder items whose titles follow the section name per language. */
const make = (
  key: string,
  count: number,
  dir: string,
  titleEn: string,
  titleId: string
): RawItem[] =>
  Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return {
      id: `${key}-${i}`,
      title: { en: `${titleEn} ${n}`, id: `${titleId} ${n}` },
      year: '2024',
      role: { en: 'Visual Designer', id: 'Desainer Visual' },
      description: {
        en: 'Campaign material for community communication.',
        id: 'Materi kampanye untuk komunikasi komunitas.',
      },
      image: `/media/${dir}/${key.toLowerCase()}-${i + 1}.svg`,
      slug: `${key.toLowerCase()}-${n}`,
    };
  });

const logos: RawItem[] = make('Identity', 6, 'identity', 'Identity', 'Identitas').map(
  (item, i) => ({
    ...item,
    brandName:
      i === 0
        ? { en: 'Placeholder Brand — Identity 01', id: 'Merek Contoh — Identitas 01' }
        : {
            en: `Placeholder Organization ${String(i + 1).padStart(2, '0')}`,
            id: `Organisasi Contoh ${String(i + 1).padStart(2, '0')}`,
          },
    meta: { en: 'Logo / Identity', id: 'Logo / Identitas' },
    philosophy:
      i === 0
        ? {
            en: 'Placeholder concept note. The mark is drawn from agricultural contours and the idea of shared ground, forming a simple shape that stays legible at small sizes. Replace with the real identity rationale.',
            id: 'Catatan konsep contoh. Tanda dibentuk dari kontur pertanian dan gagasan tanah bersama, menghasilkan bentuk sederhana yang tetap terbaca di ukuran kecil. Ganti dengan alasan identitas yang sebenarnya.',
          }
        : undefined,
    guidelineImage:
      i === 0
        ? {
            src: '/media/identity/identity-2.svg',
            alt: { en: 'Logo guideline — Identity 01', id: 'Panduan logo — Identitas 01' },
            ratio: '3 / 2',
          }
        : undefined,
    logoImage:
      i === 0
        ? { src: '/media/identity/identity-1.svg', alt: { en: 'Primary logo', id: 'Logo utama' } }
        : undefined,
  })
);

const posters: RawItem[] = make('Poster', 5, 'posters', 'Poster', 'Poster');
const socialMedia: RawItem[] = make('Social', 12, 'social', 'Social', 'Media Sosial');

const labels = {
  logos: { en: 'Logo / Identity', id: 'Logo / Identitas' },
  posters: { en: 'Poster', id: 'Poster' },
  socialMedia: { en: 'Social Media', id: 'Media Sosial' },
};

const cardIntros: Record<'logos' | 'posters' | 'socialMedia', L10n> = {
  logos: {
    en: 'Identity system for community-based organizations — mark, colour and typographic voice.',
    id: 'Sistem identitas untuk organisasi berbasis komunitas — tanda, warna, dan suara tipografi.',
  },
  posters: {
    en: 'Campaign posters built on a strict type grid and a restrained palette.',
    id: 'Poster kampanye dengan grid tipografi ketat dan palet terbatas.',
  },
  socialMedia: {
    en: 'A reusable social template kit for community communication.',
    id: 'Perangkat templat media sosial yang bisa dipakai ulang untuk komunikasi komunitas.',
  },
};

function localize(item: RawItem, lang: Lang): GraphicDesignItem {
  return {
    id: item.id,
    title: tr(item.title, lang),
    year: item.year,
    description: tr(item.description, lang),
    role: tr(item.role, lang),
    image: asset(item.image),
    slug: item.slug,
    brandName: item.brandName ? tr(item.brandName, lang) : undefined,
    meta: item.meta ? tr(item.meta, lang) : undefined,
    philosophy: item.philosophy ? tr(item.philosophy, lang) : undefined,
    guidelineImage: item.guidelineImage
      ? {
          src: asset(item.guidelineImage.src),
          alt: tr(item.guidelineImage.alt, lang),
          ratio: item.guidelineImage.ratio,
        }
      : undefined,
    logoImage: item.logoImage
      ? { src: asset(item.logoImage.src), alt: tr(item.logoImage.alt, lang) }
      : undefined,
  };
}

export function getGraphicDesign(lang: Lang): GraphicDesignData {
  const localLogos = logos.map((i) => localize(i, lang));
  const localPosters = posters.map((i) => localize(i, lang));
  const localSocial = socialMedia.map((i) => localize(i, lang));
  const eyebrow = lang === 'en' ? 'Graphic Design' : 'Desain Grafis';

  return {
    logos: localLogos,
    posters: localPosters,
    socialMedia: localSocial,
    sections: [
      { label: tr(labels.logos, lang), items: localLogos },
      { label: tr(labels.posters, lang), items: localPosters },
      { label: tr(labels.socialMedia, lang), items: localSocial },
    ],
    showcaseCategories: [
      { key: 'logos', label: tr(labels.logos, lang) },
      { key: 'posters', label: tr(labels.posters, lang) },
      { key: 'socialMedia', label: tr(labels.socialMedia, lang) },
    ],
    categoryCards: [
      {
        key: 'logos',
        label: tr(labels.logos, lang),
        slug: 'logo',
        count: localLogos.length,
        eyebrow,
        intro: tr(cardIntros.logos, lang),
      },
      {
        key: 'posters',
        label: tr(labels.posters, lang),
        slug: 'poster',
        count: localPosters.length,
        eyebrow,
        intro: tr(cardIntros.posters, lang),
      },
      {
        key: 'socialMedia',
        label: tr(labels.socialMedia, lang),
        slug: 'social-media',
        count: localSocial.length,
        eyebrow,
        intro: tr(cardIntros.socialMedia, lang),
      },
    ],
  };
}
