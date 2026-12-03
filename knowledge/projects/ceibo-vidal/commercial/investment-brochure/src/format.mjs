/** Formato numérico con convenciones de Argentina (miles con punto, decimales con coma). */

const MINUS = "−";
const sign = (s) => s.replace(/^-/, MINUS);

/** 101660 → "101.660" (entero, redondeo al dólar) */
export const n0 = (v) => sign(new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(v)));

/** 101660 → "USD 101.660" */
export const usd = (v) => (v < 0 ? `${MINUS}USD ${n0(Math.abs(v))}` : `USD ${n0(v)}`);

/** 0.1450 → "14,50%" */
export const pct = (v, decimals = 2) =>
  sign(
    new Intl.NumberFormat("es-AR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v * 100),
  ) + "%";

/** 0.3 → "30%" ; 0.575 → "57,5%" */
export const pctAuto = (v) =>
  sign(new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 }).format(v * 100)) + "%";

/** 1.7346 → "1,73" */
export const dec = (v, decimals = 2) =>
  new Intl.NumberFormat("es-AR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v);

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
