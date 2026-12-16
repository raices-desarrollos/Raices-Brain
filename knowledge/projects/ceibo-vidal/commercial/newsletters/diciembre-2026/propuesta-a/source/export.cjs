// Exporta todos los entregables de esta propuesta a la carpeta superior (../):
//   <slug>.jpg       pieza para WhatsApp, 800 × 1440 px   <slug>-2x.jpg   la misma pieza a 1600 × 2880 px
//   <slug>.pdf       la misma pieza, una página, con el llamado a la acción enlazado a WhatsApp
//   <slug>.html      email (desde email.html)             <slug>.txt   versión de texto plano (desde email.txt)
//   assets/hero_ceibo_vidal.jpg   imagen principal del email: la sección .hero de la pieza, para que el
//                    titular se vea en la tipografía institucional en todos los clientes de correo
// y capturas de control en ./previews/ (email en escritorio, móvil y móvil con tipografías de reemplazo;
// pieza tal como se ve en un teléfono).
//
// Uso: node export.cjs   (requiere Google Chrome y sharp / pdf-lib del node_modules de la raíz)
//      node build-assets.cjs   antes, solo si cambiaron los recursos gráficos.
// Los textos de campaña, el enlace de WhatsApp y las medidas del lienzo salen de config.cjs.
// Para publicar con imágenes alojadas: NL_PUBLIC_URL=https://…/assets node export.cjs
// (por defecto el email apunta a la carpeta ./assets que acompaña al HTML).
// Este archivo es idéntico en propuesta-a y propuesta-b: lo que cambia entre ellas vive en config.cjs.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const sharp = require('sharp');
const { PDFDocument, PDFName } = require('pdf-lib');
const cfg = require('./config.cjs');

const SRC = __dirname;
const OUT = path.resolve(__dirname, '..');
const CACHE = path.join(SRC, '.cache');
const PREVIEWS = path.join(SRC, 'previews');
const FONTS = path.resolve(SRC, '../../../../instagram/fonts');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const out = (ext) => path.join(OUT, cfg.slug + ext);
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';
const log = (a, b) => console.log(a.padEnd(8), b);

function chrome(args) {
  fs.mkdirSync(path.join(CACHE, 'chrome-profile'), { recursive: true });
  return execFileSync(
    CHROME,
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--no-first-run', '--virtual-time-budget=6000', `--user-data-dir=${path.join(CACHE, 'chrome-profile')}`, ...args],
    { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }
  ).toString();
}

// Completa {{claves}} conocidas. Las desconocidas ({{unsubscribe_url}}) quedan para la plataforma de envío.
function fill(tpl, extra = {}) {
  const esc = (s) => s.replace(/&/g, '&amp;');
  const data = {
    asunto: cfg.asunto,
    preheader: cfg.preheader,
    // Relleno invisible: evita que el cliente de correo complete la vista previa con el texto del cuerpo.
    preheader_relleno: '&#847;&zwnj;&nbsp;'.repeat(90),
    whatsapp_url: esc(cfg.whatsappUrl),
    whatsapp_visible: cfg.whatsapp.visible,
    sitio: cfg.sitio,
    ...extra,
  };
  return tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in data ? data[k] : m));
}

// Escribe una copia en .cache con <base> (para que resuelvan las rutas relativas) y el <head> extra indicado.
function stage(name, html, baseDir, head = '') {
  const file = path.join(CACHE, name);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(file, html.replace('<head>', `<head><base href="${pathToFileURL(baseDir).href}/">`).replace('</head>', `${head}</head>`));
  return pathToFileURL(file).href;
}

// Alto real del contenido a un ancho de ventana dado, y elementos que se salen del lienzo
// (la pieza tiene overflow oculto: un texto más ancho o más alto que el lienzo se recortaría sin aviso).
function measure(name, html, baseDir, width, head = '') {
  const probe = `<script>addEventListener('load',()=>document.fonts.ready.then(()=>{const e=document.documentElement,p=document.querySelector('.pieza').getBoundingClientRect();e.setAttribute('data-alto',Math.ceil(document.body.getBoundingClientRect().height));e.setAttribute('data-hero',Math.round(document.querySelector('.hero')?.getBoundingClientRect().height||0));e.setAttribute('data-fuera',[...document.querySelectorAll('.pieza *')].filter(n=>{if(n.closest('[data-recorte]'))return false;const r=n.getBoundingClientRect();return r.width&&(r.left<-.5||r.right>${width}+.5||r.top<-.5||r.bottom>p.bottom+.5)}).map(n=>n.className||n.tagName).join(' '))}))</script>`;
  const dom = chrome([`--window-size=${width},900`, '--dump-dom', stage(name, html, baseDir, head + probe)]);
  const m = dom.match(/data-alto="(\d+)"/);
  if (!m) throw new Error(`No se pudo medir ${name}`);
  const fuera = dom.match(/data-fuera="([^"]*)"/)[1];
  if (fuera) throw new Error(`${name}: elementos fuera del lienzo → ${fuera}`);
  return { height: Number(m[1]), hero: Number(dom.match(/data-hero="(\d+)"/)[1]) };
}

// Chrome no baja de 500 px de ancho de ventana: para simular un teléfono, el email se carga en un
// iframe del ancho real (las media queries responden al iframe) y después se recorta la captura.
const MIN_WINDOW = 500;
function framed(name, html, baseDir, width, height, head = '') {
  const doc = html.replace('<head>', `<head><base href="${pathToFileURL(baseDir).href}/">`).replace('</head>', `${head}</head>`);
  const probe = `<script>addEventListener('load',()=>{const d=document.querySelector('iframe').contentDocument;d.fonts.ready.then(()=>{const e=document.documentElement;e.setAttribute('data-alto',Math.ceil(d.body.getBoundingClientRect().height));e.setAttribute('data-desborde',d.documentElement.scrollWidth-d.documentElement.clientWidth)})})</script>`;
  const file = path.join(CACHE, name);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(
    file,
    `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#fff}iframe{display:block;border:0;width:${width}px;height:${height}px}</style></head><body><iframe srcdoc="${doc.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe>${probe}</body></html>`
  );
  return pathToFileURL(file).href;
}

function measureFramed(name, html, baseDir, width, head = '') {
  const dom = chrome([`--window-size=${Math.max(width, MIN_WINDOW)},900`, '--dump-dom', framed(`${name}-medida.html`, html, baseDir, width, 900, head)]);
  const alto = dom.match(/data-alto="(\d+)"/);
  const desborde = dom.match(/data-desborde="(-?\d+)"/);
  if (!alto) throw new Error(`No se pudo medir ${name}`);
  return { height: Number(alto[1]), overflow: Number(desborde[1]) };
}

function shot(url, width, height, scale, png) {
  chrome([`--window-size=${width},${height}`, `--force-device-scale-factor=${scale}`, `--screenshot=${png}`, url]);
}

// ── Email ────────────────────────────────────────────────────────────────────
function email() {
  const publicUrl = (process.env.NL_PUBLIC_URL || 'assets').replace(/\/$/, '');
  const html = fill(read('email.html'), { public_url: publicUrl });
  fs.writeFileSync(out('.html'), html);
  fs.writeFileSync(out('.txt'), fill(read('email.txt'), { whatsapp_url: cfg.whatsappUrl }));
  log('HTML', `${cfg.slug}.html · ${kb(out('.html'))} · imágenes en ${publicUrl}/`);
  log('TXT', `${cfg.slug}.txt`);
  return html;
}

// ── Pieza de 800 × 1440 px: JPG (1x y 2x) y PDF ──────────────────────────────
async function pieza() {
  const W = cfg.ancho;
  const html = fill(read('index.html'));
  const { height: H, hero } = measure('pieza-medida.html', html, SRC, W);
  if (H !== cfg.alto) throw new Error(`La pieza mide ${W}x${H} px; el lienzo acordado es ${W}x${cfg.alto} px`);
  log('PIEZA', `${W}x${H} px · sección principal ${W}x${hero} px · nada fuera del lienzo`);

  // Imagen principal del email: solo la sección .hero, a 1200 px de ancho (2x de los 600 px del email).
  if ((hero * 3) % 2) throw new Error(`El alto de .hero (${hero} px) debe ser par para exportar a 1,5x`);
  const heroPng = path.join(CACHE, 'hero.png');
  const heroJpg = path.join(OUT, 'assets', 'hero_ceibo_vidal.jpg');
  shot(stage('hero.html', html, SRC, '<style>.pieza{height:auto!important}.pieza>:not(.hero){display:none!important}</style>'), W, hero, 1.5, heroPng);
  await sharp(heroPng).flatten({ background: cfg.fondo }).jpeg({ quality: 86, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(heroJpg);
  const hm = await sharp(heroJpg).metadata();
  if (hm.width !== W * 1.5 || hm.height !== hero * 1.5) throw new Error(`hero_ceibo_vidal.jpg: ${hm.width}x${hm.height}, se esperaba ${W * 1.5}x${hero * 1.5}`);
  log('HERO', `assets/hero_ceibo_vidal.jpg · ${hm.width}x${hm.height} · ${kb(heroJpg)}`);
  const url = stage('pieza.html', html, SRC, `<style>@page{size:${W}px ${H}px;margin:0}html,body{height:${H}px;overflow:hidden}</style>`);

  for (const [scale, suffix] of [[1, ''], [2, '-2x']]) {
    const png = path.join(CACHE, `pieza${suffix}.png`);
    shot(url, W, H, scale, png);
    const file = out(`${suffix}.jpg`);
    await sharp(png).flatten({ background: cfg.fondo }).jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(file);
    const m = await sharp(file).metadata();
    if (m.width !== W * scale || m.height !== H * scale) throw new Error(`${path.basename(file)}: ${m.width}x${m.height}, se esperaba ${W * scale}x${H * scale}`);
    log('JPG', `${path.basename(file)} · ${m.width}x${m.height} · ${kb(file)}`);
  }

  // La pieza como se ve en un teléfono (WhatsApp la muestra a ~390 px de ancho): control de legibilidad.
  fs.mkdirSync(PREVIEWS, { recursive: true });
  await sharp(out('-2x.jpg')).resize({ width: 780 }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(PREVIEWS, 'pieza-en-telefono.jpg'));

  chrome(['--no-pdf-header-footer', `--print-to-pdf=${out('.pdf')}`, url]);
  const pdf = await PDFDocument.load(fs.readFileSync(out('.pdf')));
  const page = pdf.getPage(0);
  const links = (page.node.Annots()?.asArray() || [])
    .map((a) => pdf.context.lookup(a).get(PDFName.of('A')))
    .filter(Boolean)
    .map((a) => pdf.context.lookup(a).get(PDFName.of('URI'))?.decodeText());
  const [pw, ph] = [Math.round(page.getWidth() / 0.75), Math.round(page.getHeight() / 0.75)];
  if (pdf.getPageCount() !== 1) throw new Error(`El PDF tiene ${pdf.getPageCount()} páginas; debería tener 1`);
  if (pw !== W || ph !== H) throw new Error(`El PDF mide ${pw}x${ph} px; debería medir ${W}x${H}`);
  if (!links.includes(cfg.whatsappUrl)) throw new Error('El PDF no tiene el enlace de WhatsApp');
  log('PDF', `${cfg.slug}.pdf · 1 página · ${pw}x${ph} px · ${kb(out('.pdf'))} · llamado a la acción enlazado`);
}

// ── Capturas de control del email ────────────────────────────────────────────
// 'marca': M PLUS U y Montserrat (Apple Mail). 'reemplazo': sin webfonts, como Gmail y Outlook.
async function previews(html) {
  fs.mkdirSync(PREVIEWS, { recursive: true });
  const fonts = pathToFileURL(FONTS).href;
  const marca = `<style>@font-face{font-family:'Montserrat';font-weight:300 700;src:url(${fonts}/montserrat-400.woff2) format('woff2')}@font-face{font-family:'M PLUS U';font-weight:300 700;src:url(${fonts}/mplus-u-400.woff2) format('woff2')}</style>`;
  // Las capturas no dependen de la red: se quitan las webfonts remotas y se inyectan las locales.
  const local = html
    .replace(/(src=")(?:[^"]*\/)?([^"/]+\.(?:png|jpg)")/g, '$1assets/$2')
    .replace(/\/\* webfonts:inicio \*\/[\s\S]*?\/\* webfonts:fin \*\//, '');
  const reemplazo = local.replace(/'M PLUS U',|Montserrat,/g, '');
  const casos = [
    ['email-escritorio', 700, 2, local, marca],
    ['email-movil', 375, 2, local, marca],
    ['email-movil-320', 320, 2, local, marca],
    ['email-movil-tipografia-de-reemplazo', 375, 2, reemplazo, ''],
  ];
  if (process.env.NL_GMAIL) {
    // Controles opcionales (NL_GMAIL=1), quedan en .cache:
    //  · «gmail»: Gmail reemplaza <body> por <u></u><div class="body">; debe verse igual que la captura de reemplazo.
    //  · «gmail-oscuro-simulado»: aproxima lo que hace Gmail en modo oscuro (aclara los background-color oscuros
    //    y oscurece el texto claro). Es una simulación del mecanismo, no una captura del cliente real.
    //  · «sin-imagenes»: imágenes bloqueadas; se tienen que leer los textos alternativos y el llamado a la acción.
    const gmail = reemplazo.replace(/<body class="body"([^>]*)>/, '<body><u></u><div class="body"$1>').replace('</body>', '</div></body>');
    const oscuro = `<style>[bgcolor]{background-color:#EDEDED!important}u + .body .gm-s,u + .body .gm-d{background:#fff!important}.gm-d,.gm-d *{color:#17191B!important}</style>`;
    const sinImagenes = reemplazo.replace(/(<img[^>]*?)src="[^"]*"/g, '$1src="no-disponible.png"');
    casos.push(['control-gmail', 375, 2, gmail, ''], ['control-gmail-oscuro-simulado', 375, 2, gmail, oscuro], ['control-sin-imagenes', 375, 2, sinImagenes, '']);
  }
  for (const [name, width, scale, h, head] of casos) {
    const { height, overflow } = measureFramed(name, h, OUT, width, head);
    if (overflow > 0) throw new Error(`${name}: el contenido desborda ${overflow} px a ${width} px de ancho`);
    const png = path.join(CACHE, `${name}.png`);
    shot(framed(`${name}.html`, h, OUT, width, height, head), Math.max(width, MIN_WINDOW), height, scale, png);
    const control = name.startsWith('control-');
    const file = path.join(control ? CACHE : PREVIEWS, `${name}.jpg`);
    await sharp(png).extract({ left: 0, top: 0, width: width * scale, height: height * scale }).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
    log(control ? 'CONTROL' : 'PREVIEW', `${control ? '.cache' : 'previews'}/${name}.jpg · ${width} px de ancho · alto ${height} px · sin desborde`);
  }
}

// ── Controles del HTML del email ─────────────────────────────────────────────
function checks(html) {
  const errors = [];
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  if (!hrefs.includes(cfg.whatsappUrl)) errors.push('falta el enlace de WhatsApp');
  const text = decodeURIComponent(new URL(cfg.whatsappUrl).searchParams.get('text'));
  if (text !== cfg.whatsapp.mensaje) errors.push('el mensaje de WhatsApp no se decodifica igual al de config.cjs');
  if (!html.includes(cfg.preheader)) errors.push('falta el preheader');
  if (!html.includes(`<title>${cfg.asunto}</title>`)) errors.push('el <title> no coincide con el asunto');
  if (Buffer.byteLength(html) > 100 * 1024) errors.push('el HTML supera los 100 KB (Gmail lo recorta a los 102 KB)');
  if (!hrefs.includes('{{unsubscribe_url}}')) errors.push('falta el enlace de desuscripción ({{unsubscribe_url}})');
  if (!read('email.txt').includes('{{unsubscribe_url}}')) errors.push('falta la desuscripción en el texto plano');
  const pend = [...new Set([...html.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))];
  if (pend.some((k) => k !== 'unsubscribe_url')) errors.push(`claves sin completar: ${pend.join(', ')}`);
  for (const [, src] of html.matchAll(/src="([^"]+)"/g))
    if (!/^https?:/.test(src) && !fs.existsSync(path.join(OUT, src))) errors.push(`no existe la imagen ${src}`);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) errors.push(`imagen sin texto alternativo: ${tag.slice(0, 80)}`);
  if (errors.length) throw new Error('Controles del email:\n - ' + errors.join('\n - '));
  log('OK', 'email: enlace de WhatsApp, preheader, asunto, peso, imágenes y desuscripción ({{unsubscribe_url}} lo completa la plataforma de envío)');
  log('WA', cfg.whatsappUrl);
}

(async () => {
  await pieza(); // primero: genera la imagen principal que usa el email
  const html = email();
  checks(html);
  await previews(html);
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
