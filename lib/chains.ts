/** Official token contracts. A look-alike token from any other contract is ignored. */
export type Token = { symbol: "USDT" | "USDC"; decimals: number };
export type Chain = {
  id: string; name: string; rpc: string[]; minConfirmations: number;
  explorer: string; tokens: Record<string, Token>;
};

const usdt = (decimals = 6): Token => ({ symbol: "USDT", decimals });
const usdc = (decimals = 6): Token => ({ symbol: "USDC", decimals });

// Order matters: the first service must answer "null" for an unknown ID. Some free ones return
// an error instead, which would turn every fake ID into "couldn't check".
export const EVM_CHAINS: Chain[] = [
  { id: "bsc", name: "BNB Smart Chain (BEP20)", minConfirmations: 15, explorer: "https://bscscan.com/tx/",
    rpc: ["https://bsc-dataseed1.bnbchain.org", "https://bsc-dataseed2.bnbchain.org", "https://bsc-rpc.publicnode.com"],
    tokens: { "55d398326f99059ff775485246999027b3197955": usdt(18), "8ac76a51cc950d9822d68b83fe1ad97b32cd580d": usdc(18) } },
  { id: "ethereum", name: "Ethereum (ERC20)", minConfirmations: 12, explorer: "https://etherscan.io/tx/",
    rpc: ["https://ethereum-rpc.publicnode.com", "https://eth.drpc.org"],
    tokens: { dac17f958d2ee523a2206206994597c13d831ec7: usdt(), a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48: usdc() } },
  { id: "polygon", name: "Polygon", minConfirmations: 64, explorer: "https://polygonscan.com/tx/",
    rpc: ["https://polygon.drpc.org", "https://1rpc.io/matic", "https://polygon-bor-rpc.publicnode.com"],
    tokens: { c2132d05d31c914a87c6611c10748aeb04b58e8f: usdt(), "3c499c542cef5e3811e1192ce70d8cc03d5c3359": usdc() } },
  { id: "base", name: "Base", minConfirmations: 20, explorer: "https://basescan.org/tx/",
    rpc: ["https://mainnet.base.org", "https://base-rpc.publicnode.com"],
    tokens: { "833589fcd6edb6e08f4c7c32d4f71b54bda02913": usdc() } },
  { id: "arbitrum", name: "Arbitrum One", minConfirmations: 20, explorer: "https://arbiscan.io/tx/",
    rpc: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com"],
    tokens: { fd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9: usdt(), af88d065e77c8cc2239327c5edb3a432268e5831: usdc() } },
];

export const TRON = {
  id: "tron", name: "Tron (TRC20)", api: "https://api.trongrid.io", explorer: "https://tronscan.org/#/transaction/",
  tokens: { a614f803b6fd780986a42c78ec9c7f77e6ded13c: usdt() } as Record<string, Token>,
};
