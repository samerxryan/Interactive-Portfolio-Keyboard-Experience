import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import type {ProjectEntry} from '../data/portfolio.config';
import {TechIcon} from './tech-icon';

@Component({
  selector: 'app-projects-carousel',
  imports: [MatIconModule, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative w-full">
      <div class="max-w-7xl mx-auto px-6 flex items-center justify-between mb-6">
        <p class="text-xs sm:text-sm tabular-nums text-slate-600 dark:text-slate-400">
          {{ activeIndex() + 1 }} / {{ projects().length }} · Scroll or drag horizontally
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="w-10 h-10 rounded-full border flex items-center justify-center transition-colors duration-150 cursor-pointer border-slate-300 text-slate-800 hover:bg-slate-200/80 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
            aria-label="Previous project"
            (click)="scrollByStep(-1)"
          >
            <mat-icon class="!text-[20px] !w-5 !h-5">chevron_left</mat-icon>
          </button>
          <button
            type="button"
            class="w-10 h-10 rounded-full border flex items-center justify-center transition-colors duration-150 cursor-pointer border-slate-300 text-slate-800 hover:bg-slate-200/80 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
            aria-label="Next project"
            (click)="scrollByStep(1)"
          >
            <mat-icon class="!text-[20px] !w-5 !h-5">chevron_right</mat-icon>
          </button>
        </div>
      </div>

      <div
        #track
        class="project-stage no-scrollbar overflow-x-auto snap-x snap-mandatory cursor-grab active:cursor-grabbing py-6 px-6 md:px-[max(2rem,calc(50vw-290px))]"
        tabindex="0"
        role="region"
        aria-label="Projects horizontal gallery"
        (scroll)="onTrackScroll()"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp()"
        (pointerleave)="onPointerUp()"
        (keydown.arrowRight)="scrollByStep(1)"
        (keydown.arrowLeft)="scrollByStep(-1)"
      >
        <div class="flex items-stretch gap-7 md:gap-9 w-max">
          @for (project of projects(); track project.slug; let i = $index) {
            <article
              class="project-card-3d snap-center relative w-[86vw] sm:w-[480px] lg:w-[560px] h-[300px] sm:h-[330px] rounded-[22px] overflow-hidden shrink-0 select-none shadow-2xl border border-white/15 group"
              [attr.data-asset-slot]="project.assetSlot"
              [style.background]="getCardGradient(project)"
              [style.transform]="getCardTransform(i)"
            >
              <div
                class="pointer-events-none absolute -top-24 -left-16 w-[140%] h-[150%] rounded-full"
                [style.background]="project.bandColor"
                style="transform: rotate(-18deg) translateY(-18%);"
              ></div>
              <div
                class="pointer-events-none absolute -bottom-32 -right-12 w-[90%] h-[120%] rounded-full"
                [style.background]="project.bandColor"
                style="transform: rotate(-12deg);"
              ></div>

              <!-- Left title, period, floating stack icons & action -->
              <div class="relative z-10 h-full w-[53%] p-6 sm:p-7 flex flex-col justify-between">
                <div class="space-y-1">
                  <p class="text-[11px] font-semibold text-white/75 tracking-wide">
                    {{ project.period }}
                  </p>
                  <h3 class="display-heading text-2xl sm:text-[1.7rem] font-extrabold text-white leading-tight drop-shadow-sm">
                    {{ project.title }}
                  </h3>
                </div>

                <div class="relative h-24 my-1">
                  @for (icon of project.stackIcons; track icon; let j = $index) {
                    <span
                      class="inline-flex items-center justify-center rounded-xl p-1.5 shadow-md bg-white/12 border border-white/15 transition-transform duration-200 group-hover:scale-105"
                      [style.position]="'absolute'"
                      [style.left.%]="getIconX(j)"
                      [style.top.%]="getIconY(j)"
                      [style.transform]="getIconRotation(j)"
                    >
                      <app-tech-icon [id]="icon" [size]="28" />
                    </span>
                  }
                </div>

                <div class="space-y-2.5">
                  <p class="text-xs sm:text-sm font-medium text-white/90 leading-snug line-clamp-2">
                    {{ project.subtitle }}
                  </p>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-white underline underline-offset-4 decoration-white/50 hover:decoration-white whitespace-nowrap shrink-0 cursor-pointer"
                    (click)="openDetails(project)"
                  >
                    <span>Inspect architecture</span>
                    <mat-icon class="!text-[14px] !w-3.5 !h-3.5">open_in_new</mat-icon>
                  </button>
                </div>
              </div>

              <!-- Angled layered preview card on the right half -->
              <button
                type="button"
                class="absolute -right-8 -top-6 -bottom-10 w-[55%] sm:w-[54%] rounded-2xl overflow-hidden shadow-2xl border border-white/20 cursor-pointer text-left transition-transform duration-300 group-hover:-translate-y-1.5"
                [style.background-color]="project.mockupBg"
                style="transform: rotate(-16deg) translateY(22px);"
                [attr.aria-label]="'Open details for ' + project.title"
                (click)="openDetails(project)"
              >
                <div
                  class="px-4 py-2.5 flex items-center justify-between border-b border-white/10"
                  [style.background-color]="project.mockupBg"
                >
                  <span
                    class="text-[11px] font-bold tracking-wide truncate"
                    [style.color]="project.mockupInk"
                  >
                    {{ project.organization }}
                  </span>
                  <span class="w-4 flex flex-col gap-[3px] shrink-0" aria-hidden="true">
                    <span class="block h-[1.5px] w-full rounded" [style.background-color]="project.mockupInk"></span>
                    <span class="block h-[1.5px] w-full rounded" [style.background-color]="project.mockupInk"></span>
                  </span>
                </div>

                <div
                  class="relative w-full h-[calc(100%-34px)] p-5 flex flex-col justify-between overflow-hidden"
                  [style.background-color]="project.mockupBg"
                  [style.color]="project.mockupInk"
                >
                  <div
                    class="absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-20"
                    [style.background-color]="project.mockupAccent"
                  ></div>
                  <div class="relative z-10 space-y-2 pt-2">
                    <span class="text-[10px] font-semibold tracking-wider opacity-80 block">
                      {{ project.category }}
                    </span>
                    <p class="display-heading text-xl font-black leading-[1.06] tracking-tight">
                      {{ project.mockupTagline }}
                    </p>
                  </div>

                  <div class="relative z-10 space-y-2 pb-5">
                    @for (h of project.highlights.slice(0, 2); track h) {
                      <div class="flex items-start gap-2 text-[10px] leading-snug opacity-80">
                        <span
                          class="mt-1 w-1.5 h-1.5 rounded-full shrink-0"
                          [style.background-color]="project.mockupAccent"
                        ></span>
                        <span>{{ h }}</span>
                      </div>
                    }
                    <div class="pt-2 flex items-center gap-2">
                      <span
                        class="inline-block px-3 py-1 rounded-md text-[10px] font-bold text-slate-950"
                        [style.background-color]="project.mockupAccent"
                      >
                        Details
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </article>
          }
        </div>
      </div>

      <div class="flex items-center justify-center gap-1.5 mt-4 px-6 flex-wrap">
        @for (project of projects(); track project.slug; let i = $index) {
          <button
            type="button"
            class="h-1.5 rounded-full transition-all duration-200 cursor-pointer"
            [class]="activeIndex() === i ? 'w-6 bg-slate-900 dark:bg-white' : 'w-1.5 bg-slate-400/50 hover:bg-slate-600 dark:bg-white/25 dark:hover:bg-white/60'"
            [attr.aria-label]="'Jump to ' + project.title"
            (click)="scrollToIndex(i)"
          ></button>
        }
      </div>
    </div>
  `,
})
export class ProjectsCarousel {
  readonly projects = input.required<ProjectEntry[]>();
  readonly reducedMotion = input<boolean>(false);
  readonly selectProject = output<ProjectEntry>();

  protected readonly activeIndex = signal(0);
  private readonly trackRef = viewChild.required<ElementRef<HTMLDivElement>>('track');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly scrollOffset = signal(0);
  private dragging = false;
  private dragStartX = 0;
  private dragStartScroll = 0;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.onTrackScroll();
    });
  }

  protected getCardGradient(p: ProjectEntry): string {
    return `linear-gradient(135deg, ${p.gradientFrom} 0%, ${p.gradientVia} 52%, ${p.gradientTo} 100%)`;
  }

  protected getIconX(idx: number): number {
    const positions = [6, 42, 16, 54];
    return positions[idx % positions.length];
  }

  protected getIconY(idx: number): number {
    const positions = [4, 24, 58, 66];
    return positions[idx % positions.length];
  }

  protected getIconRotation(idx: number): string {
    const angles = [-8, 10, -5, 12];
    return `rotate(${angles[idx % angles.length]}deg)`;
  }

  protected getCardTransform(index: number): string {
    if (this.reducedMotion()) return 'none';
    const delta = index - this.scrollOffset();
    const clamped = Math.max(-2.2, Math.min(2.2, delta));
    const rotateY = -clamped * 7.5;
    const translateZ = -Math.abs(clamped) * 34;
    const translateY = Math.abs(clamped) * 6;
    return `translate3d(0, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg)`;
  }

  protected onTrackScroll(): void {
    const el = this.trackRef().nativeElement;
    const step = this.getCardStep(el);
    if (step <= 0) return;
    const raw = el.scrollLeft / step;
    this.scrollOffset.set(raw);
    const rounded = Math.max(0, Math.min(this.projects().length - 1, Math.round(raw)));
    if (rounded !== this.activeIndex()) {
      this.activeIndex.set(rounded);
    }
  }

  protected scrollByStep(dir: -1 | 1): void {
    const next = Math.max(0, Math.min(this.projects().length - 1, this.activeIndex() + dir));
    this.scrollToIndex(next);
  }

  protected scrollToIndex(index: number): void {
    const el = this.trackRef().nativeElement;
    const step = this.getCardStep(el);
    el.scrollTo({
      left: index * step,
      behavior: this.reducedMotion() ? 'auto' : 'smooth',
    });
  }

  protected onPointerDown(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest('button')) return;
    const el = this.trackRef().nativeElement;
    this.dragging = true;
    this.dragStartX = e.clientX;
    this.dragStartScroll = el.scrollLeft;
  }

  protected onPointerMove(e: PointerEvent): void {
    if (!this.dragging) return;
    const el = this.trackRef().nativeElement;
    const dx = e.clientX - this.dragStartX;
    el.scrollLeft = this.dragStartScroll - dx;
  }

  protected onPointerUp(): void {
    this.dragging = false;
  }

  protected openDetails(project: ProjectEntry): void {
    this.selectProject.emit(project);
  }

  private getCardStep(container: HTMLDivElement): number {
    const card = container.querySelector('article');
    if (!card) return 560;
    const rect = card.getBoundingClientRect();
    const gap = window.innerWidth >= 768 ? 36 : 28;
    return rect.width + gap;
  }
}
