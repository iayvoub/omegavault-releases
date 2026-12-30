import { BRAND, HEADLINE, IMAGE_TITLE, LEDE, LINES, STOPS, TERMINUS } from './content.ts';
import { formatDate, type Release } from './release.ts';
import { CAP_HEIGHT, measure, n, paragraph, svgDocument, text, wrap, wrapBalanced } from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * The opening image: the website's map, continued by one line.
 *
 * The four AI lines meet at the Taktut interchange, and the desktop line
 * leaves it in the vault's emerald, through three stops, to a bar across its
 * end marked "Your computer". Wide, the map reads left to right. In the mid
 * and narrow drawings the AI lines come in from the right and the desktop
 * line runs down the page.
 *
 * One car rides the desktop line and rests at each stop. It is the only
 * thing that moves. It makes the trip three times and then stays at the
 * terminus, because nothing inside an image can be paused, and a viewer who
 * asks for reduced motion sees it there from the start.
 */

const NAME = { weight: 800 as const, tracking: -0.012 };
const DISPLAY = { weight: 800 as const, tracking: -0.035 };
/** Weight of a line on the map, and of the ground-coloured casing under it. */
const LINE = 14;
const CASING = LINE + 10;

interface Drawn {
  body: string;
  height: number;
  css: string;
}

function stroke(d: string, colour: string, width: number): string {
  return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** The Taktut mark: a T drawn as a graph, with the hub in the middle of its bar. */
function mark(x: number, y: number, size: number): string {
  const nodes = [[7, 11], [20, 11], [44, 11], [57, 11], [32, 32], [32, 53]]
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="4.2"/>`)
    .join('');
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 64)})">${stroke('M7 11H57M32 11V53', INK.ink, 3.4)}<g fill="${INK.ink}">${nodes}</g><circle cx="32" cy="11" r="6.4" fill="${INK.hub}"/></g>`;
}

/** The running head: the mark and name on the left, the release on the right, over an ink rule. */
function head(width: number, release: Release, brandSize: number, dataSize: number): { body: string; bottom: number } {
  const markSize = brandSize * 1.25;
  const baseline = markSize * 0.86;
  const rule = markSize + 14;
  const body = [
    mark(0, 0, markSize),
    text(markSize + 10, baseline, BRAND, { size: brandSize, weight: 800, tracking: -0.01 }),
    text(width, baseline, `v${release.version} · ${formatDate(release.published)}`, {
      size: dataSize,
      mono: true,
      fill: INK.faint,
      anchor: 'end',
    }),
    `<rect y="${n(rule)}" width="${width}" height="4" fill="${INK.ink}"/>`,
  ].join('\n');
  return { body, bottom: rule + 4 };
}

/** Largest size, up to a ceiling, at which the longest headline line fits. */
function headlineSize(maxWidth: number, ceiling: number): number {
  let size = ceiling;
  while (size > 30 && Math.max(...HEADLINE.map((line) => measure(line, size, DISPLAY))) > maxWidth) size -= 1;
  return size;
}

function headline(top: number, size: number): { body: string; last: number } {
  const first = top + size * CAP_HEIGHT;
  const last = first + size * 1.02;
  return {
    body: [text(-2, first, HEADLINE[0], { ...DISPLAY, size }), text(-2, last, HEADLINE[1], { ...DISPLAY, size })].join('\n'),
    last,
  };
}

function tag(x: number, y: number, index: number, size: number, alignRight: boolean): string {
  const line = LINES[index];
  if (!line) return '';
  const height = size * 1.75;
  const width = measure(line.name, size, { weight: 800 }) + height * 0.9;
  const left = alignRight ? x - width : x;
  return [
    `<rect x="${n(left)}" y="${n(y - height / 2)}" width="${n(width)}" height="${n(height)}" rx="${n(height / 2)}" fill="${line.stroke}"/>`,
    text(left + width / 2, y + size * 0.35, line.name, { size, weight: 800, fill: line.on, anchor: 'middle' }),
  ].join('\n');
}

function capsule(x: number, y: number, width: number, height: number, nameSize: number): string {
  const inset = 12.5;
  return [
    `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${n(height / 2)}" fill="${INK.paper}" stroke="${INK.ink}" stroke-width="10"/>`,
    `<rect x="${n(x + inset)}" y="${n(y + inset)}" width="${n(width - 2 * inset)}" height="${n(height - 2 * inset)}" rx="${n(height / 2 - inset)}" fill="none" stroke="${INK.vault}" stroke-width="3"/>`,
    text(x + width / 2, y + height / 2 + nameSize * 0.34, BRAND, { size: nameSize, weight: 800, tracking: -0.02, anchor: 'middle' }),
  ].join('\n');
}

function disc(x: number, y: number, radius: number): string {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${INK.paper}" stroke="${INK.ink}" stroke-width="${n(radius * 0.42)}"/>`;
}

/** The car: a solid capsule in the ink, cased in the sheet's colour so it is not read as a stop. */
function car(x: number, y: number, width: number, height: number): string {
  return `<rect class="car" x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" rx="${n(Math.min(width, height) / 2)}" fill="${INK.ink}" stroke="${INK.paper}" stroke-width="3"/>`;
}

/** Keyframes for the car: it appears just outside the interchange, rests at each stop, then at the terminus. */
function rideKeyframes(axis: 'X' | 'Y', start: number, stops: number[]): string {
  const at = (percent: number, offset: number, opacity = 1): string =>
    `${percent}%{transform:translate${axis}(${n(offset)}px);opacity:${opacity}}`;
  const frames = [at(0, start, 0), at(3, start)];
  const arrive = [15, 38, 61];
  stops.forEach((offset, index) => {
    const percent = arrive[index] ?? 61;
    frames.push(at(percent, offset), at(percent + 10, offset));
  });
  frames.push(at(82, 0), at(100, 0));
  return `@keyframes ride{${frames.join('')}}`;
}

const RIDE = '.car{animation:ride 14s cubic-bezier(.65,0,.35,1) 3}';

function wide(release: Release): Drawn {
  const width = WIDTH.wide;
  const top = head(width, release, 24, 16.5);
  const parts: string[] = [top.body];

  const size = headlineSize(540, 64);
  const title = headline(top.bottom + 40, size);
  parts.push(title.body);
  // The map. The interchange sits left of centre and the desktop line runs out to the right edge.
  const cy = title.last + 176;
  const box = { x: 170, width: 180, height: 120 };
  const inside = box.x + 25;
  const routes = [
    `M7 ${n(cy - 105)}H130L190 ${n(cy - 45)}`,
    `M7 ${n(cy - 20)}H${inside}`,
    `M7 ${n(cy + 20)}H${inside}`,
    `M7 ${n(cy + 105)}H130L190 ${n(cy + 45)}`,
  ];
  const ys = [cy - 105, cy - 20, cy + 20, cy + 105];
  const end = 945;
  const desktop = `M${box.x + box.width - 20} ${n(cy)}H${end}`;
  for (const d of [...routes, desktop]) parts.push(stroke(d, INK.paper, CASING));
  routes.forEach((d, index) => parts.push(stroke(d, LINES[index]?.stroke ?? INK.ink, LINE)));
  parts.push(stroke(desktop, INK.vault, LINE));
  parts.push(stroke(`M${end} ${n(cy - 24)}V${n(cy + 24)}`, INK.vault, LINE));
  parts.push(capsule(box.x, cy - box.height / 2, box.width, box.height, 28));
  ys.forEach((y, index) => parts.push(tag(0, y, index, 16.5, false)));

  const xs = [424, 604, 784];
  // The lede shares its left edge with the second stop's text.
  const ledeX = (xs[1] ?? 604) - 11;
  const lede = wrapBalanced(LEDE, 22, width - ledeX);
  parts.push(paragraph(ledeX, title.last - (lede.length - 1) * 31, lede, 31, { size: 22, fill: INK.soft }));
  let bottom = cy + 105 + LINE / 2;
  STOPS.forEach((stop, index) => {
    const x = xs[index] ?? 0;
    parts.push(disc(x, cy, 11));
    parts.push(text(x - 11, cy + 52, stop.name, { ...NAME, size: 24 }));
    const lines = wrap(stop.detail, 19, 172);
    parts.push(paragraph(x - 11, cy + 80, lines, 25, { size: 19, fill: INK.soft }));
    bottom = Math.max(bottom, cy + 80 + (lines.length - 1) * 25 + 8);
  });
  parts.push(text(end + 7, cy - 40, TERMINUS, { ...NAME, size: 22, anchor: 'end' }));

  // The car rests against the terminus bar.
  const rest = 908;
  parts.push(car(rest - 17, cy - 9, 34, 18));
  const css = `${rideKeyframes('X', 384 - rest, xs.map((x) => x - rest))}\n${RIDE}`;
  return { body: parts.join('\n'), height: bottom + 34, css };
}

interface Tall {
  layout: 'mid' | 'narrow';
  /** Ceiling for the headline's size; it shrinks to fit the width. */
  headline: number;
  lede: number;
  brand: number;
  data: number;
  tagSize: number;
  name: number;
  detail: number;
  leading: number;
  pitch: number;
  spread: number;
}

/** The map turned: AI lines in from the right, the desktop line down the page. */
function tall(release: Release, shape: Tall): Drawn {
  const width = WIDTH[shape.layout];
  const top = head(width, release, shape.brand, shape.data);
  const parts: string[] = [top.body];

  const title = headline(top.bottom + 44, headlineSize(width - 6, shape.headline));
  const lede = wrapBalanced(LEDE, shape.lede, width - 10);
  const ledeLeading = shape.lede * 1.42;
  const ledeTop = title.last + shape.lede * 2.1;
  parts.push(title.body, paragraph(0, ledeTop, lede, ledeLeading, { size: shape.lede, fill: INK.soft }));
  const below = ledeTop + (lede.length - 1) * ledeLeading;

  const spread = shape.spread;
  const box = { x: 5, width: 170, height: 120 };
  const cx = box.x + box.width / 2;
  const right = box.x + box.width;
  const cy = below + 60 + spread + shape.tagSize;
  const inside = right - 25;
  const lane = shape.tagSize * 1.75 * 0.5 + 5;
  const ys = [cy - spread, cy - lane, cy + lane, cy + spread];
  const drop = spread - 45;
  const routes = [
    `M${width - 7} ${n(cy - spread)}H${n(inside + drop)}L${inside} ${n(cy - 45)}`,
    `M${width - 7} ${n(cy - lane)}H${inside}`,
    `M${width - 7} ${n(cy + lane)}H${inside}`,
    `M${width - 7} ${n(cy + spread)}H${n(inside + drop)}L${inside} ${n(cy + 45)}`,
  ];
  const first = cy + spread + shape.tagSize + 64;
  const stopYs = STOPS.map((_, index) => first + index * shape.pitch);
  const end = (stopYs[stopYs.length - 1] ?? first) + shape.pitch * 0.9;
  const desktop = `M${cx} ${n(cy + 40)}V${n(end)}`;
  for (const d of [...routes, desktop]) parts.push(stroke(d, INK.paper, CASING));
  routes.forEach((d, index) => parts.push(stroke(d, LINES[index]?.stroke ?? INK.ink, LINE)));
  parts.push(stroke(desktop, INK.vault, LINE));
  parts.push(stroke(`M${cx - 24} ${n(end)}H${cx + 24}`, INK.vault, LINE));
  parts.push(capsule(box.x, cy - box.height / 2, box.width, box.height, 28));
  ys.forEach((y, index) => parts.push(tag(width, y, index, shape.tagSize, true)));

  const textX = cx + 44;
  STOPS.forEach((stop, index) => {
    const y = stopYs[index] ?? first;
    parts.push(disc(cx, y, 12));
    parts.push(text(textX, y + shape.name * 0.35, stop.name, { ...NAME, size: shape.name }));
    const lines = wrap(stop.detail, shape.detail, width - textX);
    parts.push(paragraph(textX, y + shape.name * 0.35 + shape.leading + 4, lines, shape.leading, { size: shape.detail, fill: INK.soft }));
  });
  parts.push(text(textX, end + shape.name * 0.35, TERMINUS, { ...NAME, size: shape.name }));

  const rest = end - 36;
  parts.push(car(cx - 9, rest - 17, 18, 34));
  const css = `${rideKeyframes('Y', cy + 96 - rest, stopYs.map((y) => y - rest))}\n${RIDE}`;
  return { body: parts.join('\n'), height: end + shape.name * 0.35 + 38, css };
}

const TALL: Record<'mid' | 'narrow', Tall> = {
  mid: { layout: 'mid', headline: 70, lede: 25, brand: 26, data: 19, tagSize: 19, name: 30, detail: 22, leading: 30, pitch: 112, spread: 104 },
  narrow: { layout: 'narrow', headline: 66, lede: 28, brand: 28, data: 23, tagSize: 23, name: 34, detail: 25, leading: 34, pitch: 128, spread: 116 },
};

export function hero(layout: Layout, release: Release): string {
  const drawn = layout === 'wide' ? wide(release) : tall(release, TALL[layout]);
  const stops = STOPS.map((stop, index) => `Stop ${index + 1}, ${stop.name}: ${stop.detail}`).join(' ');
  return svgDocument({
    width: WIDTH[layout],
    height: drawn.height,
    title: IMAGE_TITLE,
    description: `${HEADLINE.join(' ')} ${LEDE} A map: the ${LINES.map((line) => line.name).join(', ')} lines meet at ${BRAND}, and one more line runs from there to your computer. ${stops}`,
    css: drawn.css,
    body: drawn.body,
  });
}
