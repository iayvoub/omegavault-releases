/**
 * The Interchange, on GitHub.
 *
 * These are the colours of Taktut's website: a printed metro map by day and
 * the platform by night. The sheet itself is GitHub's page colour, so each
 * image reads as part of the README and not as a card on top of it. Every
 * image carries both palettes and switches on the viewer's colour scheme.
 * The sheet is still painted, so a viewer whose GitHub theme and system
 * theme disagree gets a readable drawing.
 *
 * One line, one meaning: a line colour stands for that AI and nothing else,
 * and emerald is the vault's own colour, spent here on the desktop line.
 */

export type Layout = 'wide' | 'mid' | 'narrow';

const PALETTE = {
  paper: ['#ffffff', '#0d1117'],
  ink: ['#121314', '#f2f3f0'],
  /** Directions: reading text beside a name. */
  soft: ['#393c41', '#c6c9cd'],
  /** Small print and data. Still passes 4.5:1 on the sheet. */
  faint: ['#5a5f67', '#9da2a9'],
  /** The part of a strip's line that lies past the current stop. */
  hair: ['#cdcfd2', '#3a3f47'],
  /** The vault's colour: the desktop line and the interchange's inner ring. */
  vault: ['#10a37f', '#10a37f'],
  /** The hub of the Taktut mark, as the mark's own file sets it. */
  hub: ['#0b7a57', '#2fbf8a'],
  claude: ['#dd5d28', '#f07a45'],
  chatgpt: ['#11906a', '#2cb487'],
  vscode: ['#2a63d4', '#5a8ff0'],
  /** Letters on each line colour, chosen per line so they clear 4.5:1. */
  onClaude: ['#121314', '#0d0e0f'],
  onChatgpt: ['#121314', '#0d0e0f'],
  onVscode: ['#ffffff', '#0d0e0f'],
} as const;

type Role = keyof typeof PALETTE;

const cssName = (role: string): string => role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function declarations(index: 0 | 1): string {
  return (Object.keys(PALETTE) as Role[]).map((role) => `--${cssName(role)}:${PALETTE[role][index]}`).join(';');
}

/** Custom properties for both colour schemes. */
export const PALETTE_CSS = `:root{${declarations(0)}}
@media (prefers-color-scheme:dark){:root{${declarations(1)}}}`;

/** Colour roles, as references the drawing code can put straight into attributes. */
export const INK = Object.fromEntries(
  (Object.keys(PALETTE) as Role[]).map((role) => [role, `var(--${cssName(role)})`]),
) as Record<Role, string>;

export const LAYOUTS: Layout[] = ['wide', 'mid', 'narrow'];

/**
 * View-box width for each layout. The README picks a drawing by viewport
 * width, and on a repository page the README column does not grow steadily
 * with the viewport: the sidebar appears at 768px and widens at 1012px.
 * Measured on github.com, the column is the viewport minus 66px up to 543px,
 * minus 98px up to 767px, minus 377px up to 1011px and minus 457px above
 * that, to a ceiling of 838px.
 *
 *   wide    columns from about 660px  (viewports from 1118px)
 *   mid     columns of 446 to 669px   (viewports 544-767px and 840-1117px)
 *   narrow  columns up to 477px       (viewports up to 543px and 768-839px)
 *
 * Text sizes are chosen for the narrow end of each range. In the wide and
 * mid drawings the smallest text is 11px or more. In the narrow drawing the
 * smallest text reaches 11px on viewports of 353px and wider, and comes out
 * at about 9.7px on a 320px phone.
 */
export const WIDTH: Record<Layout, number> = { wide: 960, mid: 760, narrow: 600 };

/** Embedded faces first, then the platform's own if the data fonts are refused. */
export const SANS_STACK =
  "'Hanken Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const MONO_STACK = "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
