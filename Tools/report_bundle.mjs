/** Run after npm run build; reports real Vite entry and emitted JS sizes. */
import { readFile, readdir, stat } from "node:fs/promises";
import { gzipSync } from "node:zlib";
const root = new URL("../dist/", import.meta.url);
const manifest = JSON.parse(
  await readFile(new URL(".vite/manifest.json", root), "utf8"),
);
const entries = [];
for (const [source, chunk] of Object.entries(manifest))
  if (chunk.isEntry) {
    const bytes = await readFile(new URL(chunk.file, root));
    entries.push({
      source,
      file: chunk.file,
      bytes: bytes.length,
      gzipBytes: gzipSync(bytes).length,
    });
  }
let emittedJavaScriptBytes = 0,
  count = 0;
for (const file of await readdir(new URL("assets/", root)))
  if (file.endsWith(".js")) {
    count++;
    emittedJavaScriptBytes += (await stat(new URL("assets/" + file, root)))
      .size;
  }
console.log(
  JSON.stringify(
    {
      entries,
      emittedJavaScriptFiles: count,
      emittedJavaScriptBytes,
      note: "Emitted total includes lazy shaders/loaders; not all files are initial network payload. No FPS or hardware certification.",
    },
    null,
    2,
  ),
);
