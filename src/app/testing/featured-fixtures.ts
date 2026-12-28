import { FeaturedFeedResponse, RevisionsResponse } from '../models/featured.models';

const page = (title: string, description?: string) => ({
  title: title.replace(/ /g, '_'),
  titles: { canonical: title.replace(/ /g, '_'), normalized: title },
  description,
  extract: `Resumo de ${title}.`,
  namespace: { id: 0, text: '' },
  thumbnail: { source: `https://thumb.example/${title}.jpg` },
  content_urls: { desktop: { page: `https://pt.wikipedia.org/wiki/${title.replace(/ /g, '_')}` } },
});

export const feedFixture: FeaturedFeedResponse = {
  mostread: {
    date: '2026-12-25Z',
    articles: [
      { ...page('Natal', 'comemoração anual'), views: 7862, rank: 4 },
      { ...page('Clint Eastwood', 'ator norte-americano'), views: 12174, rank: 3 },
      { ...page('Pornografia', 'representação explícita'), views: 3263, rank: 14 },
      { ...page('Brasil', 'país na América do Sul'), views: 3320, rank: 13 },
      { ...page('Wikipédia:Página principal'), views: 90000, rank: 1, namespace: { id: 4, text: 'Wikipedia' } },
    ],
  },
  image: {
    title: 'File:Ibex.jpg',
    thumbnail: { source: 'https://thumb.example/ibex.jpg' },
    image: { source: 'https://upload.example/ibex.jpg' },
    file_page: 'https://commons.wikimedia.org/wiki/File:Ibex.jpg',
    artist: { text: 'Giles Laurent' },
    license: { type: 'CC BY-SA 4.0' },
    description: { text: 'Filhote de íbex-alpino', html: '<p>Filhote de <b>íbex</b></p>' },
  },
  onthisday: [
    { year: 1559, text: 'Giovanni Angelo de Medici é eleito papa.', pages: [page('Papa')] },
    { year: 2004, text: 'Sismo seguido de tsunami no Oceano Índico.', pages: [page('Tsunami')] },
    { year: -44, text: 'Evento antes de Cristo.', pages: [] },
  ],
};

export const emptyFeedFixture: FeaturedFeedResponse = {
  mostread: { articles: [] },
  onthisday: [],
};

export const feedWithTfaFixture: FeaturedFeedResponse = {
  ...feedFixture,
  tfa: page('Artigo do feed', 'vem do feed'),
};

export const listingFixture: RevisionsResponse = {
  query: {
    pages: [
      {
        revisions: [
          {
            slots: {
              main: {
                content:
                  '<includeonly>{{#switch:{{{1|}}}\n| 2018 = Capinzal\n| 2019 = História do chocolate na Espanha\n| 2020 = Rebelde (telenovela)\n|}}</includeonly>',
              },
            },
          },
        ],
      },
    ],
  },
};

export const summaryFixture = page('História do chocolate na Espanha', 'história da culinária');
