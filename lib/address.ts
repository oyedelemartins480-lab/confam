import { createHash } from "node:crypto";

const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const sha256 = (b: Uint8Array) => createHash("sha256").update(b).digest();

/** Tron base58check address -> 40 hex chars (without the 0x41 prefix), or null if invalid. */
export function tronToHex(address: string): string | null {
  if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address)) return null;
  let n = 0n;
  for (const c of address) n = n * 58n + BigInt(ALPHABET.indexOf(c));
  const hex = n.toString(16).padStart(50, "0");
  if (hex.length !== 50) return null;
  const bytes = Buffer.from(hex, "hex");
  const payload = bytes.subarray(0, 21);
  if (payload[0] !== 0x41) return null;
  const checksum = sha256(sha256(payload)).subarray(0, 4);
  return checksum.equals(bytes.subarray(21)) ? payload.subarray(1).toString("hex") : null;
}

export function parseWallet(input: string): { family: "tron" | "evm"; hex: string } | null {
  const w = input.trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(w)) return { family: "evm", hex: w.slice(2).toLowerCase() };
  const hex = tronToHex(w);
  return hex ? { family: "tron", hex } : null;
}
