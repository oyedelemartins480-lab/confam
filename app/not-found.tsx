import Link from "next/link";
import { TraderBust } from "../components/art.tsx";
import { Brand } from "../components/brand.tsx";

export default function NotFound() {
  return (
    <main className="lost"><div className="wrap">
      <header className="nav"><Brand /></header>
      <h1>This page isn’t here</h1>
      <p>The link may be old or mistyped.</p>
      <Link href="/check" className="btn">Check a payment</Link>
      <TraderBust className="lost-art" />
    </div></main>
  );
}
