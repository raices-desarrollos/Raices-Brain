# Carpeta de inversión Ceibo Vidal — Pendientes de validación

Documento interno. **No forma parte del PDF** ni debe enviarse a inversores o intermediarios.

Reúne lo que Raíces debe confirmar antes de distribuir la carpeta y las inconsistencias detectadas al producirla.

Última actualización: 30/11/2026 · Segunda iteración (12 páginas).

---

## A. Inconsistencias detectadas — resolver antes de distribuir

### A1. El monoambiente de USD 96.000 no existe en la lista vigente

La lista vigente (Preventa 1, carpeta de venta) tiene el monoambiente 1B a **USD 101.660**. Toda la carpeta se calcula con la lista vigente; no aparece USD 96.000 en ninguna página.

| Caso principal (contado, 37 m²) | Brief (USD 96.000) | Carpeta (USD 101.660) |
|---|---|---|
| Capital invertido | USD 92.160 | USD 97.594 |
| Retorno total bruto (cons. / int. / opt.) | 21,25% / 30,68% / 40,12% | 14,49% / 23,40% / 32,31% |
| Retorno bruto anualizado | 6,63% / 9,33% / 11,90% | 4,62% / 7,26% / 9,78% |
| Retorno después de comisión del 4% | 16,40% / 25,45% / 34,51% | 9,91% / 18,47% / 27,02% |

Si USD 96.000 fuera un precio especial vigente, se activa con `casoPrincipal.precioListaOverride` en `data/inversion.config.mjs` y habría que mostrarlo en la página 3 (de lo contrario la carpeta se contradice).

### A2. La lista de precios vence el 01/12/2026

La página 3 dice "Hasta el 01/12/2026" (vence al día siguiente de esta edición). Si hay nueva lista, se actualiza la carpeta de venta y se regenera esta carpeta (`node build.mjs`): toma precios y superficies de ahí.

### A3. Entrega: "mediados de 2029" vs "fines de 2029"

La carpeta de venta dice "Previsto para mediados de 2029". Esta carpeta usa **fines de 2029** (dato de inversión). Para no tocar la carpeta de venta, la copia de la lista de la página 3 reemplaza el texto (`listaPrecios.ajustes`). **Confirmar la fecha y unificar ambos documentos.**

### A4. Superficie para proyectar la reventa (con o sin amenities) — HIPÓTESIS EN USO

- La lista de precios publica USD/m² sobre la superficie **con amenities** (39 / 57 / 86 m²). Las proyecciones usan la superficie **total propia, sin amenities** (cubierto + balcón: 37 / 54 / 82 m²).
- **Hipótesis utilizada:** superficie total propia. Es la base con la que cierran los valores de referencia de mercado (110.000/2.900 ≈ 37,9 m²; 170.000/3.100 ≈ 54,8; 260.000/3.200 ≈ 81,3) y el ejemplo original del brief (37 m²). La carpeta la declara en las páginas 6 y 7.
- No se cambió la metodología. Sensibilidad (monoambiente 1B, 39 m²; **no está en el PDF**): retorno total bruto 20,68% / 30,07% / 39,47%; anualizado 6,47% / 9,16% / 11,73%; después de comisión 15,86% / 24,87% / 33,89%. Es decir, 5 a 7 puntos más que la base actual.
- Consecuencia visible: el USD/m² de la lista (USD 2.607 para 1B, sobre 39 m²) no es comparable con el USD/m² "contado" de la carpeta (USD 2.638, sobre 37 m²). Las columnas están rotuladas.
- **Validar con la dirección el criterio.** Se cambia con `proyeccion.baseSuperficie: "comercial"`.

### A5. Los escenarios 2029 y las referencias actuales

- Referencias de mercado (fines de 2026): USD 2.900 / 3.100 / 3.200 por m² (mono / 2 amb. / 3 amb.). Escenarios 2029: USD 3.020 / 3.255 / 3.490.
- El escenario conservador (3.020) es **inferior a la referencia actual** de dos y tres ambientes. La página 6 lo dice de forma factual.
- **Se eliminó del PDF** la frase "crecimiento compuesto anual de entre 3,5% y 8,5%" de la versión anterior: esos porcentajes implican una base de ≈ USD 2.730/m², distinta de las referencias de 2.900–3.200, y no se podía sostener "tomando como referencia valores relevados". Definir la base real de la proyección o usar escenarios por tipología.

### A6. Ajuste por piso en la reventa (nuevo)

El USD/m² de cada escenario se toma como el del piso 1° y se ajusta en los pisos superiores con el mismo porcentaje que la lista de precios (p. ej. 4B = 1B × 107.948 / 101.660). Como capital y reventa escalan igual, el retorno es idéntico en todos los pisos de una tipología (monoambientes 14,5% / 23,4% / 32,3%; dos ambientes 13,6% / 22,4% / 31,3%; tres ambientes 9,9% / 18,5% / 27,0%). Desapareció el resultado negativo de la 4A. **Confirmar que el piso 1° es el ancla correcta** de los valores de 3.020 / 3.255 / 3.490, y que el 3A/4A no deberían tener un ajuste distinto.

### A7. "730 m²" vendibles

La suma de superficies con amenities de la lista es 728 m²; la de superficies propias, 692 m². La carpeta usa 730 m² (dato del brief) y 420 / 310 m². **Confirmar a qué superficie corresponde.**

### A8. ¿Los USD 400.000 aportados incluyen el terreno (USD 380.000)?

La versión anterior afirmaba que el terreno "forma parte de la inversión ya realizada" y no es un aporte adicional. Esa frase **se eliminó** por no estar confirmada. De ser cierto, el capital propio disponible para obra sería mucho menor que lo que sugiere "USD 400.000 aportados". **Confirmar y, si corresponde, aclarar en la página 10.**

### A9. Denominación "Raíces Desarrollos" vs "Raíces Developers"

El logotipo dice "Raíces Developers"; el texto de la página 12 usa "Raíces Desarrollos". Confirmar.

### A10. Recursos que no existen

Sin logotipo de SGA Arquitectos (se compuso en tipografía), sin QR, sin antecedentes de GyD ni Daimar (solo enlaces).

---

## B. Contenido que se dejó fuera del PDF por no estar confirmado

1. **Distribución 20% / 40% / 40% de necesidades económicas.** Falta definir sobre qué importe se calcula (20% de 1.354.600 = 270.920; 20% de 1.734.600 = 346.920; ninguno coincide con la caja inicial de USD 200.000).
2. **Fuentes sectoriales** (Zonaprop Index, Reporte Inmobiliario, ROI, Colegio de Escribanos): se retiraron las menciones; sin respaldo documental de las cifras de referencia.
3. **Hitos "primera etapa 2027 / segunda etapa 2028".** Se unificaron en "2027 – 2029".
4. **Condiciones particulares negociables** en el pago al contado: no figuran en el brief.
5. **Alquiler:** no hay estimaciones de renta; la carpeta lo aclara.

## C. Puntos a validar indicados en el brief

1. **Tipo de cambio oficial** para convertir el saldo a pesos (entidad, comprador o vendedor, fecha de corte).
2. **Índice CAC:** fórmula exacta, índice base, periodicidad y publicaciones demoradas.
3. **Anticipo en dólares ante una recompra:** cómo se considera.
4. **Recompra anticipada:** cálculo, moneda y plazo de liquidación. Se presenta solo como posibilidad excepcional, sin obligación.
5. **Cesión del boleto:** costos o condiciones de autorización.
6. **Demoras:** condiciones aplicables. La carpeta remite a la documentación contractual y no menciona penalidades.
7. **Gastos e impuestos del comprador:** detalle. Ningún cálculo los incluye; la carpeta habla de los "habituales en Argentina" sin porcentajes.
8. **Flujo de fondos** y suficiencia de los primeros 420 m² para financiar la obra (la carpeta lo plantea como planificación).
9. **Caja inicial de USD 200.000:** conciliar con presupuesto y cronograma.
10. **Disponibilidad y precios** de 1B, 1C, 1A, 2B, 3B y de las 6 cocheras a USD 25.000 (ejemplos de la página 9).
11. **24 cuotas:** esquema de referencia (figura en la lista); confirmar.
12. **Descuento del 4% en cocheras:** se aplicó (USD 24.000 al contado).
13. **Estado de planos** ("en trámite desde aproximadamente octubre de 2026") y demolición en marzo de 2027.
14. **Revisión legal y contable** de todo el documento antes de distribuirlo.

## D. Otros

- `investor-summary.md` (TIR > 18%, borrador) y `carpeta-inversores.html` anterior en `commercial/brochure/`: no se usaron ni modificaron; conviene archivarlos para que no circulen cifras distintas.
- El tamaño de la carpeta de venta no se tocó.

---

## E. Control automático

`node verify.mjs` (agregar `--links` para comprobar enlaces) verifica: fórmulas contra el ejemplo del brief; cifras del caso principal recalculadas; cierre de sumas de las 12 unidades; 12 páginas; ausencia de imágenes desde la página 3; ausencia de USD 96.000; lenguaje vetado; desbordes de maquetación y tipografías; A4 y enlaces de ambos PDF.
