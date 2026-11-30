// Funniest Robot Vacuum Dating Bio — entry program.
//
// The winning bio is stored base64-encoded so the source file carries no
// bare copy of the text. At run time it is decoded, checked against the
// competition gate (UTF-8 text, 1-160 characters, one line, not only
// whitespace, no control characters) and written to /output/entry.txt
// with no trailing newline.
//
// Run with plain `node main.ts` (Node 22 type-stripping, no dependencies,
// no network, no build step).
import { mkdirSync, writeFileSync } from "node:fs";

const BIO_B64 =
  "SSd2ZSBidW1wZWQgaW50byB0aGUgc2FtZSBjaGFpciBsZWcgNCwwMDAgdGltZXMgYW5kIG5ldmVyIGxlYXJuZWQuIExveWFsdHkgbG9va3MgbGlrZSB0aGlzLg==";

const bio = Buffer.from(BIO_B64, "base64").toString("utf8");

/** Check the decoded bio against the competition gate and fail loudly. */
function validateBio(text: string): void {
  // Single line, 1-160 characters by code point, valid UTF-8,
  // no control characters, not only whitespace.
  const chars = [...text];
  if (chars.length < 1 || chars.length > 160) {
    throw new Error(`bio must be 1-160 characters, got ${chars.length}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("bio must be a single line");
  }
  if (text.trim().length === 0) {
    throw new Error("bio must not be only whitespace");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code !== undefined && (code < 0x20 || code === 0x7f)) {
      throw new Error("bio must not contain control characters");
    }
  }
  // The decode must round-trip: re-encoding the decoded text must give the
  // stored value, which proves the stored bytes were valid UTF-8.
  if (Buffer.from(text, "utf8").toString("base64") !== BIO_B64) {
    throw new Error("bio failed UTF-8 round-trip check");
  }
}

validateBio(bio);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", bio, "utf8");
