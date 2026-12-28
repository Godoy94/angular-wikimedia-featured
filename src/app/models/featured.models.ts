export interface WikiTitles {
  canonical?: string;
  normalized?: string;
  display?: string;
}

export interface WikiImage {
  source: string;
  width?: number;
  height?: number;
}

export interface WikiPage {
  title?: string;
  titles?: WikiTitles;
  description?: string;
  extract?: string;
  thumbnail?: WikiImage;
  content_urls?: { desktop?: { page?: string } };
  namespace?: { id: number; text: string };
}

export interface MostReadArticle extends WikiPage {
  views?: number;
  rank?: number;
}

export interface FeaturedFeedResponse {
  tfa?: WikiPage;
  mostread?: { date?: string; articles?: MostReadArticle[] };
  image?: {
    title?: string;
    thumbnail?: WikiImage;
    image?: WikiImage;
    file_page?: string;
    artist?: { text?: string; html?: string };
    license?: { type?: string };
    description?: { text?: string; html?: string };
  };
  onthisday?: OnThisDayEvent[];
  news?: { story?: string; links?: WikiPage[] }[];
}

export interface OnThisDayEvent {
  text?: string;
  year?: number;
  pages?: WikiPage[];
}

export interface ArticleCard {
  title: string;
  description: string;
  extract: string;
  thumbnail: string | null;
  url: string;
}

export interface MostReadItem extends ArticleCard {
  rank: number;
  views: number;
}

export interface PictureOfDay {
  title: string;
  thumbnail: string;
  full: string;
  filePage: string;
  artist: string;
  license: string;
  description: string;
}

export interface OnThisDayItem {
  year: number | null;
  text: string;
  pages: { title: string; url: string; thumbnail: string | null }[];
}

export interface FeaturedDay {
  date: string;
  mostReadDate: string | null;
  featured: ArticleCard | null;
  mostRead: MostReadItem[];
  image: PictureOfDay | null;
  onThisDay: OnThisDayItem[];
}

export interface PageSummaryResponse extends WikiPage {
  type?: string;
}

export interface RevisionsResponse {
  query?: {
    pages?: {
      missing?: boolean;
      revisions?: { slots?: { main?: { content?: string } } }[];
    }[];
  };
}
