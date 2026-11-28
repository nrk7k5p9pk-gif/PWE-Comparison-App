import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../app/usePreferences';
import { useReducedMotion } from '../../app/usePreferences';
import { EASE_IOS } from '../../lib/motion';
import type { SkyPhase, SunDay } from '../../lib/sun';
import { LAGOS, skyPhase, sunDay } from '../../lib/sun';
import { useIntroActive } from '../intro/intro';

/** Himmelsfarben je Stimmung: oben, Mitte, Horizont, Meer oben, Meer unten. */
const SKY: Record<SkyPhase, [string, string, string, string, string]> = {
  night: ['#030b18', '#0a1d3a', '#1a3762', '#081a30', '#040c18'],
  twilight: ['#141f45', '#5a3b6c', '#f08a5d', '#1b2a4c', '#0b1730'],
  low: ['#1b4b8a', '#6797c6', '#ffc68c', '#1b4a7a', '#0d2c4f'],
  day: ['#174f96', '#3f86cb', '#a6d0f1', '#185791', '#0b3460'],
};

/** Höchster Sonnenstand im Jahr in Lagos ≈ 76°; so bleibt der Sommerbogen im Bild. */
const ELEVATION_SCALE = 82;
const TICK_MS = 60_000;
/** Schmal: Höhe von Meer + Live-Zeile und Mindesthöhe des Himmelsstreifens unter dem Text. */
const NARROW_SEA = 118;
const NARROW_ARC = 150;

/** Aktueller Sonnenverlauf, minütlich aktualisiert. */
function useSunDay(): SunDay {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);
  return useMemo(() => sunDay(now, LAGOS), [now]);
}

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

interface Geometry {
  horizon: number;
  left: number;
  right: number;
  /** Punkte des Tagbogens (Anteil 0–1 → x, y). */
  points: { f: number; x: number; y: number }[];
  path: string;
}

function buildGeometry(
  day: SunDay,
  width: number,
  height: number,
  narrow: boolean,
  contentBottom: number,
): Geometry | null {
  if (!width || !height || !day.sunrise || !day.sunset) return null;
  // Schmal: Bogen unter Text und Buttons; Platz für Meer und Live-Zeile bleibt frei.
  const horizon = Math.round(narrow ? height - NARROW_SEA : height * 0.76);
  // Breit: Bogen rechts vom Text, damit Überschrift und Buttons frei stehen.
  const left = width * (narrow ? 0.06 : 0.55);
  const right = width - width * (narrow ? 0.06 : 0.04);
  const top = narrow ? contentBottom + 18 : 28;
  const rise = day.sunrise.getTime();
  const set = day.sunset.getTime();
  const span = set - rise;
  const toXY = (time: number, elevation: number) => ({
    x: left + ((time - rise) / span) * (right - left),
    y: horizon - (Math.max(elevation, -2) / ELEVATION_SCALE) * (horizon - top),
  });
  const points = day.samples
    .filter((s) => s.time.getTime() >= rise && s.time.getTime() <= set)
    .map((s) => ({ f: (s.time.getTime() - rise) / span, ...toXY(s.time.getTime(), s.elevation) }));
  points.unshift({ f: 0, x: left, y: horizon });
  points.push({ f: 1, x: right, y: horizon });
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
  return { horizon, left, right, points, path };
}

/** Position auf dem Bogen für einen Anteil des Tages (lineare Interpolation). */
function pointAt(points: Geometry['points'], f: number) {
  let prev = points[0];
  if (!prev) return { x: 0, y: 0 };
  for (const b of points) {
    if (f <= b.f) {
      const t = b.f === prev.f ? 0 : (f - prev.f) / (b.f - prev.f);
      return { x: prev.x + (b.x - prev.x) * t, y: prev.y + (b.y - prev.y) * t };
    }
    prev = b;
  }
  return { x: prev.x, y: prev.y };
}

/** Spiegelung der Sonne im Meer: Reihen von Zellen, nach unten schmaler. */
const REFLECTION_ROWS = [
  { w: 46, cols: 4 },
  { w: 32, cols: 3 },
  { w: 20, cols: 2 },
] as const;

// Feste „Sterne“ (deterministisch, damit nichts springt)
const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 7919) % 997) / 997,
  y: ((i * 104729) % 613) / 613,
  r: 0.6 + ((i * 31) % 10) / 12,
}));

interface SkyHeroProps {
  children: ReactNode;
}

/**
 * Startbild: der heutige Sonnenbogen über Lagos, live berechnet. Die Sonne wandert beim Öffnen
 * vom Aufgang bis zu ihrem aktuellen Stand – der eine große Bewegungsmoment der Startseite.
 */
export function SkyHero({ children }: SkyHeroProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const day = useSunDay();
  const reduced = useReducedMotion();
  const introActive = useIntroActive();
  const [ref, size] = useSize<HTMLElement>();
  const [contentRef, content] = useSize<HTMLDivElement>();
  const narrow = size.width > 0 && size.width < 620;
  const geo = useMemo(
    () => buildGeometry(day, size.width, size.height, narrow, content.height),
    [day, size.width, size.height, narrow, content.height],
  );

  const phase = skyPhase(day.elevationNow);
  const sunUp = day.elevationNow > -0.833;
  const [skyTop, skyMid, skyHorizon, seaTop, seaBottom] = SKY[phase];
  const horizonPct = geo ? (geo.horizon / size.height) * 100 : 76;

  // Fortschritt der Sonne auf dem Bogen (0 = Aufgang)
  const progress = useMotionValue(reduced ? day.dayProgress : 0);
  useEffect(() => {
    if (introActive) return;
    if (reduced) {
      progress.set(day.dayProgress);
      return;
    }
    const controls = animate(progress, day.dayProgress, {
      duration: 1.8,
      ease: EASE_IOS,
      delay: 0.15,
    });
    return () => controls.stop();
  }, [introActive, reduced, day.dayProgress, progress]);

  const sunX = useTransform(progress, (f) => (geo ? pointAt(geo.points, f).x : 0));
  const sunY = useTransform(progress, (f) => (geo ? pointAt(geo.points, f).y : 0));
  const trail = useTransform(progress, (f) => (geo ? Math.max(0.0001, f) : 0));

  const timeFmt = new Intl.DateTimeFormat(language, {
    timeZone: LAGOS.timeZone,
    hour: 'numeric',
    minute: '2-digit',
  });
  const caption = sunUp
    ? t('home.sunNow', { degrees: Math.round(day.elevationNow) })
    : day.now < (day.sunrise ?? day.now)
      ? t('home.sunBeforeRise', { time: day.sunrise ? timeFmt.format(day.sunrise) : '–' })
      : t('home.sunAfterSet');

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="grain relative isolate overflow-hidden rounded-[30px] text-white shadow-[var(--shadow-lift)] tablet:min-h-[460px] min-h-[560px]"
      style={{
        minHeight: narrow ? content.height + NARROW_ARC + NARROW_SEA : undefined,
        background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} ${horizonPct * 0.62}%, ${skyHorizon} ${horizonPct}%, ${seaTop} ${horizonPct}%, ${seaBottom} 100%)`,
      }}
    >
      {geo && (
        <svg
          className="absolute inset-0 -z-10 size-full"
          viewBox={`0 0 ${size.width} ${size.height}`}
          role="img"
          aria-label={t('home.skyLabel')}
        >
          <defs>
            <radialGradient id="hero-glow">
              <stop offset="0" stopColor="#ffd38a" stopOpacity="0.75" />
              <stop offset="0.35" stopColor="#ffb347" stopOpacity="0.22" />
              <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff0c2" />
              <stop offset="1" stopColor="#ffb347" />
            </linearGradient>
            <linearGradient id="hero-trail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd166" stopOpacity="0.2" />
              <stop offset="1" stopColor="#ffd166" />
            </linearGradient>
            <clipPath id="hero-above">
              <rect x="0" y="0" width={size.width} height={geo.horizon} />
            </clipPath>
            <clipPath id="hero-trail-clip">
              <motion.rect
                x={geo.left}
                y="0"
                width={geo.right - geo.left}
                height={geo.horizon + 4}
                style={{ scaleX: trail, originX: 0 }}
              />
            </clipPath>
          </defs>

          {phase === 'night' &&
            STARS.map((s, i) => (
              <circle
                key={i}
                cx={s.x * size.width}
                cy={s.y * geo.horizon * 0.85}
                r={s.r}
                fill="#fff"
                opacity={0.35 + (i % 4) * 0.12}
              />
            ))}

          {/* Ganzer Tagbogen (zart gestrichelt) und schon zurückgelegter Teil */}
          <path
            d={geo.path}
            fill="none"
            stroke="#fff"
            strokeOpacity="0.38"
            strokeWidth="1.5"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
          {sunUp && (
            <path
              d={geo.path}
              fill="none"
              stroke="url(#hero-trail)"
              strokeWidth="2.5"
              strokeLinecap="round"
              clipPath="url(#hero-trail-clip)"
            />
          )}

          {/* Klippen von Ponta da Piedade, ganz zart am rechten Horizont */}
          <path d={cliffPath(size.width, geo.horizon, narrow)} fill={seaBottom} opacity="0.55" />

          {/* Sonne */}
          {sunUp && (
            <g clipPath="url(#hero-above)">
              <motion.g style={{ x: sunX, y: sunY }}>
                <circle r={narrow ? 70 : 96} fill="url(#hero-glow)" />
                <circle r={narrow ? 15 : 19} fill="url(#hero-sun)" />
              </motion.g>
            </g>
          )}

          {/* Spiegelung im Atlantik – als Zellen, wie im Logo */}
          {sunUp && (
            <motion.g style={{ x: sunX }} opacity="0.7">
              {REFLECTION_ROWS.map(({ w, cols }, row) => {
                const gap = 3;
                const cw = (w - gap * (cols - 1)) / cols;
                return Array.from({ length: cols }, (_, c) => (
                  <rect
                    key={`${row}-${c}`}
                    x={-w / 2 + c * (cw + gap)}
                    y={geo.horizon + 8 + row * 9}
                    width={cw}
                    height={4}
                    rx={1.5}
                    fill="#ffc47a"
                    opacity={1 - row * 0.28}
                  />
                ));
              })}
            </motion.g>
          )}

          {/* Horizontlinie */}
          <line
            x1="0"
            x2={size.width}
            y1={geo.horizon}
            y2={geo.horizon}
            stroke="#fff"
            strokeOpacity="0.18"
          />
        </svg>
      )}

      <div ref={contentRef} className="tablet:p-10 relative flex flex-col p-6">
        {children}
      </div>

      {/* Live-Zeile über dem Meer */}
      <div className="tablet:px-10 absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-6 pb-5 text-[13.5px] text-white/80">
        <p className="max-w-[46ch]">{caption}</p>
        {day.sunrise && day.sunset && (
          <p className="flex gap-4 tabular-nums">
            <span>{t('home.sunrise', { time: timeFmt.format(day.sunrise) })}</span>
            <span>{t('home.sunset', { time: timeFmt.format(day.sunset) })}</span>
          </p>
        )}
      </div>
    </section>
  );
}

/** Vereinfachte Felsküste (Lagos) am rechten Rand, sitzt auf dem Horizont. */
function cliffPath(width: number, horizon: number, narrow: boolean): string {
  const s = narrow ? 0.7 : 1;
  const x0 = width - 210 * s;
  const pts: [number, number][] = [
    [x0, 0],
    [x0 + 30 * s, -6],
    [x0 + 48 * s, -5],
    [x0 + 70 * s, -16],
    [x0 + 96 * s, -18],
    [x0 + 118 * s, -12],
    [x0 + 132 * s, -24],
    [x0 + 150 * s, -27],
    [x0 + 166 * s, -20],
    [x0 + 184 * s, -31],
    [width + 2, -34],
    [width + 2, 0],
  ];
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${(horizon + y).toFixed(1)}`).join('L')}Z`;
}
