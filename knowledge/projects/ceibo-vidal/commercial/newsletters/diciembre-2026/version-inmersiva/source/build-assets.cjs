// Genera los recursos gráficos del newsletter a partir de los renders y logos originales de commercial/assets.
// Uso: node build-assets.cjs   (requiere sharp, del node_modules de la raíz)
// No modifica los originales. Escribe en:
//   ../assets/        recursos del email (logos y flecha, 2x) — junto con hero_ceibo_vidal.jpg, que genera
//                     export.cjs, son los que hay que publicar
//   ./assets/         recursos de la pieza de 800 px (fachada en alta para exportar JPG 2x, PDF y el hero del email)

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SRC = path.resolve(__dirname, '../../../assets');
const EMAIL = path.resolve(__dirname, '../assets');
const PIEZA = path.resolve(__dirname, 'assets');

const CARBON = '#101210';
const ARENA = '#C4A97D';

// ── Fachada ──────────────────────────────────────────────────────────────────
// Render original: imagen_fachada_perfil_v1.jpg (4000×5333). Se usa a todo el ancho, sin reencuadre lateral
// y con todo el cielo. Solo se recorta abajo (asfalto y el auto en primer plano), y el pie se funde en Carbón
// para que el bloque comercial pueda apoyarse encima sin un corte duro.
// El velo superior y el titular no se hornean acá: los pone styles.css, y export.cjs saca de ahí la imagen
// principal del email (../assets/hero_ceibo_vidal.jpg).
// Valores en fracción del alto original.
const FACHADA = {
  origen: 'imagen_fachada_perfil_v1.jpg',
  bottom: 0.893, // fin del recorte: justo debajo del cordón, antes del auto en primer plano
  fundido: 0.084, // tramo final que se funde en Carbón
};

async function fachada(ancho, calidad, destino) {
  const meta = await sharp(path.join(SRC, FACHADA.origen)).metadata();
  const height = Math.round(meta.height * FACHADA.bottom);
  const alto = Math.round((ancho * height) / meta.width);
  const base = await sharp(path.join(SRC, FACHADA.origen))
    .extract({ left: 0, top: 0, width: meta.width, height })
    .resize(ancho, alto, { kernel: 'lanczos3' })
    .toBuffer();
  const y0 = alto - Math.round((ancho * meta.height * FACHADA.fundido) / meta.width);
  const stops = [0, 0.2, 0.4, 0.6, 0.8, 1]
    .map((t) => `<stop offset="${t}" stop-color="${CARBON}" stop-opacity="${(t * t * (3 - 2 * t)).toFixed(3)}"/>`)
    .join('');
  const velo = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${alto}">${stops}</linearGradient></defs><rect x="0" y="${y0}" width="${ancho}" height="${alto - y0}" fill="url(#g)"/></svg>`
  );
  await sharp(base)
    .composite([{ input: velo, left: 0, top: 0 }])
    .jpeg({ quality: calidad, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(destino);
  return `${ancho}x${alto}`;
}

// ── Logos originales, sin el margen transparente del archivo ─────────────────
async function logo(origen, ancho, destinos) {
  const buf = await sharp(path.join(SRC, origen)).trim({ threshold: 1 }).resize({ width: ancho }).png({ compressionLevel: 9 }).toBuffer();
  for (const d of destinos) fs.writeFileSync(d, buf);
}

// ── Flecha del botón del email (Arena, trazo fino; en la pieza es un SVG en línea) ──
async function iconoFlecha(destino) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 12"><path d="M0 6H33M27.5 .8L33 6L27.5 11.2" fill="none" stroke="${ARENA}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  await sharp(Buffer.from(svg), { density: 432 }).resize(102, 36).png({ compressionLevel: 9 }).toFile(destino);
}

(async () => {
  for (const d of [EMAIL, PIEZA]) fs.mkdirSync(d, { recursive: true });
  const both = (f) => [path.join(EMAIL, f), path.join(PIEZA, f)];

  console.log('fachada pieza ', await fachada(2400, 90, path.join(PIEZA, 'fachada_ceibo_vidal.jpg')));
  await logo('ceibo_logo_lino.png', 480, both('ceibo_logo_lino.png'));
  await logo('raices_logo_texto_caliza.png', 560, both('raices_logo_texto_caliza.png'));
  await logo('partners/gyd-wordmark-white.png', 320, both('gyd_logo_blanco.png'));
  await iconoFlecha(path.join(EMAIL, 'icon_flecha.png'));

  for (const d of [EMAIL, PIEZA])
    for (const f of fs.readdirSync(d).sort())
      console.log(path.relative(path.resolve(__dirname, '..'), path.join(d, f)), Math.round(fs.statSync(path.join(d, f)).size / 1024) + ' KB');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
