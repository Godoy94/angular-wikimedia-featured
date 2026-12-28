import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FEATURED_FEED_API } from '../../services/wikimedia.service';
import { emptyFeedFixture, feedFixture } from '../../testing/featured-fixtures';
import { OnThisDayPageComponent } from './on-this-day-page';

describe('OnThisDayPageComponent', () => {
  let fixture: ComponentFixture<OnThisDayPageComponent>;
  let component: OnThisDayPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const flush = (opts: { body?: unknown; fail?: boolean } = {}) => {
    const req = httpMock.expectOne((r) => r.url.startsWith(FEATURED_FEED_API));
    if (opts.fail) req.flush('erro', { status: 500, statusText: 'Erro' });
    else req.flush(opts.body ?? feedFixture);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnThisDayPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(OnThisDayPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('carrega os eventos e seleciona o primeiro', () => {
    fixture.detectChanges();
    expect(text()).toContain('Carregando eventos');
    flush();
    expect(el().querySelectorAll('.event')).toHaveLength(3);
    expect(component.selected()?.year).toBe(2004);
    expect(text()).toContain('Tsunami');
    expect(component.oldest()).toBe(-44);
  });

  it('filtra por época', () => {
    fixture.detectChanges();
    flush();
    component.eraControl.setValue('ac');
    fixture.detectChanges();
    expect(component.visible()).toHaveLength(1);
    component.eraControl.setValue('antiga');
    fixture.detectChanges();
    expect(component.visible()).toHaveLength(0);
    expect(text()).toContain('Nenhum evento corresponde aos filtros');
    component.eraControl.setValue('moderna');
    fixture.detectChanges();
    expect(component.visible()[0].year).toBe(1559);
    component.eraControl.setValue('recente');
    fixture.detectChanges();
    expect(component.visible()[0].year).toBe(2004);
  });

  it('busca por palavra-chave', () => {
    fixture.detectChanges();
    flush();
    component.searchControl.setValue('tsunami');
    fixture.detectChanges();
    expect(component.visible()).toHaveLength(1);
    component.searchControl.setValue('papa');
    fixture.detectChanges();
    expect(component.visible()).toHaveLength(1);
  });

  it('seleciona um evento', () => {
    fixture.detectChanges();
    flush();
    component.select(component.events()[2]);
    fixture.detectChanges();
    expect(text()).toContain('44 a.C.');
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    flush({ fail: true });
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível');
    component.load();
    fixture.detectChanges();
    flush();
    expect(el().querySelectorAll('.event')).toHaveLength(3);
  });

  it('mostra estado vazio', () => {
    fixture.detectChanges();
    flush({ body: emptyFeedFixture });
    expect(text()).toContain('Nenhum evento listado');
  });

  it('troca de data e valida', () => {
    fixture.detectChanges();
    flush();
    component.previousDay();
    fixture.detectChanges();
    flush();
    component.nextDay();
    fixture.detectChanges();
    flush();
    component.dateControl.setValue('2026-12-10');
    component.applyDate();
    fixture.detectChanges();
    expect(component.date()).toBe('2026-12-10');
    flush();
    component.load('abc');
    expect(component.error()).toBe('Escolha uma data válida.');
  });
});
