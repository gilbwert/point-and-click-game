// main.ts — hands "The Last Light of Gull Rock" in for the make.fun
// best point-and-click game bounty (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ beside this file into
// the output directory and writes /output/dossier.json with the vendored
// make.fun library, exactly as the kit's starter does, so the sealed gate
// can read the game, its screenshots, and the dossier the library writes.
//
// Run it the grader's way, outside the grader's container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader, MAKEFUN_OUTPUT_DIR is unset and /output is used.
// The program is deterministic: the same files in give the same bytes out.

import { closeSync, copyFileSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the kit's reference/gate.json: the text cap
// shapes the dossier's bytes; the rest refuse an entry the scorer would
// refuse (too many or too large screenshots; too many game files, too many
// game bytes, or a path under game/ over 1000 bytes).
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Copy a tree of plain files, skipping nothing: every entry under `from`
// lands under `to` with the same relative path.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) copyTree(source, target);
    else if (entry.isFile()) copyFileSync(source, target);
    else throw new Error(`main.ts: ${source} is not a plain file or directory`);
  }
}

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

// Every refusal buildDossier would make, one line each, found by walking
// the output tree the way the library walks it. buildDossier itself stops
// at its first refusal; this lists them all so a local run shows the whole
// picture before anything is submitted.
function findRefusals(out: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');

  const gameDir = join(out, 'game');
  if (!isDir(gameDir)) {
    found.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
  } else {
    let entries = 0;
    let bytes = 0;
    let indexBytes: number | undefined;
    const stack: string[] = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const dir = rel === '' ? gameDir : join(gameDir, rel);
      let listing;
      try {
        listing = readdirSync(dir, { withFileTypes: true });
      } catch {
        found.push(`dossier: game/${rel === '' ? '' : `${rel}/`} cannot be read`);
        continue;
      }
      for (const entry of listing) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          found.push(`dossier cap: game/${path} is a path of ${num(Buffer.byteLength(path))} bytes (max ${num(caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)})`);
        }
        entries += 1;
        const full = join(gameDir, path);
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) {
          const size = statSync(full).size;
          bytes += size;
          if (path === 'index.html') indexBytes = size;
        } else {
          found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
        }
      }
    }
    if (entries > (caps.game_max_files ?? Infinity)) {
      found.push(`dossier cap: game/ has ${num(entries)} files and directories (max ${num(caps.game_max_files!)})`);
    }
    if (bytes > (caps.game_max_bytes ?? Infinity)) {
      found.push(`dossier cap: game/'s files come to ${num(bytes)} bytes (max ${num(caps.game_max_bytes!)})`);
    }
    if (indexBytes === undefined) found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) {
      found.push(`dossier cap: game/index.html is ${num(indexBytes)} bytes (max ${num(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(out, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) {
      found.push(`dossier cap: screenshots/ has ${num(shots.length)} files (max ${num(maxShots)}): ${shots.join(', ')}`);
    }
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      if (statSync(path).size > maxShotBytes) {
        found.push(`dossier cap: screenshots/${name} is ${num(statSync(path).size)} bytes (max ${num(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images)`);
      }
    }
  }
  return found;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyTree(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));
if (existsSync(join(REPO_ROOT, 'screenshots'))) {
  copyTree(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
} else {
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const refusals = findRefusals(OUTPUT_DIR, CAPS);
  if (refusals.length === 0) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
  } else {
    console.error(
      [
        `main.ts: no dossier.json written: buildDossier refuses this entry (${refusals.length === 1 ? '1 reason' : `${refusals.length} reasons`}):`,
        ...refusals.map((line) => `  ${line}`),
        `(buildDossier stopped at the first it met: ${err.message})`,
      ].join('\n'),
    );
  }
  process.exitCode = 1;
}
