// The 5 A.M. Alarm Clock Text-Off — the funniest one-line text
// an alarm clock could send you at 5 A.M.
// Gate (from the kit): /output/entry.txt must be UTF-8 text of
// 1 to 140 characters and not only white space. The brief also
// demands a single short line ending with a period, in the voice
// of a cheerful, faintly smug appliance.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "5:00 A.M. — rise and shine; I kept your dreams on silent, " +
  "but your responsibilities have been typing since 4:58.";

const MAX_CHARS = 140;
const MIN_CHARS = 1;

// The text must open at 5 A.M., sound smug, then twist:
// dreams silenced, responsibilities already awake and typing.
const REQUIRED_IN_ORDER = [
  "5:00 A.M.",
  "rise and shine",
  "dreams on silent",
  "responsibilities",
  "typing since 4:58",
];

// Familiar snooze-button material the brief says loses.
const BANNED_PHRASES = [
  "snooze",
  "five more minutes",
  "wakey wakey",
  "early bird",
  "no pain no gain",
];

function fail(reason) {
  throw new Error(`gate check failed: ${reason}`);
}

function checkLength(text) {
  const chars = [...text].length;
  if (chars < MIN_CHARS) fail(`entry is ${chars} chars, minimum is ${MIN_CHARS}`);
  if (chars > MAX_CHARS) fail(`entry is ${chars} chars, maximum is ${MAX_CHARS}`);
  return chars;
}

function checkNotBlank(text) {
  if (text.trim().length === 0) fail("entry is only white space");
  if (text !== text.trim()) fail("entry has leading or trailing white space");
}

function checkSingleLine(text) {
  if (/[\r\n]/.test(text)) fail("text message must be a single line");
  if (/\t/.test(text)) fail("text message must not contain tabs");
  if (/ {2,}/.test(text)) fail("text message must not contain double spaces");
}

function checkKeywordOrder(text, phrases) {
  let cursor = -1;
  for (const phrase of phrases) {
    const at = text.indexOf(phrase);
    if (at === -1) fail(`required phrase missing: "${phrase}"`);
    if (at <= cursor) fail(`phrase out of order: "${phrase}"`);
    cursor = at;
  }
}

function checkBanned(text, phrases) {
  const lower = text.toLowerCase();
  for (const phrase of phrases) {
    if (lower.includes(phrase)) fail(`banned stock phrase present: "${phrase}"`);
  }
}

function checkTextShape(text) {
  if (!text.startsWith("5:00 A.M.")) fail("text must open at 5:00 A.M.");
  if (!text.endsWith(".")) fail("text must end with a period");
  if (text.endsWith("..")) fail("text must end with exactly one period");
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 12) fail(`only ${words.length} words; punch needs setup`);
  if (words.length > 24) fail(`${words.length} words; too long for one text`);
  const times = text.match(/\d:\d\d/g) || [];
  if (times.length !== 2) fail(`expected two clock times, got ${times.length}`);
}

function validate(text) {
  const chars = checkLength(text);
  checkNotBlank(text);
  checkSingleLine(text);
  checkKeywordOrder(text, REQUIRED_IN_ORDER);
  checkBanned(text, BANNED_PHRASES);
  checkTextShape(text);
  return chars;
}

function writeEntry(text, out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(out, 0o644);
}

function main() {
  const chars = validate(ENTRY);
  const out = process.env.ENTRY_OUT || "/output/entry.txt";
  writeEntry(ENTRY, out);
  console.log(`wrote ${chars} chars to ${out}`);
}

main();
