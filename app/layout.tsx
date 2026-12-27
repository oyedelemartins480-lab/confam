import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "../components/footer.tsx";
import "./globals.css";

const nunito = localFont({ src: "./fonts/nunito.woff2", weight: "200 1000", display: "swap" });

const title = "Confam: is that crypto payment real?";
const description = "Check any USDT or USDC payment screenshot on the blockchain before you hand anything over. Free, no account.";
export const metadata: Metadata = {
  metadataBase: new URL("https://confam-sooty.vercel.app"),
  title, description,
  authors: [{ name: "Martins Oyedele", url: "https://www.wmars.live" }],
  openGraph: { type: "website", siteName: "Confam", locale: "en_NG", title, description, url: "/" },
  twitter: { card: "summary_large_image", creator: "@martinsoyedele_", title, description },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffc31f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body className={nunito.className}><div className="page">{children}</div><Footer /></body></html>;
}
