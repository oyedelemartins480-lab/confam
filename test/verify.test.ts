import { test } from "node:test";
import assert from "node:assert/strict";
import { extractHashes, cleanHash } from "../lib/extract.ts";
import { parseWallet, tronToHex } from "../lib/address.ts";
import { verify } from "../lib/verify.ts";
import { TRON } from "../lib/chains.ts";

const H = "a1b2c3d4".repeat(8);
const TRON_WALLET = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"; // a valid address used as test data
const WALLET_HEX = tronToHex(TRON_WALLET)!;
const USDT = Object.keys(TRON.tokens)[0];
const TOPIC = "ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const pad = (h: string) => h.padStart(64, "0");

const log = (amount: bigint, to = WALLET_HEX, token = USDT) =>
  ({ address: token, topics: [TOPIC, pad("1".repeat(40)), pad(to)], data: pad(amount.toString(16)) });
const info = (over: object = {}) =>
  ({ id: H, blockTimeStamp: Date.now() - 60_000, receipt: { result: "SUCCESS" }, log: [log(25_000_000n)], ...over });
const reply = (solid: object, full: object = {}) =>
  (async (url: any) => new Response(JSON.stringify(String(url).includes("walletsolidity") ? solid : full))) as typeof fetch;
const run = async (f: typeof fetch, amount = "25", wallet = TRON_WALLET, hash = H) => {
  const r = await verify({ wallet, amount, hash }, f);
  assert.ok(r.ok, JSON.stringify(r));
  return r.verdict;
};

test("extracts plain, linked, wrapped and OCR-confused IDs", () => {
  assert.equal(cleanHash(`TxID ${H}`), H);
  assert.equal(cleanHash(`https://etherscan.io/tx/0x${H}`), "0x" + H);
  assert.equal(cleanHash(`Txid\n${H.slice(0, 40)}\n${H.slice(40)}\nDate 2026`), H);
  assert.equal(cleanHash(`0x${H.slice(0, 30)}\n${H.slice(30)}`), "0x" + H);
  assert.equal(cleanHash("O".repeat(32) + "l".repeat(32)), "0".repeat(32) + "1".repeat(32));
});

test("does not mistake addresses or cut-off IDs for an ID", () => {
  assert.deepEqual(extractHashes(`To 0x${"a".repeat(40)} ${TRON_WALLET}`).hashes, []);
  assert.equal(extractHashes("TxID a1b2c3d4...9f8e7d6c").truncated, true);
});

test("validates wallet checksums", () => {
  assert.equal(parseWallet(TRON_WALLET)?.hex, "a614f803b6fd780986a42c78ec9c7f77e6ded13c");
  assert.equal(parseWallet(TRON_WALLET.slice(0, -1) + "u"), null);
  assert.equal(parseWallet("0x" + "Ab".repeat(20))?.family, "evm");
});

test("confirms a correct payment", async () => {
  const v = await run(reply(info()));
  assert.equal(v.level, "verified");
  assert.equal(v.received, "25.00 USDT");
});

test("rejects scams and mistakes", async () => {
  assert.equal((await run(reply(info()), "25.01")).title, "Amount is short");
  assert.equal((await run(reply(info({ log: [log(25_000_000n, "2".repeat(40))] })))).title, "Not paid to you");
  assert.equal((await run(reply(info({ log: [log(25_000_000n, WALLET_HEX, "9".repeat(40))] })))).title, "No USDT or USDC moved");
  assert.equal((await run(reply(info({ receipt: { result: "REVERT" } })))).title, "Payment failed");
  assert.equal((await run(reply({}))).title, "No such transaction");
});

test("is careful when it cannot be sure", async () => {
  assert.equal((await run(reply({}, { txID: H }))).level, "wait");
  assert.equal((await run(reply(info({ blockTimeStamp: Date.now() - 3 * 86_400_000 })))).level, "caution");
  const down = (async () => { throw new Error("offline"); }) as typeof fetch;
  assert.equal((await run(down)).level, "unknown");
  const limited = (async () => new Response("", { status: 429 })) as typeof fetch;
  assert.equal((await run(limited)).level, "unknown");
});

test("EVM: finds the right chain, waits for confirmations, uses 18 decimals on BSC", async () => {
  const wallet = "0x" + "ab".repeat(20);
  const evm = (head: number) => (async (url: any, init: any) => {
    const { method } = JSON.parse(init.body);
    const bsc = String(url).includes("bsc");
    const results: Record<string, unknown> = {
      eth_getTransactionReceipt: bsc ? { status: "0x1", blockNumber: "0x64",
        logs: [log(25n * 10n ** 18n, "ab".repeat(20), "0x55d398326f99059ff775485246999027b3197955")] } : null,
      eth_getTransactionByHash: null,
      eth_blockNumber: "0x" + head.toString(16),
      eth_getBlockByNumber: { timestamp: "0x" + Math.floor(Date.now() / 1000).toString(16) },
    };
    return new Response(JSON.stringify({ result: results[method] }));
  }) as typeof fetch;
  assert.equal((await run(evm(200), "25", wallet, "0x" + H)).level, "verified");
  assert.equal((await run(evm(101), "25", wallet, "0x" + H)).level, "wait");
});

test("asks for fixes on bad input", async () => {
  for (const [bad, field] of [[{}, "wallet"], [{ wallet: TRON_WALLET, amount: "0" }, "amount"],
    [{ wallet: TRON_WALLET, amount: "5", hash: "abc" }, "hash"], [{ wallet: TRON_WALLET, amount: "5", hash: "0x" + H }, "hash"]] as const) {
    const r = await verify(bad);
    assert.equal(r.ok ? "" : r.field, field);
  }
});

test("repairs a misread b", () => {
  assert.equal(cleanHash(H.replace("b", "h")), H);
});

test("EVM: an outage on another network does not hide a wrong-wallet payment, but does block 'no such transaction'", async () => {
  const net = (found: boolean) => (async (url: any, init: any) => {
    if (/polygon|matic/.test(String(url))) return new Response("", { status: 403 });
    const { method } = JSON.parse(init.body);
    const hit = found && String(url).includes("bsc");
    const results: Record<string, unknown> = {
      eth_getTransactionReceipt: hit ? { status: "0x1", blockNumber: "0x64",
        logs: [log(10n ** 18n, "cd".repeat(20), "0x55d398326f99059ff775485246999027b3197955")] } : null,
      eth_getTransactionByHash: null, eth_blockNumber: "0xc8", eth_getBlockByNumber: { timestamp: "0x1" },
    };
    return new Response(JSON.stringify({ result: results[method] }));
  }) as typeof fetch;
  const wallet = "0x" + "ab".repeat(20);
  assert.equal((await run(net(true), "1", wallet, "0x" + H)).title, "Not paid to you");
  assert.equal((await run(net(false), "1", wallet, "0x" + H)).level, "unknown");
});
