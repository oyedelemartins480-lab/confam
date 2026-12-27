# Confam

**Don't trust the screenshot. Check the chain.**

**Live:** https://confam-sooty.vercel.app

Upload a crypto payment screenshot. Confam reads the transaction ID on your device, looks it up on the blockchain and tells you whether the money really reached your wallet.

## Why
A screenshot is easy to fake, and a real transaction ID can belong to someone else's payment. So Confam checks more than "does this ID exist":

1. The transaction exists and succeeded
2. The token is official USDT or USDC (not a look-alike)
3. It paid **your** wallet
4. The amount is enough
5. It is final (enough confirmations)
6. It is recent (within 24 hours), and not already confirmed on this device

If a blockchain service is down, the answer is "couldn't check", never "fake".

## Networks
Tron (TRC20), BNB Smart Chain, Ethereum, Polygon, Base, Arbitrum.

## Run it
Needs Node 22.18 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm test
```

No database and no paid services. Optionally set `TRONGRID_API_KEY` (see `.env.example`).

## How it works
- `app/page.tsx`: landing page; `app/check`: the checker
- `components/art.tsx`: every illustration, drawn as SVG
- `lib/extract.ts`: finds the ID in OCR text or an explorer link
- `lib/lookup.ts`: reads Tron (TronGrid) and EVM chains (public RPC)
- `lib/verdict.ts`: the decision rules
- `app/api/verify`: the only server endpoint
- OCR is Tesseract.js, running in the browser; the image is never uploaded

## Limits
- It cannot prove who sent a payment. Use a different amount or address per order.
- Exchange-to-exchange transfers may never appear on-chain.
- Reuse detection is per device only.
- No Solana or TON yet, and no naira bank transfers.

## Font
Nunito, self-hosted under the SIL Open Font License (`app/fonts/OFL.txt`).
