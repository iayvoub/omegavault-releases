/**
 * Reads the newest public release from GitHub and writes release.json.
 *
 *   npm run sync && npm run generate
 *
 * Run it after publishing a release. It asks GitHub's public API, sends no
 * credentials and writes nothing but release.json.
 */

import { writeFileSync } from 'node:fs';

import { RELEASE_FILE, SLOTS, type Installer, type Release } from './lib/release.ts';

const REPO = 'iayvoub/omegavault-releases';

interface ApiAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface ApiRelease {
  tag_name: string;
  published_at: string;
  html_url: string;
  assets: ApiAsset[];
}

async function main(): Promise<void> {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'releases-readme-sync' },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the latest release of ${REPO}`);
  const latest = (await response.json()) as ApiRelease;

  const installers: Installer[] = [];
  for (const { slot, match } of SLOTS) {
    const asset = latest.assets.find((candidate) => match.test(candidate.name));
    if (asset) installers.push({ slot, name: asset.name, size: asset.size, url: asset.browser_download_url });
  }
  if (installers.length === 0) throw new Error(`Release ${latest.tag_name} has no installer this script recognises`);

  const release: Release = {
    tag: latest.tag_name,
    version: latest.tag_name.replace(/^v/, ''),
    published: latest.published_at,
    page: latest.html_url,
    installers,
  };
  writeFileSync(RELEASE_FILE, `${JSON.stringify(release, null, 2)}\n`);
  console.log(`Wrote release.json for ${release.tag} with ${installers.length} installers.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Sync failed');
  process.exitCode = 1;
});
