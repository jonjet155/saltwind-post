// MONSOON POST — grader entry. Node standard library only.
// Copies game/, screenshots/ and dossier.json next to this file into
// $MAKEFUN_OUTPUT_DIR (or ./output), wherever the process is started from.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(out, { recursive: true });
for (const item of ["game", "screenshots", "dossier.json"]) {
  const src = join(here, item);
  if (existsSync(src)) cpSync(src, join(out, item), { recursive: true });
}
console.log("MONSOON POST dossier written to " + out);
