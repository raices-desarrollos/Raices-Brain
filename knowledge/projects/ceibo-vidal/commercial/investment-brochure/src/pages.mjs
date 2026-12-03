/**
 * Páginas de la carpeta de inversión (12 páginas).
 *
 *   1 · Portada institucional de Raíces      (carpeta de venta, sin cambios)
 *   2 · Fachada de presentación              (carpeta de venta, sin cambios)
 *   3 · Lista de precios vigente             (carpeta de venta, fuente de datos)
 *   4 a 12 · Contenido de inversión: solo texto, tablas, cifras y dos gráficos.
 *
 * Los importes provienen siempre de `m` (modelo calculado) o `cfg`
 * (configuración): no escribir cifras a mano en este archivo.
 */
import { usd, n0, pct, pctAuto, esc } from "./format.mjs";

const LEGAL_PROY = "Escenarios ilustrativos, no garantizados · Antes de impuestos y otros gastos";
const LEGAL_DOC = "Información sujeta a la documentación contractual definitiva";

const TAGS = {
  conf: ["", "Información confirmada"],
  proy: ["iv-tag--proy", "Proyección"],
  contr: ["iv-tag--contr", "A formalizar en contrato"],
};
const tag = (t) => `<span class="iv-tag ${TAGS[t][0]}">${TAGS[t][1]}</span>`;

const ICON_ARROW = `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg>`;
const ICON_WA = `<svg class="wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

const header = (dark) =>
  `<div class="ph${dark ? " ph--dark" : ""}"><div class="logo"><img class="logo-mark" src="assets/raices_logo_texto_${dark ? "caliza" : "carbon"}.png" alt="Raíces Developers" /></div><span class="pid">Ceibo Vidal</span></div>`;

const footer = (dark, section, legal) =>
  `<div class="pf${dark ? " pf--dark" : ""}"><span>${section}</span>${legal ? `<span class="pf-legal">${legal}</span>` : ""}<span>00 / 00</span></div>`;

/** Página de contenido: encabezado y pie de la carpeta de venta. */
function page({ tone = "lino", section, legal = LEGAL_DOC, body }) {
  const toneCls = tone === "lino" ? "" : ` page--${tone}`;
  return `<div class="page${toneCls}">
  ${header(false)}
  ${body}
  ${footer(false, section, legal)}
</div>`;
}

function head({ kicker, title, tagType, long = false }) {
  return `<div class="iv-head">
      <div class="iv-head-row"><div class="kicker">${kicker}</div>${tagType ? tag(tagType) : ""}</div>
      <div class="serif-title${long ? " is-long" : ""}">${title}</div>
      <div class="accent"></div>
    </div>`;
}

const piso = (u) => `Piso ${u.piso}°`;
const escDots = ["", "e2", "e3"];
const escTh = (es) => es.map((e, i) => `<th><span class="dot ${escDots[i]}"></span>${e.nombre}</th>`).join("");
const escTd = (es, f, cls = "") =>
  es.map((e) => `<td class="num ${cls}${f(e).startsWith("−") ? " neg" : ""}">${f(e)}</td>`).join("");

/* ══════════════════════════════════════════════════════════════════
   4 · RESUMEN EJECUTIVO Y ESTRUCTURA JURÍDICA
   ══════════════════════════════════════════════════════════════════ */

function resumen(cfg, m) {
  const p = cfg.proyecto;
  const u = m.principal.unidad;
  const s = p.sociedad;
  const k = m.capitalPropio;
  const stat = (n, l, sub) =>
    `<div class="iv-stat iv-stat--sm"><div class="n">${n}</div><div class="l">${l}</div><div class="s">${sub}</div></div>`;
  const row = (k1, v) => `<tr><td>${k1}</td><td>${v}</td></tr>`;
  return page({
    tone: "blanco",
    section: "Resumen ejecutivo",
    body: `<div class="iv">
    ${head({ kicker: "Resumen ejecutivo y estructura jurídica", title: "Se adquiere una unidad,<br />no una participación.", tagType: "conf" })}
    <div class="iv-rgrid iv-rgrid--res iv-sec">
      ${stat(`<small>USD</small>${n0(m.precioMinimo)}`, "Inversión mínima", `${u.nombre} · ${u.total} m² · precio de lista`)}
      ${stat(`${p.unidades}`, "Unidades", `${p.unidadesPorPiso} por piso · ${n0(p.supComercializableM2)} m² vendibles · ${p.cocheras} cocheras`)}
      ${stat(`<small>USD</small>${n0(m.presupuesto.total)}`, "Costo total estimado", `Terreno: ${usd(m.presupuesto.terreno)}`)}
      ${stat(`${cfg.proyeccion.anio}`, "Finalización estimada", "Fines de año · demolición desde marzo de 2027")}
    </div>
    <div class="iv-cols c2 iv-sec">
      <div class="iv-card iv-card--musgo">
        <div class="iv-label">Qué adquiere el inversor</div>
        <ul class="iv-list iv-list--sm" style="margin-top:12px;gap:8px;">
          <li><b>Una unidad inmobiliaria determinada</b> de Ceibo Vidal.</li>
          <li>Mediante <b>boleto de compraventa</b>, con precio y condiciones de pago pactados.</li>
        </ul>
      </div>
      <div class="iv-card iv-card--dash">
        <div class="iv-label">Qué no adquiere</div>
        <ul class="iv-list iv-list--x iv-list--sm" style="margin-top:12px;gap:8px;">
          <li>Acciones ni participaciones de la sociedad.</li>
          <li>Un porcentaje del negocio o de sus utilidades.</li>
        </ul>
      </div>
    </div>
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:12px;">Estructura</div>
      <div class="iv-flow">
        <div class="step"><div class="k">Sociedad</div><div class="t">${s}</div><p>Constituida exclusivamente para este proyecto.</p></div>
        <div class="arrow">${ICON_ARROW}</div>
        <div class="step"><div class="k">Terreno</div><div class="t">Vidal 3849</div><p>Escriturado a nombre de la sociedad.</p></div>
        <div class="arrow">${ICON_ARROW}</div>
        <div class="step"><div class="k">Instrumento</div><div class="t">Boleto de compraventa</div><p>Entre la sociedad y el comprador.</p></div>
        <div class="arrow">${ICON_ARROW}</div>
        <div class="step is-end"><div class="k">Objeto</div><div class="t">Unidad funcional</div><p>Con piso, superficie y precio.</p></div>
      </div>
    </div>
    <table class="iv-facts iv-sec">
      <colgroup><col style="width:27%;" /><col /></colgroup>
      <tbody>
        ${row("Proyecto", `${p.nombre} · ${p.direccion}, ${p.barrio}, CABA. ${p.unidades} unidades en ${p.pisosResidenciales} pisos: en cada uno, un monoambiente, un dos ambientes y un tres ambientes.`)}
        ${row("Retorno potencial", "La diferencia entre el costo de adquisición y el valor de comercialización posterior de la unidad.")}
        ${row("Respaldo económico", `Terreno de ${usd(m.presupuesto.terreno)} ya escriturado y capital propio de ${usd(k.desembolsado)} aportado, sobre ${usd(k.comprometido)} comprometidos (ver página 10).`)}
        ${row("Situación de la sociedad", `Según los desarrolladores, ${s} no tiene otros proyectos, activos ajenos al desarrollo ni deudas.`)}
        ${row("Escritura", "El boleto no equivale a la escritura traslativa de dominio, que es un acto posterior y distinto.")}
      </tbody>
    </table>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   5 · CONDICIONES COMERCIALES
   ══════════════════════════════════════════════════════════════════ */

function condiciones(cfg, m) {
  const c = cfg.condiciones;
  const a = m.principal.adq;
  const u = m.principal.unidad;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  return page({
    section: "Condiciones comerciales",
    body: `<div class="iv">
    ${head({ kicker: "Condiciones comerciales", title: "Modalidades de adquisición", tagType: "conf" })}
    <div class="iv-trio iv-sec--sm">
      <div class="a"><div class="pct">${pctAuto(c.anticipoPct)}</div><div class="t">Anticipo</div><p>En dólares, al firmar el boleto.</p></div>
      <div class="b"><div class="pct">${pctAuto(1 - c.anticipoPct)}</div><div class="t">Saldo en cuotas</div><p>Saldo convertido a pesos al firmar y actualizado por ${c.indiceActualizacion}. Esquema de referencia: ${c.cuotasReferencia} cuotas; puede acordarse una cantidad mayor o menor.</p></div>
      <div class="c"><div class="pct">${pctAuto(c.descuentoContadoPct)}</div><div class="t">Pago al contado</div><p>Descuento sobre el precio de lista, en unidades y cocheras.</p></div>
    </div>
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:12px;">Ejemplo · ${u.nombre} ${u.id} · ${u.total} m² · Lista ${usd(a.precioLista)}</div>
      <div class="iv-cols c2">
        <div class="iv-card">
          <div class="iv-label">Financiada</div>
          <div class="iv-kv" style="margin-top:12px;">
            <div><span class="k">Anticipo (${pctAuto(c.anticipoPct)})<small>En dólares, a la firma</small></span><span class="v is-big">${usd(a.anticipo)}</span></div>
            <div><span class="k">Saldo a financiar<small>Se convierte a pesos al firmar</small></span><span class="v">${usd(a.saldo)}</span></div>
            <div><span class="k">Equivalente inicial por cuota*<small>${a.cuotas} cuotas de referencia</small></span><span class="v">${usd(a.cuotaEquivalenteInicial)}</span></div>
          </div>
        </div>
        <div class="iv-card">
          <div class="iv-label">Al contado</div>
          <div class="iv-kv" style="margin-top:12px;">
            <div><span class="k">Precio de lista</span><span class="v">${usd(a.precioLista)}</span></div>
            <div><span class="k">Descuento (${pctAuto(c.descuentoContadoPct)})</span><span class="v">−${usd(a.descuento)}</span></div>
            <div><span class="k">Precio final<small>En dólares, a la firma</small></span><span class="v is-big">${usd(a.contado)}</span></div>
          </div>
        </div>
      </div>
    </div>
    <table class="iv-facts iv-sec">
      <colgroup><col style="width:27%;" /><col /></colgroup>
      <tbody>
        ${row("Actualización", `Las cuotas se pagan en pesos y se actualizan por el índice ${c.indiceActualizacion} (costo de la construcción). <b>No son cuotas fijas en dólares.</b>`)}
        ${row("Cancelación anticipada", "El comprador puede adelantar cuotas o cancelar el saldo en cualquier momento, sin penalidad.")}
        ${row("Comisión de compra", "Ninguna, si la compra se realiza directamente a la desarrolladora.")}
        ${row("Gastos de la operación", "Gastos administrativos y de escrituración, e impuestos, los habituales en Argentina, a cargo del comprador.")}
      </tbody>
    </table>
    <div class="iv-push">
      <p class="iv-note">* Saldo ÷ ${a.cuotas}, al tipo de cambio de conversión inicial y antes de actualizaciones: es solo una referencia. El tipo de cambio de conversión y la fórmula de actualización son los que establezca el boleto. Los importes no incluyen gastos de escrituración ni impuestos.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   6 · CONTEXTO DE MERCADO Y ESCENARIOS
   ══════════════════════════════════════════════════════════════════ */

function mercado(cfg, m) {
  const pr = cfg.proyeccion;
  const es = pr.escenarios;
  const tipos = m.tipologias;
  const cons = es[0].usdM2;
  const bajoRef = tipos.filter((t) => cons < t.ref.usdM2);
  const nota = bajoRef.length
    ? `El escenario conservador (${usd(cons)}/m²) queda por debajo de la referencia actual de ${bajoRef.map((t) => t.nombre.toLowerCase()).join(" y ")} (${bajoRef.map((t) => usd(t.ref.usdM2)).join(" y ")}/m²).`
    : "";
  return page({
    tone: "blanco",
    section: "Mercado y valorización",
    legal: LEGAL_PROY,
    body: `<div class="iv">
    ${head({ kicker: `Saavedra · Referencias de ${cfg.mercado.relevamiento} y proyección a ${pr.anio}`, title: "Mercado y escenarios<br />de valorización", tagType: "proy" })}
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:12px;">Hoy · Propiedades terminadas frente a la lista de preventa</div>
      <table class="iv-table">
        <colgroup><col style="width:26%;" /><col style="width:12%;" /><col style="width:21%;" /><col style="width:13%;" /><col /></colgroup>
        <thead><tr><th>Tipología</th><th>Superficie</th><th>Referencia publicada</th><th>USD/m²</th><th>Lista Ceibo Vidal</th></tr></thead>
        <tbody>
          ${tipos
            .map(
              (t) => `<tr><td><span class="u">${t.nombre}</span></td><td class="num">${t.total} m²</td><td class="num">${usd(t.ref.valor)}</td><td class="num muted-num">${n0(t.ref.usdM2)}</td><td class="num">${n0(t.precioMin)} a ${n0(t.precioMax)}</td></tr>`,
            )
            .join("")}
        </tbody>
      </table>
      <p class="iv-note" style="margin-top:12px;">Valores de publicación de propiedades terminadas, relevados por los desarrolladores hacia ${cfg.mercado.relevamiento}; no son precios de cierre. La lista de Ceibo Vidal corresponde a la preventa vigente, pisos 1° a 4°. Superficie total propia (cubierta + balcón), sin amenities.</p>
    </div>
    <div class="iv-sec--lg">
      <div class="iv-label" style="margin-bottom:12px;">Hacia fines de ${pr.anio} · Valor proyectado por escenario</div>
      <table class="iv-table">
        <colgroup><col style="width:22%;" /><col style="width:18%;" />${tipos.map(() => "<col />").join("")}</colgroup>
        <thead><tr><th>Escenario</th><th>USD/m²</th>${tipos.map((t) => `<th>${t.nombre === "Monoambiente" ? "Mono" : t.corto}<br />${t.total} m²</th>`).join("")}</tr></thead>
        <tbody>
          ${es
            .map(
              (e, i) => `<tr><td><span class="dot ${escDots[i]} iv-dot"></span><span class="u">${e.nombre}</span></td><td class="num is-strong">${n0(e.usdM2)}</td>${tipos.map((t) => `<td class="num">${usd(t.reventa[i])}</td>`).join("")}</tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>
    <div class="iv-cols c2 iv-sec--lg" style="gap:30px;">
      <div>
        <div class="iv-label">Qué son los escenarios</div>
        <ul class="iv-list iv-list--sm" style="margin-top:12px;gap:8px;">
          <li><b>Hipótesis propias de Raíces</b>, utilizadas para modelar resultados posibles.</li>
          <li>No surgen de un informe público único ni son predicciones oficiales de terceros.</li>
          <li><b>No son valores de venta asegurados.</b></li>
        </ul>
      </div>
      <div>
        <div class="iv-label">Cómo se aplican</div>
        <ul class="iv-list iv-list--sm" style="margin-top:12px;gap:8px;">
          <li>El mismo USD/m² para las tres tipologías, sobre la <b>superficie total propia</b> (sin amenities). Valores del piso 1°; los pisos superiores se ajustan en la misma proporción que la lista.</li>
          <li>La diferencia frente a la referencia varía según tipología, piso y modalidad de pago.</li>
          ${nota ? `<li>${nota}</li>` : ""}
        </ul>
      </div>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   7 · RENTABILIDAD PROYECTADA · CASO PRINCIPAL
   ══════════════════════════════════════════════════════════════════ */

function rentabilidad(cfg, m) {
  const p = m.principal;
  const u = p.unidad;
  const es = p.escenarios;
  const c = cfg.condiciones;
  const anios = cfg.proyeccion.horizonteAnios;
  const max = Math.max(...es.map((e) => e.reventa));
  const w = (v) => ((v / max) * 78).toFixed(2);
  const stat = (n, l, s) => `<div class="iv-stat iv-stat--sm"><div class="n">${n}</div><div class="l">${l}</div><div class="s">${s}</div></div>`;
  return page({
    section: "Rentabilidad proyectada",
    legal: LEGAL_PROY,
    body: `<div class="iv">
    ${head({ kicker: `Caso principal · ${u.nombre} ${u.id} · ${u.total} m² · ${piso(u)}`, title: "Rentabilidad proyectada", tagType: "proy" })}
    <div class="iv-rgrid c4 iv-sec">
      ${stat(`<small>USD</small>${n0(p.adq.precioLista)}`, "Precio de lista", "Preventa vigente")}
      ${stat(`<small>USD</small>${n0(p.adq.contado)}`, "Capital invertido", `Contado, con ${pctAuto(c.descuentoContadoPct)} de descuento`)}
      ${stat(`<small>USD</small>${n0(p.usdM2Contado)}<i>/m²</i>`, "Costo efectivo", `Sobre ${u.total} m² totales`)}
      ${stat(`${anios}<i>años</i>`, "Horizonte", `Venta a fines de ${cfg.proyeccion.anio}`)}
    </div>
    <table class="iv-table iv-table--tight iv-sec">
      <colgroup><col style="width:36%;" /><col /><col /><col /></colgroup>
      <thead><tr><th>Compra al contado · ${anios} años</th>${escTh(es)}</tr></thead>
      <tbody>
        <tr><td>Precio de reventa por m²</td>${escTd(es, (e) => usd(e.usdM2))}</tr>
        <tr><td>Valor proyectado de reventa</td>${escTd(es, (e) => usd(e.reventa))}</tr>
        <tr><td>Capital invertido</td>${escTd(es, (e) => usd(e.capital))}</tr>
        <tr><td>Ganancia bruta</td>${escTd(es, (e) => usd(e.ganancia))}</tr>
        <tr class="is-key"><td>Retorno total bruto</td>${escTd(es, (e) => pct(e.retornoTotal))}</tr>
        <tr class="is-key"><td>Retorno bruto anualizado (${anios} años)</td>${escTd(es, (e) => pct(e.retornoAnual))}</tr>
        <tr class="is-sub"><td>Comisión de reventa (${pctAuto(c.comisionReventaPct)})</td>${escTd(es, (e) => usd(e.comision))}</tr>
        <tr><td>Ganancia después de comisión</td>${escTd(es, (e) => usd(e.gananciaPostComision))}</tr>
        <tr class="is-key"><td>Retorno después de comisión</td>${escTd(es, (e) => pct(e.retornoPostComision))}</tr>
      </tbody>
    </table>
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:14px;">Capital invertido y valor proyectado de reventa</div>
      <div class="iv-hbars">
        <div class="iv-hbar base"><div class="nm">Capital invertido</div><div class="tr"><div class="cap" style="width:${w(p.adq.contado)}%;"></div><div class="lab">${usd(p.adq.contado)}</div></div></div>
        ${es
          .map(
            (e, i) =>
              `<div class="iv-hbar ${escDots[i]}"><div class="nm">${e.nombre}</div><div class="tr"><div class="cap" style="width:${w(e.capital)}%;"></div><div class="gain" style="width:${w(e.ganancia)}%;"></div><div class="lab">${usd(e.reventa)}<small>+${n0(e.ganancia)}</small></div></div></div>`,
          )
          .join("")}
      </div>
    </div>
    <div class="iv-push">
      <p class="iv-note"><b>Retorno total</b> = (reventa − capital) ÷ capital. <b>Anualizado</b> = (reventa ÷ capital)<sup>1/${anios}</sup> − 1. Reventa = ${p.m2} m² totales (cubierto + balcón, sin amenities) × USD/m² del escenario. La comisión de ${pctAuto(c.comisionReventaPct)} aplica si se contrata a Raíces para la reventa. Resultados antes de impuestos, gastos de escrituración y otros costos de transferencia; las rentabilidades no están garantizadas.</p>
      <p class="iv-note">Para la modalidad financiada no se presenta una tasa en dólares: depende de la evolución del ${c.indiceActualizacion}, del tipo de cambio y del calendario de pagos.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   8 · COMPARATIVA DE LAS 12 UNIDADES
   ══════════════════════════════════════════════════════════════════ */

function comparativa(cfg, m) {
  const es = cfg.proyeccion.escenarios;
  const c = cfg.condiciones;
  const grupos = ["B", "C", "A"]
    .map((letra) => {
      const filas = m.matriz.filter((x) => x.unidad.letra === letra);
      const t = filas[0].unidad;
      return (
        `<tr class="is-group"><td colspan="6">${t.nombre} · ${t.total} m² · Unidad ${letra}</td></tr>` +
        filas
          .map(
            (x) => `<tr>
          <td><span class="u">${x.unidad.id}</span> · ${piso(x.unidad)}</td>
          <td class="num">${n0(x.adq.contado)}</td>
          <td class="num muted-num">${n0(x.escenarios[1].reventa)}</td>
          ${x.escenarios
            .map(
              (e) => `<td class="num dual"><span class="g${e.retornoTotal < 0 ? " neg" : ""}">${pct(e.retornoTotal, 1)}</span><span class="n${e.retornoPostComision < 0 ? " neg" : ""}">${pct(e.retornoPostComision, 1)}</span></td>`,
            )
            .join("")}
        </tr>`,
          )
          .join("")
      );
    })
    .join("");
  return page({
    tone: "blanco",
    section: "Comparativa por unidad",
    legal: LEGAL_PROY,
    body: `<div class="iv">
    ${head({ kicker: `Las doce unidades · compra al contado · ${cfg.proyeccion.horizonteAnios} años`, title: "Comparativa por unidad", tagType: "proy" })}
    <p class="iv-lead" style="margin-top:14px;max-width:none;font-size:14.5px;">Mismas hipótesis para las doce unidades, con el USD/m² de cada escenario ajustado por piso en la misma proporción que la lista de precios. Cada celda muestra el retorno total bruto y, debajo, el retorno después de la comisión de reventa del ${pctAuto(c.comisionReventaPct)}.</p>
    <table class="iv-table iv-table--tight" style="margin-top:14px;">
      <colgroup><col style="width:17%;" /><col style="width:14%;" /><col style="width:13%;" /><col style="width:18.67%;" /><col style="width:18.67%;" /><col style="width:18.67%;" /></colgroup>
      <thead>
        <tr><th>Unidad</th><th>Contado<br />USD</th><th>Reventa<br />interm.</th>${es.map((e, i) => `<th><span class="dot ${escDots[i]}"></span>${e.nombre}</th>`).join("")}</tr>
      </thead>
      <tbody>${grupos}</tbody>
    </table>
    <div class="iv-push">
      <p class="iv-note">Retorno total a ${cfg.proyeccion.horizonteAnios} años sobre el precio al contado (lista con ${pctAuto(c.descuentoContadoPct)} de descuento, página 3). El USD/m² de cada escenario es el del piso 1° y sube en los pisos superiores como la lista: por eso el retorno es igual en todos los pisos de una tipología. Antes de impuestos y otros gastos; no garantizado. Disponibilidad sujeta a confirmación comercial.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   9 · ALTERNATIVAS CON USD 300.000
   ══════════════════════════════════════════════════════════════════ */

function capitalDisponible(cfg, m) {
  const cap = cfg.capitalDisponible.capital;
  const ch = m.cochera;
  const combos = m.combinaciones
    .map((x) => {
      const cocherasTxt =
        x.cocherasPosibles > 0
          ? `El remanente admite hasta ${x.cocherasPosibles} ${x.cocherasPosibles === 1 ? "cochera" : "cocheras"} al contado.`
          : `Sin remanente para gastos, impuestos ni cocheras.`;
      return `<div class="iv-combo">
        <div>
          <div class="nm">${x.nombre}</div>
          <div class="idea">${x.idea} · ${x.m2} m²</div>
          <div class="units">${x.unidadesData.map((u) => `<span>${u.id}</span>`).join("")}</div>
          <div class="rem-note">${cocherasTxt}</div>
        </div>
        <div>
          <div class="iv-use">
            <div class="bar"><i style="width:${(x.usoPct * 100).toFixed(2)}%;"></i></div>
            <div class="lg"><div>Capital utilizado<b>${usd(x.capital)}</b></div><div>Capital remanente<b>${usd(x.remanente)}</b></div></div>
          </div>
          <div class="iv-ret">
            ${x.escenarios.map((e, i) => `<div><div class="e"><span class="iv-dot ${escDots[i]}"></span>${e.nombre}</div><div class="r">${pct(e.retornoTotal, 1)}</div><div class="c">${pct(e.retornoPostComision, 1)} con comisión</div></div>`).join("")}
          </div>
        </div>
      </div>`;
    })
    .join("");
  return page({
    section: "Alternativas con USD 300.000",
    legal: LEGAL_PROY,
    body: `<div class="iv">
    ${head({ kicker: "Alternativas de adquisición", title: `Con ${usd(cap)}`, tagType: "proy" })}
    <p class="iv-lead" style="margin-top:14px;">Tres combinaciones al contado con los precios de la lista vigente. Son ejemplos teóricos; la disponibilidad está sujeta a confirmación comercial.</p>
    <div class="iv-sec--sm">${combos}</div>
    <div class="iv-sec">
      <div class="iv-head-row" style="margin-bottom:12px;"><div class="iv-label">Cocheras</div>${tag("conf")}</div>
      <div class="iv-rgrid c3">
        <div class="iv-stat iv-stat--sm"><div class="n">${cfg.cocheras.cantidad}</div><div class="l">Comercializables</div></div>
        <div class="iv-stat iv-stat--sm"><div class="n"><small>USD</small>${n0(ch.precioLista)}</div><div class="l">Precio de referencia</div></div>
        <div class="iv-stat iv-stat--sm"><div class="n"><small>USD</small>${n0(ch.contado)}</div><div class="l">Al contado (−${pctAuto(cfg.condiciones.descuentoContadoPct)})</div></div>
      </div>
    </div>
    <div class="iv-push">
      <p class="iv-note">Retorno total bruto a ${cfg.proyeccion.horizonteAnios} años sobre el capital utilizado en unidades; debajo, el retorno después de la comisión de reventa del ${pctAuto(cfg.condiciones.comisionReventaPct)}. Resultados antes de impuestos y otros gastos. No se proyecta valorización para las cocheras.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   10 · SOLIDEZ ECONÓMICA Y FINANCIACIÓN
   ══════════════════════════════════════════════════════════════════ */

function solidez(cfg, m) {
  const p = m.presupuesto;
  const k = m.capitalPropio;
  const c = m.comercializacion;
  const tw = (p.terrenoPct * 100).toFixed(2);
  const fw = (c.financiarPct * 100).toFixed(2);
  const row = (a, v, s = "") => `<tr><td>${a}${s ? `<small>${s}</small>` : ""}</td><td class="num">${v}</td></tr>`;
  return page({
    tone: "blanco",
    section: "Solidez económica",
    legal: "Importes estimados, informados por los desarrolladores",
    body: `<div class="iv">
    ${head({ kicker: "Solidez económica y estrategia de financiación", title: "Presupuesto, capital propio<br />y financiación", tagType: "conf", long: true })}
    <div class="iv-cols c2 iv-sec" style="gap:34px;">
      <div>
        <div class="iv-label">Presupuesto total estimado</div>
        <div class="iv-stat iv-stat--lg" style="margin-top:10px;"><div class="n"><small>USD</small>${n0(p.total)}</div></div>
        <div class="iv-stack iv-stack--light" style="margin-top:16px;height:30px;"><i class="s1" style="width:${tw}%;"></i><i class="s2" style="flex:1;"></i></div>
        <table class="iv-mini" style="margin-top:10px;">
          <tbody>
            ${row("Terreno, escriturado", usd(p.terreno), pctAuto(p.terrenoPct) + " del total")}
            ${row("Resto del desarrollo", usd(p.restante), "Incluye " + pctAuto(p.imprevistosPct) + " de reserva para imprevistos")}
          </tbody>
        </table>
      </div>
      <div>
        <div class="iv-label">Capital propio de los desarrolladores</div>
        <div class="iv-stat iv-stat--lg" style="margin-top:10px;"><div class="n"><small>USD</small>${n0(k.desembolsado)}</div></div>
        <div class="iv-stack iv-stack--light" style="margin-top:16px;height:30px;"><i class="s1" style="width:${(k.desembolsadoPct * 100).toFixed(2)}%;"></i><i class="s2" style="flex:1;"></i></div>
        <table class="iv-mini" style="margin-top:10px;">
          <tbody>
            ${row("Ya aportado", usd(k.desembolsado), pctAuto(k.desembolsadoPct) + " de lo comprometido")}
            ${row("Comprometido", usd(k.comprometido), `${k.socios} socios · ${usd(k.porSocio)} cada uno`)}
            ${row("Pendiente de aportar", usd(k.pendiente))}
          </tbody>
        </table>
      </div>
    </div>
    <div class="iv-sec--lg">
      <div class="iv-label" style="margin-bottom:12px;">Cómo se financia la obra</div>
      <div class="iv-rgrid c3">
        <div><div class="k">01</div><div class="t">Capital propio</div><p>Aportes de los desarrolladores.</p></div>
        <div><div class="k">02</div><div class="t">Preventa</div><p>Anticipos y cuotas de las unidades vendidas.</p></div>
        <div><div class="k">03</div><div class="t">Venta progresiva</div><p>Comercialización a medida que avanza la obra.</p></div>
      </div>
      <div class="iv-cols c2" style="margin-top:22px;gap:30px;align-items:center;">
        <div class="iv-stat iv-stat--md"><div class="n"><small>USD</small>${n0(c.capitalInicialObjetivo)}</div><div class="l">Caja inicial requerida</div><div class="s">Aproximadamente, <b style="font-weight:600;color:var(--ink);">efectivamente cobrados</b>, para materiales, proveedores y primeras etapas de obra.</div></div>
        <div>
          <div class="iv-label" style="margin-bottom:8px;">Superficie vendible · ${n0(c.supTotalM2)} m²</div>
          <div class="iv-stack iv-stack--light" style="height:38px;"><i class="s1" style="width:${fw}%;">${pctAuto(c.financiarPct)}</i><i class="s2" style="flex:1;">${pctAuto(c.posteriorPct)}</i></div>
          <div class="iv-stack-lg iv-stack-lg--light" style="grid-template-columns:${fw}% 1fr;">
            <div><div class="v" style="font-size:20px;">${n0(c.supFinanciarM2)} m²</div><div class="l">A vender para financiar la obra</div></div>
            <div style="padding-left:12px;"><div class="v" style="font-size:20px;">${n0(c.supPosteriorM2)} m²</div><div class="l">Reservados para etapas posteriores</div></div>
          </div>
        </div>
      </div>
    </div>
    <div class="iv-push">
      <p class="iv-note">Los desarrolladores prevén realizar aportes propios adicionales para sostener la continuidad de la obra ante eventuales demoras en las ventas; <b>esos aportes no constituyen una garantía financiera ni una financiación ilimitada</b>. La venta de aproximadamente ${n0(c.supFinanciarM2)} m² es una planificación financiera: no demuestra que la totalidad de los costos futuros esté cubierta. Los precios de las unidades restantes podrán actualizarse según avance de obra, costos y condiciones de mercado.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   11 · LIQUIDEZ, SALIDAS Y RIESGOS
   ══════════════════════════════════════════════════════════════════ */

function liquidez(cfg) {
  const s = cfg.proyecto.sociedad;
  const c = cfg.condiciones;
  const idx = c.indiceActualizacion;
  const R = [
    ["Precios de mercado", "Pueden diferir de las referencias y de los escenarios."],
    ["Costos de construcción", `Y evolución del ${idx}, que actualiza las cuotas.`],
    ["Tipo de cambio", "Incide en el costo en dólares de la modalidad financiada."],
    ["Plazos de obra", "Son estimados y pueden modificarse."],
    ["Compradores", "Su existencia al momento de revender no está asegurada."],
    ["Liquidez", "Una unidad en construcción no se realiza de inmediato."],
    ["Gastos e impuestos", "No están incluidos en los cálculos."],
    ["Demoras", "Sus efectos son los que establezca la documentación contractual."],
  ];
  return page({
    section: "Liquidez y riesgos",
    body: `<div class="iv">
    ${head({ kicker: "Liquidez, estrategias de salida y riesgos", title: "Salidas y riesgos" })}
    <table class="iv-alt iv-sec--sm">
      <colgroup><col style="width:27%;" /><col /></colgroup>
      <tbody>
        <tr><td><b>Cesión del boleto</b><span>Durante la obra</span></td><td>El comprador cede el boleto a un tercero, con <b>autorización de ${s}</b>. El precio lo acuerdan las partes según el mercado; no se garantiza la existencia de un comprador ni un plazo.</td></tr>
        <tr><td><b>Reventa de la unidad terminada</b><span>Al finalizar el desarrollo</span></td><td>Gestión directa, mediante una inmobiliaria de elección del propietario o a través de Raíces, con una comisión del ${pctAuto(c.comisionReventaPct)} sobre el precio de venta.</td></tr>
        <tr><td><b>Conservación</b><span>Largo plazo</span></td><td>Activo patrimonial, uso propio o alquiler. Esta carpeta no incluye estimaciones de renta.</td></tr>
        <tr class="is-alt"><td><b>Recompra por la sociedad</b><span>Solo excepcional</span></td><td>${s} puede evaluarla de forma individual y sujeta a la disponibilidad de caja del desarrollo. <b>No es una obligación contractual ni una garantía de liquidez.</b> Se calcularía solo sobre los importes efectivamente aportados, actualizados por ${idx}; no sobre el valor comercial de la unidad. Fórmula, moneda y liquidación: según la documentación contractual.</td></tr>
      </tbody>
    </table>
    <div class="iv-card iv-card--dash iv-sec--sm" style="padding:14px 20px;">
      <p class="iv-p" style="font-size:13.5px;"><b style="color:var(--ink);font-weight:600;">Durante la obra no se distribuyen utilidades ni se pagan intereses al comprador.</b> El resultado se concreta al comercializar la unidad.</p>
    </div>
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:6px;">Principales riesgos</div>
      <ol class="iv-risk2">${R.map(([t, d], i) => `<li><i>${String(i + 1).padStart(2, "0")}</i><div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ol>
    </div>
    <div class="iv-push">
      <p class="iv-note"><b>Las rentabilidades proyectadas son ilustrativas y no están garantizadas.</b> Los elementos de respaldo del proyecto (terreno escriturado, sociedad exclusiva, capital propio, reserva del ${pctAuto(cfg.presupuesto.imprevistosPct)} para imprevistos) contribuyen a su planificación y no eliminan los riesgos. Se recomienda evaluar cada operación con asesoramiento legal, contable e impositivo propio.</p>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   12 · EQUIPO, CRONOGRAMA Y CONTACTO
   ══════════════════════════════════════════════════════════════════ */

function cierre(cfg) {
  const cr = cfg.cronograma;
  const k = cfg.contacto;
  const team = cfg.equipo
    .map((e) => {
      const [a, ...rest] = e.nombre.split(" ");
      const lg = e.logo
        ? `<img src="${e.logo}" alt="${esc(e.nombre)}" style="height:${Math.round(e.logoAlto * 0.62)}px;" />`
        : `<div class="txt">${a}<small>${rest.join(" ")}</small></div>`;
      return `<div><div class="lg">${lg}</div><div class="role">${e.rol}</div><p>${e.texto}</p></div>`;
    })
    .join("");
  return page({
    tone: "blanco",
    section: "Equipo y contacto",
    legal: "Plazos estimados, sujetos a autorizaciones y avance de obra",
    body: `<div class="iv">
    ${head({ kicker: "Equipo desarrollador, cronograma y contacto", title: "Quiénes y cuándo" })}
    <div class="iv-sec--sm">
      <div class="iv-label" style="margin-bottom:6px;">Cronograma estimado</div>
      <table class="iv-facts iv-facts--when">
        <colgroup><col style="width:21%;" /><col style="width:33%;" /><col /></colgroup>
        <tbody>${cr.hitos.map((h) => `<tr><td class="when">${h.cuando}</td><td><b>${h.titulo}</b></td><td>${h.detalle}</td></tr>`).join("")}</tbody>
      </table>
      <div class="iv-moments" style="margin-top:14px;"><div>Finalización de obra</div>${ICON_ARROW}<div>Entrega</div>${ICON_ARROW}<div>Escrituración</div>${ICON_ARROW}<div>Reventa efectiva</div></div>
      <p class="iv-note" style="margin-top:10px;border-top:none;padding-top:0;">Son cuatro momentos que pueden no coincidir. Las condiciones aplicables ante demoras son las que establezca la documentación contractual.</p>
    </div>
    <div class="iv-sec">
      <div class="iv-label" style="margin-bottom:10px;">Equipo desarrollador</div>
      <div class="iv-teamgrid iv-card--ink">${team}</div>
      <p class="iv-note" style="margin-top:12px;border-top:none;padding-top:0;">Antecedentes de GyD Developers y Daimar Developers: <a href="${cfg.equipo[1].links[0].url}">${cfg.equipo[1].links[0].etiqueta}</a> · <a href="${cfg.equipo[2].links[0].url}">${cfg.equipo[2].links[0].etiqueta}</a>. Su acompañamiento no constituye un aval ni una garantía financiera de las obligaciones de ${cfg.proyecto.sociedad}.</p>
    </div>
    <div class="iv-contact iv-sec iv-push">
      <div>
        <div class="kicker kicker--arena">Contacto</div>
        <div class="iv-contact-t">Unidades disponibles, modalidades de pago y condiciones de cada operación.</div>
      </div>
      <div>
        <a class="wa" href="${k.whatsappUrl}">${ICON_WA}<div><div class="num">${k.whatsappTexto}</div></div></a>
        <div class="close-links">
          <a href="${k.webUrl}"><span>Web</span><b>${k.webTexto}</b></a>
          <a href="${k.instagramUrl}"><span>Instagram</span><b>${k.instagramTexto}</b></a>
        </div>
      </div>
    </div>
  </div>`,
  });
}

/* ══════════════════════════════════════════════════════════════════
   Documento completo
   ══════════════════════════════════════════════════════════════════ */

export function buildPages(cfg, m, sales) {
  return [
    { id: "portada", html: sales.paginas.portadaInstitucional, cover: true },
    { id: "portada-fachada", html: sales.paginas.portadaFachada, cover: true },
    { id: "lista-precios", html: sales.paginas.listaPrecios },
    { id: "resumen", html: resumen(cfg, m) },
    { id: "condiciones", html: condiciones(cfg, m) },
    { id: "mercado", html: mercado(cfg, m) },
    { id: "rentabilidad", html: rentabilidad(cfg, m) },
    { id: "comparativa", html: comparativa(cfg, m) },
    { id: "capital", html: capitalDisponible(cfg, m) },
    { id: "solidez", html: solidez(cfg, m) },
    { id: "liquidez", html: liquidez(cfg) },
    { id: "cierre", html: cierre(cfg) },
  ];
}
