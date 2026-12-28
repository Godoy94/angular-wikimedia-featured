import {
  ArticleCard,
  FeaturedDay,
  FeaturedFeedResponse,
  MostReadItem,
  OnThisDayItem,
  PictureOfDay,
  WikiPage,
} from '../models/featured.models';

export const PT_WIKI = 'https://pt.wikipedia.org';

/** Início da semana de referência da listagem semanal de artigos em destaque (6 de junho de 2026, 00:00 UTC). */
export const FEATURED_EPOCH_SECONDS = 1780704000;
export const FEATURED_EPOCH_INDEX = 1990;
const WEEK_SECONDS = 604800;

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const ADULT_TERMS = [
  'pornografia',
  'pornografico',
  'porno',
  'zoofilia',
  'sexo',
  'sexual',
  'xxx',
  'x video',
  'fatal model',
  'nudez',
  'hentai',
  'onlyfans',
  'erotic',
  'erotico',
];

export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function pageTitle(page: WikiPage | undefined | null): string {
  if (!page) return '';
  return page.titles?.normalized ?? stripHtml(page.titles?.display) ?? page.title ?? '';
}

export function pageUrl(page: WikiPage | undefined | null): string {
  const desktop = page?.content_urls?.desktop?.page;
  if (desktop) return desktop;
  const canonical = page?.titles?.canonical ?? page?.title;
  return canonical ? `${PT_WIKI}/wiki/${encodeURIComponent(canonical)}` : PT_WIKI;
}

export function toArticleCard(page: WikiPage | undefined | null): ArticleCard | null {
  const title = pageTitle(page);
  if (!page || !title) return null;
  return {
    title,
    description: page.description ?? '',
    extract: page.extract ?? '',
    thumbnail: page.thumbnail?.source ?? null,
    url: pageUrl(page),
  };
}

export function isAdultTitle(title: string, description = ''): boolean {
  const haystack = ` ${normalizeText(title)} ${normalizeText(description)} `;
  return ADULT_TERMS.some((term) => new RegExp(`(^|[^a-z])${term}([^a-z]|$)`).test(haystack));
}

export function mapMostRead(feed: FeaturedFeedResponse): MostReadItem[] {
  const articles = feed.mostread?.articles ?? [];
  return articles
    .filter((a) => (a.namespace?.id ?? 0) === 0)
    .map((a, i) => {
      const card = toArticleCard(a);
      if (!card) return null;
      return { ...card, rank: a.rank ?? i + 1, views: a.views ?? 0 };
    })
    .filter((a): a is MostReadItem => a !== null)
    .sort((a, b) => a.rank - b.rank);
}

export function mapImage(feed: FeaturedFeedResponse): PictureOfDay | null {
  const img = feed.image;
  const thumb = img?.thumbnail?.source ?? img?.image?.source;
  if (!img || !thumb) return null;
  return {
    title: (img.title ?? '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''),
    thumbnail: thumb,
    full: img.image?.source ?? thumb,
    filePage: img.file_page ?? '',
    artist: stripHtml(img.artist?.text ?? img.artist?.html) || 'Autor não informado',
    license: img.license?.type ?? 'Licença não informada',
    description: stripHtml(img.description?.text ?? img.description?.html),
  };
}

export function mapOnThisDay(events: FeaturedFeedResponse['onthisday']): OnThisDayItem[] {
  return (events ?? [])
    .map((e) => ({
      year: typeof e.year === 'number' ? e.year : null,
      text: stripHtml(e.text),
      pages: (e.pages ?? [])
        .map((p) => ({
          title: pageTitle(p),
          url: pageUrl(p),
          thumbnail: p.thumbnail?.source ?? null,
        }))
        .filter((p) => p.title),
    }))
    .filter((e) => e.text)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}

export function mapFeed(feed: FeaturedFeedResponse, date: string): FeaturedDay {
  return {
    date,
    mostReadDate: feed.mostread?.date ? feed.mostread.date.replace(/Z$/, '') : null,
    featured: toArticleCard(feed.tfa),
    mostRead: mapMostRead(feed),
    image: mapImage(feed),
    onThisDay: mapOnThisDay(feed.onthisday),
  };
}

/** Índice da listagem semanal de artigos em destaque da página principal em português para uma data AAAA-MM-DD. */
export function featuredIndexFor(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const seconds = Date.UTC(y, (m ?? 1) - 1, d ?? 1, 12) / 1000;
  return Math.floor((seconds - FEATURED_EPOCH_SECONDS) / WEEK_SECONDS) + FEATURED_EPOCH_INDEX;
}

/** Lê o wikitexto de Predefinição:Em destaque/listagem e devolve o mapa índice → título. */
export function parseFeaturedListing(wikitext: string): Map<number, string> {
  const map = new Map<number, string>();
  const re = /^\|\s*(\d+)\s*=\s*(.+?)\s*$/gm;
  let match: RegExpExecArray | null;
  while ((match = re.exec(wikitext)) !== null) {
    const title = match[2].replace(/\[\[|\]\]/g, '').trim();
    if (title) map.set(Number(match[1]), title);
  }
  return map;
}

export function filterMostRead(
  items: MostReadItem[],
  term: string,
  hideAdult: boolean,
): MostReadItem[] {
  const q = normalizeText(term);
  return items.filter((item) => {
    if (hideAdult && isAdultTitle(item.title, item.description)) return false;
    if (!q) return true;
    return normalizeText(`${item.title} ${item.description}`).includes(q);
  });
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function formatLongDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  if (!y || !m || !d) return date;
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

export function formatShortDate(date: string | null): string {
  if (!date) return '';
  const [y, m, d] = date.split('-');
  return d && m && y ? `${d}/${m}/${y}` : date;
}

export function toApiDate(date: string): string {
  const [y, m, d] = date.split('-');
  return `${y}/${m}/${d}`;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(y, (m ?? 1) - 1, (d ?? 1) + days);
  return toIsoDate(next);
}

export function isValidIsoDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return parsed.getFullYear() === y && parsed.getMonth() === m - 1 && parsed.getDate() === d;
}

export function yearLabel(year: number | null): string {
  if (year === null) return 'Ano desconhecido';
  return year < 0 ? `${Math.abs(year)} a.C.` : String(year);
}
