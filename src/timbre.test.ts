import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { test } from 'node:test'
import { EJEMPLO_SII } from './ejemplo-sii.test-datos.ts'
import { aLatin1, verificarFirmas } from './timbre.ts'

test('el ejemplo del SII pasa ambas firmas', async () => {
  assert.deepEqual(await verificarFirmas(EJEMPLO_SII), { emisor: true, sii: true, idk: '100' })
})

test('un monto alterado rompe solo la firma del emisor', async () => {
  const r = await verificarFirmas(EJEMPLO_SII.replace(/<MNT>\d/, '<MNT>9'))
  assert.deepEqual([r.emisor, r.sii], [false, true])
})

test('un rango de folios alterado rompe la firma del SII', async () => {
  assert.equal((await verificarFirmas(EJEMPLO_SII.replace('<H>200', '<H>900'))).sii, false)
})

test('una clave del SII desconocida queda sin verificar', async () => {
  assert.equal((await verificarFirmas(EJEMPLO_SII.replace('<IDK>100', '<IDK>999'))).sii, null)
})

test('un timbre inventado con clave propia: conserva ñ, &amp; y blancos, pero no pasa la del SII', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 512 })
  const { n, e } = publicKey.export({ format: 'jwk' })
  const b64 = (s: string) => Buffer.from(s, 'base64url').toString('base64')
  const dd =
    `<DD><RSR>Ñandú  &amp; Cía</RSR><IT1> </IT1><CAF version="1.0"><DA><RSAPK><M>${b64(n!)}</M><E>${b64(e!)}</E></RSAPK>` +
    `<IDK>300</IDK></DA><FRMA algoritmo="SHA1withRSA">AQAB</FRMA></CAF></DD>`
  const firma = sign('sha1', Buffer.from(dd, 'latin1'), privateKey).toString('base64')
  const ted = `<TED version="1.0">${dd.replace('<CAF', '\n\t<CAF').replace('</CAF>', '</CAF>\n')}<FRMT algoritmo="SHA1withRSA">${firma}</FRMT></TED>`
  const r = await verificarFirmas(aLatin1(Buffer.from(ted, 'latin1')))
  assert.deepEqual([r.emisor, r.sii], [true, false])
})

test('un texto que no es timbre da error', async () => {
  await assert.rejects(verificarFirmas('hola'), /no trae DD/)
})
