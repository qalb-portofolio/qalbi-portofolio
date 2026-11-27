import type { WorkCategory } from './types';
import { t, type Lang } from '../i18n';

/** Section navigation for /work, localized. `href` stays a same-page anchor. */
export function getWorkCategories(lang: Lang): readonly WorkCategory[] {
  const c = t(lang).workCategories;
  return [
    {
      id: 'documentary',
      navLabel: c.documentary.title,
      pageTitle: c.documentary.title,
      href: '#documentary',
      caption: c.documentary.desc,
    },
    {
      id: 'photography',
      navLabel: c.photography.title,
      pageTitle: c.photography.title,
      href: '#photography',
      caption: c.photography.desc,
    },
    {
      id: 'graphic-design',
      navLabel: c['graphic-design'].title,
      pageTitle: c['graphic-design'].title,
      href: '#graphic-design',
      caption: c['graphic-design'].desc,
    },
    {
      id: 'reels',
      navLabel: c.reels.title,
      pageTitle: c.reels.title,
      href: '#reels',
      caption: c.reels.desc,
    },
  ];
}
