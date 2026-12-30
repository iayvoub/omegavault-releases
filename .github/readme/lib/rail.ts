import { STOPS, type Stop } from './content.ts';
import { measure, n, svgDocument, text } from './svg.ts';
import { INK, WIDTH, type Layout } from './theme.ts';

/**
 * The strip above each step: the desktop line's three stops, with the line
 * drawn in the vault's emerald up to the stop this section covers. The line
 * ends in a bar, as it does on the map, here in the track's own quiet colour.
 * The stop you are at is set heavy and the others lighter. It tells the
 * reader where they are on the way to a running app. Nothing in it moves.
 *
 * The space above the strip is part of the image, so the strip always sits
 * closer to its own heading than to the section before it.
 */

const SHAPE: Record<Layout, { size: number; radius: number }> = {
  wide: { size: 17, radius: 9 },
  mid: { size: 20, radius: 10 },
  narrow: { size: 24, radius: 11 },
};

export function rail(layout: Layout, current: Stop): string {
  const width = WIDTH[layout];
  const { size, radius } = SHAPE[layout];
  const inset = radius + 6;
  const last = STOPS[STOPS.length - 1];
  // Room for the last stop's name, which is set from its disc like the others.
  const reserve = last ? measure(last.name, size, { weight: 800 }) : 0;
  // The line ends in a bar, as it does on the map, with a clear run before it.
  const bar = width - 6;
  const pitch = (bar - 44 - inset - reserve) / (STOPS.length - 1);
  const lead = 34;
  const line = lead + size + 24;
  const active = STOPS.findIndex((stop) => stop.slug === current.slug);
  const reach = inset + active * pitch;
  const track = (to: number, colour: string): string =>
    `<path d="M4 ${n(line)}H${n(to)}" stroke="${colour}" stroke-width="8" stroke-linecap="round"/>`;
  const parts: string[] = [
    track(bar, INK.hair),
    `<path d="M${n(bar)} ${n(line - 13)}V${n(line + 13)}" stroke="${INK.hair}" stroke-width="8" stroke-linecap="round"/>`,
    track(reach, INK.vault),
  ];

  STOPS.forEach((stop, index) => {
    const x = inset + index * pitch;
    const here = index === active;
    const r = here ? radius : radius - 2;
    parts.push(
      `<circle cx="${n(x)}" cy="${n(line)}" r="${n(r)}" fill="${index <= active ? INK.vault : INK.paper}" stroke="${INK.ink}" stroke-width="${n(radius * 0.42)}"/>`,
    );
    parts.push(
      text(x - radius, line - 22, stop.name, {
        size,
        weight: here ? 800 : 600,
        tracking: -0.012,
        fill: here ? INK.ink : INK.faint,
      }),
    );
  });

  return svgDocument({
    width,
    height: line + 13 + 4 + 8,
    sansOnly: true,
    title: `Stop ${active + 1} of ${STOPS.length}: ${current.name}`,
    description: current.detail,
    body: parts.join('\n'),
  });
}
