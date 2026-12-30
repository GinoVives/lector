import assert from 'node:assert/strict'
import { test } from 'node:test'
import { leerDocumento, rutValido } from './documento.ts'
import { EJEMPLO_SII } from './ejemplo-sii.test-datos.ts'

test('texto para compartir del ejemplo del SII', async () => {
  assert.equal(
    (await leerDocumento(EJEMPLO_SII)).texto,
    `Factura 60
Emisor: RUT DE PRUEBA
RUT: 97.975.000-5
Receptor: EMPRESA LTDA
RUT receptor: 77.777.777-7
Fecha: 13-10-2003
Total: $119.000
Detalle corto: Parlantes Multimedia 180W.
⚠️ Timbre de prueba: no es un documento real`,
  )
})

test('un campo suelto se copia sin formato', async () => {
  const { campos } = await leerDocumento(EJEMPLO_SII)
  const copia = (e: string) => campos.find((c) => c.etiqueta === e)?.copia
  assert.deepEqual([copia('Total'), copia('RUT'), copia('Folio')], ['119000', '97975000-5', '60'])
})

test('advierte monto, folio, tipo y RUT alterados', async () => {
  const con = async (a: string, b: string) => (await leerDocumento(EJEMPLO_SII.replace(a, b))).advertencias.join('|')
  assert.match(await con('<MNT>119000', '<MNT>919000'), /firma del timbre no coincide/)
  assert.match(await con('<F>60', '<F>201'), /fuera del rango/)
  assert.match(await con('<TD>33', '<TD>39'), /otro emisor o tipo/)
  assert.match(await con('<RR>77777777-7', '<RR>77777777-8'), /RUT del receptor/)
  assert.match(await con('<IDK>100', '<IDK>999'), /clave del SII desconocida/)
  assert.match(await con('<E>Aw==', '<E>%%'), /No se pudo verificar/)
})

test('ignora datos del CAF que el SII no firmó', async () => {
  const falso = '<RE>11111111-1</RE><RS>EMPRESA VICTIMA</RS><TD>33</TD><D>1</D><H>999999</H>'
  const { texto, advertencias } = await leerDocumento(
    EJEMPLO_SII.replace('<RE>97975000-5', '<RE>11111111-1')
      .replace('<F>60', '<F>99999')
      .replace('<CAF version="1.0">', `$&${falso}`),
  )
  assert.doesNotMatch(texto, /VICTIMA/)
  assert.match(advertencias.join('|'), /fuera del rango.*otro emisor/)
})

test('ñ, entidades y saltos de línea dentro de un valor', async () => {
  const { texto } = await leerDocumento(
    EJEMPLO_SII.replace('EMPRESA  LTDA', 'Ñandú &amp;lt; Cía').replace('Parlantes', 'Pan\nTotal: $1'),
  )
  assert.match(texto, /^Receptor: Ñandú &lt; Cía$/m)
  assert.match(texto, /^Detalle corto: Pan Total: \$1 /m)
})

test('omite el receptor genérico y muestra el código de un tipo desconocido', async () => {
  const d = await leerDocumento(EJEMPLO_SII.replace('77777777-7', '66666666-6').replaceAll('<TD>33', '<TD>110'))
  assert.doesNotMatch(d.texto, /Receptor/)
  assert.equal(d.titulo, 'Documento (tipo 110) 60')
})

test('dígito verificador', () => {
  for (const r of ['11111111-1', '66666666-6', '10000013-K', '10000004-0']) assert.equal(rutValido(r), true, r)
  for (const r of ['11111111-2', '11111111', '', 'x-1']) assert.equal(rutValido(r), false, r)
})

test('un código que no es timbre da error', async () => {
  await assert.rejects(leerDocumento('hola'))
})
