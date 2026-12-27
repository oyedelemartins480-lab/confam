import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const nunito = localFont({ src: "./fonts/nunito.woff2", weight: "200 1000", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://confam-sooty.vercel.app"),
  title: "Confam: check crypto payment screenshots",
  description: "Find out if the USDT or USDC really reached your wallet before you hand anything over.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffc31f" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body className={nunito.className}>{children}</body></html>;
}
