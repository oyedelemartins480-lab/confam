import Link from "next/link";
import { DanfoScene, MarketScene, StepChain, StepScan, StepWallet } from "../components/art.tsx";
import { Brand, REPO } from "../components/brand.tsx";
import { Cases } from "../components/cases.tsx";
import { EVM_CHAINS, TRON } from "../lib/chains.ts";

const STEPS = [
  { Art: StepWallet, title: "Say what you expect", text: "Paste your own wallet address and the amount the customer should pay." },
  { Art: StepScan, title: "Add the screenshot", text: "Confam finds the transaction ID in the picture. You can paste the ID or a link instead." },
  { Art: StepChain, title: "Get a straight answer", text: "It looks up the ID on the blockchain and tells you to release, wait or refuse." },
];
const NETWORKS = [TRON, ...EVM_CHAINS].map((c) => ({ name: c.name, tokens: [...new Set(Object.values(c.tokens).map((t) => t.symbol))].join(", ") }));
const FAQ = [
  ["Do you keep my screenshot?", "No. The picture is read inside your browser and never uploaded. Only your wallet address, the amount and the transaction ID are sent, so the lookup can run."],
  ["Is it safe to enter my wallet address?", "Yes. It’s the same address you give customers so they can pay you. Confam never asks for a seed phrase, private key or password. Don’t give those to anybody."],
  ["What if the screenshot has no transaction ID?", "Ask the sender for the full ID or the explorer link. Transfers inside one exchange may not have an ID at all, so check your balance in the app."],
  ["Can it check a naira bank transfer?", "No. Bank transfers aren’t on a blockchain. Confirm those in your bank app."],
  ["What does it cost?", "Nothing, and you don’t need an account."],
];

export default function Landing() {
  return (
    <>
      <div className="hero">
        <header className="wrap nav">
          <Brand />
          <nav aria-label="Main"><a href="#cases">Tricks it catches</a><a href="#how">How it works</a><a href="#questions">Questions</a></nav>
          <Link href="/check" className="btn small">Check a payment</Link>
        </header>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Anybody can show you a screenshot.</h1>
            <p>Confam checks the blockchain and tells you if the USDT or USDC really reached your wallet, before you hand anything over.</p>
            <Link href="/check" className="btn">Check a payment</Link>
          </div>
          <MarketScene className="scene" />
        </div>
      </div>

      <main>
        <section id="cases" className="wrap block">
          <h2>Five payments, one identical screenshot</h2>
          <p className="lead">You can’t spot the difference by looking. Pick a story to see what Confam would say.</p>
          <Cases />
        </section>

        <section id="how" className="how"><div className="wrap block">
          <h2>Check it while the customer waits</h2>
          <ol className="steps">
            {STEPS.map(({ Art, title, text }, i) => (
              <li key={title}><Art /><h3><span>{i + 1}</span>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div></section>

        <section className="wrap block split">
          <div>
            <h2>Where it looks</h2>
            <table>
              <thead><tr><th scope="col">Network</th><th scope="col">Coins</th></tr></thead>
              <tbody>{NETWORKS.map((n) => <tr key={n.name}><td>{n.name}</td><td>{n.tokens}</td></tr>)}</tbody>
            </table>
          </div>
          <div>
            <h2>What it can’t tell you</h2>
            <ul className="limits">
              <li><strong>Who sent the money.</strong> Two customers could claim one payment. Ask each for a slightly different amount, like 25.03.</li>
              <li><strong>What another phone has checked.</strong> Reused payments are remembered only on the device you checked them with.</li>
              <li><strong>Transfers inside one exchange.</strong> These may never touch the blockchain. Trust your balance.</li>
            </ul>
          </div>
        </section>

        <section id="questions" className="wrap block faq">
          <h2>Questions people ask</h2>
          <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </main>

      <footer className="end">
        <div className="wrap end-grid">
          <div><h2>No alert, no goods. Confam am first.</h2><Link href="/check" className="btn sun">Check a payment</Link></div>
          <DanfoScene />
        </div>
        <div className="wrap legal"><span>Confam reads public blockchain data only.</span><a href={REPO} target="_blank" rel="noreferrer">Source code on GitHub</a></div>
      </footer>
    </>
  );
}
