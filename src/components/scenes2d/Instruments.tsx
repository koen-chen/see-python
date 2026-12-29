import { useReducer, type ReactNode } from 'react';
import type { ChapterSceneProps as Props } from './Stage1Scenes2D';
import { label, repeat, gradient, noise } from './ShowcaseScenes2D';
import { trim } from './stage34Data';
export { label, repeat, gradient, noise, trim };
export type { Props };
export const red = '#ff705a',
  mint = '#70ffcf',
  gold = '#ffbd53',
  ice = '#9ceaff';
export const fault = (p: Props) => !!p.liveRun && !p.liveRun.ok;
export const R = (
  x: number,
  y: number,
  width: number,
  height: number,
  rx: number,
  fill: string,
  stroke?: string,
) => <rect {...{ x, y, width, height, rx, fill, stroke }} />;
export const T = (
  x: number,
  y: number,
  s: unknown,
  n: number,
  size = 15,
  color = 'white',
  a: 'middle' | 'start' | 'end' = 'middle',
) => label(x, y, trim(s, n), size, color, a);
export const bolt = (x: number, y: number) => (
  <g transform={`translate(${x} ${y}) rotate(36)`}>
    <circle r="6" fill="#071626" opacity=".4" />
    <circle r="4.5" fill="url(#chrome)" />
    <path d="M-3 0H3" stroke="#263447" strokeWidth="1.5" />
  </g>
);
export function barcode(x: number, y: number, w: number, h: number, c = '#172530') {
  return (
    <g transform={`translate(${x} ${y}) scale(${w / 100} 1)`}>
      {repeat(33, (i) => R(i * 3, 0, 0.7 + noise(i) * 1.9, h, 0, c))}
    </g>
  );
}
export function led(x: number, y: number, color: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="7" fill="#142029" />
      <circle className="pulse" r="4.5" fill={color} filter="url(#bloom)" />
      <circle r="2" fill={color} />
    </g>
  );
}
export function Canvas({
  p,
  title,
  bg,
  children,
}: {
  p: Props;
  title: string;
  bg: string[];
  children: ReactNode;
}) {
  const [replay, restart] = useReducer((x: number) => x + 1, 0);
  return (
    <div className="showcase s34" data-theme={p.themeMode}>
      <svg viewBox="0 0 540 740" key={p.animKey + '-' + replay} role="img" aria-label={title}>
        <defs>
          {gradient('sky', bg)}
          {gradient('chrome', ['#667686', '#c8d3d8', '#faffff', '#a1b1bb', '#e0ecf1', '#7e8d97'], true)}
          {gradient('brass', ['#fff2b4', '#f5b85d', '#ad6129', '#ffd987'])}
          {gradient('glass', ['#ffffff42', '#ffffff08', '#ffffff00', '#94dfff1a'])}
          <filter id="lift" x="-40%" y="-50%" width="180%" height="210%">
            <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#010c1b" floodOpacity=".46" />
          </filter>
          <filter id="bloom" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="dust" width="95" height="95" patternUnits="userSpaceOnUse">
            <filter id="dustFilter">
              <feTurbulence baseFrequency=".75" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="95" height="95" filter="url(#dustFilter)" opacity=".09" />
          </pattern>
        </defs>
        {R(-600, -600, 1740, 1940, 0, bg[0])}
        {R(-600, 0, 1740, 740, 0, 'url(#sky)')}
        {R(-600, 740, 1740, 600, 0, bg.at(-1)!)}
        {children}
        {R(-600, -600, 1740, 1940, 0, 'url(#dust)')}
      </svg>
      <button
        className="s34-replay"
        onClick={() => {
          if (!p.liveRun) restart();
          p.onReplay();
        }}
        title="重播动画"
        aria-label="重播动画"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12a9 9 0 1 1 9 9 9 9 0 0 1-7-3M3 4v8h8" />
        </svg>
      </button>
    </div>
  );
}
