// Claves públicas del SII por IDK. Origen y límites: docs/adr/0001-clave-del-sii-incluida-en-la-app.md
const CLAVES_SII: Record<string, bigint> = {
  100: 0xc8fbf00dcb21a55000a585522c5de528a73e0ce16cc03ab1e5ea7de4b2a28111e352faef8dcb7d51e349abd4b105dcd4f67cf9e13115058c9f0154291b8c7153n,
  300: 0x9deebfc5eebd96df4c7cf53f1bfa15d85d73ef04c6718f8c07b3f785efee75e7b4ef5a3ae079c3265a900e45f602890af6fb4fafa2b8d6938f7f011c3585b335n,
}
const EXPONENTE_SII = 65537n

// Un carácter por byte: TextDecoder('latin1') es windows-1252 y no conserva los bytes 80-9F.
export const aLatin1 = (bytes: Uint8Array) => Array.from(bytes, (b) => String.fromCharCode(b)).join('')
const aBytes = (texto: string) => Uint8Array.from(texto, (c) => c.charCodeAt(0))
const aHex = (texto: string) => Array.from(texto, (c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
const base64AEntero = (b64: string) => BigInt('0x' + aHex(atob(b64)))

/** Quita los blancos entre etiquetas, pero no los que son el valor de un elemento. */
export const aplanar = (xml: string) =>
  xml.replace(/>[ \t\r\n]+(?=<[^/])/g, '>').replace(/(<\/[^<>]+>)[ \t\r\n]+(?=<\/)/g, '$1')

export function elemento(xml: string, etiqueta: string) {
  const m = xml.match(new RegExp(`<${etiqueta}(?:\\s[^>]*)?>([\\s\\S]*?)</${etiqueta}>`))
  if (!m) throw new Error(`El timbre no trae ${etiqueta}`)
  return { completo: m[0], valor: m[1] }
}

/** Verifica SHA1withRSA (PKCS#1 v1.5) comparando el bloque completo. Con BigInt porque la clave es de 512 bits. */
async function firmaCorrecta(texto: string, firmaB64: string, n: bigint, e: bigint) {
  const firma = base64AEntero(firmaB64)
  if (firma >= n) return false
  const sha1 = new Uint8Array(await crypto.subtle.digest('SHA-1', aBytes(texto)))
  const cola = '003021300906052b0e03021a05000414' + aHex(aLatin1(sha1))
  const largo = Math.ceil(n.toString(16).length / 2) * 2
  const relleno = largo - 4 - cola.length
  if (relleno < 16) return false
  let resultado = 1n
  for (let base = firma, exp = e; exp > 0n; exp >>= 1n) {
    if (exp & 1n) resultado = (resultado * base) % n
    base = (base * base) % n
  }
  return resultado === BigInt('0x0001' + 'f'.repeat(relleno) + cola)
}

/** `sii` es null cuando la app no conoce la clave que indica el CAF. */
export async function verificarFirmas(xml: string): Promise<{ emisor: boolean; sii: boolean | null; idk: string }> {
  const ted = aplanar(xml)
  const dd = elemento(ted, 'DD').completo
  const da = elemento(dd, 'DA').completo
  const idk = elemento(da, 'IDK').valor.trim()
  const claveSii = Object.hasOwn(CLAVES_SII, idk) ? CLAVES_SII[idk] : null
  return {
    idk,
    emisor: await firmaCorrecta(
      dd,
      elemento(ted, 'FRMT').valor,
      base64AEntero(elemento(da, 'M').valor),
      base64AEntero(elemento(da, 'E').valor),
    ),
    sii: claveSii === null ? null : await firmaCorrecta(da, elemento(dd, 'FRMA').valor, claveSii, EXPONENTE_SII),
  }
}
