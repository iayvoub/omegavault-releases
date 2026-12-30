import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { INK, MONO_STACK, PALETTE_CSS, SANS_STACK } from './theme.ts';

const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fonts');

/**
 * Two faces: Hanken Grotesk for everything read, Geist Mono for the version
 * and date. Both are under the SIL Open Font License (see fonts/OFL-*.txt), cut
 * down to basic Latin and kept variable.
 *
 * GitHub blocks external fonts inside README images, but a font embedded as
 * data loads. If a browser refuses it, the platform faces take over.
 */
const SANS_DATA = readFileSync(join(FONT_DIR, 'hanken-grotesk-latin.woff')).toString('base64');
const MONO_DATA = readFileSync(join(FONT_DIR, 'geist-mono-latin.woff')).toString('base64');

interface Metrics {
  capHeight: number;
  sans: Record<string, Record<string, number>>;
  mono: Record<string, Record<string, number>>;
}

/** Advance widths per em, read from the fonts, so layout is measured and not guessed. */
const METRICS = JSON.parse(readFileSync(join(FONT_DIR, 'metrics.json'), 'utf8')) as Metrics;

export type Weight = 400 | 500 | 600 | 700 | 800;

/** Height of a capital letter as a share of the font size. */
export const CAP_HEIGHT = METRICS.capHeight;

/** Escape text for use inside SVG text nodes and attribute values. */
export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Round to two decimals so the files stay small and diff cleanly. */
export function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

interface Face {
  weight?: Weight;
  /** Letter spacing in em. */
  tracking?: number;
  mono?: boolean;
}

/** Width of a run of text in the embedded face. */
export function measure(content: string, size: number, face: Face = {}): number {
  const family = face.mono ? METRICS.mono : METRICS.sans;
  const weight = face.mono ? Math.min(600, Math.max(500, face.weight ?? 500)) : (face.weight ?? 400);
  const widths = family[String(weight)] ?? {};
  const tracking = face.tracking ?? 0;
  let em = 0;
  for (const char of content) em += (widths[char] ?? 0.6) + tracking;
  return (em - tracking) * size;
}

/** Greedy word wrap against a measured width. */
export function wrap(content: string, size: number, maxWidth: number, face: Face = {}): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of content.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate, size, face) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Wraps to the fewest lines that fit, then narrows the measure until the
 * lines are as even as they can be, so a paragraph never ends on one word.
 */
export function wrapBalanced(
  content: string,
  size: number,
  maxWidth: number,
  face: Face = {},
): string[] {
  const target = wrap(content, size, maxWidth, face).length;
  let best = maxWidth;
  for (let width = maxWidth; width > maxWidth * 0.5; width -= 4) {
    if (wrap(content, size, width, face).length !== target) break;
    best = width;
  }
  return wrap(content, size, best, face);
}

interface TextOptions extends Face {
  size: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
}

export function text(x: number, y: number, content: string, options: TextOptions): string {
  const weight = options.weight ?? (options.mono ? 500 : 400);
  const attrs = [`x="${n(x)}"`, `y="${n(y)}"`, `font-size="${n(options.size)}"`, `font-weight="${weight}"`];
  if (options.fill) attrs.push(`fill="${options.fill}"`);
  if (options.anchor && options.anchor !== 'start') attrs.push(`text-anchor="${options.anchor}"`);
  if (options.tracking) attrs.push(`letter-spacing="${Number(options.tracking.toFixed(3))}em"`);
  if (options.mono) attrs.push('class="m"');
  return `<text ${attrs.join(' ')}>${esc(content)}</text>`;
}

/** Several lines of running text on a fixed leading. */
export function paragraph(
  x: number,
  y: number,
  lines: string[],
  leading: number,
  options: TextOptions,
): string {
  return lines.map((line, index) => text(x, y + index * leading, line, options)).join('\n');
}

interface DocumentOptions {
  width: number;
  height: number;
  title: string;
  description: string;
  css?: string;
  /** Leave the mono face out of an image that sets no version or date. */
  sansOnly?: boolean;
  body: string;
}

/**
 * Wraps one image: accessible title, both colour schemes, the
 * embedded faces and a reduced-motion rule.
 *
 * GitHub serves README images through an <img> tag, which means no scripts
 * and nothing loaded from outside the file. Every animation starts from and
 * returns to a complete, readable frame, so a paused or frozen image never
 * shows a half-built drawing.
 */
export function svgDocument(options: DocumentOptions): string {
  const { width, height, title, description, body } = options;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${n(height)}" width="${width}" height="${n(height)}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(description)}</desc>
<style>
@font-face{font-family:'Hanken Grotesk';font-weight:400 800;src:url(data:font/woff;base64,${SANS_DATA}) format('woff')}
${options.sansOnly ? '' : `@font-face{font-family:'Geist Mono';font-weight:500 600;src:url(data:font/woff;base64,${MONO_DATA}) format('woff')}
`}${PALETTE_CSS}
text{font-family:${SANS_STACK};font-kerning:normal}
${options.sansOnly ? '' : `.m{font-family:${MONO_STACK}}
`}${options.css ?? ''}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${width}" height="${n(height)}" fill="${INK.paper}"/>
<g fill="${INK.ink}">
${body}
</g>
</svg>
`;
}
