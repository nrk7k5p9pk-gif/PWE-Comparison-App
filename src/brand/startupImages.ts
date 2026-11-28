/**
 * Startbilder (apple-touch-startup-image) für die PWA: zeigen exakt die erste Szene des Intros.
 * Gerätegrößen in Punkten (CSS-px) im Hochformat und Pixeldichte.
 * Erzeugt mit `npm run brand` (scripts/generate-brand-assets.ts).
 */
export interface StartupDevice {
  name: string;
  width: number;
  height: number;
  dpr: number;
}

export const STARTUP_DEVICES: readonly StartupDevice[] = [
  // iPad
  { name: 'ipad-mini', width: 744, height: 1133, dpr: 2 },
  { name: 'ipad-9-7', width: 768, height: 1024, dpr: 2 },
  { name: 'ipad-10-2', width: 810, height: 1080, dpr: 2 },
  { name: 'ipad-10-9', width: 820, height: 1180, dpr: 2 },
  { name: 'ipad-10-5', width: 834, height: 1112, dpr: 2 },
  { name: 'ipad-pro-11', width: 834, height: 1194, dpr: 2 },
  { name: 'ipad-pro-11-m4', width: 834, height: 1210, dpr: 2 },
  { name: 'ipad-pro-12-9', width: 1024, height: 1366, dpr: 2 },
  { name: 'ipad-13', width: 1032, height: 1376, dpr: 2 },
  // iPhone
  { name: 'iphone-se', width: 375, height: 667, dpr: 2 },
  { name: 'iphone-x', width: 375, height: 812, dpr: 3 },
  { name: 'iphone-12', width: 390, height: 844, dpr: 3 },
  { name: 'iphone-14-pro', width: 393, height: 852, dpr: 3 },
  { name: 'iphone-16-pro', width: 402, height: 874, dpr: 3 },
  { name: 'iphone-xr', width: 414, height: 896, dpr: 2 },
  { name: 'iphone-xs-max', width: 414, height: 896, dpr: 3 },
  { name: 'iphone-air', width: 420, height: 912, dpr: 3 },
  { name: 'iphone-12-pro-max', width: 428, height: 926, dpr: 3 },
  { name: 'iphone-14-pro-max', width: 430, height: 932, dpr: 3 },
  { name: 'iphone-16-pro-max', width: 440, height: 956, dpr: 3 },
];

export type Orientation = 'portrait' | 'landscape';
export type Scheme = 'light' | 'dark';

export interface StartupImage {
  file: string;
  device: StartupDevice;
  orientation: Orientation;
  scheme: Scheme;
  /** Größe des Bildes in Pixeln. */
  pixelWidth: number;
  pixelHeight: number;
  /** Viewport in Punkten. */
  viewportWidth: number;
  viewportHeight: number;
  media: string;
}

export function startupImages(): StartupImage[] {
  const result: StartupImage[] = [];
  for (const device of STARTUP_DEVICES) {
    for (const orientation of ['portrait', 'landscape'] as const) {
      for (const scheme of ['light', 'dark'] as const) {
        const portrait = orientation === 'portrait';
        const vw = portrait ? device.width : device.height;
        const vh = portrait ? device.height : device.width;
        result.push({
          file: `splash/${device.name}-${orientation}-${scheme}.jpg`,
          device,
          orientation,
          scheme,
          pixelWidth: vw * device.dpr,
          pixelHeight: vh * device.dpr,
          viewportWidth: vw,
          viewportHeight: vh,
          media:
            `(device-width: ${device.width}px) and (device-height: ${device.height}px)` +
            ` and (-webkit-device-pixel-ratio: ${device.dpr}) and (orientation: ${orientation})` +
            ` and (prefers-color-scheme: ${scheme})`,
        });
      }
    }
  }
  return result;
}

/** <link>-Tags für index.html. */
export function startupImageLinks(base: string): string {
  return startupImages()
    .map(
      (img) =>
        `<link rel="apple-touch-startup-image" media="${img.media}" href="${base}${img.file}">`,
    )
    .join('\n    ');
}
