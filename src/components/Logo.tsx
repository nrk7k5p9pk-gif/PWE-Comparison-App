import type { SVGProps } from 'react';
import { useId } from 'react';
import { VIEWBOX } from '../brand/geometry';
import { markBody, markDefs } from '../brand/icon';

/**
 * Das Markenzeichen (Sonne über dem Atlantik, Spiegelung als Solarzellen) als Inline-SVG.
 * Gleiche Quelle wie App-Icon und Start-Animation (src/brand/).
 */
export function BrandMark(props: SVGProps<SVGSVGElement>) {
  const prefix = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
      aria-hidden="true"
      focusable="false"
      {...props}
      dangerouslySetInnerHTML={{ __html: `<defs>${markDefs(prefix)}</defs>${markBody(prefix)}` }}
    />
  );
}

/** App-Icon (Kachel) als Bild. */
export function AppIcon({ className = '' }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}favicon.svg`}
      alt=""
      className={`shrink-0 rounded-[22.5%] shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)] ${className}`}
    />
  );
}
