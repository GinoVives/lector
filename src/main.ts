import { leerDocumento, type Campo, type Documento } from './documento.ts'
import { aLatin1 } from './timbre.ts'
import type { Lectura } from './worker.ts'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const entradas = document.querySelectorAll<HTMLInputElement>('input')
const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
let texto = ''
let reloj = 0

function avisar(mensaje: string) {
  $('aviso').textContent = mensaje
  clearTimeout(reloj)
  reloj = setTimeout(() => ($('aviso').textContent = ''), 2000)
}

const copiar = (valor: string, que: string) =>
  navigator.clipboard.writeText(valor).then(
    () => avisar(`${que}: copiado`),
    () => avisar('No se pudo copiar'),
  )

function linea(contenido: string, clase: string) {
  const li = document.createElement('li')
  li.className = clase
  li.textContent = contenido
  return li
}

function filaDeCampo({ etiqueta, visible, copia }: Campo) {
  const boton = document.createElement('button')
  boton.className = 'campo'
  boton.title = `Copiar ${etiqueta}`
  const nombre = document.createElement('small')
  nombre.textContent = etiqueta
  const valor = document.createElement('span')
  valor.append(nombre, visible)
  boton.append(valor, $('copiar').querySelector('svg')!.cloneNode(true))
  boton.onclick = () => copiar(copia, etiqueta)
  return boton
}

function mostrar(d: Documento) {
  texto = d.texto
  $('titulo').textContent = d.titulo
  $('validacion').replaceChildren(
    ...(d.advertencias.length
      ? d.advertencias.map((a) => linea(`⚠️ ${a}`, 'alerta'))
      : [linea('✓ Timbre íntegro y CAF auténtico', 'bien')]),
  )
  $('campos').replaceChildren(...d.campos.map(filaDeCampo))
  $('estado').textContent = 'Timbre leído.'
  $('resultado').hidden = false
}

function fallar(mensaje: string) {
  $('estado').textContent = mensaje
  $('consejos').hidden = false
}

const sinLector = () => ($('estado').textContent = 'El lector no pudo iniciarse. Recarga la página.')

worker.onmessage = async ({ data }: MessageEvent<Lectura>) => {
  try {
    if (data.sinLector) sinLector()
    else if (data.bytes) mostrar(await leerDocumento(aLatin1(data.bytes)))
    else fallar('No pude leer un timbre en esta imagen.')
  } catch {
    fallar('Leí un código, pero no es un timbre del SII.')
  }
  for (const e of entradas) e.disabled = false
}
worker.onerror = () => {
  sinLector()
  for (const e of entradas) e.disabled = false
}

for (const entrada of entradas) {
  entrada.onchange = () => {
    const foto = entrada.files?.[0]
    if (!foto) return
    worker.postMessage(foto)
    entrada.value = '' // permite repetir la misma foto
    for (const e of entradas) e.disabled = true
    $('resultado').hidden = $('consejos').hidden = true
    $('estado').textContent = 'Leyendo…'
  }
}

$('copiar').onclick = () => copiar(texto, 'Todo')
$('compartir').hidden = !navigator.share
$('compartir').onclick = () =>
  navigator.share({ text: texto }).catch((e) => {
    if (e.name !== 'AbortError') avisar('No se pudo compartir') // AbortError: la persona cerró el menú
  })
