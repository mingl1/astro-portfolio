/**
 * @astrojs/vercel@7 only knows Node 18/20. On Node 22+ builds it falls back to
 * nodejs18.x, which Vercel now rejects. Rewrite emitted function runtimes to
 * nodejs22.x so GitHub → Vercel deploys succeed without upgrading Astro.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FUNCTIONS_DIR = path.join(".vercel", "output", "functions");
const TARGET_RUNTIME = "nodejs22.x";

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return;
    throw error;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let rewritten = 0;
for await (const file of walk(FUNCTIONS_DIR)) {
  if (!file.endsWith(".vc-config.json")) continue;
  const raw = await readFile(file, "utf8");
  const config = JSON.parse(raw);
  if (typeof config.runtime !== "string" || !config.runtime.startsWith("nodejs")) {
    continue;
  }
  if (config.runtime === TARGET_RUNTIME) continue;
  const previous = config.runtime;
  config.runtime = TARGET_RUNTIME;
  await writeFile(file, `${JSON.stringify(config, null, "\t")}\n`);
  console.log(`[fix-vercel-node-runtime] ${file}: ${previous} → ${TARGET_RUNTIME}`);
  rewritten += 1;
}

if (rewritten === 0) {
  console.log(
    `[fix-vercel-node-runtime] no function configs needed updating (target ${TARGET_RUNTIME})`,
  );
}
