/*
 * The hero's line drawing: one trace runs computer → chip → gear → Bloch
 * sphere, the order the About section tells it in. Two layouts share the
 * motifs: `HeroCircuit` frames the hero from the side margins at xl, and
 * `HeroCircuitStrip` sets them in a row under the copy below that.
 */

/* Between --border and --foreground: clearly visible, still quieter than text. */
export const INK = 'color-mix(in oklch, var(--border) 70%, var(--foreground))';
/* The wide layout's long runs frame the hero, so they sit a step lighter. */
export const INK_SOFT =
  'color-mix(in oklch, var(--border) 85%, var(--foreground))';

/** Each group draws on in turn; see `.circuit-draw` in globals.css. */
const at = (delay: number, dur: number) => `--delay: ${delay}s; --dur: ${dur}s`;

/** Order and timing of the draw-on, shared by both layouts. */
export const T = {
  computer: at(0, 0.35),
  trace1: at(0.25, 0.4),
  chip: at(0.6, 0.3),
  trace2: at(0.85, 0.12),
  gear: at(0.95, 0.3),
  trace3: at(1.2, 0.35),
  sphere: at(1.5, 0.35),
};

export const svgProps = {
  'aria-hidden': 'true',
  fill: 'none',
  stroke: INK,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const;

const GEAR = { teeth: 10, tip: 40, root: 33 };

/** Toothed outline with a tooth centred straight up (and, at 10 teeth, down). */
export function gearPath({ teeth, tip, root } = GEAR) {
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

export const CHIP_PINS = [-20, -10, 0, 10, 20]
  .map(p => `M ${p} -42 v 10 M ${p} 32 v 10 M -42 ${p} h 10 M 32 ${p} h 10`)
  .join(' ');
