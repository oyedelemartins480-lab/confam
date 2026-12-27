[![Confam: is that payment real?](app/opengraph-image.png)](https://confam-sooty.vercel.app)

# Confam

[![CI](https://github.com/oyedelemartins480-lab/confam/actions/workflows/ci.yml/badge.svg)](https://github.com/oyedelemartins480-lab/confam/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-16213a)](LICENSE)

Somebody shows you a screenshot and says they've sent the USDT. Confam checks the blockchain and tells you if it really reached your wallet, before you hand anything over.

**[Try it live](https://confam-sooty.vercel.app)**. It's free and needs no account.

![Three answers from Confam: payment confirmed, not paid to you, and no such transaction](docs/verdicts.png)

<sub>Sample data.</sub>

## Tricks it catches

A screenshot is easy to edit, and even a real transaction ID can belong to someone else's payment. So Confam doesn't only ask whether the ID exists.

| What the sender did | What Confam says |
| --- | --- |
| Edited the picture and made up an ID | No such transaction |
| Used the ID of someone else's payment | Not paid to you |
| Sent a worthless token named "USDT" | No USDT or USDC moved |
| Sent less than agreed | Amount is short |
| Showed you last week's payment again | Real, but not recent |
| Paid you properly | Payment confirmed |

If a blockchain service is down, the answer is "couldn't check", never "fake".

## How it works

![Say what you expect, add the screenshot, get a straight answer](docs/how-it-works.png)

The browser reads the transaction ID from the picture. The server looks that ID up on the matching blockchain, then compares the payment with your wallet and amount.

The screenshot never leaves your device. Only the wallet address, the amount and the transaction ID are sent.

| Network | Coins |
| --- | --- |
| Tron (TRC20) | USDT |
| BNB Smart Chain (BEP20) | USDT, USDC |
| Ethereum (ERC20) | USDT, USDC |
| Polygon | USDT, USDC |
| Base | USDC |
| Arbitrum One | USDT, USDC |

## Run it locally

You need Node 22.18 or newer. There is no database and nothing to pay for.

```bash
git clone https://github.com/oyedelemartins480-lab/confam.git
cd confam
npm install
npm run dev      # http://localhost:3000
```

Run the tests with `npm test`. They use simulated blockchain replies, so they work offline.

`TRONGRID_API_KEY` is optional. A free key from [TronGrid](https://www.trongrid.io) raises the limit on Tron lookups. Copy `.env.example` to `.env.local` and add it there.

## API

`POST /api/verify`, limited to about 20 checks a minute per visitor.

```bash
curl https://confam-sooty.vercel.app/api/verify \
  -H "content-type: application/json" \
  -d '{"wallet": "YOUR_WALLET", "amount": "25", "hash": "TRANSACTION_ID"}'
```

`verdict.level` is one of `verified`, `caution`, `wait`, `rejected` or `unknown`. `verdict.checks` lists each check and whether it passed.

## Where things are

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Landing page |
| `app/check/` | The checker |
| `app/api/verify/` | The only server endpoint |
| `lib/extract.ts` | Finds the ID in screenshot text or an explorer link |
| `lib/chains.ts` | Networks, lookup services and official token contracts |
| `lib/lookup.ts` | Reads the blockchains |
| `lib/verdict.ts` | Decides the answer |
| `components/art.tsx` | Every illustration, drawn as SVG |

Built with Next.js, TypeScript and [Tesseract.js](https://github.com/naptha/tesseract.js).

## What it can't do

- **Say who sent a payment.** Ask each customer for a slightly different amount, like 25.03.
- **See transfers inside one exchange.** They may never touch the blockchain, so check your balance.
- **Remember payments across devices.** Reused payments are only remembered on the device that checked them.
- **Check naira bank transfers, Solana or TON.**

## Contributing

Found a wrong answer? [Open an issue](https://github.com/oyedelemartins480-lab/confam/issues/new/choose). For a code change, add a test in `test/verify.test.ts` and make sure `npm test` passes.

## License

[MIT](LICENSE). The Nunito font is under the [SIL Open Font License](app/fonts/OFL.txt).

Made by [MARS](https://www.wmars.live).
