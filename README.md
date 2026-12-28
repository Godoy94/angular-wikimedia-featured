# Wikipédia em Destaque 📰

Destaques diários da **Wikipédia em português** construídos com **Angular 22** e dados reais da [Wikimedia REST API](https://pt.wikipedia.org/api/rest_v1/). Veja o artigo em destaque da semana, os artigos mais lidos, a imagem do dia e os eventos de “Neste dia”, navegando entre datas com o seletor de data.

![Preview](docs/screenshot.png)

## Funcionalidades

- ⭐ Artigo em destaque com imagem, descrição e resumo
- 📈 Artigos mais lidos com posição, miniatura, descrição e número de visualizações, com busca e opção de mostrar a lista completa
- 🔞 Filtro “Ocultar conteúdo adulto” ativado por padrão na lista de mais lidos
- 🖼️ Imagem do dia com descrição, autor e licença, com link para o Wikimedia Commons
- 📅 Eventos de “Neste dia” e página de linha do tempo com filtro por época (antes de Cristo, até 1499, 1500–1899, 1900 em diante), busca por palavra-chave e painel com os artigos relacionados
- 🗓️ Seletor de data com botões de dia anterior, próximo dia e “Hoje”
- 📊 Resumo com quantidade de artigos mais lidos, visualizações somadas, eventos e data das estatísticas
- ⏳ Estados de carregamento, erro com “Tentar novamente” e estados vazios
- 📱 Layout responsivo e acessível

## APIs utilizadas

- `GET https://pt.wikipedia.org/api/rest_v1/feed/featured/AAAA/MM/DD` — mais lidos, imagem do dia e eventos de “Neste dia”
- `GET https://pt.wikipedia.org/w/api.php?action=query&prop=revisions&titles=Predefinição:Em destaque/listagem&origin=*` — listagem semanal dos artigos em destaque
- `GET https://pt.wikipedia.org/api/rest_v1/page/summary/{título}` — resumo do artigo em destaque

Nenhuma chave de API é necessária. O feed de destaques da Wikipédia em português não inclui o campo `tfa` (artigo em destaque), que lá muda semanalmente; por isso o título é calculado pela listagem semanal usada na página principal e o resumo vem da REST API. A Action API é chamada com `origin=*` para liberar o acesso via CORS.

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rotas com lazy loading)
- **TypeScript** em modo estrito, **SCSS** e **Reactive Forms**
- **HttpClient** (`provideHttpClient()`)
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                  # Tipos do feed de destaques, artigos, imagem do dia e eventos
├── pages/
│   ├── featured-page/       # Destaques do dia, seletor de data, mais lidos e imagem do dia
│   └── on-this-day-page/    # Linha do tempo de “Neste dia” com filtros e detalhes
├── services/                # WikimediaService (feed REST, listagem semanal e resumos)
├── testing/                 # Fixtures usadas nos testes
└── utils/                   # Mapeamento, filtros, índice semanal e formatação de datas
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
