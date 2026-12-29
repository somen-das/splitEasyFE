import { GUIDES_PART_1 } from './guides-part1';
import { GUIDES_PART_2 } from './guides-part2';
import type { GuideArticle, GuideCategory } from './guides-types';

export type { GuideArticle, GuideCategory, GuideSection } from './guides-types';

export const GUIDE_ARTICLES: GuideArticle[] = [...GUIDES_PART_1, ...GUIDES_PART_2];

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Trips & Travel',
  'Roommates',
  'Money & Math',
  'Product Guides',
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((article) => article.slug === slug);
}
