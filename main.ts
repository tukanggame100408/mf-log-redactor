import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";

const IN_DIR = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(OUT_DIR, { recursive: true });

// One precompiled alternation, single pass: masked tokens can never be re-scanned
// by a later rule (the old three-pass .replace() chain rescanned each rewrite).
const SECRETS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const MASK = (m: string): string =>
  m.startsWith("sk_") || m.startsWith("pk_") || m.startsWith("mfk_")
    ? "[KEY]"
    : m.includes("@")
      ? "[EMAIL]"
      : "[CARD]";

for (const file of readdirSync(IN_DIR)) {
  if (!file.endsWith(".in")) continue;
  const text = readFileSync(IN_DIR + "/" + file, "utf8");
  writeFileSync(OUT_DIR + "/" + file.slice(0, -3) + ".out", text.replace(SECRETS, MASK));
}
