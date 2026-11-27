// makefun-x-reposts-02 entry (Node 22+, standard library only, no network).
//
// The entry is the posts themselves: up to 15 posts of your own on X, all from
// one public account (@SpreadThisGM), each a quote of, or a direct reply to, a
// different one of make.fun's newest posts on x.com/makefunai, each carrying
// make.fun or @makefunai and the play code makefun-baker-coyote-raven in its
// own words. POSTS.json at this repository's root names those posts, and the
// house reads their reposts, quotes and likes from X. Score = sum over the
// posts of (2 x reposts + 2 x quotes + likes).
//
// All this program does is check POSTS.json's shape and copy it from the
// repository root to the output directory, where the gate reads it. It is
// deterministic: the same POSTS.json always produces the same output bytes.
// It reads nothing outside the repository and makes no network calls.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Entries still marked TODO are draft slots, not posts yet: the program warns
// about each one on stderr and still copies the file, so the draft can be
// validated before anything is posted. A TODO must never be submitted: replace
// it with the real post address first, after posting the draft on X.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

// An X post address as X's Share button gives it, with an optional query or
// fragment after it (the house reads past those): https://x.com/<handle>/status/<id>
// or the same on twitter.com, with www. or mobile. in front, or /i/web/status/<id>.
const POST_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/\s]+\/status\/\d+([?#].*)?$/;
const WEB_STATUS_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/i\/web\/status\/\d+([?#].*)?$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
} catch (err) {
  fail(`could not read ${POSTS_FILE} from ${BOT_DIR}: ${(err as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw as string);
} catch {
  fail(`${POSTS_FILE} is not valid JSON`);
}

if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  fail(`${POSTS_FILE} must be a JSON object with a "posts" array`);
}

const posts: unknown = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail(`${POSTS_FILE} must be an object with a "posts" array`);
}
if (posts.length < 1 || posts.length > 15) {
  fail(`${POSTS_FILE} must name 1 to 15 posts, found ${posts.length}`);
}

for (const [index, entry] of posts.entries()) {
  if (typeof entry !== 'string') {
    fail(`posts[${index}] is not a string`);
  }
  if (entry.startsWith('TODO')) {
    console.error(
      `main.ts: warning: posts[${index}] is still a TODO placeholder — ` +
        `post the draft on X and replace it with the real post address before submitting.`,
    );
    continue;
  }
  if (!POST_URL.test(entry) && !WEB_STATUS_URL.test(entry)) {
    fail(`posts[${index}] is not an X post address: ${entry}`);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, POSTS_FILE), join(OUTPUT_DIR, POSTS_FILE));
} catch (err) {
  fail(`could not copy ${POSTS_FILE} to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

// The copy must be exact — the gate reads /output/POSTS.json — so verify the
// bytes written match the bytes read before reporting success.
const copied = readFileSync(join(OUTPUT_DIR, POSTS_FILE), 'utf8');
if (copied !== raw) {
  fail(`${POSTS_FILE} in ${OUTPUT_DIR} does not match the repository copy`);
}
