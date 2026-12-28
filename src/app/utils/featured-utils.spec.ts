import { emptyFeedFixture, feedFixture, feedWithTfaFixture } from '../testing/featured-fixtures';
import {
  featuredIndexFor,
  filterMostRead,
  formatLongDate,
  formatNumber,
  formatShortDate,
  isAdultTitle,
  isValidIsoDate,
  mapFeed,
  mapImage,
  mapOnThisDay,
  normalizeText,
  pageTitle,
  pageUrl,
  parseFeaturedListing,
  shiftDate,
  stripHtml,
  toApiDate,
  yearLabel,
} from './featured-utils';

describe('featured-utils', () => {
  it('remove HTML e entidades', () => {
    expect(stripHtml('<p>Filhote de <b>íbex</b>&nbsp;&amp; cia</p>')).toBe('Filhote de íbex & cia');
    expect(stripHtml(null)).toBe('');
  });

  it('normaliza texto sem acentos', () => {
    expect(normalizeText('  São PAULO ')).toBe('sao paulo');
  });

  it('obtém título e URL da página', () => {
    expect(pageTitle({ titles: { normalized: 'Natal' } })).toBe('Natal');
    expect(pageTitle(null)).toBe('');
    expect(pageUrl({ titles: { canonical: 'São_Paulo' } })).toContain('/wiki/S%C3%A3o_Paulo');
    expect(pageUrl({ content_urls: { desktop: { page: 'https://x/y' } } })).toBe('https://x/y');
  });

  it('identifica conteúdo adulto', () => {
    expect(isAdultTitle('Pornografia')).toBe(true);
    expect(isAdultTitle('Zoofilia')).toBe(true);
    expect(isAdultTitle('Serginho Herval')).toBe(false);
    expect(isAdultTitle('Brasil')).toBe(false);
  });

  it('mapeia o feed completo', () => {
    const day = mapFeed(feedFixture, '2026-12-26');
    expect(day.mostRead.map((a) => a.title)).toEqual(['Clint Eastwood', 'Natal', 'Brasil', 'Pornografia']);
    expect(day.mostReadDate).toBe('2026-12-25');
    expect(day.image?.artist).toBe('Giles Laurent');
    expect(day.image?.title).toBe('Ibex');
    expect(day.onThisDay.map((e) => e.year)).toEqual([2004, 1559, -44]);
    expect(day.featured).toBeNull();
  });

  it('usa o tfa quando o feed traz o artigo em destaque', () => {
    expect(mapFeed(feedWithTfaFixture, '2026-12-26').featured?.title).toBe('Artigo do feed');
  });

  it('lida com feed vazio', () => {
    const day = mapFeed(emptyFeedFixture, '2026-12-26');
    expect(day.mostRead).toEqual([]);
    expect(day.image).toBeNull();
    expect(day.onThisDay).toEqual([]);
    expect(mapImage({})).toBeNull();
    expect(mapOnThisDay(undefined)).toEqual([]);
  });

  it('calcula o índice semanal do artigo em destaque', () => {
    expect(featuredIndexFor('2026-12-27')).toBe(2019);
    expect(featuredIndexFor('2026-12-26')).toBe(2019);
    expect(featuredIndexFor('2026-12-20')).toBe(2018);
    expect(featuredIndexFor('2026-12-19')).toBe(2018);
    expect(featuredIndexFor('2027-01-03')).toBe(2020);
  });

  it('lê a listagem semanal', () => {
    const map = parseFeaturedListing('| 2018 = Capinzal\n| 2019 = [[História do chocolate na Espanha]]\n| 2020 =');
    expect(map.get(2018)).toBe('Capinzal');
    expect(map.get(2019)).toBe('História do chocolate na Espanha');
    expect(map.has(2020)).toBe(false);
  });

  it('filtra os mais lidos por busca e conteúdo adulto', () => {
    const list = mapFeed(feedFixture, '2026-12-26').mostRead;
    expect(filterMostRead(list, '', true).map((a) => a.title)).not.toContain('Pornografia');
    expect(filterMostRead(list, '', false)).toHaveLength(4);
    expect(filterMostRead(list, 'pais', true).map((a) => a.title)).toEqual(['Brasil']);
    expect(filterMostRead(list, 'xyz', false)).toEqual([]);
  });

  it('formata números e datas', () => {
    expect(formatNumber(12174)).toBe('12.174');
    expect(formatNumber(null)).toBe('—');
    expect(formatLongDate('2026-12-27')).toBe('27 de dezembro de 2026');
    expect(formatShortDate('2026-12-27')).toBe('27/12/2026');
    expect(formatShortDate(null)).toBe('');
    expect(toApiDate('2026-01-05')).toBe('2026/01/05');
  });

  it('navega entre datas e valida', () => {
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-12-27')).toBe(true);
    expect(isValidIsoDate('27/12/2026')).toBe(false);
  });

  it('rotula anos antes de Cristo', () => {
    expect(yearLabel(-44)).toBe('44 a.C.');
    expect(yearLabel(2004)).toBe('2004');
    expect(yearLabel(null)).toBe('Ano desconhecido');
  });
});
