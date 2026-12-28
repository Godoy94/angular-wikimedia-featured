import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { OnThisDayItem } from '../../models/featured.models';
import { WikimediaService } from '../../services/wikimedia.service';
import {
  formatLongDate,
  isValidIsoDate,
  normalizeText,
  shiftDate,
  toIsoDate,
  yearLabel,
} from '../../utils/featured-utils';

export type EraFilter = '' | 'ac' | 'antiga' | 'moderna' | 'recente';

@Component({
  selector: 'app-on-this-day-page',
  imports: [ReactiveFormsModule],
  templateUrl: './on-this-day-page.html',
  styleUrl: './on-this-day-page.scss',
})
export class OnThisDayPageComponent implements OnInit {
  private readonly api = inject(WikimediaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formatLongDate = formatLongDate;
  readonly yearLabel = yearLabel;

  readonly today = toIsoDate(new Date());
  readonly dateControl = new FormControl(this.today, { nonNullable: true });
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly eraControl = new FormControl<EraFilter>('', { nonNullable: true });

  readonly date = signal(this.today);
  readonly events = signal<OnThisDayItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly term = signal('');
  readonly era = signal<EraFilter>('');
  readonly selected = signal<OnThisDayItem | null>(null);

  private sub: Subscription | null = null;

  readonly visible = computed(() => {
    const q = normalizeText(this.term());
    const era = this.era();
    return this.events().filter((e) => {
      if (q && !normalizeText(`${e.text} ${e.pages.map((p) => p.title).join(' ')}`).includes(q)) {
        return false;
      }
      const year = e.year;
      if (era === 'ac') return year !== null && year < 0;
      if (era === 'antiga') return year !== null && year >= 0 && year < 1500;
      if (era === 'moderna') return year !== null && year >= 1500 && year < 1900;
      if (era === 'recente') return year !== null && year >= 1900;
      return true;
    });
  });

  readonly oldest = computed(() => {
    const years = this.events()
      .map((e) => e.year)
      .filter((y): y is number => y !== null);
    return years.length ? Math.min(...years) : null;
  });

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.term.set(v));
    this.eraControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.era.set(v));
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
    this.selected.set(null);
    this.sub?.unsubscribe();
    this.sub = this.api.featured(date).subscribe({
      next: (day) => {
        this.events.set(day.onThisDay);
        this.selected.set(day.onThisDay[0] ?? null);
        this.loading.set(false);
      },
      error: () => {
        this.events.set([]);
        this.loading.set(false);
        this.error.set('Não foi possível carregar os eventos desta data.');
      },
    });
  }

  applyDate(): void {
    this.load(this.dateControl.value);
  }

  previousDay(): void {
    this.load(shiftDate(this.date(), -1));
  }

  nextDay(): void {
    this.load(shiftDate(this.date(), 1));
  }

  select(event: OnThisDayItem): void {
    this.selected.set(event);
  }
}
