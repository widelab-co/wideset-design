/**
 * The brands the Theming page shows (src/content/docs/theming.mdx): one primary colour
 * each, brand step 600 in both modes, and for one of them a typeface. The ramps are mixed from that
 * colour, as the Themes page mixes a custom colour.
 */
export type Brand = {
  id: string;
  label: string;
  /** Brand 600, the primary fill. Without it, Wideset's own ramps stay. */
  primary?: string;
  /** A typeface other than Inter, and the stack `--font-ws-sans` takes for it. */
  font?: { name: string; stack: string };
};

export const BRANDS: Brand[] = [
  { id: 'wideset', label: 'Wideset' },
  { id: 'harbor', label: 'Harbor', primary: '#0f766e' },
  {
    id: 'ember',
    label: 'Ember',
    primary: '#c2410c',
    font: { name: 'Poppins', stack: "'Poppins', ui-sans-serif, system-ui, sans-serif" },
  },
  { id: 'bloom', label: 'Bloom', primary: '#be185d' },
];

type Mode = 'light' | 'dark';

const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100];
/** Lighter steps mix in white, darker ones black; 600 is the colour itself. */
const MIX: Record<number, string> = {
  100: 'white 90%',
  200: 'white 80%',
  300: 'white 65%',
  400: 'white 45%',
  500: 'white 22%',
  700: 'black 18%',
  800: 'black 34%',
  900: 'black 50%',
  1000: 'black 62%',
  1100: 'black 72%',
};
/** The tints components read hold fixed colours, so a brand mixes its own: light from 600, dark from 500. */
const TINTS: Record<Mode, { from: number; alphas: number[] }> = {
  light: { from: 600, alphas: [0, 4, 8, 12, 16] },
  dark: { from: 500, alphas: [0, 8, 16, 24, 32] },
};

/** One mode's ramp and tints, as CSS variables. */
const rampOf = (primary: string, mode: Mode): [string, string][] => [
  ...STEPS.map((step): [string, string] => [
    `--ws-colors-${mode}-brand-${step}`,
    step === 600 ? primary : `color-mix(in oklab, ${primary}, ${MIX[step]})`,
  ]),
  ...TINTS[mode].alphas.map((alpha): [string, string] => [
    `--ws-colors-${mode}-brand-opacity-${TINTS[mode].from}-${alpha}`,
    `color-mix(in srgb, var(--ws-colors-${mode}-brand-${TINTS[mode].from}) ${alpha}%, transparent)`,
  ]),
];

/** A brand's primitive overrides: both ramps and their tints. */
export const brandVariables = (primary: string) =>
  Object.fromEntries([...rampOf(primary, 'light'), ...rampOf(primary, 'dark')]);

/** The stylesheet a brand is, as an app pastes it after Wideset's. */
export const brandCss = ({ primary, font }: Brand) => {
  if (!primary) return '/* Wideset as it ships: nothing to override. */';
  const lines = (mode: Mode) =>
    rampOf(primary, mode).map(([name, value]) => `  ${name}: ${value};`);
  const css = [
    ':root {',
    ...(font ? [`  --font-ws-sans: ${font.stack};`, ''] : []),
    '  /* Light: 100 is the lightest step, primary fills use 600. */',
    ...lines('light'),
    '',
    '  /* Dark reads its own ramp; without it, dark mode keeps the old brand. */',
    ...lines('dark'),
    '}',
  ].join('\n');
  return font ? `/* Load ${font.name} in your app first (400, 500 and 600). */\n${css}` : css;
};
