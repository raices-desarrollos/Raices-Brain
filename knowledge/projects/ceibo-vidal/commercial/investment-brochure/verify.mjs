#!/usr/bin/env node
/**
 * Verificación de la carpeta de inversión.
 *
 *   node verify.mjs            fórmulas + coherencia de datos + QA de maquetación + PDFs
 *   node verify.mjs --links    además comprueba por HTTP los enlaces externos
 *
 * No modifica ningún archivo. Sale con código 1 si alguna comprobación falla.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PDFDocument, PDFName, PDFDict, PDFArray } from "pdf-lib";
import cfg from "./data/inversion.config.mjs";
import { ROOT, HTML_OUT, buildHtml, chrome } from "./build.mjs";
import { adquisicion, escenario } from "./src/calc.mjs";

let fails = 0;
const ok = (cond, msg, detail = "") => {
  if (!cond) fails++;
  console.log(`${cond ? "  ok " : "FALLA"}  ${msg}${!cond && detail ? ` → ${detail}` : ""}`);
};
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const r2 = (x) => Math.round(x * 10000) / 100;

/* 1 · Fórmulas, contra el ejemplo numérico del brief (lista USD 96.000, 37 m², contado −4%) */
console.log("\n1 · Fórmulas (ejemplo de control del brief: USD 96.000)");
{
  const cond = { anticipoPct: 0.3, cuotasReferencia: 24, descuentoContadoPct: 0.04 };
  const a = adquisicion(96000, cond);
  ok(a.contado === 92160, "contado = 92.160", a.contado);
  ok(a.anticipo === 28800 && a.saldo === 67200, "anticipo 28.800 · saldo 67.200", `${a.anticipo}/${a.saldo}`);
  const esperado = [
    [3020, 111740, 19580, 21.25, 6.63, 4470, 15110, 16.4],
    [3255, 120435, 28275, 30.68, 9.33, 4817, 23458, 25.45],
    [3490, 129130, 36970, 40.12, 11.9, 5165, 31805, 34.51],
  ];
  for (const [usdM2, rev, gan, rt, ra, com, post, rpost] of esperado) {
    const e = escenario({ capital: a.contado, m2: 37, usdM2, anios: 3, comisionPct: 0.04 });
    ok(e.reventa === rev && e.ganancia === gan, `USD ${usdM2}/m²: reventa ${rev} · ganancia ${gan}`, `${e.reventa}/${e.ganancia}`);
    ok(near(r2(e.retornoTotal), rt, 0.011), `  retorno total ${rt}%`, r2(e.retornoTotal));
    ok(near(r2(e.retornoAnual), ra, 0.011), `  retorno anualizado ${ra}%`, r2(e.retornoAnual));
    ok(e.comision === com && e.gananciaPostComision === post, `  comisión ${com} · resultado ${post}`, `${e.comision}/${e.gananciaPostComision}`);
    ok(near(r2(e.retornoPostComision), rpost, 0.011), `  retorno después de comisión ${rpost}%`, r2(e.retornoPostComision));
  }
}

/* 2 · Coherencia de los datos y del modelo */
console.log("\n2 · Coherencia de datos");
const { pages, model: m, sales } = await buildHtml({ log: () => {} });
{
  ok(sales.unidades.length === 12, "12 unidades leídas de la carpeta de venta");
  const p = cfg.presupuesto;
  ok(p.total - p.terreno === 1354600, "presupuesto restante = 1.354.600", p.total - p.terreno);
  const cp = cfg.capitalPropio;
  const comp = cp.socios * cp.porSocio;
  ok(comp === 450000 && comp - cp.desembolsado === 50000, "capital propio: 450.000 comprometido · 50.000 pendiente");
  ok(near(r2(cp.desembolsado / comp), 88.89, 0.01), "capital desembolsado = 88,89% (≈89%)");
  const co = cfg.comercializacion;
  ok(near(r2(co.supFinanciarM2 / co.supTotalM2), 57.53, 0.01) && near(r2((co.supTotalM2 - co.supFinanciarM2) / co.supTotalM2), 42.47, 0.01), "420 m² = 57,5% · 310 m² = 42,5%");
  const sumM2 = sales.unidades.reduce((s, u) => s + u.comercial, 0);
  ok(Math.abs(sumM2 - co.supTotalM2) / co.supTotalM2 < 0.01, `superficie comercial de la lista (${sumM2} m²) ≈ ${co.supTotalM2} m² informados`);
  const { anios, cagrMin, cagrMax, escenarios } = { anios: cfg.proyeccion.horizonteAnios, ...cfg.proyeccion };
  const baseMin = escenarios[0].usdM2 / (1 + cagrMin) ** anios;
  const baseMax = escenarios.at(-1).usdM2 / (1 + cagrMax) ** anios;
  ok(near(baseMin, baseMax, 15), `los escenarios extremos implican una misma base (USD ${Math.round(baseMin)}–${Math.round(baseMax)}/m²)`);
  for (const c of [m.principal, ...m.matriz]) {
    const a = c.adquisicion ?? c.adq;
    const lista = a.precioLista;
    ok(a.contado + a.descuento === lista && a.anticipo + a.saldo === lista, `unidad ${c.unidad.id}: contado+descuento y anticipo+saldo cierran con la lista`);
    for (const e of c.escenarios) {
      if (e.reventa - e.capital !== e.ganancia || e.ganancia - e.comision !== e.gananciaPostComision)
        ok(false, `unidad ${c.unidad.id}: sumas del escenario ${e.nombre}`);
    }
  }
  for (const x of m.combinaciones) ok(x.capital + x.remanente === cfg.capitalDisponible.capital && x.remanente >= 0, `combinación "${x.nombre}": capital + remanente = disponible`);
}

/* 2b · Estructura del documento y cifras de control (recalculadas a mano contra la lista vigente) */
console.log("\n2b · Estructura y cifras de control");
{
  ok(pages.length === 12, "12 páginas en total (máximo 12)", pages.length);
  ok(pages.slice(0, 3).map((p) => p.id).join() === "portada,portada-fachada,lista-precios", "páginas 1 a 3: portada, fachada y lista de precios");
  const html = fs.readFileSync(HTML_OUT, "utf8");
  const bodyPages = html.split(/<div data-id=/).slice(1);
  bodyPages.forEach((chunk, i) => {
    const imgs = [...chunk.matchAll(/<img[^>]*>/g)].map((x) => x[0]).filter((t) => !/logo-mark|raices_logo|partners\/|gyd-|daimar/.test(t));
    if (i === 1) ok(imgs.length >= 1, "página 2: lleva la imagen de fachada");
    else if (i === 0) ok(true, "página 1: portada institucional");
    else ok(imgs.length === 0, `página ${i + 1}: sin fotos, renders ni planos`, imgs.join(" | ").slice(0, 120));
  });
  ok(!/USD\s?96\.000/.test(html.replace(/<style[\s\S]*?<\/style>/g, "")), "no aparece el precio anterior de USD 96.000");
  const un = Object.fromEntries(sales.unidades.map((u) => [u.id, u]));
  ok(un["1B"].precioLista === 101660 && un["1B"].total === 37 && un["1B"].comercial === 39, "lista vigente: 1B = USD 101.660 · 37 m² · 39 m² con amenities");
  // Caso principal, a mano: 101.660 × 0,96 = 97.593,6 → 97.594
  const e = m.principal.escenarios;
  ok(m.principal.adq.contado === 97594 && m.principal.adq.anticipo === 30498 && m.principal.adq.saldo === 71162, "1B: contado 97.594 · anticipo 30.498 · saldo 71.162");
  ok(e[0].reventa === 37 * 3020 && e[1].reventa === 37 * 3255 && e[2].reventa === 37 * 3490, "1B: reventa = 37 m² × USD/m² de cada escenario");
  ok(e.map((x) => x.ganancia).join() === "14146,22841,31536", "1B: ganancia bruta 14.146 / 22.841 / 31.536", e.map((x) => x.ganancia).join());
  ok(e.map((x) => r2(x.retornoTotal)).join() === "14.49,23.4,32.31", "1B: retorno total 14,49 / 23,40 / 32,31 %", e.map((x) => r2(x.retornoTotal)).join());
  ok(e.map((x) => r2(x.retornoAnual)).join() === "4.62,7.26,9.78", "1B: retorno anualizado 4,62 / 7,26 / 9,78 %", e.map((x) => r2(x.retornoAnual)).join());
  ok(e.map((x) => x.comision).join() === "4470,4817,5165", "1B: comisión 4% 4.470 / 4.817 / 5.165", e.map((x) => x.comision).join());
  ok(e.map((x) => r2(x.retornoPostComision)).join() === "9.91,18.47,27.02", "1B: retorno tras comisión 9,91 / 18,47 / 27,02 %", e.map((x) => r2(x.retornoPostComision)).join());
  // Reventa por tipología (superficie total propia): 37 / 54 / 82 m²
  const rv = Object.fromEntries(m.tipologias.map((t) => [t.letra, t.reventa.join()]));
  ok(rv.B === "111740,120435,129130" && rv.C === "163080,175770,188460" && rv.A === "247640,266910,286180", "valor de reventa por tipología (37 / 54 / 82 m²)", JSON.stringify(rv));
  const cc = Object.fromEntries(m.combinaciones.map((x) => [x.nombre, `${x.capital}/${x.remanente}`]));
  ok(cc["Dos tipologías"] === "241175/58825" && cc["Una unidad mayor"] === "225326/74674" && cc["Tres monoambientes"] === "298818/1182", "combinaciones con USD 300.000", JSON.stringify(cc));
  // Ajuste por piso: 4B = 1B × (107.948 / 101.660) en cada escenario
  const b4 = m.matriz.find((x) => x.unidad.id === "4B");
  ok(b4.escenarios[1].reventa === Math.round(37 * 3255 * 107948 / 101660), "4B: reventa ajustada por piso", b4.escenarios[1].reventa);
  ok(near(r2(b4.escenarios[1].retornoTotal), 23.4, 0.011), "4B: mismo retorno que 1B (ambos escalan igual)", r2(b4.escenarios[1].retornoTotal));
  ok(m.cochera.contado === 24000, "cochera al contado = USD 24.000");
  ok(near(r2(m.presupuesto.terrenoPct), 21.91, 0.01), "terreno = 21,9% del presupuesto");
}

/* 3 · Lenguaje: expresiones que la carpeta no debe usar */
console.log("\n3 · Lenguaje");
{
  const html = fs.readFileSync(HTML_OUT, "utf8").replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, "");
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const vetadas = [/sin riesgo/i, /rentabilidad garantizada/i, /ganancia asegurada/i, /inversi[oó]n segura/i, /retorno garantizado/i, /TIR/, /permisos? aprobados?/i, /cuotas? fijas? en d[oó]lares/i];
  for (const re of vetadas) {
    const hits = [...text.matchAll(new RegExp(re.source, re.flags + "g"))].map((h) => text.slice(Math.max(0, h.index - 40), h.index + 40));
    // Se admite la mención en negativo ("no son…", "no hay…", "no constituye…").
    const malas = hits.filter((h) => !/\bno\b|\bni\b|¿/i.test(h));
    ok(malas.length === 0, `sin "${re.source}" en afirmativo`, malas.join(" | "));
  }
}

/* 4 · Maquetación (Chrome headless) */
console.log("\n4 · Maquetación");
{
  const dom = chrome(["--dump-dom", "--window-size=1200,1400", pathToFileURL(HTML_OUT).href + "?qa"]).toString();
  const mm = dom.match(/<pre id="qa-report"[^>]*>([\s\S]*?)<\/pre>/);
  ok(!!mm, "informe de QA generado");
  if (mm) {
    const rep = JSON.parse(mm[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
    ok(rep.pages.length === pages.length, `${rep.pages.length} páginas en el HTML`);
    ok(rep.fonts.mplus && rep.fonts.montserrat, "tipografías cargadas (M PLUS U, Montserrat)", JSON.stringify(rep.fonts));
    ok(rep.images.length === 0, "sin imágenes rotas", JSON.stringify(rep.images));
    const malas = rep.pages.filter((p) => p.issues.length);
    ok(malas.length === 0, "sin desbordes ni invasiones del pie de página");
    for (const p of malas) console.log(`       p.${p.n} ${p.id}: ${JSON.stringify(p.issues)}`);
  }
}

/* 5 · PDFs */
console.log("\n5 · PDFs");
const urls = new Set();
for (const name of [cfg.documento.pdfMaxima, cfg.documento.pdfLiviana]) {
  const f = path.join(ROOT, name);
  if (!fs.existsSync(f)) { ok(false, `${name} existe`); continue; }
  const pdf = await PDFDocument.load(fs.readFileSync(f));
  const n = pdf.getPageCount();
  ok(n === pages.length, `${name}: ${n} páginas · ${(fs.statSync(f).size / 1048576).toFixed(1)} MB`);
  const { width, height } = pdf.getPage(0).getSize();
  ok(near(width, 595.5, 1.5) && near(height, 842, 1.5), `  formato A4 (${width.toFixed(0)}×${height.toFixed(0)} pt)`);
  const links = [];
  pdf.getPages().forEach((pg, i) => {
    const annots = pg.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
    if (!annots) return;
    for (let k = 0; k < annots.size(); k++) {
      const a = annots.lookupMaybe(k, PDFDict);
      const act = a?.lookupMaybe(PDFName.of("A"), PDFDict);
      const uri = act?.get(PDFName.of("URI"));
      if (uri) links.push({ page: i + 1, url: uri.decodeText ? uri.decodeText() : String(uri) });
    }
  });
  links.forEach((l) => urls.add(l.url));
  ok(links.length > 0, `  ${links.length} enlaces activos`);
  ok(links.some((l) => l.page === n && /wa\.me/.test(l.url)), "  WhatsApp enlazado en la última página");
}

if (process.argv.includes("--links")) {
  console.log("\n6 · Enlaces externos");
  for (const u of urls) {
    try {
      const r = await fetch(u, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15000) });
      // Instagram, WhatsApp y algunos portales responden 4xx a clientes automáticos aunque el enlace sea válido.
      const blando = /instagram\.com|wa\.me|zonaprop/.test(u);
      ok(r.status < 400 || blando, `${r.status}  ${u}`);
    } catch (e) {
      ok(false, u, e.message);
    }
  }
}

console.log(fails ? `\n${fails} comprobación(es) con falla.` : "\nTodo correcto.");
process.exit(fails ? 1 : 0);
