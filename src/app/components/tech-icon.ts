import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import type {TechIconId} from '../data/portfolio.config';

@Component({
  selector: 'app-tech-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center justify-center shrink-0 select-none"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [attr.aria-label]="name() || id()"
    >
      @switch (id()) {
        @case ('aws') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#f59e0b" />
            <text x="16" y="18" text-anchor="middle" font-size="9.5" font-weight="900" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif">aws</text>
            <path d="M8 22q8 5 16 0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
          </svg>
        }
        @case ('azure') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#0284c7" />
            <path d="M14 7h5l7 18h-6l-2.5-7L14 25H7z" fill="#ffffff" />
          </svg>
        }
        @case ('openstack') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#e11d48" />
            <rect x="6" y="7" width="20" height="5" rx="1.5" fill="#fff" />
            <rect x="6" y="13.5" width="5" height="5" rx="1" fill="#fff" />
            <rect x="21" y="13.5" width="5" height="5" rx="1" fill="#fff" />
            <rect x="6" y="20" width="20" height="5" rx="1.5" fill="#fff" />
          </svg>
        }
        @case ('terraform') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#7b42bc" />
            <polygon points="7,6 13,9 13,15 7,12" fill="#fff" />
            <polygon points="14,10 20,13 20,19 14,16" fill="#fff" />
            <polygon points="14,17 20,20 20,26 14,23" fill="#fff" />
            <polygon points="21,13 27,10 27,16 21,19" fill="#fff" />
          </svg>
        }
        @case ('kubernetes') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#326ce5" />
            <circle cx="16" cy="16" r="8" fill="none" stroke="#fff" stroke-width="2" />
            <circle cx="16" cy="16" r="2.5" fill="#fff" />
            <path d="M16 6v20M7 12l18 8M7 20l18-8" stroke="#fff" stroke-width="1.6" />
          </svg>
        }
        @case ('docker') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#0ea5e9" />
            <rect x="9" y="11" width="3.5" height="3" fill="#fff" />
            <rect x="13.5" y="11" width="3.5" height="3" fill="#fff" />
            <rect x="18" y="11" width="3.5" height="3" fill="#fff" />
            <path d="M6 16h20c-1 6-6 9-12 9s-8-4-8-9z" fill="#fff" />
          </svg>
        }
        @case ('gitlab') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#e24329" />
            <polygon points="16,25 6,18 9,8 12.5,15 19.5,15 23,8 26,18" fill="#fff" />
          </svg>
        }
        @case ('grafana') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#f46800" />
            <circle cx="16" cy="17" r="7" fill="none" stroke="#fff" stroke-width="2.2" />
            <circle cx="16" cy="17" r="2.5" fill="#fff" />
          </svg>
        }
        @case ('zabbix') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#c81e1e" />
            <text x="16" y="22.5" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Archivo, sans-serif">Z</text>
          </svg>
        }
        @case ('wazuh') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#00a9e0" />
            <text x="16" y="22" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="Archivo, sans-serif">W</text>
          </svg>
        }
        @case ('angular') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <polygon points="16,3 28,7.5 26,22.5 16,29 6,22.5 4,7.5" fill="#dd0031" />
            <text x="16" y="21.5" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="Archivo, sans-serif">A</text>
          </svg>
        }
        @case ('dotnet') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#512bd4" />
            <text x="16" y="20" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="Archivo, sans-serif">.NET</text>
          </svg>
        }
        @case ('react') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <g fill="none" stroke="#38bdf8" stroke-width="2">
              <ellipse cx="16" cy="16" rx="12" ry="4.8" />
              <ellipse cx="16" cy="16" rx="12" ry="4.8" transform="rotate(60 16 16)" />
              <ellipse cx="16" cy="16" rx="12" ry="4.8" transform="rotate(120 16 16)" />
            </g>
            <circle cx="16" cy="16" r="2.6" fill="#38bdf8" />
          </svg>
        }
        @case ('nextjs') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <circle cx="16" cy="16" r="14" fill="#111827" stroke="#f8fafc" stroke-width="1.5" />
            <path d="M11 22V10l12 14" stroke="#f8fafc" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M21 10v7" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round" />
          </svg>
        }
        @case ('ts') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#2563eb" />
            <text x="17" y="24" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="Archivo, sans-serif">TS</text>
          </svg>
        }
        @case ('linux') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#1f2126" />
            <circle cx="16" cy="11" r="4" fill="none" stroke="#fff" stroke-width="1.8" />
            <ellipse cx="16" cy="20" rx="6" ry="6.5" fill="none" stroke="#fff" stroke-width="1.8" />
          </svg>
        }
        @case ('proxmox') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#343b46" />
            <path d="M8 9l8 6 8-6M8 23l8-6 8 6" fill="none" stroke="#f97316" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        }
        @case ('windows') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#0078d4" />
            <rect x="7" y="7" width="8" height="8" rx="1" fill="#fff" />
            <rect x="17" y="7" width="8" height="8" rx="1" fill="#fff" />
            <rect x="7" y="17" width="8" height="8" rx="1" fill="#fff" />
            <rect x="17" y="17" width="8" height="8" rx="1" fill="#fff" />
          </svg>
        }
        @case ('network') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#0d9488" />
            <path d="M16 9v7l-7 7M16 16l7 7" stroke="#fff" stroke-width="2" />
            <circle cx="16" cy="9" r="2.8" fill="#fff" />
            <circle cx="9" cy="23" r="2.8" fill="#fff" />
            <circle cx="23" cy="23" r="2.8" fill="#fff" />
          </svg>
        }
        @case ('mysql') {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#00758f" />
            <ellipse cx="16" cy="10" rx="8" ry="3" fill="none" stroke="#fff" stroke-width="1.8" />
            <path d="M8 10v12c0 1.7 3.6 3 8 3s8-1.3 8-3V10" fill="none" stroke="#fff" stroke-width="1.8" />
            <path d="M8 16c0 1.7 3.6 3 8 3s8-1.3 8-3" fill="none" stroke="#fff" stroke-width="1.6" />
          </svg>
        }
        @default {
          <svg viewBox="0 0 32 32" class="w-full h-full">
            <rect width="32" height="32" rx="6" fill="#1e293b" stroke="rgba(255,255,255,0.25)" />
            <text x="16" y="20" text-anchor="middle" font-size="9" font-weight="800" fill="#f8fafc" font-family="Archivo, sans-serif">
              {{ id().slice(0, 3).toUpperCase() }}
            </text>
          </svg>
        }
      }
    </span>
  `,
})
export class TechIcon {
  readonly id = input.required<TechIconId>();
  readonly name = input<string>('');
  readonly size = input<number>(20);
}
