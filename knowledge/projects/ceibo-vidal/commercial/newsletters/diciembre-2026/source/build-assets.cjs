// Genera los recursos gráficos de la propuesta A a partir de los renders y logos originales de commercial/assets
// y del ícono de WhatsApp del newsletter de noviembre.
// Uso: node build-assets.cjs   (requiere sharp, del node_modules de la raíz)
// No modifica los originales. Escribe en:
//   ../assets/        recursos del email (logos e ícono, 2x) — junto con hero_ceibo_vidal.jpg, que genera
//                     export.cjs, son los que hay que publicar
//   ./assets/         recursos de la pieza de 800 px (fachada en alta para exportar JPG 2x, PDF y el hero del email)

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const COMERCIAL = path.resolve(__dirname, '../../..');
const SRC = path.join(COMERCIAL, 'assets');
const NOVIEMBRE = path.join(COMERCIAL, 'newsletters/noviembre-2026/source/assets');
const EMAIL = path.resolve(__dirname, '../assets');
const PIEZA = path.resolve(__dirname, 'assets');

// ── Fachada ──────────────────────────────────────────────────────────────────
// Render original: imagen_fachada_perfil_v1.jpg (4000×5333). Va a sangre, a todo el ancho y sin reencuadre
// lateral. Como el titular ahora va arriba, sobre Carbón, se recorta parte del cielo (el remate del edificio
// queda a 71 px del borde en la pieza) y, abajo, el asfalto con el auto en primer plano.
// Los fundidos a Carbón (arriba y abajo) no se hornean: los pone styles.css.
// Valores en fracción del alto original.
const FACHADA = { origen: 'imagen_fachada_perfil_v1.jpg', top: 0.09, bottom: 0.8775 };

async function fachada(ancho, calidad, destino) {
  const meta = await sharp(path.join(SRC, FACHADA.origen)).metadata();
  const top = Math.round(meta.height * FACHADA.top);
  const height = Math.round(meta.height * FACHADA.bottom) - top;
  const alto = Math.round((ancho * height) / meta.width);
  await sharp(path.join(SRC, FACHADA.origen))
    .extract({ left: 0, top, width: meta.width, height })
    .resize(ancho, alto, { kernel: 'lanczos3' })
    .jpeg({ quality: calidad, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(destino);
  return `${ancho}x${alto}`;
}

// ── Ícono lineal del pie, en Caliza: globo del sitio ─────────────────────────
const TRAZO = 'fill="none" stroke="#D1C7BA" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const ICONOS = {
  icon_web: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g ${TRAZO}><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M4.6 7.8h14.8M4.6 16.2h14.8"/></g></svg>`,
};

async function iconoLinea(svg, destinos) {
  const buf = await sharp(Buffer.from(svg)).resize(96, 96).png({ compressionLevel: 9 }).toBuffer();
  for (const d of destinos) fs.writeFileSync(d, buf);
}

// ── Logos originales, sin el margen transparente del archivo ─────────────────
async function logo(origen, ancho, destinos) {
  const buf = await sharp(path.join(SRC, origen)).trim({ threshold: 1 }).resize({ width: ancho }).png({ compressionLevel: 9 }).toBuffer();
  for (const d of destinos) fs.writeFileSync(d, buf);
}

(async () => {
  for (const d of [EMAIL, PIEZA]) fs.mkdirSync(d, { recursive: true });
  const both = (f) => [path.join(EMAIL, f), path.join(PIEZA, f)];

  console.log('fachada pieza ', await fachada(2400, 90, path.join(PIEZA, 'fachada_ceibo_vidal.jpg')));
  await logo('ceibo_logo_lino.png', 480, both('ceibo_logo_lino.png'));
  await logo('raices_logo_texto_caliza.png', 560, both('raices_logo_texto_caliza.png'));
  await logo('partners/gyd-wordmark-white.png', 320, both('gyd_logo_blanco.png'));
  // Ícono de WhatsApp: el mismo archivo de la franja verde de noviembre.
  for (const d of both('icon_whatsapp.png')) fs.copyFileSync(path.join(NOVIEMBRE, 'icon_whatsapp.png'), d);
  for (const [nombre, svg] of Object.entries(ICONOS)) await iconoLinea(svg, both(`${nombre}.png`));

  for (const d of [EMAIL, PIEZA])
    for (const f of fs.readdirSync(d).sort())
      console.log(path.relative(path.resolve(__dirname, '..'), path.join(d, f)), Math.round(fs.statSync(path.join(d, f)).size / 1024) + ' KB');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
