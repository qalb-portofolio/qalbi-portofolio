import type { Lang } from '../i18n';
import { getDocumentaries } from '../data/documentaries';
import { getPhotography } from '../data/photography';
import { getGraphicDesign } from '../data/graphicDesign';

/**
 * Shared `getStaticPaths` builders. Each locale's route file calls one of
 * these so the English (root) and Indonesian (`/id`) trees always stay in sync.
 */

export function documentaryPaths(lang: Lang) {
  const items = getDocumentaries(lang);
  return items.map((item, index) => ({
    params: { slug: item.slug },
    props: {
      item,
      previousSlug: items[(index - 1 + items.length) % items.length].slug,
      nextSlug: items[(index + 1) % items.length].slug,
    },
  }));
}

export function photographyPaths(lang: Lang) {
  const items = getPhotography(lang);
  return items.map((item, index) => ({
    params: { slug: item.slug },
    props: {
      item,
      previousSlug: items[(index - 1 + items.length) % items.length].slug,
      nextSlug: items[(index + 1) % items.length].slug,
    },
  }));
}

export function graphicCategoryPaths(lang: Lang) {
  const data = getGraphicDesign(lang);
  const cards = data.categoryCards;
  return cards.map((card, index) => ({
    params: { slug: card.slug },
    props: {
      card,
      items: data[card.key as 'logos' | 'posters' | 'socialMedia'],
      previousSlug: cards[(index - 1 + cards.length) % cards.length].slug,
      nextSlug: cards[(index + 1) % cards.length].slug,
    },
  }));
}

export function graphicProjectPaths(lang: Lang) {
  const items = getGraphicDesign(lang).logos;
  const total = String(items.length).padStart(2, '0');
  return items.map((item, index) => ({
    params: { slug: 'logo', project: item.slug },
    props: {
      item,
      previousSlug: items[(index - 1 + items.length) % items.length].slug,
      nextSlug: items[(index + 1) % items.length].slug,
      position: `${String(index + 1).padStart(2, '0')} / ${total}`,
      catSlug: 'logo',
    },
  }));
}
