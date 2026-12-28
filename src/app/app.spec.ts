import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  it('renderiza o cabeçalho e a navegação', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Wikipédia em Destaque');
    expect(text).toContain('Neste dia');
  });

  it('define rotas com lazy loading', () => {
    expect(routes.map((r) => r.path)).toEqual(['', 'neste-dia', '**']);
    expect(typeof routes[0].loadComponent).toBe('function');
  });
});
