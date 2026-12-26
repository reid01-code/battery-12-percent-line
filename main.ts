import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line =
  "Sorry I died at 12%: I warned you at 20, begged at 15, then chose drama over watching you open 47 tabs with 3% left.";

const MAX_LENGTH = 160;
if (line.length > MAX_LENGTH) {
  throw new Error(`line is ${line.length} chars, over the ${MAX_LENGTH} limit`);
}
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("line must be a single line");
}
if (!/^[\x20-\x7E]+$/.test(line)) {
  throw new Error("line must be printable ASCII only");
}
if (line.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
if (!line.includes("12%")) {
  throw new Error("line must mention the 12% battery level");
}
// Beat order: the 12% death, then the ignored 20 and 15 warnings, then
// the 47-tabs punchline, so the escalation reads setup -> punchline.
const beats = ["died at 12%", "warned you at 20", "begged at 15", "47 tabs"];
let beatPos = -1;
for (const beat of beats) {
  const nextPos = line.indexOf(beat, beatPos + 1);
  if (nextPos === -1) {
    throw new Error(`line beats out of order or missing: ${beat}`);
  }
  beatPos = nextPos;
}
if (!line.endsWith(".")) {
  throw new Error("line must end with a period");
}
if (line !== line.trim()) {
  throw new Error("line must not have leading or trailing space");
}
if (!line.endsWith("3% left.")) {
  throw new Error("line must end on the 3% tabs punchline");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, line + "\n", "utf8");
const readBack = readFileSync(entryPath, "utf8");
if (readBack !== line + "\n") {
  throw new Error("entry.txt read-back does not match the line");
}
console.log(line);
