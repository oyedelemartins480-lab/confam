import Link from "next/link";
import { Brand, PORTFOLIO, REPO } from "./brand.tsx";

// The MARS logo as centrelines, the same ones the portfolio's intro draws.
const MARS = [
  "M22 22L136 186Q164 230 192 186L310 22V386", "M589 18L722 388", "M452 388L497 258Q501 248 512 248H640",
  "M777 25H868A111 111 0 0 1 868 247H790", "M942 284L998 386",
  "M1348 52C1305 22 1265 24 1240 24C1185 24 1150 58 1150 112C1150 172 1205 190 1262 202C1330 216 1380 240 1380 300C1380 355 1335 386 1262 386C1205 386 1168 372 1142 354",
];

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <div><Brand onDark /><p>Check that the USDT or USDC really landed before you hand anything over. It never asks for your keys or password.</p></div>
          <nav aria-labelledby="foot-use"><h2 id="foot-use">Confam</h2><ul>
            <li><Link href="/check">Check a payment</Link></li>
            <li><Link href="/#cases">Tricks it catches</Link></li>
            <li><Link href="/#how">How it works</Link></li>
            <li><Link href="/#questions">Questions</Link></li>
          </ul></nav>
          <nav aria-labelledby="foot-project"><h2 id="foot-project">Project</h2><ul>
            <li><a href={REPO}>Source code</a></li>
            <li><a href={`${REPO}/issues/new/choose`}>Report a problem</a></li>
          </ul></nav>
        </div>
        <a className="maker" href={PORTFOLIO} aria-label="Made by MARS. See the portfolio.">
          <span className="maker-by">Made by</span>
          <svg viewBox="0 0 1400 407" aria-hidden>
            <defs><linearGradient id="mars-steel" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="407"><stop stopColor="#fff" /><stop offset=".5" stopColor="#97a1b3" /><stop offset="1" stopColor="#eef1f6" /></linearGradient></defs>
            {MARS.map((d, i) => <path key={d} d={d} pathLength={1} style={{ "--i": i } as React.CSSProperties} />)}
          </svg>
          <span className="maker-go">See my portfolio</span>
        </a>
      </div>
    </footer>
  );
}
