/**
 * Draws every image the README uses and fills in its download table.
 *
 *   npm run sync       reads the newest public release into release.json
 *   npm run generate   redraws the images and the table from release.json
 *
 * Each image is drawn at three widths, and the README picks one with a
 * <picture> element (lib/theme.ts says which screens get which). Light and
 * dark live inside each image. This script fetches nothing.
 */

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { STOPS } from './lib/content.ts';
import { hero } from './lib/hero.ts';
import { rail } from './lib/rail.ts';
import { withRelease } from './lib/readme.ts';
import { loadRelease } from './lib/release.ts';
import { LAYOUTS } from './lib/theme.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(HERE, '..', 'assets');
const README = join(HERE, '..', '..', 'README.md');

function main(): void {
  const release = loadRelease();
  mkdirSync(ASSETS, { recursive: true });
  for (const file of readdirSync(ASSETS)) {
    if (file.endsWith('.svg')) rmSync(join(ASSETS, file));
  }

  let count = 0;
  const write = (name: string, svg: string): void => {
    writeFileSync(join(ASSETS, name), svg);
    count += 1;
  };
  for (const layout of LAYOUTS) {
    write(`hero-${layout}.svg`, hero(layout, release));
    for (const stop of STOPS) write(`stop-${stop.slug}-${layout}.svg`, rail(layout, stop));
  }

  writeFileSync(README, withRelease(readFileSync(README, 'utf8'), release));
  console.log(`Drew ${count} images and filled in the downloads for ${release.tag}.`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Generation failed');
  process.exitCode = 1;
}
