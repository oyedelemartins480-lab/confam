import Link from "next/link";
import { C, Seal } from "./art.tsx";

export const REPO = "https://github.com/oyedelemartins480-lab/confam";
export const Brand = () => (
  <Link href="/" className="brand"><Seal fill={C.ink} mark={C.sun} />Confam</Link>
);
