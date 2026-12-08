// Boost make.fun's newest posts on X — entry program (Node 22, stdlib only).
//
// The entry itself is the list of X posts in POSTS.json at the repository
// root. This program does exactly one job: it copies that file from the
// bot directory into the output directory the grader points at, then
// exits 0. Nothing it writes is scored — the house reads POSTS.json from
// the repository and the posts themselves on X — so the program stays
// deliberately small, deterministic and offline:
//
//   - standard library only (node:fs, node:path), no network, no clock
//   - the same input bytes always produce the same output bytes
//   - it prints nothing on success and exits 0
//   - it fails loudly (stderr + non-zero exit) when POSTS.json is
//     missing, is not valid JSON, or does not hold a "posts" list of
//     at most four entries
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(BOT_DIR, 'POSTS.json');

// Validate the shape first so a broken POSTS.json fails here, loudly,
// instead of silently copying garbage into the output directory.
// (The placeholder addresses in POSTS.json are strings, so they pass
// this shape check; the real post links replace them before submit.)
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read or parsed: ${(err as Error).message}`);
  process.exit(1);
}

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts) ||
  (parsed as { posts: unknown[] }).posts.length > 4
) {
  console.error('POSTS.json must be an object like {"posts": [...]} with at most 4 entries.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(sourcePath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
