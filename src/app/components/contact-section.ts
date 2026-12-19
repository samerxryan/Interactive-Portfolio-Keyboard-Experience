import {isPlatformBrowser} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject, input, PLATFORM_ID, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import type {PortfolioConfig} from '../data/portfolio.config';

interface ContactApiResponse {
  ok?: boolean;
  summary?: string;
  error?: string;
}

@Component({
  selector: 'app-contact-section',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      [id]="copy().id"
      class="relative z-10 max-w-7xl mx-auto px-6 md:px-10 pt-24 pb-20 min-h-[82vh] flex flex-col justify-center"
      [attr.data-asset-slot]="assetSlot()"
    >
      <!-- Oversized bold centered heading matching reference -->
      <div class="text-center mb-12 md:mb-16">
        <h2
          class="display-heading font-black text-4xl sm:text-6xl lg:text-[4.6rem] leading-[0.98] tracking-tight text-slate-900 dark:text-white"
        >
          <span class="block">{{ copy().headingLine1 }}</span>
          <span class="block">{{ copy().headingLine2 }}</span>
        </h2>
      </div>

      <!-- 2-column split: left Contact Form card, right clear space for the floating 3D keyboard -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div
          class="lg:col-span-6 rounded-2xl border p-6 sm:p-8 shadow-xl bg-[var(--surface-card-strong)] border-[var(--border-hairline)]"
        >
          <h3 class="display-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
            {{ copy().formTitle }}
          </h3>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-7">
            {{ copy().introBeforeEmail }}
            <a
              [href]="'mailto:' + copy().emailAddress"
              class="font-semibold text-slate-900 dark:text-white underline underline-offset-4 decoration-slate-400 hover:decoration-sky-400"
            >
              {{ copy().emailDisplay }}
            </a>
            ·
            <a
              [href]="copy().phoneHref"
              class="font-semibold tabular-nums text-slate-900 dark:text-white hover:text-sky-400"
            >
              {{ copy().phoneDisplay }}
            </a>
            {{ copy().introAfterEmail }}
          </p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  for="contact-name"
                  class="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2"
                >
                  {{ copy().nameLabel }}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  formControlName="fullName"
                  autocomplete="name"
                  [placeholder]="copy().namePlaceholder"
                  class="w-full h-11 px-3.5 rounded-lg text-sm border bg-[var(--surface-input)] border-[var(--border-subtle)] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                @if (submitted() && form.controls.fullName.invalid) {
                  <p class="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    Enter your name (at least 2 characters).
                  </p>
                }
              </div>

              <div>
                <label
                  for="contact-email"
                  class="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2"
                >
                  {{ copy().emailLabel }}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                  [placeholder]="copy().emailPlaceholder"
                  class="w-full h-11 px-3.5 rounded-lg text-sm border bg-[var(--surface-input)] border-[var(--border-subtle)] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                @if (submitted() && form.controls.email.invalid) {
                  <p class="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    Enter a valid email address.
                  </p>
                }
              </div>
            </div>

            <div>
              <label
                for="contact-message"
                class="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2"
              >
                {{ copy().messageLabel }}
              </label>
              <textarea
                id="contact-message"
                rows="4"
                formControlName="message"
                [placeholder]="copy().messagePlaceholder"
                class="w-full px-3.5 py-3 rounded-lg text-sm border bg-[var(--surface-input)] border-[var(--border-subtle)] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 resize-y min-h-[116px]"
              ></textarea>
              @if (submitted() && form.controls.message.invalid) {
                <p class="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  Write at least 10 characters about your project.
                </p>
              }
            </div>

            <p class="text-xs text-slate-600 dark:text-slate-400">
              {{ copy().privacyNote }}
            </p>

            @if (status() === 'success') {
              <div
                role="status"
                class="flex flex-col gap-3 rounded-lg border px-4 py-3 text-sm bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              >
                <div class="flex items-center gap-2">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] shrink-0">check_circle</mat-icon>
                  <span>{{ feedback() }}</span>
                </div>
                @if (mailtoFallback()) {
                  <a
                    [href]="mailtoFallback()"
                    class="inline-flex items-center justify-center gap-2 self-start h-9 px-3.5 rounded-lg border border-emerald-500/40 font-semibold text-xs text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/15 transition-colors"
                  >
                    <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">mail</mat-icon>
                    <span>Open in Email App</span>
                  </a>
                }
              </div>
            }

            @if (status() === 'error') {
              <div
                role="alert"
                class="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px] shrink-0">error_outline</mat-icon>
                <span>{{ feedback() }}</span>
              </div>
            }

            <button
              type="submit"
              [disabled]="status() === 'submitting'"
              class="w-full h-12 rounded-lg border font-semibold text-sm flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed bg-[var(--surface-btn-ghost)] hover:bg-[var(--surface-btn-ghost-hover)] border-[var(--border-hairline)] text-slate-900 dark:text-white"
            >
              <span>{{ status() === 'submitting' ? copy().submittingLabel : copy().submitLabel }}</span>
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_right</mat-icon>
            </button>
          </form>
        </div>

        <!-- Intentional unobstructed column for the rippling 3D keyboard on desktop -->
        <div class="hidden lg:block lg:col-span-6 h-[380px]" aria-hidden="true"></div>
      </div>
    </section>
  `,
})
export class ContactSection {
  readonly copy = input.required<PortfolioConfig['sections']['contact']>();
  readonly assetSlot = input<string>('contact-mark');

  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly submitted = signal(false);
  protected readonly status = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');
  protected readonly feedback = signal('');
  protected readonly mailtoFallback = signal<string | null>(null);

  protected readonly form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(160)],
    }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(2000)],
    }),
  });

  protected onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.status.set('error');
      this.feedback.set('Please check the highlighted fields before sending.');
      return;
    }

    this.status.set('submitting');
    this.feedback.set('');
    this.mailtoFallback.set(null);

    const payload = this.form.getRawValue();
    const isGitHubPages =
      isPlatformBrowser(this.platformId) && window.location.hostname.endsWith('.github.io');

    if (isGitHubPages) {
      this.activateMailtoFallback(payload);
      return;
    }

    this.http.post<ContactApiResponse>('/api/contact', payload).subscribe({
      next: (res) => {
        this.status.set('success');
        this.feedback.set(res.summary || this.copy().successMessage);
        this.form.reset();
        this.submitted.set(false);
      },
      error: (err) => {
        if (err?.status === 404 || err?.status === 405 || err?.status === 0) {
          this.activateMailtoFallback(payload);
          return;
        }
        this.status.set('error');
        const msg =
          err?.error?.error ||
          `Could not send right now. Please email ${this.copy().emailAddress} directly.`;
        this.feedback.set(msg);
      },
    });
  }

  private activateMailtoFallback(payload: {fullName: string; email: string; message: string}): void {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${payload.fullName}`);
    const body = encodeURIComponent(
      `Name: ${payload.fullName}\nEmail: ${payload.email}\n\n${payload.message}`,
    );
    this.mailtoFallback.set(`mailto:${this.copy().emailAddress}?subject=${subject}&body=${body}`);
    this.status.set('success');
    this.feedback.set(
      `Your message draft is ready. Click below to send it directly to ${this.copy().emailAddress}.`,
    );
    this.form.reset();
    this.submitted.set(false);
  }
}
