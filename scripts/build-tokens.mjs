// Generates src/theme/tokens.css from the design system's tokens.json (the source of truth).
// Run `npm run tokens` whenever the UI Designer updates design/tokens/tokens.json.
// Palette values are never emitted: components use semantic tokens only.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = resolve(packageRoot, '../../design/tokens/tokens.json');
const outputPath = resolve(packageRoot, 'src/theme/tokens.css');

const tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));

const toKebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace('.', '-').toLowerCase();
const pixels = (value) => (value === 0 ? '0' : `${value}px`);

// Flattens a nested object of plain values into [variableName, value] pairs.
// Reference to a colour token: {color.dark.background.surface} → var(--color-background-surface).
const isColourReference = (value) => typeof value === 'string' && /^\{color\.(light|dark)\./.test(value);
const colourReference = (value) => `var(--color-${value.slice(1, -1).split('.').slice(2).map(toKebab).join('-')})`;

function flatten(object, prefix) {
  return Object.entries(object).flatMap(([key, value]) => {
    const name = `${prefix}-${toKebab(key)}`;
    if (typeof value === 'object') return flatten(value, name);
    return [[name, isColourReference(value) ? colourReference(value) : value]];
  });
}

// Component values that point at a radius or shadow name ("md") become references to those variables.
// They are written in both theme blocks so var() resolves against the theme of the element that sets data-theme.
// Nested groups (e.g. plateInput.cell) recurse; lists, letter maps and descriptive strings are left to the components.
function componentVariables(componentName, values, mode, prefix = `--${toKebab(componentName)}`) {
  const pairs = [];
  for (const [key, value] of Object.entries(values)) {
    if (key === 'light' || key === 'dark') {
      if (key === mode) pairs.push(...flatten(value, prefix));
      continue;
    }
    const name = `${prefix}-${toKebab(key)}`;
    if (key === 'letters') continue;
    if (Array.isArray(value)) {
      // Number lists are CSS shorthands, e.g. segmentPadding [10, 16] → "10px 16px".
      if (value.every((item) => typeof item === 'number')) pairs.push([name, value.map(pixels).join(' ')]);
      continue;
    }
    if (typeof value === 'object') pairs.push(...componentVariables(componentName, value, mode, name));
    else if (key.endsWith('Ms')) pairs.push([name.replace(/-ms$/, ''), `${value}ms`]);
    else if (key.endsWith('Px')) pairs.push([name.replace(/-px$/, '-distance'), pixels(value)]);
    else if (key.toLowerCase().endsWith('radius') && typeof value === 'string') pairs.push([name, `var(--radius-${value})`]);
    else if (key === 'shadow') pairs.push([name, `var(--shadow-${value})`]);
    else if (typeof value === 'string' && /^#|^rgba?\(/.test(value)) pairs.push([name, value]);
    // Reference to a colour token: {color.light.status.danger.text} → var(--color-status-danger-text).
    else if (isColourReference(value)) pairs.push([name, colourReference(value)]);
    else if (typeof value === 'number') pairs.push([name, /opacity|degrees|weight|max(letters|digits|lines)|fromOptions|^digits$/i.test(key) ? value : pixels(value)]);
  }
  return pairs;
}

function modeVariables(mode) {
  const pairs = [...flatten(tokens.color[mode], '--color')];
  for (const [size, value] of Object.entries(tokens.shadow[mode])) pairs.push([`--shadow-${size}`, value]);
  for (const [name, values] of Object.entries(tokens.component)) {
    if (name.startsWith('$')) continue;
    pairs.push(...componentVariables(name, values, mode));
  }
  return pairs;
}

function sharedVariables() {
  const { typography, spacing, radius, size, motion, zIndex } = tokens;
  const pairs = [
    // Font switch: change only this pair if the owner picks another font (Almarai pending confirmation).
    ['--font-family-base', `'${typography.fontFamily.base}', ${typography.fontFamily.fallback}`],
    ['--font-family-mono', typography.fontFamily.mono],
  ];
  for (const [name, weight] of Object.entries(typography.fontWeight)) pairs.push([`--font-weight-${toKebab(name)}`, weight]);
  for (const [name, style] of Object.entries(typography.scale)) {
    const key = toKebab(name);
    pairs.push([`--font-size-${key}`, pixels(style.size)], [`--line-height-${key}`, pixels(style.lineHeight)], [`--font-weight-${key}`, style.weight]);
  }
  for (const [step, value] of Object.entries(spacing)) pairs.push([`--space-${toKebab(step)}`, pixels(value)]);
  for (const [name, value] of Object.entries(radius)) pairs.push([`--radius-${name}`, pixels(value)]);
  pairs.push(['--touch-target', pixels(size.touchTarget)]);
  for (const [name, value] of Object.entries(size.control)) pairs.push([`--control-${name}`, pixels(value)]);
  for (const [name, value] of Object.entries(size.icon)) pairs.push([`--icon-${name}`, pixels(value)]);
  pairs.push(['--icon-stroke', size.iconStroke]);
  pairs.push(['--focus-ring-width', pixels(size.focusRing.width)], ['--focus-ring-offset', pixels(size.focusRing.offset)]);
  for (const [name, value] of Object.entries(motion.duration)) pairs.push([`--duration-${name}`, `${value}ms`]);
  for (const [name, value] of Object.entries(motion.easing)) pairs.push([`--easing-${name}`, value]);
  for (const [name, value] of Object.entries(zIndex)) pairs.push([`--z-${toKebab(name)}`, value]);
  return pairs;
}

const block = (selector, pairs) => `${selector} {\n${pairs.map(([name, value]) => `  ${name}: ${value};`).join('\n')}\n}\n`;

const output = [
  `/* Generated by scripts/build-tokens.mjs from design/tokens/tokens.json v${tokens.$version}. Do not edit by hand. */\n`,
  block(':root', sharedVariables()),
  block(":root,\n[data-theme='light']", [['color-scheme', 'light'], ...modeVariables('light')]),
  block("[data-theme='dark']", [['color-scheme', 'dark'], ...modeVariables('dark')]),
].join('\n');

writeFileSync(outputPath, output);
console.log(`tokens.css written from tokens.json v${tokens.$version}`);
