#!/usr/bin/env node
/**
 * Carpeta de inversión — Ceibo Vidal · compilación
 *
 * Uso (desde esta carpeta):
 *   node build.mjs            Genera el HTML y los dos PDF.
 *   node build.mjs --html     Genera solo carpeta-de-inversion.html (vista previa).
 *   node verify.mjs           Control de calidad (cálculos, desbordes, páginas, enlaces).
 *
 * Para actualizar el documento:
 *   - Datos, porcentajes, escenarios, fechas, casos  → data/inversion.config.mjs
 *   - Precios y superficies                           → ../brochure/carpeta-de-venta.html (lista de precios)
 *   - Textos y composición de páginas                 → src/pages.mjs · src/investment.css
 *
 * Requiere: Node 20+, Google Chrome, Ghostscript (`gs`) y `sharp` (node_modules de la raíz).
 * Las tipografías se cargan desde Google Fonts, igual que la carpeta de venta: hace falta conexión.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

import cfg from "./data/inversion.config.mjs";
import { loadSalesSource } from "./src/sales-source.mjs";
import { buildModel } from "./src/calc.mjs";
import { buildPages } from "./src/pages.mjs";
import { usd } from "./src/format.mjs";

export const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const HTML_OUT = path.join(ROOT, "carpeta-de-inversion.html");
export const CHROME =
  process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CACHE = path.join(ROOT, ".cache");
const IMG_CACHE = path.join(CACHE, "img");
const PAGE_BG = "#21201E";

sharp.cache(false);

/* ─── Imágenes ───────────────────────────────────────────────── */

/** Imágenes derivadas (ninguna: las páginas de contenido no llevan imágenes). */
const DERIVED = {};

/** Ancho máximo (px) al que se incrusta cada imagen. A4 a 300 dpi = 2480 px de ancho. */
const MAX_W_DEFAULT = 2000;
const MAX_W = {};

const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 10);
const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join("/");

function veilSvg(w, h, veils) {
  const defs = veils
    .map((v, i) => {
      const [y1, y2] = v.side === "top" ? [0, 1] : [1, 0];
      return `<linearGradient id="g${i}" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" stop-color="${PAGE_BG}" stop-opacity="${v.opacity}"/><stop offset="1" stop-color="${PAGE_BG}" stop-opacity="0"/></linearGradient>`;
    })
    .join("");
  const rects = veils
    .map((v, i) => {
      const rh = Math.round(h * v.size);
      const y = v.side === "top" ? 0 : h - rh;
      return `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="url(#g${i})"/>`;
    })
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs>${rects}</svg>`);
}

async function buildDerived(name) {
  const spec = DERIVED[name];
  if (!spec) throw new Error(`Imagen derivada desconocida: ${name}`);
  const srcAbs = path.join(ROOT, spec.src);
  const key = hash(JSON.stringify(spec) + fs.statSync(srcAbs).mtimeMs);
  const out = path.join(IMG_CACHE, `${key}-${name}`);
  if (fs.existsSync(out)) return rel(out);

  let img = sharp(srcAbs, { limitInputPixels: false });
  if (spec.trim) {
    img = sharp(await img.trim().toBuffer()).resize({ width: spec.width, withoutEnlargement: true });
    await img.png({ compressionLevel: 9 }).toFile(out);
    return rel(out);
  }
  const meta = await img.metadata();
  const cropH = Math.min(meta.height, Math.round(meta.width / spec.aspect));
  const top = Math.round((meta.height - cropH) * spec.focusY);
  const w = Math.min(spec.width, meta.width);
  const h = Math.round(w / spec.aspect);
  img = img.extract({ left: 0, top, width: meta.width, height: cropH }).resize(w, h);
  if (spec.modulate) img = img.modulate(spec.modulate);
  const base = await img.toBuffer();
  await sharp(base)
    .composite(spec.veils ? [{ input: veilSvg(w, h, spec.veils) }] : [])
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(out);
  return rel(out);
}

async function optimizeAsset(src) {
  const srcAbs = path.join(ROOT, decodeURIComponent(src));
  if (!fs.existsSync(srcAbs)) throw new Error(`No existe la imagen: ${src}`);
  const stat = fs.statSync(srcAbs);
  const base = path.basename(srcAbs);
  const maxW = MAX_W[base] ?? MAX_W_DEFAULT;
  const meta = await sharp(srcAbs, { limitInputPixels: false }).metadata();
  if (stat.size < 400_000 && meta.width <= maxW) return src; // liviana: se usa tal cual
  const alpha = meta.hasAlpha;
  const out = path.join(IMG_CACHE, `${hash(src + stat.mtimeMs + maxW)}-${base.replace(/\.\w+$/, "")}.${alpha ? "png" : "jpg"}`);
  if (!fs.existsSync(out)) {
    const img = sharp(srcAbs, { limitInputPixels: false }).resize({ width: maxW, withoutEnlargement: true });
    if (alpha) await img.png({ compressionLevel: 9 }).toFile(out);
    else await img.jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(out);
  }
  return rel(out);
}

async function processImages(html) {
  fs.mkdirSync(IMG_CACHE, { recursive: true });
  const srcs = [...new Set([...html.matchAll(/\ssrc="((?:assets|derived)\/[^"]+)"/g)].map((m) => m[1]))];
  const map = {};
  for (const s of srcs) {
    map[s] = s.startsWith("derived/") ? await buildDerived(s.slice("derived/".length)) : await optimizeAsset(s);
  }
  return html.replace(/(\ssrc=")((?:assets|derived)\/[^"]+)(")/g, (_, a, s, b) => a + map[s] + b);
}

/* ─── Documento ──────────────────────────────────────────────── */

const QA_SCRIPT = `
(function () {
  if (!new URLSearchParams(location.search).has("qa")) return;
  var MEDIA = ".iv-close-hero, .cover-hero, .loc-shot, .loc-map-frame, .iv-photo, .tipo-thumb, .iv-case-img";
  window.addEventListener("load", function () {
    Promise.all([
      document.fonts.load('500 16px "M PLUS U"', "Aa1"),
      document.fonts.load("500 16px Montserrat", "Aa1"),
    ]).catch(function () { return [[], []]; }).then(function (ff) {
      var okFace = function (l) { return l.length > 0 && l.every(function (f) { return f.status === "loaded"; }); };
      var out = {
        fonts: { mplus: okFace(ff[0]), montserrat: okFace(ff[1]) },
        images: [], pages: []
      };
      document.querySelectorAll("img").forEach(function (im) {
        if (!im.complete || !im.naturalWidth) out.images.push(im.getAttribute("src") || im.getAttribute("data-render") || "(sin src)");
      });
      document.querySelectorAll(".page").forEach(function (p, i) {
        var pr = p.getBoundingClientRect();
        var pf = p.querySelector(".pf");
        var limit = pf ? pf.getBoundingClientRect().top : pr.bottom;
        var issues = [];
        p.querySelectorAll("*").forEach(function (el) {
          if (el.closest(".pf") || el.closest(MEDIA)) return;
          var leaf = el.children.length === 0 || el.tagName === "TABLE" || el.tagName === "IMG";
          if (!leaf) return;
          var r = el.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var name = el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined ? "." + String(el.className).trim().split(/\\s+/).join(".") : "");
          var txt = (el.textContent || "").trim().slice(0, 40);
          if (r.bottom > limit + 0.5) issues.push({ tipo: "invade-pie", el: name, txt: txt, exceso: Math.round(r.bottom - limit) });
          if (r.right > pr.right + 0.5 || r.left < pr.left - 0.5) issues.push({ tipo: "fuera-de-pagina", el: name, txt: txt });
          if (el.tagName !== "IMG" && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible") issues.push({ tipo: "texto-recortado", el: name, txt: txt });
        });
        p.querySelectorAll(".iv, .iv-card, .iv-rgrid > *, .iv-table, .iv-flow .step").forEach(function (el) {
          var r = el.getBoundingClientRect();
          var cs = getComputedStyle(el);
          var innerRight = r.right - parseFloat(cs.paddingRight || 0);
          el.querySelectorAll(":scope > *, :scope > * > *").forEach(function (c) {
            var cr = c.getBoundingClientRect();
            if (cr.width && cr.right > r.right + 1) issues.push({ tipo: "desborde-horizontal", el: (c.className || c.tagName), txt: (c.textContent || "").trim().slice(0, 40), exceso: Math.round(cr.right - r.right) });
          });
        });
        out.pages.push({ n: i + 1, id: p.getAttribute("data-id"), issues: issues });
      });
      var pre = document.createElement("pre");
      pre.id = "qa-report";
      pre.textContent = JSON.stringify(out);
      document.body.appendChild(pre);
    });
  });
})();`;

export async function buildHtml({ log = console.log } = {}) {
  const sales = loadSalesSource(path.resolve(ROOT, cfg.fuenteVentas));
  const model = buildModel(cfg, sales.unidades);
  const warnings = [];

  // Consistencia entre la configuración y la lista de precios.
  const dif = Math.abs(model.supComercialLista - cfg.proyecto.supComercializableM2) / cfg.proyecto.supComercializableM2;
  if (dif > 0.01) {
    warnings.push(
      `La superficie comercializable configurada (${cfg.proyecto.supComercializableM2} m²) difiere de la suma de la lista de precios (${model.supComercialLista} m²).`,
    );
  }
  if (cfg.casoPrincipal.precioListaOverride != null) {
    warnings.push(
      `El caso principal usa un precio de lista forzado (${usd(cfg.casoPrincipal.precioListaOverride)}) distinto del publicado para ${cfg.casoPrincipal.unidad} (${usd(model.porId[cfg.casoPrincipal.unidad].precioLista)}).`,
    );
  }

  const pages = buildPages(cfg, model, sales);

  // Portada institucional: mismo sello, con el nombre de esta carpeta.
  const portada = pages.find((p) => p.id === "portada");
  const capRe = /(<div class="seal-cap">)[^<]*(<\/div>)/;
  if (!capRe.test(portada.html)) warnings.push("No se encontró la leyenda de la portada institucional.");
  portada.html = portada.html.replace(capRe, `$1${cfg.documento.titulo} · ${cfg.documento.proyecto}$2`);

  // Portada con la fachada: la misma página de la carpeta de venta; solo cambia el nombre del documento.
  const fachada = pages.find((p) => p.id === "portada-fachada");
  const barRe = /(<div class="cover-bar">[\s\S]*?<span>)[^<]*(<\/span>)/;
  if (!barRe.test(fachada.html)) warnings.push("No se encontró el rótulo de la portada con fachada.");
  fachada.html = fachada.html.replace(barRe, `$1${cfg.documento.titulo}$2`);

  // Lista de precios: ajustes declarados en la configuración.
  const lista = pages.find((p) => p.id === "lista-precios");
  for (const a of cfg.listaPrecios.ajustes) {
    if (!lista.html.includes(a.buscar)) warnings.push(`Ajuste de lista de precios sin efecto: no se encontró "${a.buscar}".`);
    lista.html = lista.html.replaceAll(a.buscar, a.reemplazar);
  }

  // Renders declarados con data-render en la carpeta de venta.
  // Numeración física: la lista de precios es la página 03 de 12 (las dos portadas no llevan pie).
  const total = String(pages.length).padStart(2, "0");
  let n = pages.filter((p) => p.cover).length;
  const body = pages
    .map((p) => {
      let h = p.html.replace(/<img([^>]*?)data-render="(\w+)"/g, (all, pre, key) => {
        if (!sales.renders[key]) throw new Error(`Render desconocido: ${key}`);
        return `<img${pre}src="${sales.renders[key]}"`;
      });
      h = h.replace(/^<div class="page/, `<div data-id="${p.id}" class="page`);
      if (!p.cover) {
        n += 1;
        const label = `${String(n).padStart(2, "0")} / ${total}`;
        const re = /<span>\d\d \/ \d\d<\/span>(\s*<\/div>\s*<\/div>\s*)$/;
        if (!re.test(h)) throw new Error(`No se pudo numerar la página "${p.id}".`);
        h = h.replace(re, `<span>${label}</span>$1`);
      }
      return `<!-- ${p.id} -->\n${h}`;
    })
    .join("\n\n");

  const css = fs.readFileSync(path.join(ROOT, "src/investment.css"), "utf8");
  let html = `<!DOCTYPE html>
<!-- ARCHIVO GENERADO por build.mjs. No editar a mano: los cambios se pierden al recompilar. -->
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${cfg.documento.proyecto} — ${cfg.documento.titulo} · Vidal 3849</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ${sales.fontLinks}
  <!-- Identidad: CSS de la carpeta de venta (${cfg.fuenteVentas}) -->
  <style>${sales.css}</style>
  <!-- Componentes de la carpeta de inversión (src/investment.css) -->
  <style>
${css}
  </style>
</head>
<body>

${body}

<script>${QA_SCRIPT}</script>
</body>
</html>
`;
  html = await processImages(html);
  fs.writeFileSync(HTML_OUT, html);
  log(`HTML   ${rel(HTML_OUT)} · ${pages.length} páginas`);
  for (const w of warnings) log(`AVISO  ${w}`);
  return { pages, model, sales, warnings };
}

export function chrome(args, opts = {}) {
  fs.mkdirSync(path.join(CACHE, "chrome-profile"), { recursive: true });
  return execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      "--no-first-run",
      "--virtual-time-budget=20000",
      `--user-data-dir=${path.join(CACHE, "chrome-profile")}`,
      ...args,
    ],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024, ...opts },
  );
}

const mb = (f) => (fs.statSync(f).size / 1024 / 1024).toFixed(1) + " MB";

function buildPdfs(log = console.log) {
  const max = path.join(ROOT, cfg.documento.pdfMaxima);
  const lite = path.join(ROOT, cfg.documento.pdfLiviana);

  chrome(["--no-pdf-header-footer", `--print-to-pdf=${max}`, pathToFileURL(HTML_OUT).href]);
  log(`PDF    ${cfg.documento.pdfMaxima} · ${mb(max)}`);

  // Versión liviana: mismas páginas, imágenes a 200 dpi (mismo criterio que la carpeta de venta "mail").
  execFileSync("gs", [
    "-sDEVICE=pdfwrite",
    "-dCompatibilityLevel=1.5",
    "-dPDFSETTINGS=/ebook",
    "-dColorImageResolution=200",
    "-dGrayImageResolution=200",
    "-dDetectDuplicateImages=true",
    "-dNOPAUSE",
    "-dQUIET",
    "-dBATCH",
    `-sOutputFile=${lite}`,
    max,
  ]);
  log(`PDF    ${cfg.documento.pdfLiviana} · ${mb(lite)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildHtml();
  if (!process.argv.includes("--html")) buildPdfs();
}
