import { INK } from './theme.ts';

/** Every word the images set. The README's own text lives in README.md. */

export const BRAND = 'Taktut';
export const IMAGE_TITLE = 'Taktut for desktop';
export const HEADLINE = ['Your computer is', 'a stop too.'] as const;
export const LEDE = 'The Taktut desktop app keeps your vault on disk. Free on macOS, Windows and Linux.';
export const TERMINUS = 'Your computer';

export interface Line {
  name: string;
  /** The line's colour, which stands for that AI and nothing else. */
  stroke: string;
  /** Letters on the line's tag. */
  on: string;
}

export const LINES: readonly Line[] = [
  // ChatGPT's green is close to the vault's emerald, so its line takes the top
  // route and never runs in the lane beside the desktop line.
  { name: 'ChatGPT', stroke: INK.chatgpt, on: INK.onChatgpt },
  { name: 'Claude', stroke: INK.claude, on: INK.onClaude },
  // Cursor's line is the ink itself, so its tag takes the sheet's colour for letters.
  { name: 'Cursor', stroke: INK.ink, on: INK.paper },
  { name: 'VS Code', stroke: INK.vscode, on: INK.onVscode },
];

export interface Stop {
  slug: 'download' | 'open' | 'sign-in';
  name: string;
  detail: string;
}

/** The three stops on the desktop line. The README's step sections follow them. */
export const STOPS: readonly Stop[] = [
  { slug: 'download', name: 'Download', detail: 'Take the file for your system.' },
  { slug: 'open', name: 'Open', detail: 'Confirm the first-open warning.' },
  { slug: 'sign-in', name: 'Sign in', detail: 'Your browser confirms it is you.' },
];
