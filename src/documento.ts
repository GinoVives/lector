import { aplanar, elemento, verificarFirmas } from './timbre.ts'

export type Campo = { etiqueta: string; visible: string; copia: string }
export type Documento = { titulo: string; campos: Campo[]; advertencias: string[]; texto: string }

const TIPOS: Record<string, string> = {
  33: 'Factura',
  34: 'Factura exenta',
  39: 'Boleta',
  41: 'Boleta exenta',
  52: 'Guía de despacho',
  56: 'Nota de débito',
  61: 'Nota de crédito',
}
const RECEPTOR_GENERICO = '66666666-6'
const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

// Una sola línea: un salto dentro de un valor permitiría inventar campos en el texto compartido.
const limpiar = (valor: string) =>
  valor
    .replace(/&(?:(amp|lt|gt|quot|apos)|#(\d{1,3}));/g, (todo, nombre, codigo) =>
      nombre ? ENTIDADES[nombre] : Number(codigo) < 256 ? String.fromCharCode(Number(codigo)) : todo,
    )
    .replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ')
    .trim()

const obligatorio = (xml: string, etiqueta: string) => limpiar(elemento(xml, etiqueta).valor)
function opcional(xml: string, etiqueta: string) {
  try {
    return obligatorio(xml, etiqueta)
  } catch {
    return ''
  }
}

const conPuntos = (digitos: string) => digitos.replace(/\B(?=(\d{3})+$)/g, '.')

export function rutValido(rut: string) {
  const m = rut.match(/^(\d{1,8})-([\dK])$/i)
  if (!m) return false
  const suma = [...m[1]].reverse().reduce((s, d, i) => s + Number(d) * (2 + (i % 6)), 0)
  return '0K987654321'[suma % 11] === m[2].toUpperCase()
}

const rutVisible = (rut: string) => rut.replace(/^\d+/, conPuntos)
const montoVisible = (monto: string) => (/^\d+$/.test(monto) ? '$' + conPuntos(monto) : monto)
const fechaVisible = (fecha: string) => fecha.replace(/^(\d{4})-(\d\d)-(\d\d)/, '$3-$2-$1').replace('T', ' ')

async function advertenciasDeFirma(xml: string) {
  try {
    const { emisor, sii, idk } = await verificarFirmas(xml)
    return [
      !emisor && 'La firma del timbre no coincide con sus datos',
      sii === false && 'El CAF no tiene la firma del SII',
      sii === null && 'CAF no verificado: clave del SII desconocida',
      sii && idk === '100' && 'Timbre de prueba: no es un documento real',
    ].filter((a) => a !== false && a !== null)
  } catch {
    return ['No se pudo verificar la firma del timbre']
  }
}

export async function leerDocumento(xml: string): Promise<Documento> {
  const dd = elemento(aplanar(xml), 'DD').completo
  const caf = elemento(dd, 'CAF').completo
  const da = elemento(dd, 'DA').completo // lo único del CAF que firma el SII
  const datos = dd.replace(caf, () => '') // RE y TD se repiten dentro del CAF

  const emisor = obligatorio(datos, 'RE')
  const tipo = obligatorio(datos, 'TD')
  const folio = obligatorio(datos, 'F')
  const receptor = opcional(datos, 'RR')
  const conReceptor = receptor !== '' && receptor !== RECEPTOR_GENERICO

  const campo = (etiqueta: string, copia: string, visible = copia): Campo => ({ etiqueta, copia, visible })
  const total = obligatorio(datos, 'MNT')
  const fecha = fechaVisible(obligatorio(datos, 'FE'))
  const compartidos = [
    campo('Emisor', opcional(da, 'RS')),
    campo('RUT', emisor, rutVisible(emisor)),
    ...(conReceptor
      ? [campo('Receptor', opcional(datos, 'RSR')), campo('RUT receptor', receptor, rutVisible(receptor))]
      : []),
    campo('Fecha', fecha),
    campo('Total', total, montoVisible(total)),
    campo('Detalle corto', opcional(datos, 'IT1')),
  ].filter((c) => c.copia)
  const hora = opcional(datos, 'TSTED')

  const enRango =
    /^\d+$/.test(folio) && Number(folio) >= Number(opcional(da, 'D')) && Number(folio) <= Number(opcional(da, 'H'))
  const advertencias = [
    !rutValido(emisor) && 'El RUT del emisor no es válido',
    conReceptor && !rutValido(receptor) && 'El RUT del receptor no es válido',
    !enRango && 'El folio está fuera del rango autorizado',
    (opcional(da, 'RE') !== emisor || opcional(da, 'TD') !== tipo) && 'El CAF es de otro emisor o tipo de documento',
    ...(await advertenciasDeFirma(xml)),
  ].filter((a) => a !== false)

  const titulo = `${TIPOS[tipo] ?? `Documento (tipo ${tipo})`} ${folio}`
  return {
    titulo,
    campos: [campo('Folio', folio), ...compartidos, ...(hora ? [campo('Hora del timbre', fechaVisible(hora))] : [])],
    advertencias,
    texto: [
      titulo,
      ...compartidos.map((c) => `${c.etiqueta}: ${c.visible}`),
      ...advertencias.map((a) => `⚠️ ${a}`),
    ].join('\n'),
  }
}
