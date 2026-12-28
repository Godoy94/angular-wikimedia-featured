import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ArticleCard, FeaturedDay } from '../models/featured.models';
import { feedFixture, listingFixture, summaryFixture } from '../testing/featured-fixtures';
import {
  FEATURED_FEED_API,
  MEDIAWIKI_API,
  PAGE_SUMMARY_API,
  WikimediaService,
} from './wikimedia.service';

describe('WikimediaService', () => {
  let service: WikimediaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WikimediaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('busca o feed de destaques da data', () => {
    let result: FeaturedDay | undefined;
    service.featured('2026-12-26').subscribe((r) => (result = r));
    httpMock.expectOne(`${FEATURED_FEED_API}/2026/12/26`).flush(feedFixture);
    expect(result?.mostRead).toHaveLength(4);
  });

  it('propaga erro do feed', () => {
    let failed = false;
    service.featured('2026-12-26').subscribe({ error: () => (failed = true) });
    httpMock
      .expectOne(`${FEATURED_FEED_API}/2026/12/26`)
      .flush('erro', { status: 404, statusText: 'Não encontrado' });
    expect(failed).toBe(true);
  });

  it('busca o resumo de um artigo', () => {
    let result: ArticleCard | null | undefined;
    service.summary('História do chocolate na Espanha').subscribe((r) => (result = r));
    httpMock
      .expectOne(`${PAGE_SUMMARY_API}/Hist%C3%B3ria_do_chocolate_na_Espanha`)
      .flush(summaryFixture);
    expect(result?.title).toBe('História do chocolate na Espanha');
  });

  it('resolve o artigo em destaque semanal pela listagem', () => {
    let result: ArticleCard | null | undefined;
    service.featuredArticle('2026-12-27').subscribe((r) => (result = r));
    const listing = httpMock.expectOne((r) => r.url === MEDIAWIKI_API);
    expect(listing.request.params.get('titles')).toBe('Predefinição:Em destaque/listagem');
    expect(listing.request.params.get('origin')).toBe('*');
    listing.flush(listingFixture);
    httpMock
      .expectOne(`${PAGE_SUMMARY_API}/Hist%C3%B3ria_do_chocolate_na_Espanha`)
      .flush(summaryFixture);
    expect(result?.title).toBe('História do chocolate na Espanha');

    // segunda chamada reaproveita a listagem em cache
    service.featuredArticle('2026-12-19').subscribe((r) => (result = r));
    httpMock.expectOne(`${PAGE_SUMMARY_API}/Capinzal`).flush({ titles: { normalized: 'Capinzal' } });
    expect(result?.title).toBe('Capinzal');
  });

  it('devolve nulo quando a semana não está na listagem ou a listagem falha', () => {
    let result: ArticleCard | null | undefined = undefined;
    service.featuredArticle('2030-01-01').subscribe((r) => (result = r));
    httpMock.expectOne((r) => r.url === MEDIAWIKI_API).flush(listingFixture);
    expect(result).toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fresh = TestBed.inject(WikimediaService);
    const mock = TestBed.inject(HttpTestingController);
    fresh.featuredArticle('2026-12-27').subscribe((r) => (result = r));
    mock.expectOne((r) => r.url === MEDIAWIKI_API).flush('erro', { status: 500, statusText: 'Erro' });
    expect(result).toBeNull();
    mock.verify();
  });
});
