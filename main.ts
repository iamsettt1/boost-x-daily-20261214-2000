// Boost-X entry: publish the list of quote-post URLs for scoring.
// The harness runs this file with Node 22+; only the standard library is used.
// Input : POSTS.json in MAKEFUN_BOT_DIR (default /bot)
// Output: POSTS.json copied byte-for-byte into MAKEFUN_OUTPUT_DIR (default /output)
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = join(botDir, "POSTS.json");
const target = join(outputDir, "POSTS.json");

// Fail loudly on a malformed manifest instead of publishing garbage for scoring.
function validatePosts(path: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    throw new Error(`POSTS.json at ${path} is not valid JSON`);
  }
  const posts = (parsed as { posts?: unknown })?.posts;
  if (!Array.isArray(posts) || posts.length === 0 || posts.some((p) => typeof p !== "string" || p.length === 0)) {
    throw new Error(`POSTS.json at ${path} must contain a non-empty "posts" array of URL strings`);
  }
}

try {
  if (!existsSync(source)) {
    throw new Error(`POSTS.json not found at ${source} (check MAKEFUN_BOT_DIR)`);
  }
  validatePosts(source);
  mkdirSync(outputDir, { recursive: true });
  // Byte-for-byte copy keeps reruns deterministic (identical sha256 every time).
  copyFileSync(source, target);
  console.log(`Wrote ${target}`);
} catch (err) {
  console.error(`boost-x entry failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
