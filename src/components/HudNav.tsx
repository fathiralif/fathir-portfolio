import { useEffect, useState } from 'react';
import { PROFILE, type Locale } from '../data/profile';
import type { RenderBackend } from '../scene/Engine';
import { JOURNEY_MAX, getJourney, jumpToJourney, subscribeJourney } from '../scene/journey';

interface ChapterAnchor {
  readonly index: number;
  readonly code: string;
  readonly label: {
    readonly en: string;
    readonly id: string;
  };
}

const CHAPTER_ANCHORS: readonly ChapterAnchor[] = [
  { index: 0, code: '00', label: { en: 'Opening', id: 'Pembuka' } },
  { index: 1, code: '01', label: { en: 'PLN OCR', id: 'PLN OCR' } },
  { index: 2, code: '02', label: { en: 'Research', id: 'Riset' } },
  { index: 3, code: '03', label: { en: 'Zomato', id: 'Zomato' } },
  { index: 4, code: '04', label: { en: 'Credentials', id: 'Kredensial' } },
  { index: 5, code: '05', label: { en: 'Contact', id: 'Kontak' } },
];

export interface HudNavProps {
  readonly locale: Locale;
  readonly onLocaleChange: (locale: Locale) => void;
  readonly onReadPlainText: () => void;
  readonly backend: RenderBackend | null;
}

export function HudNav({
  locale,
  onLocaleChange,
  onReadPlainText,
  backend,
}: HudNavProps) {
  const [journey, setJourney] = useState<number>(() => getJourney());

  useEffect(() => subscribeJourney((value) => setJourney(value)), []);

  const activeChapter = Math.round(journey);
  const showScrollCue = journey < 0.25;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
      {/* Top chrome row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => jumpToJourney(0)}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 bg-transparent p-0 text-ink transition-opacity hover:opacity-80"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 bg-ochre"
          />
          <span className="font-display text-xl leading-none tracking-[-0.01em] sm:text-2xl">
            {PROFILE.identity.fullName}
          </span>
        </button>

        <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-5">
          <nav
            aria-label={locale === 'en' ? 'Chapter anchors' : 'Navigasi bab'}
            className="flex items-center gap-2 sm:gap-3"
          >
            {CHAPTER_ANCHORS.map((chapter) => {
              const isActive = activeChapter === chapter.index;
              return (
                <button
                  key={chapter.code}
                  type="button"
                  title={chapter.label[locale]}
                  aria-label={`${chapter.code} ${chapter.label[locale]}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => jumpToJourney(chapter.index)}
                  className={[
                    'metric-value cursor-pointer border-b pb-0.5 text-[11px] transition-colors',
                    isActive
                      ? 'border-ochre font-medium text-ink'
                      : 'border-transparent text-ink-muted hover:text-ink',
                  ].join(' ')}
                >
                  {chapter.code}
                </button>
              );
            })}
          </nav>

          <span aria-hidden="true" className="hidden h-3 w-px bg-rule-strong sm:inline-block" />

          <div
            role="group"
            aria-label={PROFILE.ui.languageLabel[locale]}
            className="inline-flex items-center gap-1.5 text-[11px]"
          >
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => onLocaleChange('en')}
              className={[
                'metric-value cursor-pointer transition-colors',
                locale === 'en' ? 'font-medium text-ink underline decoration-ochre underline-offset-4' : 'text-ink-muted hover:text-ink',
              ].join(' ')}
            >
              EN
            </button>
            <span aria-hidden="true" className="metric-value text-ink-muted">
              |
            </span>
            <button
              type="button"
              aria-pressed={locale === 'id'}
              onClick={() => onLocaleChange('id')}
              className={[
                'metric-value cursor-pointer transition-colors',
                locale === 'id' ? 'font-medium text-ink underline decoration-ochre underline-offset-4' : 'text-ink-muted hover:text-ink',
              ].join(' ')}
            >
              ID
            </button>
          </div>

          <a
            href={`https://${PROFILE.identity.handle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="metric-value text-[11px] text-ink-secondary no-underline transition-colors hover:text-ochre-ink"
          >
            GitHub ↗
          </a>
        </div>
      </div>

      {/* Bottom chrome row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
        <div className="justify-self-start">
          <button
            type="button"
            onClick={onReadPlainText}
            className="pointer-events-auto cursor-pointer border-b border-rule-strong pb-0.5 text-[11px] text-ink-secondary transition-colors hover:border-ochre hover:text-ink"
          >
            Read plain text
          </button>
        </div>

        <div
          aria-hidden={!showScrollCue}
          className={[
            'flex flex-col items-center gap-2 justify-self-center transition-opacity duration-300',
            showScrollCue ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        >
          <span className="metric-value text-[11px] text-ink-muted">
            {locale === 'en' ? 'Scroll' : 'Gulir'}
          </span>
          <span aria-hidden="true" className="block h-6 w-px bg-ochre" />
        </div>

        <div className="justify-self-end text-right">
          <p className="metric-value text-[11px] text-ink-muted">
            {journey.toFixed(2)} / {JOURNEY_MAX.toFixed(2)}
            {backend ? ` · ${backend === 'webgpu' ? 'WebGPU' : 'WebGL2'}` : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
