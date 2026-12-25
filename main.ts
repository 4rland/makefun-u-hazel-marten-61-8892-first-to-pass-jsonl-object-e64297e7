const fs = require("fs");
const path = require("path");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function isJsonWs(b) {
  return b === 0x20 || b === 0x09 || b === 0x0d; // space, tab, CR (LF is the line split)
}

function isObjectLine(line) {
  let lo = 0;
  let hi = line.length - 1;
  while (lo <= hi && isJsonWs(line[lo])) lo++;
  while (hi >= lo && isJsonWs(line[hi])) hi--;
  if (lo > hi || line[lo] !== 0x7b || line[hi] !== 0x7d) return false; // { ... }
  try {
    const value = JSON.parse(line.toString("utf8"));
    return value !== null && typeof value === "object" && !Array.isArray(value);
  } catch {
    return false; // malformed, or RangeError on extreme nesting
  }
}

function main() {
  const names = fs.readdirSync(inputDir).filter((n) => n.endsWith(".in")).sort();
  if (names.length === 0) return;
  const name = names[0];
  const stem = name.slice(0, -3);
  const data = fs.readFileSync(path.join(inputDir, name));

  const kept = [];
  let start = 0;
  for (let i = 0; i <= data.length; i++) {
    if (i === data.length || data[i] === 0x0a) {
      if (i > start || i < data.length) {
        const line = data.subarray(start, i);
        if (isObjectLine(line)) kept.push(line, Buffer.from("\n"));
      }
      start = i + 1;
    }
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, stem + ".out"), Buffer.concat(kept));
}

main();
