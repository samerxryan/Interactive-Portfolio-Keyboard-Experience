import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {ContactSection} from './components/contact-section';
import {KeyboardScene} from './components/keyboard-scene';
import {ProjectsCarousel} from './components/projects-carousel';
import {TechIcon} from './components/tech-icon';
import {
  PORTFOLIO_CONFIG,
  type ExperienceEntry,
  type ProjectEntry,
  type TechIconId,
  type TechKeyConfig,
} from './data/portfolio.config';

@Component({
  selector: 'app-root',
  imports: [MatIconModule, KeyboardScene, ProjectsCarousel, ContactSection, TechIcon],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-h-screen',
    '(window:keydown.escape)': 'onEscape()',
  },
})
export class App {
  protected readonly config = PORTFOLIO_CONFIG;
  protected readonly isDark = signal(true);
  protected readonly menuOpen = signal(false);
  protected readonly scrollProgress = signal(0);
  protected readonly reducedMotion = signal(false);
  protected readonly activeKey = signal<TechKeyConfig | null>(null);
  protected readonly expandedExpIndex = signal<number>(0);
  protected readonly selectedProject = signal<ProjectEntry | null>(null);

  protected readonly isKeyboardInteractive = computed(() => {
    const p = this.scrollProgress();
    return p >= 0.14 && p <= 0.4;
  });

  private readonly keyboardScene = viewChild<KeyboardScene>('kbScene');
  private readonly platformId = inject(PLATFORM_ID);
  private scrollRaf = 0;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion.set(motionQuery.matches);
      motionQuery.addEventListener('change', (e) => this.reducedMotion.set(e.matches));

      const savedTheme = window.localStorage.getItem('portfolio-theme');
      const useDark = savedTheme ? savedTheme === 'dark' : true;
      this.applyTheme(useDark);

      this.updateScrollProgress();
      window.addEventListener('scroll', this.onWindowScroll, {passive: true});
      window.addEventListener('resize', this.onWindowScroll, {passive: true});
    });
  }

  private readonly onWindowScroll = () => {
    if (this.scrollRaf) return;
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0;
      this.updateScrollProgress();
    });
  };

  private updateScrollProgress(): void {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    this.scrollProgress.set(ratio);
  }

  protected onEscape(): void {
    if (this.selectedProject()) {
      this.selectedProject.set(null);
      return;
    }
    if (this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  protected toggleTheme(): void {
    this.applyTheme(!this.isDark());
  }

  private applyTheme(dark: boolean): void {
    this.isDark.set(dark);
    if (!isPlatformBrowser(this.platformId)) return;
    document.documentElement.classList.toggle('dark', dark);
    window.localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected scrollToSection(sectionId: string): void {
    this.menuOpen.set(false);
    if (!isPlatformBrowser(this.platformId)) return;
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: this.reducedMotion() ? 'auto' : 'smooth', block: 'start'});
    }
  }

  protected onActiveKeyChange(key: TechKeyConfig | null): void {
    this.activeKey.set(key);
  }

  protected tapTechKey(key: TechKeyConfig): void {
    this.activeKey.set(key);
    this.keyboardScene()?.triggerKeyPress(key.id);
  }

  protected toggleExperience(index: number): void {
    this.expandedExpIndex.update((curr) => (curr === index ? -1 : index));
  }

  protected isExperienceExpanded(index: number): boolean {
    return this.expandedExpIndex() === index;
  }

  protected stackNameToIcon(label: string): TechIconId {
    const normalized = label.toLowerCase();
    if (normalized.includes('react')) return 'react';
    if (normalized.includes('angular')) return 'angular';
    if (normalized.includes('next')) return 'nextjs';
    if (normalized.includes('.net')) return 'dotnet';
    if (normalized.includes('typescript')) return 'ts';
    if (normalized.includes('zabbix')) return 'zabbix';
    if (normalized.includes('wazuh')) return 'wazuh';
    if (normalized.includes('glpi')) return 'glpi';
    if (normalized.includes('linux')) return 'linux';
    if (normalized.includes('windows')) return 'windows';
    if (normalized.includes('vlan') || normalized.includes('dns')) return 'network';
    if (normalized.includes('mysql') || normalized.includes('sql')) return 'mysql';
    if (normalized.includes('javascript')) return 'ts';
    return 'docker';
  }

  protected trackExperience(_index: number, entry: ExperienceEntry): string {
    return entry.assetSlot;
  }

  protected openProjectModal(project: ProjectEntry): void {
    this.selectedProject.set(project);
  }

  protected closeProjectModal(): void {
    this.selectedProject.set(null);
  }
}
