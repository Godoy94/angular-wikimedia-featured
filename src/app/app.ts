import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header class="site-header">
      <div class="site-header__inner">
        <a class="brand" routerLink="/">
          <span class="brand__logo" aria-hidden="true">W</span>
          <span>
            <strong>Wikipédia em Destaque</strong>
            <small>Destaques diários da Wikipédia em português</small>
          </span>
        </a>
        <nav class="site-nav" aria-label="Navegação principal">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }"
            >Destaques do dia</a
          >
          <a routerLink="/neste-dia" routerLinkActive="is-active">Neste dia</a>
        </nav>
      </div>
    </header>
    <div id="conteudo">
      <router-outlet />
    </div>
    <footer class="site-footer">
      <p>
        Conteúdo da
        <a href="https://pt.wikipedia.org/" target="_blank" rel="noopener">Wikipédia em português</a>
        via Wikimedia REST API. Projeto de portfólio.
      </p>
    </footer>
  `,
  styles: `
    .skip-link {
      position: absolute;
      left: -999px;
      top: 8px;
      background: #fff;
      padding: 8px 12px;
      border-radius: 8px;
      z-index: 10;
    }
    .skip-link:focus {
      left: 8px;
    }
    .site-header {
      background: #1f1d1a;
      color: #f6f3ec;
      border-bottom: 4px solid #8a1c1c;
    }
    .site-header__inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 14px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #f6f3ec;
      text-decoration: none;
    }
    .brand__logo {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      border: 2px solid #e8dcc4;
      font-family: 'Libre Baskerville', Georgia, serif;
      font-size: 1.6rem;
      font-weight: 700;
    }
    .brand strong {
      display: block;
      font-family: 'Libre Baskerville', Georgia, serif;
      font-size: 1.3rem;
      line-height: 1.15;
    }
    .brand small {
      opacity: 0.85;
      font-size: 0.82rem;
    }
    .site-nav {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .site-nav a {
      color: #f6f3ec;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid rgba(246, 243, 236, 0.4);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.9rem;
    }
    .site-nav a.is-active {
      background: #f6f3ec;
      color: #1f1d1a;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.88rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {}
