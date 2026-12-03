// Genera entregables/g-sim-privacidad/index.html: la política de privacidad de G-SIM como un solo archivo
// independiente (CSS dentro, sin JavaScript, sin fuentes ni imágenes externas, logo en SVG en línea),
// para subirlo al servidor del WordPress en /g-sim/privacidad/index.html.
//
// Sale de la misma página de la web nueva (app/g-sim/privacidad), así que los dos tienen el mismo texto y diseño.
// Uso, con la web corriendo (pnpm dev o pnpm start):
//   node scripts/generar-gsim-privacidad.mjs http://localhost:3000

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '')
const SALIDA = join(RAIZ, 'entregables', 'g-sim-privacidad', 'index.html')
const CSS = readFileSync(join(RAIZ, 'app', 'g-sim', 'privacidad', 'privacidad.css'), 'utf8')

// Párrafo de la sección 1 que espera la URL de la política general. Mientras la página no lo muestre
// (POLITICA_GENERAL_URL vacía), el HTML independiente lo trae comentado para activarlo después.
const PARRAFO_POLITICA_GENERAL =
  '<p>Esta página explica cómo funciona la aplicación. La Política Especial de Tratamiento de Datos Personales de Guajiranet para servicios móviles y tarjetas SIM aplica de forma complementaria y está disponible en <a href="URL">URL</a>.</p>'

const fallar = (mensaje) => {
  console.error(`No se generó el archivo: ${mensaje}`)
  process.exit(1)
}

const respuesta = await fetch(`${BASE}/g-sim/privacidad`).catch(() => null)
if (!respuesta?.ok) fallar(`no se pudo abrir ${BASE}/g-sim/privacidad (¿está corriendo la web?)`)
const html = await respuesta.text()

const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1]
const descripcion = html.match(/<meta name="description" content="([^"]*)"/)?.[1]
if (!titulo || !descripcion) fallar('la página no trae título o descripción')
if (!/<meta name="robots" content="noindex, nofollow"/.test(html)) fallar('la página no trae el meta noindex, nofollow')

// El bloque <div class="gp">…</div> completo, contando las etiquetas div que abren y cierran.
const inicio = html.indexOf('<div class="gp">')
if (inicio < 0) fallar('no se encontró <div class="gp"> en la página')
const etiquetas = /<div[\s>]|<\/div>/g
etiquetas.lastIndex = inicio
let nivel = 0
let fin = -1
for (let m; (m = etiquetas.exec(html)); ) {
  nivel += m[0].startsWith('</') ? -1 : 1
  if (nivel === 0) {
    fin = m.index + m[0].length
    break
  }
}
if (fin < 0) fallar('el bloque de la página está incompleto')

let cuerpo = html
  .slice(inicio, fin)
  // Marcas internas de React (separadores de texto y de Suspense): no se ven y no hacen falta.
  .replace(/<!--\/?\$?\??-->|<!-- -->/g, '')

if (/<script|<link|<iframe|<img/i.test(cuerpo)) fallar('el bloque trae scripts, enlaces o imágenes externas')
if (/\s(src|href)="\/(?!\/)/.test(cuerpo)) fallar('el bloque trae rutas del sitio que no funcionarían fuera de él')

if (!cuerpo.includes('Política Especial de Tratamiento de Datos Personales')) {
  const cierre = cuerpo.indexOf('</section>', cuerpo.indexOf('id="quien-publica"'))
  if (cierre < 0) fallar('no se encontró la sección 1')
  cuerpo = `${cuerpo.slice(0, cierre)}<!-- PENDIENTE: URL de la política general -->\n<!-- ${PARRAFO_POLITICA_GENERAL} -->\n${cuerpo.slice(cierre)}`
}

const documento = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${descripcion}">
<meta name="robots" content="noindex, nofollow">
<style>
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
body { background: #ffffff; margin: 0; }
${CSS}</style>
</head>
<body>
${cuerpo}
</body>
</html>
`

mkdirSync(dirname(SALIDA), { recursive: true })
writeFileSync(SALIDA, documento, 'utf8')
console.log(`Listo: ${SALIDA} (${Math.round(Buffer.byteLength(documento) / 1024)} KB)`)
