import Link from "next/link";
import { C, Seal } from "./art.tsx";

export const REPO = "https://github.com/oyedelemartins480-lab/confam";
export const PORTFOLIO = "https://www.wmars.live";
export const Brand = ({ onDark = false }: { onDark?: boolean }) => (
  <Link href="/" className="brand"><Seal fill={onDark ? C.sun : C.ink} mark={onDark ? C.ink : C.sun} />Confam</Link>
);
