// Datos de campaña del newsletter de diciembre 2026 · VERSIÓN DEFINITIVA.
// Es la propuesta A aprobada, con el pie institucional definitivo (raices.dev y @raices.dev).
// Única fuente para asunto, preheader y enlace de WhatsApp.
// Los toman build-assets.cjs y export.cjs; después de editar, correr: node export.cjs
// Asunto, preheader, número y mensaje son los mismos de ../../source/config.cjs (la campaña no cambia).

const whatsapp = {
  // WhatsApp comercial de Raíces (el mismo de la carpeta de venta y del newsletter de noviembre).
  numero: '5491136994200',
  visible: '+54 9 11 3699-4200',
  // Mensaje precompletado. La mención al newsletter de diciembre identifica el origen de la consulta:
  // wa.me no admite parámetros de campaña, así que la referencia viaja en el texto.
  mensaje: '¡Hola! Vi el newsletter de diciembre y me gustaría recibir los planos y valores de Ceibo Vidal.',
};

module.exports = {
  slug: 'ceibo-vidal-newsletter-diciembre-2026',
  asunto: 'No te quedes afuera de CEIBO Vidal en Saavedra',
  preheader: 'Conocé las opciones de 1, 2 y 3 ambientes en Vidal 3849. Pedí planos y valores por WhatsApp.',
  whatsapp,
  whatsappUrl: `https://wa.me/${whatsapp.numero}?text=${encodeURIComponent(whatsapp.mensaje)}`,
  sitio: 'https://www.raices.dev/',
  // Lienzo de la pieza para WhatsApp y PDF: el mismo de la última versión de diciembre.
  // Las dos propuestas (A y B) comparten estas medidas; export.cjs falla si el contenido no da este alto.
  ancho: 800,
  alto: 1440,
  // Color de fondo de la pieza (relleno al aplanar las capturas).
  fondo: '#101210',
};
