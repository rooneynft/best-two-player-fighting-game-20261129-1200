// STORMBREAK DUEL — the hand-in program (Node 22, standard library only).
// Its one job: take the game/ and screenshots/ beside this file, copy them to the
// output directory the grader reads, and write the dossier.json the judge reads,
// using the vendored make.fun library. Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game itself with any static server pointed at game/.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: the dossier text cap shapes the bytes,
// the rest refuse an entry the scorer would refuse anyway.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy a directory tree, refusing anything that is not a plain file or directory. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) cpSync(src, dst);
    else throw new Error(`${src} is not a plain file or directory`);
  }
}

/** A short report of what is wrong with the output, for the local run. */
function explainRefusal(dir: string, err: Error): string {
  const lines: string[] = [`main.ts: dossier.json was not written: ${err.message}`];
  const shots = join(dir, 'screenshots');
  const game = join(dir, 'game');
  if (!existsSync(join(game, 'index.html'))) lines.push('  game/index.html is missing (the page a browser opens)');
  if (!existsSync(shots)) {
    lines.push('  screenshots/ is missing (it holds the 3 or 4 screenshots, the first by name the cover)');
  } else {
    const names = readdirSync(shots).filter((n) => !n.startsWith('.')).sort();
    if (names.length === 0) lines.push('  screenshots/ holds no image');
    if (names.length > 4) lines.push(`  screenshots/ holds ${names.length} files (max 4)`);
    for (const name of names) {
      const path = join(shots, name);
      const size = lstatSync(path).size;
      if (size > 262144) lines.push(`  screenshots/${name} is ${size.toLocaleString()} bytes (max 262,144)`);
      const head = readFileSync(path).subarray(0, 8);
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) lines.push(`  screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  const shotCap = Math.min(CAPS.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  if (shotCap < 4) lines.push(`  this kit caps screenshots at ${shotCap}`);
  return lines.join('\n');
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
  console.log(`STORMBREAK DUEL handed in: game/ + screenshots/ copied, dossier.json written to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(explainRefusal(outputDir, err));
    process.exitCode = 1;
  } else {
    throw err;
  }
}
