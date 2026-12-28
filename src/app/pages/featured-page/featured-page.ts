import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ArticleCard, FeaturedDay } from '../../models/featured.models';
import { WikimediaService } from '../../services/wikimedia.service';
import {
  filterMostRead,
  formatLongDate,
  formatNumber,
  formatShortDate,
  isValidIsoDate,
  shiftDate,
  toIsoDate,
} from '../../utils/featured-utils';

@Component({
  selector: 'app-featured-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './featured-page.html',
  styleUrl: './featured-page.scss',
})
export class FeaturedPageComponent implements OnInit {
  private readonly api = inject(WikimediaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formatLongDate = formatLongDate;
  readonly formatShortDate = formatShortDate;
  readonly formatNumber = formatNumber;

  readonly today = toIsoDate(new Date());
  readonly dateControl = new FormControl(this.today, { nonNullable: true });
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly hideAdultControl = new FormControl(true, { nonNullable: true });

  readonly date = signal(this.today);
  readonly day = signal<FeaturedDay | null>(null);
  readonly weeklyFeatured = signal<ArticleCard | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly term = signal('');
  readonly hideAdult = signal(true);
  readonly showAll = signal(false);

  private sub: Subscription | null = null;

  readonly featured = computed(() => this.day()?.featured ?? this.weeklyFeatured());
  readonly featuredFromListing = computed(() => !this.day()?.featured && !!this.weeklyFeatured());
  readonly mostRead = computed(() => this.day()?.mostRead ?? []);
  readonly filteredMostRead = computed(() =>
    filterMostRead(this.mostRead(), this.term(), this.hideAdult()),
  );
  readonly visibleMostRead = computed(() =>
    this.showAll() ? this.filteredMostRead() : this.filteredMostRead().slice(0, 10),
  );
  readonly hiddenAdultCount = computed(() =>
    this.hideAdult()
      ? this.mostRead().length - filterMostRead(this.mostRead(), '', true).length
      : 0,
  );
  readonly totalViews = computed(() => this.mostRead().reduce((acc, a) => acc + a.views, 0));
  readonly isToday = computed(() => this.date() === this.today);
  readonly canGoNext = computed(() => this.date() < this.today);

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.term.set(v));
    this.hideAdultControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.hideAdult.set(v));
    this.load(this.today);
  }

  load(date: string = this.date()): void {
    if (!isValidIsoDate(date)) {
      this.error.set('Escolha uma data válida.');
      return;
    }
    this.date.set(date);
    this.dateControl.setValue(date, { emitEvent: false });
    this.loading.set(true);
    this.error.set(null);
    this.showAll.set(false);
    this.sub?.unsubscribe();
    this.sub = this.api.featured(date).subscribe({
      next: (day) => {
        this.day.set(day);
        this.loading.set(false);
      },
      error: () => {
        this.day.set(null);
        this.loading.set(false);
        this.error.set('Não foi possível carregar os destaques desta data.');
      },
    });
    this.weeklyFeatured.set(null);
    this.api
      .featuredArticle(date)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((article) => this.weeklyFeatured.set(article));
  }

  applyDate(): void {
    this.load(this.dateControl.value);
  }

  previousDay(): void {
    this.load(shiftDate(this.date(), -1));
  }

  nextDay(): void {
    if (this.canGoNext()) this.load(shiftDate(this.date(), 1));
  }

  goToday(): void {
    this.load(this.today);
  }

  toggleShowAll(): void {
    this.showAll.update((v) => !v);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }
}
