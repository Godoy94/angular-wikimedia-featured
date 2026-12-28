import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  FEATURED_FEED_API,
  MEDIAWIKI_API,
  PAGE_SUMMARY_API,
} from '../../services/wikimedia.service';
import {
  emptyFeedFixture,
  feedFixture,
  listingFixture,
  summaryFixture,
} from '../../testing/featured-fixtures';
import { shiftDate } from '../../utils/featured-utils';
import { FeaturedPageComponent } from './featured-page';

describe('FeaturedPageComponent', () => {
  let fixture: ComponentFixture<FeaturedPageComponent>;
  let component: FeaturedPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const flushFeed = (opts: { body?: unknown; fail?: boolean } = {}) => {
    const req = httpMock.expectOne((r) => r.url.startsWith(FEATURED_FEED_API));
    if (opts.fail) req.flush('erro', { status: 500, statusText: 'Erro' });
    else req.flush(opts.body ?? feedFixture);
    fixture.detectChanges();
  };

  const flushListing = (fail = false) => {
    const req = httpMock.expectOne((r) => r.url === MEDIAWIKI_API);
    if (fail) {
      req.flush('erro', { status: 500, statusText: 'Erro' });
    } else {
      req.flush(listingFixture);
      const pending = httpMock.match((r) => r.url.startsWith(PAGE_SUMMARY_API));
      pending.forEach((p) => {
        if (p.request.url.endsWith('/Capinzal')) p.flush({ titles: { normalized: 'Capinzal' } });
        else p.flush(summaryFixture);
      });
    }
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeaturedPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(FeaturedPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.match(() => true).forEach((r) => r.flush({}));
    httpMock.verify();
  });

  it('mostra carregamento e depois os destaques', () => {
    fixture.detectChanges();
    expect(text()).toContain('Carregando destaques');
    flushFeed();
    flushListing();
    expect(text()).toContain('Clint Eastwood');
    expect(text()).toContain('Giles Laurent');
    expect(text()).toContain('História do chocolate na Espanha');
    expect(text()).toContain('Sismo seguido de tsunami');
    expect(component.featuredFromListing()).toBe(true);
  });

  it('oculta conteúdo adulto por padrão e permite exibir', () => {
    fixture.detectChanges();
    flushFeed();
    flushListing();
    expect(text()).not.toContain('Pornografia');
    expect(component.hiddenAdultCount()).toBe(1);
    component.hideAdultControl.setValue(false);
    fixture.detectChanges();
    expect(text()).toContain('Pornografia');
  });

  it('busca nos mais lidos e mostra estado vazio', () => {
    fixture.detectChanges();
    flushFeed();
    flushListing();
    component.searchControl.setValue('brasil');
    fixture.detectChanges();
    expect(component.filteredMostRead().map((a) => a.title)).toEqual(['Brasil']);
    component.searchControl.setValue('zzzz');
    fixture.detectChanges();
    expect(text()).toContain('Nenhum artigo encontrado');
    component.clearSearch();
    fixture.detectChanges();
    expect(component.filteredMostRead().length).toBe(3);
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    flushFeed({ fail: true });
    flushListing(true);
    expect(el().querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível carregar os destaques',
    );
    component.load();
    fixture.detectChanges();
    flushFeed();
    flushListing();
    expect(text()).toContain('Clint Eastwood');
  });

  it('mostra estados vazios quando o feed vem sem dados', () => {
    fixture.detectChanges();
    flushFeed({ body: emptyFeedFixture });
    flushListing(true);
    expect(text()).toContain('Nenhum artigo mais lido disponível');
    expect(text()).toContain('Imagem do dia indisponível');
    expect(text()).toContain('Artigo em destaque indisponível');
  });

  it('navega para o dia anterior e volta para hoje', () => {
    fixture.detectChanges();
    flushFeed();
    flushListing();
    const today = component.today;
    component.previousDay();
    fixture.detectChanges();
    expect(component.date()).toBe(shiftDate(today, -1));
    const req = httpMock.expectOne((r) => r.url.startsWith(FEATURED_FEED_API));
    expect(req.request.url).toBe(`${FEATURED_FEED_API}/${shiftDate(today, -1).replace(/-/g, '/')}`);
    req.flush(feedFixture);
    fixture.detectChanges();
    expect(component.canGoNext()).toBe(true);
    component.nextDay();
    fixture.detectChanges();
    flushFeed();
    expect(component.date()).toBe(today);
    component.previousDay();
    fixture.detectChanges();
    flushFeed();
    component.goToday();
    fixture.detectChanges();
    flushFeed();
    expect(component.isToday()).toBe(true);
  });

  it('rejeita data inválida', () => {
    fixture.detectChanges();
    flushFeed();
    flushListing();
    component.load('2026-02-30');
    fixture.detectChanges();
    expect(component.error()).toBe('Escolha uma data válida.');
  });

  it('alterna a lista completa de mais lidos', () => {
    fixture.detectChanges();
    flushFeed();
    flushListing();
    expect(component.showAll()).toBe(false);
    component.toggleShowAll();
    expect(component.showAll()).toBe(true);
  });
});
