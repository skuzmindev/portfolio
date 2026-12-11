import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * The hero's line drawing: one trace runs computer → chip → gear → Bloch
 * sphere, the order the About section tells it in. Two layouts share the
 * motifs: `HeroCircuit` frames the hero from the side margins at xl, and
 * `HeroCircuitStrip` sets them in a row under the copy below that.
 */

/* Between --border and --foreground: clearly visible, still quieter than text. */
const INK = 'color-mix(in oklch, var(--border) 70%, var(--foreground))';
/* The wide layout's long runs frame the hero, so they sit a step lighter. */
const INK_SOFT = 'color-mix(in oklch, var(--border) 85%, var(--foreground))';

/** Each group draws on in turn; see `.circuit-draw` in globals.css. */
const at = (delay: number, dur: number) =>
  ({ '--delay': `${delay}s`, '--dur': `${dur}s` }) as CSSProperties;

/** Order and timing of the draw-on, shared by both layouts. */
const T = {
  computer: at(0, 0.35),
  trace1: at(0.25, 0.4),
  chip: at(0.6, 0.3),
  trace2: at(0.85, 0.12),
  gear: at(0.95, 0.3),
  trace3: at(1.2, 0.35),
  sphere: at(1.5, 0.35),
};

/*
 * Motifs are drawn around their own centre (0, 0); the `.circuit-draw` group
 * that holds each one carries the translate, so its shapes stay direct children
 * for the CSS selector.
 */

function Computer() {
  return (
    <>
      <rect pathLength={1} x={-50} y={-40} width={100} height={66} rx={6} />
      <rect pathLength={1} x={-43} y={-33} width={86} height={46} rx={2} />
      <path pathLength={1} d="M -35 -23 l 6 5 l -6 5 M -24 -13 h 9" />
      <path pathLength={1} d="M -35 -4 h 30 M -35 3 h 18" />
      <path pathLength={1} d="M -8 26 l -4 14 M 8 26 l 4 14 M -24 40 h 48" />
    </>
  );
}

function Chip() {
  const pins = [-20, -10, 0, 10, 20]
    .map(p => `M ${p} -42 v 10 M ${p} 32 v 10 M -42 ${p} h 10 M 32 ${p} h 10`)
    .join(' ');
  return (
    <>
      <rect pathLength={1} x={-32} y={-32} width={64} height={64} rx={4} />
      <rect pathLength={1} x={-16} y={-16} width={32} height={32} rx={2} />
      <path pathLength={1} d={pins} />
      <circle
        className="circuit-fade"
        cx={-24}
        cy={-24}
        r={2}
        fill={INK}
        stroke="none"
      />
    </>
  );
}

const GEAR = { teeth: 10, tip: 40, root: 33 };

/** Toothed outline with a tooth centred straight up (and, at 10 teeth, down). */
function gearPath({ teeth, tip, root }: typeof GEAR) {
  const pt = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  };
  const step = 360 / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = -90 + i * step;
    d += `${i ? 'L' : 'M'} ${pt(root, a - 11)} L ${pt(tip, a - 6)} L ${pt(tip, a + 6)} L ${pt(root, a + 11)} `;
    d += `A ${root} ${root} 0 0 1 ${pt(root, a + step - 11)} `;
  }
  return `${d}Z`;
}

function Gear() {
  return (
    <>
      {/* Filled so the wide layout's drop line can run up behind it. */}
      <path pathLength={1} d={gearPath(GEAR)} fill="var(--background)" />
      <circle pathLength={1} r={13} />
      <circle pathLength={1} r={4} />
    </>
  );
}

function BlochSphere() {
  const label = {
    fill: INK,
    stroke: 'none',
    fontSize: 10,
    className: 'font-mono',
  };
  return (
    <>
      <circle pathLength={1} r={44} />
      <path pathLength={1} d="M -44 0 A 44 12 0 0 0 44 0" />
      <path pathLength={1} d="M 0 0 L 26 -32" />
      <path
        className="circuit-fade"
        strokeDasharray="2 3"
        d="M -44 0 A 44 12 0 0 1 44 0 M 0 -44 V 44 M 26 -32 V 9.7 L 0 0"
      />
      <circle
        className="circuit-fade"
        cx={26}
        cy={-32}
        r={2.5}
        fill={INK}
        stroke="none"
      />
      <text x={8} y={-48} {...label}>
        |0⟩
      </text>
      <text x={8} y={58} {...label}>
        |1⟩
      </text>
    </>
  );
}

function Via({ x, y }: { x: number; y: number }) {
  return (
    <circle
      className="circuit-fade"
      cx={x}
      cy={y}
      r={3}
      fill="var(--background)"
    />
  );
}

/** Places a motif at (x, y) and staggers its draw-on. */
function Part({
  x,
  y,
  style,
  children,
}: {
  x: number;
  y: number;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <g
      className="circuit-draw"
      transform={`translate(${x} ${y})`}
      style={style}
    >
      {children}
    </g>
  );
}

const svgProps = {
  'aria-hidden': true,
  fill: 'none',
  stroke: INK,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/*
 * Coordinates are hero-box pixels: x = 0 is the content's left edge, 976 its
 * right (max-w-5xl less padding), so the motifs sit in the side margins and the
 * trace in the empty bands above and below the copy. That box is fixed from lg
 * up, but the margins are only wide enough (152px) from xl, hence `xl:block`.
 *
 * Two SVGs so the drawing follows the hero's height: the top one is pinned to
 * the hero's top, the bottom run and sphere to its bottom. The bottom trace
 * starts with a long drop that runs up behind the (filled) gear, so the two
 * meet for any hero height from ~440px to ~630px — re-check outside that.
 * Each needs a fixed viewBox: Chrome ignores pathLength dashes without one.
 */
const wide = 'pointer-events-none absolute -left-38 -z-10 hidden xl:block';

export function HeroCircuit() {
  return (
    <>
      {/* First, so the top SVG's filled gear paints over its drop line. */}
      <svg
        {...svgProps}
        width={1280}
        height={260}
        viewBox="-152 0 1280 260"
        strokeWidth={1.25}
        stroke={INK_SOFT}
        className={cn(wide, 'bottom-0')}
      >
        <g className="circuit-draw" style={T.trace3}>
          <path
            pathLength={1}
            d="M 1064 0 V 220 L 1048 236 H 340 L 324 252 H -72 L -88 236 V 160"
          />
          <Via x={520} y={236} />
        </g>
        <Part x={-88} y={116} style={T.sphere}>
          <BlochSphere />
        </Part>
      </svg>
      <svg
        {...svgProps}
        width={1280}
        height={380}
        viewBox="-152 0 1280 380"
        strokeWidth={1.25}
        stroke={INK_SOFT}
        className={cn(wide, 'top-0')}
      >
        <Part x={-88} y={150} style={T.computer}>
          <Computer />
        </Part>
        <g className="circuit-draw" style={T.trace1}>
          <path
            pathLength={1}
            d="M -88 110 V 56 L -72 40 H 600 L 616 56 H 1048 L 1064 72 V 98"
          />
          <Via x={820} y={56} />
        </g>
        <Part x={1064} y={140} style={T.chip}>
          <Chip />
        </Part>
        <g className="circuit-draw" style={T.trace2}>
          <path pathLength={1} d="M 1064 182 V 290" />
        </g>
        <Part x={1064} y={330} style={T.gear}>
          <Gear />
        </Part>
      </svg>
    </>
  );
}

/*
 * Below xl there are no margins to draw in, so the same four motifs sit in a
 * row under the copy. Scales to the column; the heavier stroke keeps it near
 * 1.25px at the usual widths.
 */
export function HeroCircuitStrip({ className }: { className?: string }) {
  return (
    <svg
      {...svgProps}
      viewBox="0 0 624 124"
      strokeWidth={2}
      className={cn(
        'pointer-events-none h-auto w-full max-w-[26rem]',
        className
      )}
    >
      <Part x={60} y={62} style={T.computer}>
        <Computer />
      </Part>
      <g className="circuit-draw" style={T.trace1}>
        <path pathLength={1} d="M 110 62 H 188" />
      </g>
      <Part x={230} y={62} style={T.chip}>
        <Chip />
      </Part>
      <g className="circuit-draw" style={T.trace2}>
        <path pathLength={1} d="M 272 62 H 367" />
        <Via x={320} y={62} />
      </g>
      <Part x={400} y={62} style={T.gear}>
        <Gear />
      </Part>
      <g className="circuit-draw" style={T.trace3}>
        <path pathLength={1} d="M 433 62 H 526" />
      </g>
      <Part x={570} y={62} style={T.sphere}>
        <BlochSphere />
      </Part>
    </svg>
  );
}
