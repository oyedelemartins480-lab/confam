import { parseWallet } from "./address.ts";
import { cleanHash } from "./extract.ts";
import { lookupAll, type Fetch } from "./lookup.ts";
import { judge, type Verdict } from "./verdict.ts";

export type Result = { ok: true; verdict: Verdict; hash: string } | { ok: false; field: string; error: string };

export async function verify(input: unknown, f: Fetch = fetch, apiKey?: string): Promise<Result> {
  const { hash, wallet, amount } = (input ?? {}) as Record<string, unknown>;
  const w = typeof wallet === "string" && wallet.length < 100 ? parseWallet(wallet) : null;
  if (!w) return { ok: false, field: "wallet", error: "That wallet address isn't valid. Copy your deposit address again (starts with T or 0x)." };
  const a = typeof amount === "string" ? amount.replace(/,/g, "").trim() : "";
  if (!/^\d{1,12}(\.\d{1,6})?$/.test(a) || Number(a) <= 0) return { ok: false, field: "amount", error: "Enter the amount you expect, like 25 or 25.50." };
  const h = typeof hash === "string" && hash.length < 300 ? cleanHash(hash) : null;
  if (!h) return { ok: false, field: "hash", error: "A transaction ID has 64 characters. Paste the full ID or the explorer link." };
  if (w.family === "tron" && h.startsWith("0x")) {
    return { ok: false, field: "hash", error: "This ID is not from Tron, but your wallet is a Tron address. Ask which network they used." };
  }
  return { ok: true, hash: h, verdict: judge(await lookupAll(f, w.family, h, apiKey), w.hex, a) };
}
