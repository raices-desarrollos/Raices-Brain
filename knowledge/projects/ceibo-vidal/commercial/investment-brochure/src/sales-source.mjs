/**
 * Lee la carpeta de venta (solo lectura) y expone:
 *  - el CSS de identidad,
 *  - páginas reutilizables (portada institucional, lista de precios, tipologías, ubicación),
 *  - la lista de precios como datos (unidades, superficies, precios).
 */
import fs from "node:fs";
import vm from "node:vm";

const TIPOLOGIAS = {
  A: { nombre: "Tres ambientes", corto: "3 ambientes", orientacion: "Frente" },
  B: { nombre: "Monoambiente", corto: "Monoambiente", orientacion: "Contrafrente" },
  C: { nombre: "Dos ambientes", corto: "2 ambientes", orientacion: "Contrafrente" },
};

const num = (s) => Number(String(s).replace(/\./g, "").replace(",", "."));

export function loadSalesSource(file) {
  const html = fs.readFileSync(file, "utf8");

  const css = html.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  if (!css) throw new Error("No se encontró el <style> de la carpeta de venta.");

  const fontLinks = (html.match(/<link[^>]+fonts\.[^>]+>/g) || []).join("\n  ");

  // Páginas: bloques precedidos por un comentario <!-- NOMBRE -->
  const body = html.slice(html.indexOf("<body"), html.indexOf("<script>"));
  const pages = {};
  const re = /<!--\s*(.+?)\s*-->\s*\n(<div class="page[\s\S]*?)(?=\n<!--|\s*$)/g;
  for (const m of body.matchAll(re)) pages[m[1]] = m[2].trim();

  const pick = (pattern) => {
    const key = Object.keys(pages).find((k) => pattern.test(k));
    if (!key) throw new Error(`Página no encontrada en la carpeta de venta: ${pattern}`);
    return pages[key];
  };

  // Mapa de renders (data-render → archivo), evaluado desde el script original.
  const script = html.match(/<script>\s*(\/\*[\s\S]*?var CEIBO_RENDERS[\s\S]*?)<\/script>/)?.[1];
  let renders = {};
  if (script) {
    const ctx = { document: { querySelectorAll: () => [] } };
    vm.runInNewContext(script + "\nthis.__r = CEIBO_RENDERS;", ctx);
    renders = { ...ctx.__r };
  }

  const pricePage = pick(/LISTA DE PRECIOS/i);
  const unidades = parsePriceList(pricePage);
  const vigencia = pricePage.match(/<div class="kicker"[^>]*>([^<]+)<\/div>/)?.[1]?.trim() || "";

  return {
    css,
    fontLinks,
    renders,
    vigencia,
    unidades,
    paginas: {
      portadaInstitucional: pick(/GUARDA DE MARCA/i),
      portadaFachada: pick(/\bCOVER\b/),
      listaPrecios: pricePage,
      tipologias: pick(/TIPOLOG/i),
      ubicacion: pick(/UBICACI/i),
    },
  };
}

/** Convierte la tabla .plist en datos. Falla si la estructura no es la esperada. */
function parsePriceList(pageHtml) {
  const tbody = pageHtml.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
  if (!tbody) throw new Error("No se encontró la tabla de la lista de precios.");
  const unidades = [];
  let piso = null;
  for (const row of tbody.match(/<tr[\s\S]*?<\/tr>/g) || []) {
    const floor = row.match(/class="floor-cell"[^>]*>\s*(\d+)/);
    if (floor) piso = Number(floor[1]);
    const letra = row.match(/class="uname">\s*([ABC])\b/)?.[1];
    const nums = [...row.matchAll(/<td class="num[^"]*">\s*([\d.,]+)\s*<\/td>/g)].map((m) => num(m[1]));
    if (!letra || piso == null || nums.length !== 6) {
      throw new Error("Fila de la lista de precios con formato inesperado:\n" + row);
    }
    const [cubierto, descubierto, total, comercial, precioLista, usdM2Lista] = nums;
    unidades.push({
      id: `${piso}${letra}`,
      piso,
      letra,
      ...TIPOLOGIAS[letra],
      cubierto,
      descubierto,
      total,
      comercial,
      precioLista,
      usdM2Lista,
    });
  }
  if (unidades.length !== 12) throw new Error(`Se esperaban 12 unidades y se leyeron ${unidades.length}.`);
  for (const u of unidades) {
    if (u.cubierto + u.descubierto !== u.total) throw new Error(`Superficies inconsistentes en ${u.id}.`);
  }
  return unidades;
}
