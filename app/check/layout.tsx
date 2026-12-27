import type { Metadata } from "next";
const title = "Check a payment | Confam";
const description = "Upload the screenshot, add your wallet and the amount. Confam tells you if the USDT or USDC really came.";
export const metadata: Metadata = {
  title, description,
  openGraph: { type: "website", siteName: "Confam", locale: "en_NG", title, description, url: "/check" },
  twitter: { card: "summary_large_image", creator: "@martinsoyedele_", title, description },
};
export default function CheckLayout({ children }: { children: React.ReactNode }) { return children; }
