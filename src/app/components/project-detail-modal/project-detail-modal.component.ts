import {
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  HostListener,
  PLATFORM_ID,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project } from '../../core/models/portfolio.models';
import { PortfolioService } from '../../core/services/portfolio.service';

@Component({
  selector: 'app-project-detail-modal',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (project(); as p) {
      <div
        class="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-hidden"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="p.title + ' Details'"
      >
        <!-- Backdrop with full-viewport click to close -->
        <div
          class="absolute inset-0 bg-slate-950/85 backdrop-blur-xl animate-backdrop-fade cursor-pointer"
          (click)="closeModal()"
          aria-hidden="true"
        ></div>

        <!-- Modal Card Container -->
        <div
          class="relative w-full max-w-5xl my-auto bg-[#070c24] border border-white/10 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col z-10 animate-modal-pop"
          (click)="$event.stopPropagation()"
        >
          <!-- Modal Header Bar -->
          <div
            class="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 bg-[#05091d] flex-shrink-0 z-20"
          >
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
              <div>
                <h3 class="text-base sm:text-lg font-bold text-white font-mono leading-tight">
                  {{ p.title }}
                </h3>
                <span class="text-xs text-slate-400 font-mono">{{ p.platform }}</span>
              </div>
            </div>

            <button
              type="button"
              (click)="closeModal()"
              class="w-10 h-10 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 active:scale-95 flex items-center justify-center transition-all border border-white/10 cursor-pointer shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close dialog (Escape)"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Scrollable Content -->
          <div class="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1 overscroll-contain">
            <!-- Hero Banner: Title, Subtitle & Stat Pills -->
            <div class="space-y-4">
              <div class="flex flex-wrap items-center gap-2">
                <span class="dotr-pill-badge !text-xs !py-1 !px-3">{{ p.category }}</span>
                <span
                  class="text-xs px-3 py-1 rounded-full bg-blue-600/10 text-blue-300 border border-blue-500/20 font-mono"
                >
                  {{ p.architecture }}
                </span>
              </div>

              <h2 class="text-2xl sm:text-3xl font-bold text-white">{{ p.subtitle }}</h2>
              <p class="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
                {{ p.description }}
              </p>

              <!-- Stats Row -->
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                @for (stat of p.stats; track stat.label) {
                  <div class="p-3.5 rounded-2xl bg-slate-900/80 border border-white/5">
                    <div class="text-[11px] font-mono uppercase text-slate-400">
                      {{ stat.label }}
                    </div>
                    <div class="text-sm sm:text-base font-bold text-white font-mono mt-0.5">
                      {{ stat.value }}
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Screenshot Gallery Carousel -->
            @if (p.screenshots.length > 0) {
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <h4
                    class="text-xs font-mono uppercase text-slate-300 tracking-wider flex items-center gap-2"
                  >
                    <span>📸</span> Production Interface Screenshots
                  </h4>
                  <div class="text-xs font-mono text-blue-400">
                    {{ activeScreenshotIndex() + 1 }} / {{ p.screenshots.length }}
                  </div>
                </div>

                <!-- Active Image in Phone Frame -->
                <div
                  class="relative rounded-2xl bg-slate-950 border border-white/10 p-4 sm:p-8 flex items-center justify-center overflow-hidden min-h-[350px]"
                >
                  <div
                    class="max-w-xs sm:max-w-sm rounded-[32px] overflow-hidden border-[5px] border-slate-800 shadow-2xl relative bg-black"
                  >
                    <div class="w-16 h-2.5 bg-slate-900 rounded-b-lg mx-auto mb-1"></div>
                    <img
                      [src]="p.screenshots[activeScreenshotIndex()].url"
                      [alt]="p.screenshots[activeScreenshotIndex()].caption"
                      class="w-full h-auto object-contain max-h-[500px] rounded-[24px]"
                    />
                  </div>

                  <!-- Controls -->
                  @if (p.screenshots.length > 1) {
                    <button
                      type="button"
                      (click)="prevScreenshot()"
                      class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/90 border border-white/10 text-white flex items-center justify-center hover:bg-blue-600 transition-colors"
                      aria-label="Previous Screenshot"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      (click)="nextScreenshot()"
                      class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/90 border border-white/10 text-white flex items-center justify-center hover:bg-blue-600 transition-colors"
                      aria-label="Next Screenshot"
                    >
                      &rarr;
                    </button>
                  }
                </div>

                <!-- Caption -->
                <p class="text-center text-xs font-mono text-slate-400">
                  {{ p.screenshots[activeScreenshotIndex()].caption }}
                </p>

                <!-- Thumbnail Ribbon -->
                <div class="flex items-center gap-2 overflow-x-auto pb-2">
                  @for (ss of p.screenshots; track ss.url; let idx = $index) {
                    <button
                      type="button"
                      (click)="activeScreenshotIndex.set(idx)"
                      class="flex-shrink-0 w-16 h-24 rounded-lg overflow-hidden border-2 transition-all"
                      [class.border-blue-500]="activeScreenshotIndex() === idx"
                      [class.border-transparent]="activeScreenshotIndex() !== idx"
                      [class.opacity-50]="activeScreenshotIndex() !== idx"
                    >
                      <img [src]="ss.url" [alt]="ss.caption" class="w-full h-full object-cover" />
                    </button>
                  }
                </div>
              </div>
            }

            <!-- Deep Dive Breakdown -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10">
              <!-- Features -->
              <div class="space-y-3">
                <h4 class="text-xs font-mono uppercase text-blue-400 font-semibold tracking-wider">
                  Key Features
                </h4>
                <ul class="space-y-2">
                  @for (feature of p.keyFeatures; track feature) {
                    <li class="flex items-start gap-2 text-xs sm:text-sm text-slate-300">
                      <span class="text-blue-400 mt-0.5">›</span>
                      <span>{{ feature }}</span>
                    </li>
                  }
                </ul>
              </div>

              <!-- Contribution -->
              <div class="space-y-3">
                <h4 class="text-xs font-mono uppercase text-slate-400 font-semibold tracking-wider">
                  Engineering Contribution
                </h4>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {{ p.myContribution }}
                </p>
                <div class="pt-2">
                  <div class="text-[11px] font-mono text-slate-400 uppercase mb-2">
                    Technologies:
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    @for (tag of p.tags; track tag) {
                      <span
                        class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-white/10"
                      >
                        {{ tag }}
                      </span>
                    }
                  </div>
                </div>
              </div>
            </div>

            <!-- Challenges & Solutions -->
            <div
              class="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 rounded-2xl bg-slate-950/70 border border-white/5"
            >
              <div>
                <div class="text-xs font-mono uppercase text-slate-400 font-semibold mb-1">
                  The Challenge
                </div>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">{{ p.challenges }}</p>
              </div>

              <div>
                <div class="text-xs font-mono uppercase text-blue-400 font-semibold mb-1">
                  The Architectural Solution
                </div>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">{{ p.solution }}</p>
              </div>
            </div>
          </div>

          <!-- Modal Footer CTA -->
          <div
            class="px-5 sm:px-6 py-3.5 sm:py-4 bg-[#05091d] border-t border-white/10 flex items-center justify-between flex-shrink-0"
          >
            <a
              [routerLink]="['/projects', p.id]"
              (click)="closeModal()"
              class="text-xs font-mono text-blue-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Open Dedicated Page</span>
              <span>&rarr;</span>
            </a>
            <button
              type="button"
              (click)="closeModal()"
              class="dotr-btn-secondary !py-2 !px-4 !text-xs cursor-pointer hover:bg-slate-800 transition-colors"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .animate-backdrop-fade {
        animation: backdropFade 0.2s ease-out forwards;
      }

      .animate-modal-pop {
        animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      @keyframes backdropFade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      @keyframes modalPop {
        from {
          opacity: 0;
          transform: scale(0.96) translateY(6px);
        }
        to {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
      }
    `,
  ],
})
export class ProjectDetailModalComponent implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  protected readonly portfolio = inject(PortfolioService);

  readonly projectInput = input<Project | null>(null, { alias: 'project' });
  readonly close = output<void>();

  readonly project = computed(() => this.projectInput() ?? this.portfolio.selectedProjectModal());
  readonly activeScreenshotIndex = signal<number>(0);

  constructor() {
    effect(() => {
      const hasProject = !!this.project();
      if (!isPlatformBrowser(this.platformId)) return;

      if (hasProject) {
        this.activeScreenshotIndex.set(0);
        this.lockScroll();
      } else {
        this.unlockScroll();
      }
    });
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.unlockScroll();
    }
  }

  @HostListener('document:keydown.escape')
  handleEscapeKey(): void {
    if (this.project()) {
      this.closeModal();
    }
  }

  closeModal(): void {
    this.portfolio.closeProjectModal();
    this.close.emit();
  }

  private lockScroll(): void {
    this.document.body.classList.add('modal-open');
    this.document.documentElement.classList.add('modal-open');
    this.document.body.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    this.document.body.classList.remove('modal-open');
    this.document.documentElement.classList.remove('modal-open');
    this.document.body.style.overflow = '';
  }

  nextScreenshot(): void {
    const p = this.project();
    if (!p || p.screenshots.length <= 1) return;
    this.activeScreenshotIndex.update((idx) => (idx + 1) % p.screenshots.length);
  }

  prevScreenshot(): void {
    const p = this.project();
    if (!p || p.screenshots.length <= 1) return;
    this.activeScreenshotIndex.update(
      (idx) => (idx - 1 + p.screenshots.length) % p.screenshots.length,
    );
  }
}
