/**
 * Carpeta de inversión — Ceibo Vidal
 * ÚNICA fuente de datos editables del documento.
 *
 * - Precios, superficies y unidades NO se cargan acá: se leen de la lista de
 *   precios de la carpeta de venta (`fuenteVentas`), para que ambas carpetas
 *   compartan la misma fuente.
 * - Todos los importes derivados (contado, anticipo, reventa, retornos) se
 *   calculan en `src/calc.mjs` a partir de estos datos. No escribir resultados
 *   a mano en las páginas.
 * - Después de editar: `node build.mjs` (ver encabezado de build.mjs).
 */
export default {
  documento: {
    titulo: "Carpeta de inversión",
    proyecto: "Ceibo Vidal",
    edicion: "Noviembre 2026",
    pdfMaxima: "Ceibo-Vidal-Carpeta-de-Inversion.pdf",
    pdfLiviana: "Ceibo-Vidal-Carpeta-de-Inversion-Liviana.pdf",
  },

  /** Carpeta de venta: fuente de estilos, portada institucional y lista de precios. */
  fuenteVentas: "../brochure/carpeta-de-venta.html",

  /**
   * Ajustes de texto que se aplican SOLO a la copia de la lista de precios
   * incluida en esta carpeta (la carpeta de venta no se modifica).
   * Dejar el array vacío para reproducir la página tal cual.
   */
  listaPrecios: {
    ajustes: [
      // La carpeta de venta indica "mediados de 2029"; la información de
      // inversión vigente indica finalización hacia fines de 2029.
      { buscar: "Previsto para mediados de 2029.", reemplazar: "Estimada hacia fines de 2029." },
    ],
  },

  proyecto: {
    nombre: "Ceibo Vidal",
    direccion: "Vidal 3849",
    barrio: "Saavedra",
    ciudad: "Ciudad Autónoma de Buenos Aires, Argentina",
    sociedad: "Vidal 3849 SA",
    supConstruirM2: 1079,
    supComercializableM2: 730,
    unidades: 12,
    cocheras: 6,
    pisosResidenciales: 4,
    unidadesPorPiso: 3,
    finalizacionEstimada: "fines de 2029",
  },

  condiciones: {
    anticipoPct: 0.30,
    cuotasReferencia: 24,
    descuentoContadoPct: 0.04,
    comisionReventaPct: 0.04,
    indiceActualizacion: "CAC",
  },

  cocheras: {
    cantidad: 6,
    precioLista: 25000,
  },

  /** Valores de publicación relevados por los desarrolladores (propiedades terminadas). */
  mercado: {
    relevamiento: "fines de 2026",
    referencias: [
      { tipo: "B", nombre: "Monoambiente", valor: 110000, usdM2: 2900 },
      { tipo: "C", nombre: "Dos ambientes", valor: 170000, usdM2: 3100 },
      { tipo: "A", nombre: "Tres ambientes", valor: 260000, usdM2: 3200 },
    ],
  },

  /** Hipótesis propias de Raíces. Escenarios ilustrativos, no valores asegurados. */
  proyeccion: {
    anio: 2029,
    horizonteAnios: 3,
    cagrMin: 0.035,
    cagrMax: 0.085,
    /**
     * Superficie sobre la que se aplica el USD/m² proyectado:
     *  "total"     = cubierto + descubierto propio (37 / 54 / 82 m²). Es la base
     *                de los valores de referencia de mercado.
     *  "comercial" = total con amenities (39 / 57 / 86 m²).
     */
    baseSuperficie: "total",
    escenarios: [
      { id: "conservador", nombre: "Conservador", usdM2: 3020 },
      { id: "intermedio", nombre: "Intermedio", usdM2: 3255 },
      { id: "optimista", nombre: "Optimista", usdM2: 3490 },
    ],
  },

  /**
   * Caso principal de la sección de rentabilidad.
   * `unidad` debe existir en la lista de precios vigente.
   * `precioListaOverride`: usar SOLO si se confirma un precio distinto al de la
   * lista publicada (p. ej. 96000). Con `null` se toma el precio de la lista.
   */
  casoPrincipal: { unidad: "1B", precioListaOverride: null },

  /** Estrategias para un capital disponible. Ejemplos teóricos al contado. */
  capitalDisponible: {
    capital: 300000,
    combinaciones: [
      { nombre: "Dos tipologías", idea: "Un monoambiente y un dos ambientes", unidades: ["1B", "1C"] },
      { nombre: "Una unidad mayor", idea: "Un tres ambientes al frente", unidades: ["1A"] },
      { nombre: "Tres monoambientes", idea: "Tres unidades de menor ticket", unidades: ["1B", "2B", "3B"] },
    ],
  },

  presupuesto: {
    total: 1734600,
    terreno: 380000,
    imprevistosPct: 0.08, // ya incluido en el total; no volver a sumarlo
  },

  capitalPropio: {
    socios: 3,
    porSocio: 150000,
    desembolsado: 400000,
  },

  comercializacion: {
    supTotalM2: 730,
    supFinanciarM2: 420,
    capitalInicialObjetivo: 200000,
  },

  /** Hitos del cronograma. Todas las fechas son estimadas. */
  cronograma: {
    hitos: [
      { cuando: "Fines de 2026", titulo: "Terreno escriturado y preventa en curso", detalle: "Planos presentados ante la Ciudad; documentación en trámite desde aproximadamente octubre de 2026." },
      { cuando: "Marzo de 2027", titulo: "Demolición", detalle: "Inicio estimado, sujeto a las autorizaciones correspondientes." },
      { cuando: "2027 – 2029", titulo: "Construcción y comercialización progresiva", detalle: "Plazos estimados, sujetos al avance de obra." },
      { cuando: "Fines de 2029", titulo: "Finalización y entrega", detalle: "Estimada. Horizonte de referencia de las proyecciones de reventa." },
    ],
  },

  equipo: [
    {
      nombre: "Raíces Desarrollos",
      rol: "Ejecución cotidiana del proyecto",
      logo: "assets/raices_logo_texto_caliza.png",
      logoAlto: 40,
      texto: "Gestión del desarrollo, administración, coordinación de la construcción, comercialización y seguimiento operativo.",
      links: [{ etiqueta: "raices.dev", url: "https://raices.dev" }],
    },
    {
      nombre: "GyD Developers",
      rol: "Acompañamiento estratégico y directivo",
      logo: "assets/partners/gyd-wordmark-caliza.png",
      logoAlto: 46,
      texto: "Aporta experiencia en desarrollo inmobiliario, toma de decisiones, proveedores y contratistas.",
      links: [
        { etiqueta: "gddevelopers.com", url: "https://www.gddevelopers.com/home" },
        { etiqueta: "@gyddevelopers", url: "https://www.instagram.com/gyddevelopers/" },
      ],
    },
    {
      nombre: "Daimar Developers",
      rol: "Acompañamiento estratégico y directivo",
      logo: "assets/partners/daimar-developers-caliza.png",
      logoAlto: 30,
      texto: "Aporta experiencia en desarrollo inmobiliario, proveedores, contratistas y toma de decisiones.",
      links: [
        { etiqueta: "daimardevelopers.com", url: "https://www.daimardevelopers.com/" },
        { etiqueta: "@daimar.developers", url: "https://www.instagram.com/daimar.developers/" },
      ],
    },
    {
      nombre: "SGA Arquitectos",
      rol: "Proyecto arquitectónico",
      logo: null,
      texto: "Estudio de arquitectura responsable del proyecto arquitectónico de Ceibo Vidal.",
      links: [],
    },
  ],

  /** Datos vigentes en la carpeta de venta. No agregar contactos no verificados. */
  contacto: {
    whatsappTexto: "+54 11 3699-4200",
    whatsappUrl: "https://wa.me/5491136994200",
    webTexto: "raices.dev",
    webUrl: "https://www.raices.dev",
    instagramTexto: "@raices.dev",
    instagramUrl: "https://www.instagram.com/raices.dev/",
  },
};
