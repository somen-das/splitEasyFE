export type GuideCategory = 'Trips & Travel' | 'Roommates' | 'Money & Math' | 'Product Guides';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  category: GuideCategory;
  readTime: string;
  publishedAt: string;
  takeaways: string[];
  sections: GuideSection[];
  relatedCalculator?: {
    href: string;
    label: string;
  };
  relatedTemplate?: {
    slug: string;
    label: string;
  };
}
