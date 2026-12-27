/** Pull a transaction hash out of OCR text or a pasted explorer link. */
// O, l, I and h are not hex digits, so they can only be misreadings of 0, 1 and b.
const HEXISH = /^[0-9a-fA-FOolIh]+$/;
const fix = (s: string) => s.replace(/[Oo]/g, "0").replace(/[lI]/g, "1").replace(/h/g, "b").toLowerCase();

export type Extracted = { hashes: string[]; truncated: boolean };

export function extractHashes(text: string): Extracted {
  const found = new Set<string>();
  const add = (prefix: string, body: string) => found.add((prefix ? "0x" : "") + fix(body));

  // 1. Unbroken hashes, including inside explorer links.
  for (const m of text.matchAll(/(?<![0-9a-zA-Z])(0[xX])?([0-9a-fA-FOolIh]{64})(?![0-9a-zA-Z])/g)) {
    add(m[1] ?? "", m[2]);
  }

  // 2. Hashes wrapped over several lines (common on phone screenshots).
  if (found.size === 0) {
    let buf = "";
    let prefix = "";
    for (const token of text.split(/\s+/)) {
      const has0x = /^0[xX]/.test(token);
      const body = has0x ? token.slice(2) : token;
      // A first fragment must be long; continuation fragments can be short.
      const fits = HEXISH.test(body) && body.length >= (buf ? 2 : 16) && buf.length + body.length <= 64;
      if (fits && !(has0x && buf)) {
        if (!buf) prefix = has0x ? "0x" : "";
        buf += body;
        if (buf.length === 64) { add(prefix, buf); buf = ""; }
      } else {
        buf = HEXISH.test(body) && body.length >= 16 && body.length < 64 ? body : "";
        prefix = has0x && buf ? "0x" : "";
      }
    }
  }

  const truncated = found.size === 0 && /[0-9a-fA-F]{4,}\s*(\.{2,}|…)\s*[0-9a-fA-F]{4,}/.test(text);
  return { hashes: [...found], truncated };
}

export function cleanHash(input: string): string | null {
  return extractHashes(input.trim()).hashes[0] ?? null;
}
