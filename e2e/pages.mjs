// Serve out/ como o GitHub Pages: sob a raiz do projeto, sem cabeçalhos próprios, com 404.html e pedidos parciais.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const [, , raiz, porta] = process.argv;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".wasm": "application/wasm", ".m4a": "audio/mp4", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
const info = (f) => statSync(f, { throwIfNoEntry: false });

createServer((req, res) => {
  const { pathname, search } = new URL(req.url, "http://x"), caminho = decodeURIComponent(pathname);
  let arquivo = caminho.startsWith(`${raiz}/`) ? join("out", normalize(caminho.slice(raiz.length))) : "";
  if (arquivo && info(arquivo)?.isDirectory()) {
    if (!caminho.endsWith("/")) return res.writeHead(301, { location: `${pathname}/${search}` }).end();
    arquivo = join(arquivo, "index.html");
  }
  const achou = arquivo && info(arquivo)?.isFile();
  if (!achou) arquivo = "out/404.html";
  const { size } = info(arquivo), tipo = TIPOS[extname(arquivo)] ?? "application/octet-stream";
  const parte = achou && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  const [de, ate] = parte ? [Number(parte[1]), Math.min(Number(parte[2] || size - 1), size - 1)] : [0, size - 1];
  res.writeHead(achou ? (parte ? 206 : 200) : 404, { "content-type": tipo, "content-length": ate - de + 1, "accept-ranges": "bytes",
    ...(parte && { "content-range": `bytes ${de}-${ate}/${size}` }) });
  createReadStream(arquivo, { start: de, end: ate }).on("error", () => res.destroy()).pipe(res);
}).listen(Number(porta), "127.0.0.1");
