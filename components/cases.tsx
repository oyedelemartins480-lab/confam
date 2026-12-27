"use client";
import { useState } from "react";
import { CaseArt, ReceiptPhone, Seal, type Tone } from "./art.tsx";

const CASES: { id: keyof typeof CaseArt; name: string; tone: Tone; verdict: string; why: string }[] = [
  { id: "edited", name: "The picture was edited", tone: "rejected", verdict: "No such transaction", why: "The ID was made up, so the blockchain has no record of it." },
  { id: "borrowed", name: "The ID is from someone else’s payment", tone: "rejected", verdict: "Not paid to you", why: "The transaction is real, but the money went to a different wallet." },
  { id: "token", name: "They sent a look-alike token", tone: "rejected", verdict: "No USDT or USDC moved", why: "It is called USDT, but it didn’t come from the official contract. It’s worth nothing." },
  { id: "old", name: "It’s last week’s payment again", tone: "caution", verdict: "Real, but not recent", why: "It did reach you, days ago. Someone may want a second delivery for one payment." },
  { id: "real", name: "The money really came", tone: "verified", verdict: "Payment confirmed", why: "Right wallet, full amount, official token, and it’s recent. Release the goods." },
];

export function Cases() {
  const [open, setOpen] = useState(0);
  const now = CASES[open];
  return (
    <div className="cases">
      <div className="case-phone">
        <ReceiptPhone />
        <div key={now.id} className={`stamp ${now.tone}`} aria-hidden><Seal tone={now.tone} />{now.verdict}</div>
      </div>
      <ul className="case-list">
        {CASES.map((c, i) => (
          <li key={c.id} className={i === open ? "on" : ""}>
            <button type="button" aria-expanded={i === open} aria-controls={`case-${c.id}`} onClick={() => setOpen(i)}>
              {CaseArt[c.id]}<span>{c.name}</span>
            </button>
            <div id={`case-${c.id}`} hidden={i !== open} className={`case-body ${c.tone}`}>
              <strong>{c.verdict}</strong><p>{c.why}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
