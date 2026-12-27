// Serve the text-reading (OCR) files from our own site instead of a third-party CDN.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
mkdirSync("public/ocr", { recursive: true });
cpSync("node_modules/tesseract.js/dist/worker.min.js", "public/ocr/worker.min.js");
cpSync("node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "public/ocr/eng.traineddata.gz");
for (const f of readdirSync("node_modules/tesseract.js-core")) {
  if (/-lstm\.wasm(\.js)?$/.test(f)) cpSync(`node_modules/tesseract.js-core/${f}`, `public/ocr/${f}`);
}
