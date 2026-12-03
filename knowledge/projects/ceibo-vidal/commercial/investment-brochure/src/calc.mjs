/**
 * Cálculos financieros de la carpeta de inversión.
 * Funciones puras. Los importes se redondean al dólar en cada paso (precio al
 * contado, anticipo, comisión) para que las sumas y restas que ve el lector
 * cierren exactamente; los porcentajes se calculan sobre esos importes.
 *
 *   Retorno total      = (Valor de reventa − Capital invertido) / Capital invertido
 *   Retorno anualizado = (Valor de reventa / Capital invertido)^(1/años) − 1
 */

/** Adquisición de una unidad (o cochera) según las condiciones comerciales. */
export function adquisicion(precioLista, cond) {
  const contado = Math.round(precioLista * (1 - cond.descuentoContadoPct));
  const descuento = precioLista - contado;
  const anticipo = Math.round(precioLista * cond.anticipoPct);
  const saldo = precioLista - anticipo;
  return {
    precioLista,
    descuento,
    contado,
    anticipo,
    saldo,
    cuotas: cond.cuotasReferencia,
    // Equivalente inicial en USD de cada cuota al tipo de cambio de conversión.
    // NO es una cuota fija en dólares: el saldo se pesifica y se actualiza por CAC.
    cuotaEquivalenteInicial: saldo / cond.cuotasReferencia,
  };
}

/** Resultado de revender `m2` a `usdM2`, habiendo invertido `capital`. */
export function escenario({ capital, m2, usdM2, anios, comisionPct, reventa: reventaFija }) {
  const reventa = reventaFija ?? Math.round(m2 * usdM2);
  const ganancia = reventa - capital;
  const comision = Math.round(reventa * comisionPct);
  const gananciaPostComision = ganancia - comision;
  return {
    usdM2,
    reventa,
    capital,
    ganancia,
    retornoTotal: ganancia / capital,
    retornoAnual: Math.pow(reventa / capital, 1 / anios) - 1,
    comision,
    gananciaPostComision,
    retornoPostComision: gananciaPostComision / capital,
  };
}

export const superficieReventa = (unidad, base) => (base === "comercial" ? unidad.comercial : unidad.total);

/** Caso completo de una unidad comprada al contado, bajo todos los escenarios. */
/**
 * Factor de piso: el USD/m² de cada escenario corresponde al piso 1° y se ajusta
 * en los pisos superiores en la misma proporción que el precio de lista.
 */
export function factorPiso(unidad, unidades) {
  const base = unidades.find((u) => u.letra === unidad.letra && u.piso === 1);
  return unidad.precioLista / base.precioLista;
}

export function casoUnidad(unidad, cfg, precioListaOverride = null, unidades = null) {
  const precioLista = precioListaOverride ?? unidad.precioLista;
  const adq = adquisicion(precioLista, cfg.condiciones);
  const m2 = superficieReventa(unidad, cfg.proyeccion.baseSuperficie);
  const factor = unidades ? factorPiso(unidad, unidades) : 1;
  const escenarios = cfg.proyeccion.escenarios.map((e) => ({
    ...e,
    ...escenario({
      capital: adq.contado,
      m2,
      usdM2: e.usdM2 * factor,
      anios: cfg.proyeccion.horizonteAnios,
      comisionPct: cfg.condiciones.comisionReventaPct,
    }),
  }));
  return { unidad, m2, factor, adq, usdM2Contado: adq.contado / m2, usdM2ListaBase: precioLista / m2, escenarios };
}

/** Combinación de unidades compradas al contado con un capital disponible. */
export function combinacion(combo, unidadesPorId, cfg, todas) {
  const unidades = combo.unidades.map((id) => {
    const u = unidadesPorId[id];
    if (!u) throw new Error(`La unidad ${id} no existe en la lista de precios vigente.`);
    return u;
  });
  const capital = unidades.reduce((s, u) => s + adquisicion(u.precioLista, cfg.condiciones).contado, 0);
  const lista = unidades.reduce((s, u) => s + u.precioLista, 0);
  const m2 = unidades.reduce((s, u) => s + superficieReventa(u, cfg.proyeccion.baseSuperficie), 0);
  const disponible = cfg.capitalDisponible.capital;
  if (capital > disponible) throw new Error(`La combinación "${combo.nombre}" supera el capital disponible.`);
  const remanente = disponible - capital;
  const cocheraContado = adquisicion(cfg.cocheras.precioLista, cfg.condiciones).contado;
  return {
    ...combo,
    unidadesData: unidades,
    lista,
    capital,
    m2,
    remanente,
    usoPct: capital / disponible,
    cocherasPosibles: Math.min(cfg.cocheras.cantidad, Math.floor(remanente / cocheraContado)),
    escenarios: cfg.proyeccion.escenarios.map((e) => ({
      ...e,
      ...escenario({
        capital,
        m2,
        usdM2: e.usdM2,
        reventa: unidades.reduce((t, u) => t + Math.round(superficieReventa(u, cfg.proyeccion.baseSuperficie) * e.usdM2 * factorPiso(u, todas)), 0),
        anios: cfg.proyeccion.horizonteAnios,
        comisionPct: cfg.condiciones.comisionReventaPct,
      }),
    })),
  };
}

/** Modelo completo del documento: todo lo que las páginas necesitan mostrar. */
export function buildModel(cfg, unidades) {
  const porId = Object.fromEntries(unidades.map((u) => [u.id, u]));
  const need = (id) => {
    if (!porId[id]) throw new Error(`La unidad ${id} no existe en la lista de precios vigente.`);
    return porId[id];
  };

  const principal = casoUnidad(need(cfg.casoPrincipal.unidad), cfg, cfg.casoPrincipal.precioListaOverride, unidades);
  const matriz = unidades.map((u) => casoUnidad(u, cfg, null, unidades));

  const porTipo = {};
  for (const u of unidades) (porTipo[u.letra] ||= []).push(u);
  const tipologias = ["B", "C", "A"].map((letra) => {
    const us = porTipo[letra];
    const precios = us.map((u) => u.precioLista);
    const ref = cfg.mercado.referencias.find((r) => r.tipo === letra);
    const min = Math.min(...precios);
    const max = Math.max(...precios);
    return {
      letra,
      nombre: us[0].nombre,
      corto: us[0].corto,
      cantidad: us.length,
      total: us[0].total,
      comercial: us[0].comercial,
      reventa: cfg.proyeccion.escenarios.map((e) => Math.round(superficieReventa(us[0], cfg.proyeccion.baseSuperficie) * e.usdM2)),
      cubierto: us[0].cubierto,
      descubierto: us[0].descubierto,
      precioMin: min,
      precioMax: max,
      ref,
      // Diferencia del precio de lista frente al valor de referencia (según piso).
      difMin: ref ? 1 - max / ref.valor : null,
      difMax: ref ? 1 - min / ref.valor : null,
    };
  });

  const precioMinimo = cfg.casoPrincipal.precioListaOverride ?? Math.min(...unidades.map((u) => u.precioLista));

  const p = cfg.presupuesto;
  const presupuesto = { ...p, restante: p.total - p.terreno, terrenoPct: p.terreno / p.total };

  const k = cfg.capitalPropio;
  const comprometido = k.socios * k.porSocio;
  const capitalPropio = {
    ...k,
    comprometido,
    pendiente: comprometido - k.desembolsado,
    desembolsadoPct: k.desembolsado / comprometido,
  };

  const c = cfg.comercializacion;
  const comercializacion = {
    ...c,
    supPosteriorM2: c.supTotalM2 - c.supFinanciarM2,
    financiarPct: c.supFinanciarM2 / c.supTotalM2,
    posteriorPct: 1 - c.supFinanciarM2 / c.supTotalM2,
  };

  const cochera = adquisicion(cfg.cocheras.precioLista, cfg.condiciones);
  const combinaciones = cfg.capitalDisponible.combinaciones.map((x) => combinacion(x, porId, cfg, unidades));

  return {
    unidades,
    porId,
    principal,
    matriz,
    tipologias,
    precioMinimo,
    presupuesto,
    capitalPropio,
    comercializacion,
    cochera,
    combinaciones,
    supComercialLista: unidades.reduce((s, u) => s + u.comercial, 0),
    supTotalLista: unidades.reduce((s, u) => s + u.total, 0),
  };
}
