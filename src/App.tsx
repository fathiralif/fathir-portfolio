import { useEffect, useRef, useState } from 'react';
import { HudNav } from './components/HudNav';
import { PlainTextFallback } from './components/PlainTextFallback';
import type { Locale } from './data/profile';
import { Engine, type RenderBackend } from './scene/Engine';
import { getJourney, jumpToJourney } from './scene/journey';

type ViewMode = '3d' | 'plain';

export function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const savedJourneyRef = useRef(0);
  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [locale, setLocale] = useState<Locale>('en');
  const [backend, setBackend] = useState<RenderBackend | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  const showPlainText = viewMode === 'plain' || contextFailed;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (showPlainText || !stageRef.current) return;

    // Restore prior 3D scrub position when returning from plain-text mode.
    const resumeAt = savedJourneyRef.current;
    if (resumeAt > 0) {
      jumpToJourney(resumeAt, true);
    }

    const engine = new Engine(stageRef.current, {
      onBackendReady: (activeBackend) => {
        setBackend(activeBackend);
      },
      onContextFailed: () => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        setContextFailed(true);
      },
    });

    return () => {
      engine.dispose();
    };
  }, [showPlainText]);

  const handleOpenPlainText = () => {
    savedJourneyRef.current = getJourney();
    window.scrollTo({ top: 0, behavior: 'instant' });
    setViewMode('plain');
  };

  if (showPlainText) {
    return (
      <>
        <PlainTextFallback />
        {!contextFailed && (
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className="no-print fixed bottom-5 left-5 z-40 cursor-pointer border border-rule-strong bg-highlight px-3 py-1.5 font-mono text-[11px] text-ink transition-colors hover:border-ochre hover:text-ochre-ink sm:bottom-8 sm:left-8"
          >
            {locale === 'en' ? 'Return to 3D stage' : 'Kembali ke tampilan 3D'}
          </button>
        )}
      </>
    );
  }

  return (
    <div className="relative bg-paper text-ink">
      {/* Fixed 3D viewport stage over exact #F3EFE6 paper linen */}
      <div
        ref={stageRef}
        aria-hidden="true"
        className="fixed inset-0 z-10 bg-paper"
      />

      {/* Scrollable spacer: 500vh overflow = 1 viewport height per chapter [0..5] */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 h-[600vh] w-full"
      />

      <HudNav
        locale={locale}
        onLocaleChange={setLocale}
        onReadPlainText={handleOpenPlainText}
        backend={backend}
      />
    </div>
  );
}

export default App;
