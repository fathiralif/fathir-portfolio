export const JOURNEY_MIN = 0;
export const JOURNEY_MAX = 5;
export const CHAPTER_COUNT = 5;

export type JourneyListener = (journey: number, target: number) => void;

const DAMPING_LAMBDA = 7.5;
const EPSILON = 1e-4;
const WHEEL_SENSITIVITY = 0.0014;
const TOUCH_SENSITIVITY = 0.0032;

let currentJourney = 0;
let targetJourney = 0;
let scrollAttached = false;

const listeners = new Set<JourneyListener>();

function clampJourney(value: number): number {
  if (!Number.isFinite(value)) return JOURNEY_MIN;
  return Math.min(JOURNEY_MAX, Math.max(JOURNEY_MIN, value));
}

function getMaxScroll(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener(currentJourney, targetJourney);
  }
}

function syncTargetFromScroll(): void {
  const maxScroll = getMaxScroll();
  if (maxScroll <= 0) return;
  const ratio = window.scrollY / maxScroll;
  targetJourney = clampJourney(ratio * JOURNEY_MAX);
}

export function getJourney(): number {
  return currentJourney;
}

export function getTargetJourney(): number {
  return targetJourney;
}

export function setTargetJourney(target: number): void {
  const next = clampJourney(target);
  if (Math.abs(next - targetJourney) < EPSILON) return;
  targetJourney = next;
  notifyListeners();
}

export function subscribeJourney(listener: JourneyListener): () => void {
  listeners.add(listener);
  listener(currentJourney, targetJourney);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Advances the damped float toward targetJourney using frame-rate independent
 * exponential smoothing. Returns the updated journey value in [0.0, 5.0].
 */
export function stepJourney(dtSeconds: number): number {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.1);
  const diff = targetJourney - currentJourney;

  if (Math.abs(diff) <= EPSILON || prefersReducedMotion()) {
    if (currentJourney !== targetJourney) {
      currentJourney = targetJourney;
      notifyListeners();
    }
    return currentJourney;
  }

  const alpha = 1 - Math.exp(-DAMPING_LAMBDA * dt);
  currentJourney = clampJourney(currentJourney + diff * alpha);

  if (Math.abs(targetJourney - currentJourney) <= EPSILON) {
    currentJourney = targetJourney;
  }

  notifyListeners();
  return currentJourney;
}

/**
 * Programmatically scrubs to any chapter or fractional position in [0.0, 5.0].
 * Uses native scroll position when a scrollable spacer exists so the scrollbar
 * stays synchronized without any locked chapter state.
 */
export function jumpToJourney(target: number, instant = false): void {
  const clamped = clampJourney(target);
  targetJourney = clamped;

  if (typeof window !== 'undefined') {
    const maxScroll = getMaxScroll();
    if (maxScroll > 0) {
      const top = (clamped / JOURNEY_MAX) * maxScroll;
      window.scrollTo({
        top,
        behavior: instant || prefersReducedMotion() ? 'instant' : 'smooth',
      });
    }
  }

  if (instant || prefersReducedMotion()) {
    currentJourney = clamped;
  }

  notifyListeners();
}

/**
 * Binds scroll position (plus wheel/touch fallback when no scroll spacer is
 * active) to targetJourney. Scrolling upward always rewinds smoothly.
 */
export function attachJourneyScroll(): () => void {
  if (typeof window === 'undefined' || scrollAttached) {
    return () => undefined;
  }

  scrollAttached = true;
  let lastTouchY: number | null = null;

  const onScroll = () => {
    syncTargetFromScroll();
    notifyListeners();
  };

  const onResize = () => {
    syncTargetFromScroll();
    notifyListeners();
  };

  // Used only when no vertical scroll overflow exists (e.g., locked viewport tests).
  const onWheel = (event: WheelEvent) => {
    if (getMaxScroll() > 0) return;
    targetJourney = clampJourney(targetJourney + event.deltaY * WHEEL_SENSITIVITY);
    notifyListeners();
  };

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    lastTouchY = touch ? touch.clientY : null;
  };

  const onTouchMove = (event: TouchEvent) => {
    if (getMaxScroll() > 0) return;
    const touch = event.touches[0];
    if (!touch || lastTouchY === null) return;
    const deltaY = lastTouchY - touch.clientY;
    lastTouchY = touch.clientY;
    targetJourney = clampJourney(targetJourney + deltaY * TOUCH_SENSITIVITY);
    notifyListeners();
  };

  const onTouchEnd = () => {
    lastTouchY = null;
  };

  syncTargetFromScroll();
  if (prefersReducedMotion()) {
    currentJourney = targetJourney;
  }
  notifyListeners();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });

  return () => {
    scrollAttached = false;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
  };
}
