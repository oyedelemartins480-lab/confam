import { EVM_CHAINS, TRON, type Chain, type Token } from "./chains.ts";

export type Transfer = { token: Token; to: string; amount: bigint };
export type Found = {
  status: "found"; chainId: string; chainName: string; explorerUrl: string;
  success: boolean; final: boolean; confirmations?: number; timestamp?: number; transfers: Transfer[];
};
export type Lookup =
  | Found
  | { status: "pending"; chainName: string }
  | { status: "missing" }
  | { status: "error"; chainName: string };

export type Fetch = typeof fetch;
type Log = { address: string; topics: string[]; data: string };

const TRANSFER = "ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const bare = (h: string) => h.toLowerCase().replace(/^0x/, "");

export function decodeTransfers(logs: Log[], tokens: Record<string, Token>): Transfer[] {
  const out: Transfer[] = [];
  for (const log of logs) {
    const token = tokens[bare(log.address)];
    if (!token || log.topics.length !== 3 || bare(log.topics[0]) !== TRANSFER) continue;
    out.push({ token, to: bare(log.topics[2]).slice(-40), amount: BigInt("0x" + (bare(log.data) || "0")) });
  }
  return out;
}

async function postJson(f: Fetch, url: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await f(url, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
    headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function rpc(f: Fetch, chain: Chain, method: string, params: unknown[]): Promise<any> {
  let last: unknown;
  for (const url of chain.rpc) {
    try {
      const json = await postJson(f, url, { jsonrpc: "2.0", id: 1, method, params });
      if (json.error || json.result === undefined) throw new Error("RPC error");
      return json.result;
    } catch (e) { last = e; }
  }
  throw last;
}

export async function lookupEvm(f: Fetch, chain: Chain, hash: string): Promise<Lookup> {
  const id = "0x" + bare(hash);
  try {
    const receipt = await rpc(f, chain, "eth_getTransactionReceipt", [id]);
    if (!receipt) {
      const tx = await rpc(f, chain, "eth_getTransactionByHash", [id]);
      return tx ? { status: "pending", chainName: chain.name } : { status: "missing" };
    }
    const [head, block] = await Promise.all([
      rpc(f, chain, "eth_blockNumber", []),
      rpc(f, chain, "eth_getBlockByNumber", [receipt.blockNumber, false]),
    ]);
    const confirmations = Math.max(0, Number(BigInt(head) - BigInt(receipt.blockNumber)) + 1);
    return {
      status: "found", chainId: chain.id, chainName: chain.name, explorerUrl: chain.explorer + id,
      success: receipt.status === "0x1", confirmations, final: confirmations >= chain.minConfirmations,
      timestamp: block ? Number(BigInt(block.timestamp)) * 1000 : undefined,
      transfers: decodeTransfers(receipt.logs ?? [], chain.tokens),
    };
  } catch {
    return { status: "error", chainName: chain.name };
  }
}

export async function lookupTron(f: Fetch, hash: string, apiKey?: string): Promise<Lookup> {
  const value = bare(hash);
  const headers: Record<string, string> = apiKey ? { "TRON-PRO-API-KEY": apiKey } : {};
  try {
    // The "solidity" endpoint only returns blocks that can no longer be reversed.
    const info = await postJson(f, `${TRON.api}/walletsolidity/gettransactioninfobyid`, { value }, headers);
    if (info.Error) throw new Error(info.Error);
    if (!info.id) {
      const tx = await postJson(f, `${TRON.api}/wallet/gettransactionbyid`, { value }, headers);
      if (tx.Error) throw new Error(tx.Error);
      return tx.txID ? { status: "pending", chainName: TRON.name } : { status: "missing" };
    }
    return {
      status: "found", chainId: TRON.id, chainName: TRON.name, explorerUrl: TRON.explorer + value,
      success: info.result !== "FAILED" && (!info.receipt?.result || info.receipt.result === "SUCCESS"),
      final: true, timestamp: info.blockTimeStamp,
      transfers: decodeTransfers(info.log ?? [], TRON.tokens),
    };
  } catch {
    return { status: "error", chainName: TRON.name };
  }
}

export function lookupAll(f: Fetch, family: "tron" | "evm", hash: string, apiKey?: string): Promise<Lookup[]> {
  return family === "tron"
    ? Promise.all([lookupTron(f, hash, apiKey)])
    : Promise.all(EVM_CHAINS.map((c) => lookupEvm(f, c, hash)));
}
