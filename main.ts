// The 5 A.M. Alarm Clock Text-Off
//
// Candidate lines considered (freshness / punch / on-topic, scored
// honestly out of 10 each before picking):
//   9/9/10  It's 5 a.m. Yesterday-you scheduled this ambush, then
//           went to sleep looking innocent.          <- chosen
//   8/8/10  5 a.m. The rooster outsourced this to me and he still
//           gets all the credit.
//   8/8/10  It's 5 a.m. Your dreams have filed for overtime and
//           I've been instructed to escort you out.
//   8/7/10  Good morning. The rooster quit, the sun is running
//           late, and somehow I'm still the villain.
//   7/8/9   Good morning. I did not choose violence; you scheduled
//           it last night at 11:47.
//   8/7/9   Wake up. I've been staring at you sleeping for six
//           hours and frankly we need boundaries.
//   7/7/10  Good morning, hostage. Your captor is a mattress and
//           negotiations have failed.
//   7/7/9   Good morning. Your dreams ended on a cliffhanger. The
//           sequel is called consequences.
//   6/7/10  Wake up. Yesterday-you made promises and left me to
//           collect.
//   7/6/9   It's 5 a.m. Your pillow has been notified of the
//           breakup. Please act accordingly.
//   6/6/10  5 a.m. The bed is lying to you. It does this every
//           morning and you keep taking it back.
//   6/6/9   Wake up. Even the moon just texted "good luck" and left.
//   6/5/10  It's 5 a.m. I know. I also live here and nobody asks
//           how I'm doing.
//   5/5/10  Wake up. I'm a clock, not a life coach, but here we
//           are again.
//
// The winner skips snooze-button material entirely: the clock is
// not the villain, it is the unwilling accomplice. Yesterday-you
// planned the 5 a.m. ambush and then slept with a clear
// conscience, so the blame lands on the one person the owner
// cannot argue with. One clean image, no explanation of the joke,
// and it reads like an actual text sent at 5 a.m. — short enough
// to land before the owner is awake enough to be annoyed by it.

import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "It's 5 a.m. Yesterday-you scheduled this ambush, then went to sleep looking innocent.";

// Gate: /output/entry.txt must be UTF-8 text of 1-140 characters,
// not only whitespace, and (per the brief) end with a period.
// Fail loudly rather than write a bad entry.
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry must be exactly one line");
}
if (LINE.length < 1 || LINE.length > 140) {
  throw new Error(`entry must be 1-140 characters, got ${LINE.length}`);
}
if (!LINE.endsWith(".")) {
  throw new Error("entry must end with a period");
}
if (LINE !== LINE.trim() || LINE.trim().length === 0) {
  throw new Error("entry must not be blank or padded with space");
}
if (LINE.includes("  ")) {
  throw new Error("entry must not contain double spaces");
}
for (const ch of LINE) {
  const code = ch.codePointAt(0) ?? 0;
  if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
    throw new Error(
      `entry must not contain control character U+${code.toString(16).toUpperCase().padStart(4, "0")}`,
    );
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const entryPath = join(outputDir, "entry.txt");
// Atomic write: stage in a temp file in the same directory, then
// rename over entry.txt, so a crash can never leave a truncated
// entry behind. The pid suffix keeps concurrent runs apart.
const tempPath = join(outputDir, `.entry.txt.tmp-${process.pid}`);
try {
  writeFileSync(tempPath, LINE, "utf-8");
  renameSync(tempPath, entryPath);
} catch (err) {
  rmSync(tempPath, { force: true });
  throw err;
}

console.log(`Wrote ${LINE.length} characters to ${entryPath}`);
console.log(LINE);
