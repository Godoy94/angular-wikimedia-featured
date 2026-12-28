import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import {
  ArticleCard,
  FeaturedDay,
  FeaturedFeedResponse,
  PageSummaryResponse,
  RevisionsResponse,
} from '../models/featured.models';
import {
  PT_WIKI,
  featuredIndexFor,
  mapFeed,
  parseFeaturedListing,
  toApiDate,
  toArticleCard,
} from '../utils/featured-utils';

export const FEATURED_FEED_API = `${PT_WIKI}/api/rest_v1/feed/featured`;
export const PAGE_SUMMARY_API = `${PT_WIKI}/api/rest_v1/page/summary`;
export const MEDIAWIKI_API = `${PT_WIKI}/w/api.php`;
export const FEATURED_LISTING_PAGE = 'Predefinição:Em destaque/listagem';

@Injectable({ providedIn: 'root' })
export class WikimediaService {
  private readonly http = inject(HttpClient);
  private listing: Map<number, string> | null = null;

  /** Destaques de uma data AAAA-MM-DD. */
  featured(date: string): Observable<FeaturedDay> {
    return this.http
      .get<FeaturedFeedResponse>(`${FEATURED_FEED_API}/${toApiDate(date)}`)
      .pipe(map((feed) => mapFeed(feed, date)));
  }

  summary(title: string): Observable<ArticleCard | null> {
    return this.http
      .get<PageSummaryResponse>(`${PAGE_SUMMARY_API}/${encodeURIComponent(title.replace(/ /g, '_'))}`)
      .pipe(map((page) => toArticleCard(page)));
  }

  listingMap(): Observable<Map<number, string>> {
    if (this.listing) return of(this.listing);
    const params = new HttpParams()
      .set('action', 'query')
      .set('prop', 'revisions')
      .set('titles', FEATURED_LISTING_PAGE)
      .set('rvprop', 'content')
      .set('rvslots', 'main')
      .set('format', 'json')
      .set('formatversion', '2')
      .set('origin', '*');
    return this.http.get<RevisionsResponse>(MEDIAWIKI_API, { params }).pipe(
      map((res) => {
        const content =
          res.query?.pages?.[0]?.revisions?.[0]?.slots?.main?.content ?? '';
        const parsed = parseFeaturedListing(content);
        this.listing = parsed;
        return parsed;
      }),
    );
  }

  /**
   * Artigo em destaque da semana da data. O feed REST da Wikipédia em português não traz o campo
   * `tfa`, então o título vem da listagem semanal usada pela página principal.
   */
  featuredArticle(date: string): Observable<ArticleCard | null> {
    return this.listingMap().pipe(
      switchMap((listing) => {
        const title = listing.get(featuredIndexFor(date));
        return title ? this.summary(title) : of(null);
      }),
      catchError(() => of(null)),
    );
  }
}
