import { SLOTS, formatDate, formatSize, type Release, type Slot } from './release.ts';

/**
 * The parts of README.md that change with each release. Each one sits
 * between a pair of comments, `<!-- name:start -->` and `<!-- name:end -->`,
 * and is rewritten whole. Everything outside those comments is written by hand.
 */

function fileName(release: Release, slot: Slot): string | undefined {
  return release.installers.find((installer) => installer.slot === slot)?.name;
}

/** The sentence and table that name the newest release's files. */
function downloads(release: Release): string {
  const rows = SLOTS.flatMap(({ slot, system, label }) => {
    const file = release.installers.find((installer) => installer.slot === slot);
    if (!file) return [];
    return [`| ${system} | [${label}](${file.url}) | ${formatSize(file.size).replace(' ', '&nbsp;')} |`];
  });
  return [
    `The newest version is ${release.version}, released on ${formatDate(release.published, true)}.`,
    '',
    '| System | Download | Size |',
    '| --- | --- | --- |',
    ...rows,
  ].join('\n');
}

/** A file name with its processor part replaced by `*`, so one command serves x64 and arm64. */
function anyBuild(name: string | undefined): string | undefined {
  return name?.replace(/-linux-[^.]+\./, '-linux-*.');
}

/** The two Linux commands, with this release's file names. */
function linux(release: Release): string {
  const appImage = anyBuild(fileName(release, 'linux-x64-appimage'));
  const deb = anyBuild(fileName(release, 'linux-x64-deb'));
  const parts: string[] = [];
  if (appImage) {
    parts.push('The AppImage runs on most distributions. Make it executable, then run it:', '', '```bash', `chmod +x ${appImage}`, `./${appImage}`, '```');
  }
  if (deb) {
    if (parts.length > 0) parts.push('');
    parts.push('On Debian or Ubuntu you can install the `.deb` instead:', '', '```bash', `sudo apt install ./${deb}`, '```');
  }
  return parts.join('\n');
}

/** The sentence about the old name, which changes once a release's files are named Taktut. */
function name(release: Release): string {
  const renamed = 'Taktut was called OmegaVault until December 2026.';
  const filesSayOld = release.installers.some((installer) => installer.name.startsWith('OmegaVault'));
  return filesSayOld
    ? `${renamed} The download files still carry the old name until the next release, and so do this repository and the website's address for now.`
    : `${renamed} This repository and the website's address still carry the old name for now.`;
}

const BLOCKS: Record<string, (release: Release) => string> = { name, downloads, linux };

/** Rewrites every generated block, or fails if the README has lost one. */
export function withRelease(readme: string, release: Release): string {
  let result = readme;
  for (const [name, write] of Object.entries(BLOCKS)) {
    const start = `<!-- ${name}:start -->`;
    const end = `<!-- ${name}:end -->`;
    const from = result.indexOf(start);
    const to = result.indexOf(end);
    if (from < 0 || to < from) throw new Error(`README.md has no ${start} ... ${end} block to fill in`);
    result = `${result.slice(0, from)}${start}\n${write(release)}\n${result.slice(to)}`;
  }
  return result;
}
