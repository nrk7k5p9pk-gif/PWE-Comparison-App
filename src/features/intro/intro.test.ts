import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INTRO_REVEAL_AT_MS, SPLASH_ID, SPLASH_SKIP_CLASS, introMarkup } from '../../brand/intro';
import { DURATION_MS } from '../../lib/motion';
import { INTRO_SESSION_KEY, isIntroActive, startIntro } from './intro';

const splash = () => document.getElementById(SPLASH_ID);

beforeEach(() => {
  vi.useFakeTimers();
  document.body.insertAdjacentHTML('afterbegin', introMarkup());
});

afterEach(() => {
  vi.useRealTimers();
  splash()?.remove();
  document.documentElement.classList.remove(SPLASH_SKIP_CLASS);
});

describe('Start-Animation (Steuerung)', () => {
  it('spielt einmal und entfernt sich danach', () => {
    startIntro({ reduced: false });
    expect(splash()).toHaveClass('is-playing');
    expect(isIntroActive()).toBe(true);
    expect(sessionStorage.getItem(INTRO_SESSION_KEY)).toBe('1');
    vi.advanceTimersByTime(DURATION_MS.intro + 100);
    expect(splash()).toBeNull();
    expect(isIntroActive()).toBe(false);
  });

  it('gibt die App frei, sobald das Intro ausblendet', () => {
    startIntro({ reduced: false });
    vi.advanceTimersByTime(INTRO_REVEAL_AT_MS.full);
    expect(isIntroActive()).toBe(false);
    expect(splash()).not.toBeNull();
  });

  it('reduzierte Bewegung: nur Überblenden, deutlich kürzer', () => {
    startIntro({ reduced: true });
    expect(splash()).toHaveClass('is-reduced');
    expect(splash()).not.toHaveClass('is-playing');
    vi.advanceTimersByTime(DURATION_MS.introReduced + 100);
    expect(splash()).toBeNull();
  });

  it('Antippen überspringt sofort', () => {
    startIntro({ reduced: false });
    splash()?.dispatchEvent(new Event('pointerdown'));
    expect(splash()).toHaveClass('is-skipping');
    expect(isIntroActive()).toBe(false);
    vi.advanceTimersByTime(DURATION_MS.fast + 50);
    expect(splash()).toBeNull();
  });

  it('eine Taste überspringt ebenfalls', () => {
    startIntro({ reduced: false });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    vi.advanceTimersByTime(DURATION_MS.fast + 50);
    expect(splash()).toBeNull();
  });

  it('läuft pro Sitzung nur einmal', () => {
    document.documentElement.classList.add(SPLASH_SKIP_CLASS);
    startIntro({ reduced: false });
    expect(splash()).toBeNull();
    expect(isIntroActive()).toBe(false);
  });

  it('tut nichts, wenn kein Intro im HTML steht', () => {
    splash()?.remove();
    expect(() => startIntro({ reduced: false })).not.toThrow();
    expect(isIntroActive()).toBe(false);
  });
});
