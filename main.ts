import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";

/* make.fun — log secret redactor.
   Reads every *.in file under IN_DIR, masks API keys, e-mail addresses and
   payment card numbers, writes the result as *.out under OUT_DIR.
   Algorithm is intentionally the three-pass replace from the spec:
   KEYS -> EMAIL -> CARDS, each pass over the output of the previous one. */

const IN_DIR = process.env.MAKEFUN_INPUT_DIR || "/input";
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const KEYS = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAILS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARDS = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

const KEY_MASK = "[KEY]";
const EMAIL_MASK = "[EMAIL]";
const CARD_MASK = "[CARD]";

const IN_SUFFIX = ".in";
const OUT_SUFFIX = ".out";

mkdirSync(OUT_DIR, { recursive: true });

const redact = (text: string): string =>
  text.replace(KEYS, KEY_MASK).replace(EMAILS, EMAIL_MASK).replace(CARDS, CARD_MASK);

for (const file of readdirSync(IN_DIR)) {
  if (!file.endsWith(IN_SUFFIX)) continue;
  const src = IN_DIR + "/" + file;
  try {
    // A directory can be named "something.in"; readFileSync would throw EISDIR.
    if (!statSync(src).isFile()) continue;
    const text = readFileSync(src, "utf8");
    const out = redact(text);
    writeFileSync(OUT_DIR + "/" + file.slice(0, -IN_SUFFIX.length) + OUT_SUFFIX, out);
  } catch (err) {
    // One unreadable/unwritable file must not abort the whole batch.
    console.error("skip " + file + ": " + (err as Error).message);
  }
}
