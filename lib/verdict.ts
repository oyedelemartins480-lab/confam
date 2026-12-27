import type { Found, Lookup } from "./lookup.ts";

export type Level = "verified" | "caution" | "wait" | "rejected" | "unknown";
export type Check = { label: string; ok: boolean | null; detail: string };
export type Verdict = {
  level: Level; title: string; advice: string; checks: Check[];
  chain?: string; explorerUrl?: string; received?: string; timestamp?: number;
};

export const MAX_AGE_HOURS = 24;

export function toUnits(amount: string, decimals: number): bigint {
  const [whole, frac = ""] = amount.split(".");
  return BigInt(whole + frac.slice(0, decimals).padEnd(decimals, "0"));
}

export function fromUnits(units: bigint, decimals: number): string {
  const s = units.toString().padStart(decimals + 1, "0");
  const whole = s.slice(0, -decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = s.slice(-decimals).replace(/0+$/, "").padEnd(2, "0");
  return `${whole}.${frac}`;
}

const out = (level: Level, title: string, advice: string, extra: Partial<Verdict> = {}): Verdict =>
  ({ level, title, advice, checks: [], ...extra });

export function judge(lookups: Lookup[], walletHex: string, amount: string, now = Date.now()): Verdict {
  const found = lookups.filter((l): l is Found => l.status === "found");
  const paysMe = (f: Found) => f.transfers.some((t) => t.to === walletHex);
  const tx = found.find(paysMe) ?? found[0];

  if (!tx) {
    const pending = lookups.find((l) => l.status === "pending");
    if (pending) return out("wait", "Not confirmed yet", "Do not release anything. Check again in a few minutes.", { chain: pending.chainName });
    if (lookups.some((l) => l.status === "error")) {
      return out("unknown", "Couldn't check right now", "A blockchain service did not answer. This does not mean the payment is fake. Try again.");
    }
    return out("rejected", "No such transaction", "Do not release anything. Make sure the ID matches the screenshot exactly. A very new payment can take a minute to show.");
  }

  const mine = tx.transfers.filter((t) => t.to === walletHex);
  // Judge one token at a time: prefer USDT when a transaction carries both.
  const token = (mine.find((t) => t.token.symbol === "USDT") ?? mine[0])?.token;
  const total = mine.filter((t) => t.token.symbol === token?.symbol).reduce((a, t) => a + t.amount, 0n);
  const enough = !!token && total >= toUnits(amount, token.decimals);
  const received = token ? `${fromUnits(total, token.decimals)} ${token.symbol}` : undefined;
  const ageHours = tx.timestamp ? (now - tx.timestamp) / 3_600_000 : null;
  const recent = ageHours === null ? null : ageHours <= MAX_AGE_HOURS;

  const checks: Check[] = [
    { label: "Transaction exists", ok: true, detail: tx.chainName },
    { label: "Went through", ok: tx.success, detail: tx.success ? "Succeeded on-chain" : "It failed, so no money moved" },
    { label: "Real USDT or USDC", ok: tx.transfers.length > 0, detail: tx.transfers.length ? "Official token contract" : "No official USDT or USDC moved" },
    { label: "Paid to your wallet", ok: mine.length > 0, detail: mine.length ? "Address matches" : "It did not pay the address you entered" },
    { label: "Full amount", ok: enough, detail: received ? `You got ${received}, expected ${amount}` : "Nothing received" },
    { label: "Recent", ok: recent, detail: ageHours === null ? "Time unknown" : ageHours < 1 ? "Less than an hour ago" : `${Math.floor(ageHours)} hour(s) ago` },
  ];
  const extra = { checks, chain: tx.chainName, explorerUrl: tx.explorerUrl, received, timestamp: tx.timestamp };

  // Another chain that failed to answer could hold the real payment.
  const unsure = !paysMe(tx) && lookups.some((l) => l.status === "error" || l.status === "pending");
  if (unsure) return out("unknown", "Couldn't check every network", "Try again before deciding.", extra);
  if (!tx.success) return out("rejected", "Payment failed", "Do not release anything.", extra);
  if (!tx.transfers.length) return out("rejected", "No USDT or USDC moved", "This may be a fake token or a different coin. Do not release anything.", extra);
  if (!mine.length) return out("rejected", "Not paid to you", "This is a real transaction, but the money went elsewhere. Do not release anything.", extra);
  if (!enough) return out("rejected", "Amount is short", `You expected ${amount} but received ${received}.`, extra);
  if (!tx.final) return out("wait", "Almost there", "Payment seen, but it can still be reversed. Check again shortly.", extra);
  if (recent !== true) return out("caution", "Real, but not recent", "Someone may be reusing an old payment. Confirm you haven't already delivered for it.", extra);
  return out("verified", "Payment confirmed", `${received} reached your wallet.`, extra);
}
