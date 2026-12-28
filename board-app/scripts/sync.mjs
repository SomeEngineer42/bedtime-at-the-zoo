// The game lives in ../zoo/index.html. This makes the Board copy: bundled font instead of a web one, plus the Board SDK.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
const src = new URL("../../zoo/index.html", import.meta.url);
let html;
try { html = readFileSync(src, "utf8"); } catch { throw new Error("Can't find ../zoo/index.html next to board-app"); }
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n?/, "")
  .replace("</body>", '<script type="module" src="./src/board.js"></script>\n</body>');
writeFileSync(new URL("../index.html", import.meta.url), html);
copyFileSync(new URL("../../zoo/voice.js", import.meta.url), new URL("../public/voice.js", import.meta.url));
