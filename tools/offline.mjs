import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
const read = (file) => readFileSync(file, "utf8");
const inline = (file, mime) =>
  "data:" +
  mime +
  ";base64," +
  readFileSync("public/" + file).toString("base64");
const css = read("app/style.css").replace(
  /url\(['"]?\.\.\/public\/(manrope(?:-ext)?\.woff2)['"]?\)/g,
  (_, name) => "url(" + inline(name, "font/woff2") + ")",
);
if (css.includes("../public/")) throw Error("Unpacked font");
const out = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents:
      "import {createRoot} from 'react-dom/client';import Page from './app/page';createRoot(document.getElementById('app')).render(<Page/>);",
  },
  platform: "browser",
  target: "es2022",
  bundle: true,
  minify: true,
  jsx: "automatic",
  write: false,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
let js = out.outputFiles[0].text;
for (const [name, mime] of [
  ["moda.webp", "image/webp"],
  ["film.vtt", "text/vtt"],
  ["en.vtt", "text/vtt"],
  ["film.mp4", "video/mp4"],
]) {
  if (!js.includes("./" + name)) throw Error("Missing " + name);
  js = js.replaceAll("./" + name, inline(name, mime));
}
js = js.replace(/<\/script/gi, "<\\/script");
const license = read("public/Manrope-license.txt").replaceAll("--", "- -");
const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src data:; script-src 'unsafe-inline'; font-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Başvurdum, Kabul Edildim mi? · Kıyıda</title><style>${css}</style></head><body><div id="app"></div><noscript>Bu demoyu görmek için JavaScript’i etkinleştir.</noscript><script>${js}</script><!--${license}--></body></html>`;
writeFileSync("Kiyida.html", html);
console.log("Self-contained HTML", Buffer.byteLength(html), "bytes");
