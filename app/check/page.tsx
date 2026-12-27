"use client";
import { useEffect, useRef, useState } from "react";
import { extractHashes } from "../../lib/extract.ts";
import { TraderBust, Seal } from "../../components/art.tsx";
import { Brand } from "../../components/brand.tsx";
import type { Verdict } from "../../lib/verdict.ts";

type Errors = { wallet?: string; amount?: string; hash?: string; form?: string };
type Seen = Record<string, number>;

const load = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) ?? "") as T; } catch { return fallback; }
};
const save = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
};
// Small text reads badly, so enlarge the picture before reading it.
async function enlarge(file: File): Promise<Blob | File> {
  const img = await createImageBitmap(file);
  const scale = Math.min(3, Math.max(1, 2400 / img.width), 6000 / img.height);
  if (scale <= 1) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((done) => canvas.toBlob((b) => done(b ?? file), "image/png"));
}

export default function Check() {
  const [wallet, setWallet] = useState("");
  const [amount, setAmount] = useState("");
  const [hash, setHash] = useState("");
  const [preview, setPreview] = useState("");
  const [reading, setReading] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [repeat, setRepeat] = useState<number | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const job = useRef(0);

  // Never overwrite an address typed (or filled in) before the page finished loading.
  useEffect(() => {
    const typed = (document.getElementById("wallet") as HTMLInputElement | null)?.value;
    setWallet((w) => w || typed || load("confam.wallet", ""));
  }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [verdict]);

  async function readImage(file?: File | null) {
    if (!file?.type.startsWith("image/")) return;
    const id = ++job.current;
    setPreview(URL.createObjectURL(file));
    setVerdict(null); setHash(""); setNote(""); setErrors({}); setReading(0);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        workerPath: "/ocr/worker.min.js", corePath: "/ocr", langPath: "/ocr",
        logger: (m) => { if (m.status === "recognizing text" && id === job.current) setReading(Math.round(m.progress * 100)); },
      });
      const { data } = await worker.recognize(await enlarge(file));
      await worker.terminate();
      if (id !== job.current) return;
      const { hashes, truncated } = extractHashes(data.text);
      if (hashes.length) {
        setHash(hashes[0]);
        setNote(hashes.length > 1 ? "More than one ID found. Make sure this is the transaction ID." : "ID found. Compare it with the screenshot, since reading can miss a character.");
      } else {
        setNote(truncated
          ? "The screenshot only shows part of the ID. Ask the sender for the full ID or the explorer link."
          : "No transaction ID found. Ask the sender for it and paste it below. Exchange-to-exchange transfers may have none: check your own balance.");
      }
    } catch {
      if (id === job.current) setNote("Couldn't read the image. Check your connection, or paste the ID below.");
    } finally {
      if (id === job.current) setReading(null);
    }
  }

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])][0];
      if (file) { e.preventDefault(); readImage(file); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErrors({}); setVerdict(null); setRepeat(null);
    try {
      const res = await fetch("/api/verify", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ wallet, amount, hash }), signal: AbortSignal.timeout(30_000),
      });
      const data = await res.json();
      if (!data.ok) {
        setErrors({ [data.field]: data.error });
        document.getElementById(data.field)?.focus();
        return;
      }
      save("confam.wallet", wallet.trim());
      // Remember confirmed payments on this device to catch a reused screenshot.
      const seen = load<Seen>("confam.seen", {});
      const key = data.hash.replace(/^0x/, "");
      setRepeat(seen[key] ?? null);
      if (data.verdict.level === "verified" && !seen[key]) save("confam.seen", { ...seen, [key]: Date.now() });
      setVerdict(data.verdict);
    } catch {
      setErrors({ form: "No connection to the checker. This says nothing about the payment. Try again." });
    } finally {
      setBusy(false);
    }
  }

  const edit = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    set(e.target.value); setVerdict(null); setErrors({});
  };
  const level = repeat && verdict?.level === "verified" ? "caution" : verdict?.level;

  return (
    <>
      <div className="check-top"><div className="check-wrap">
        <header className="nav"><Brand /></header>
        <h1>Check a payment</h1>
        <TraderBust className="check-scene" />
      </div></div>
      <main className="check-wrap check">
      <form onSubmit={check} noValidate>
        <label htmlFor="wallet">Your wallet address</label>
        <input id="wallet" value={wallet} onChange={edit(setWallet)} placeholder="T… or 0x…" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-invalid={!!errors.wallet} />
        <p className={errors.wallet ? "error" : "hint"}>{errors.wallet ?? "The address you asked to be paid into. Get it from your own wallet app."}</p>

        <label htmlFor="amount">Amount you expect (USDT or USDC)</label>
        <input id="amount" value={amount} onChange={edit(setAmount)} inputMode="decimal" placeholder="25.00" autoComplete="off" aria-invalid={!!errors.amount} />
        {errors.amount && <p className="error">{errors.amount}</p>}

        <p className="label">Payment screenshot</p>
        <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); readImage(e.dataTransfer.files[0]); }}>
          <input type="file" accept="image/*" className="sr" onChange={(e) => { readImage(e.target.files?.[0]); e.target.value = ""; }} />
          {preview ? <img src={preview} alt="Screenshot you chose" /> : <svg className="plus" viewBox="0 0 48 48" aria-hidden><path d="M24 32V10M14 19l10-10 10 10M8 32v8h32v-8" /></svg>}
          <strong>{preview ? "Choose another screenshot" : "Upload screenshot"}</strong>
        </label>
        <p className="hint" role="status">
          {reading !== null ? `Reading screenshot… ${reading}%` : note}
        </p>

        <label htmlFor="hash">Transaction ID or explorer link</label>
        <textarea id="hash" rows={3} value={hash} onChange={edit(setHash)} autoCapitalize="off" spellCheck={false} aria-invalid={!!errors.hash} />
        {errors.hash && <p className="error">{errors.hash}</p>}

        {errors.form && <p className="error" role="alert">{errors.form}</p>}
        <div className="cta">
          <button className="btn" disabled={busy || reading !== null}>{busy ? "Checking the blockchain…" : "Check payment"}</button>
        </div>
      </form>

      {verdict && level && (
        <section ref={resultRef} className={`result ${level}`} aria-live="polite">
          <Seal tone={level} className="badge" />
          <h2>{repeat && verdict.level === "verified" ? "Already checked before" : verdict.title}</h2>
          <p>{repeat && verdict.level === "verified"
            ? `You confirmed this same payment on ${new Date(repeat).toLocaleString()}. Don’t deliver twice.`
            : verdict.advice}</p>
          {verdict.checks.length > 0 && (
            <ul>
              {verdict.checks.map((c) => (
                <li key={c.label}>
                  <Seal tone={c.ok === false ? "rejected" : c.ok ? "verified" : "unknown"} className={c.ok === false ? "mark bad" : c.ok ? "mark good" : "mark"} />
                  <div><strong>{c.label}<span className="sr">{c.ok === false ? ": failed" : c.ok ? ": passed" : ": unknown"}</span></strong><small>{c.detail}</small></div>
                </li>
              ))}
            </ul>
          )}
          {verdict.explorerUrl && <a href={verdict.explorerUrl} target="_blank" rel="noreferrer">View on block explorer</a>}
        </section>
      )}

      <p className="fine">Your screenshot is read on this device and never uploaded. Confam never asks for your keys or password. It can’t tell who sent a payment, so ask each customer for a slightly different amount when you can.</p>
      </main>
    </>
  );
}
