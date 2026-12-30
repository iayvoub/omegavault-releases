import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** One installer in a release. */
export interface Installer {
  /** Which row of the download table this file fills. */
  slot: Slot;
  name: string;
  /** Size in bytes. */
  size: number;
  url: string;
}

/** The newest public release, as `npm run sync` wrote it. */
export interface Release {
  tag: string;
  version: string;
  /** ISO date the release was published. */
  published: string;
  page: string;
  installers: Installer[];
}

export const SLOTS = [
  { slot: 'mac', system: 'macOS', label: '.dmg, Apple silicon and Intel', match: /-mac-universal\.dmg$/ },
  { slot: 'win', system: 'Windows', label: 'Installer, x64 and Arm', match: /-win\.exe$/ },
  { slot: 'win-x64', system: 'Windows', label: 'Installer, x64 only', match: /-win-x64\.exe$/ },
  { slot: 'win-arm64', system: 'Windows', label: 'Installer, Arm only', match: /-win-arm64\.exe$/ },
  { slot: 'linux-x64-appimage', system: 'Linux', label: 'AppImage, x64', match: /-linux-x86_64\.AppImage$/ },
  { slot: 'linux-arm64-appimage', system: 'Linux', label: 'AppImage, arm64', match: /-linux-arm64\.AppImage$/ },
  { slot: 'linux-x64-deb', system: 'Linux', label: '.deb, x64', match: /-linux-amd64\.deb$/ },
  { slot: 'linux-arm64-deb', system: 'Linux', label: '.deb, arm64', match: /-linux-arm64\.deb$/ },
] as const;

export type Slot = (typeof SLOTS)[number]['slot'];

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'release.json');

export const RELEASE_FILE = FILE;

export function loadRelease(): Release {
  return JSON.parse(readFileSync(FILE, 'utf8')) as Release;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "26 Nov 2026", or "26 November 2026" when long. Read in UTC so it does not move with the machine's clock. */
export function formatDate(iso: string, long = false): string {
  const date = new Date(iso);
  const month = (long ? MONTHS_LONG : MONTHS)[date.getUTCMonth()] ?? '';
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
}

/** Whole megabytes, counted in millions of bytes as the website does. */
export function formatSize(bytes: number): string {
  return `${Math.round(bytes / 1_000_000)} MB`;
}
