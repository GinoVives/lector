import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader'
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'

export type Lectura = { bytes: Uint8Array | null; sinLector?: boolean }

// Sin locateFile, la librería descarga el .wasm desde un CDN.
const modulo = prepareZXingModule({
  overrides: { locateFile: () => new URL(wasmUrl, import.meta.url).href },
  fireImmediately: true,
})

async function aPixeles(archivo: Blob) {
  const mapa = await createImageBitmap(archivo)
  const ctx = new OffscreenCanvas(mapa.width, mapa.height).getContext('2d')!
  ctx.drawImage(mapa, 0, 0)
  return ctx.getImageData(0, 0, mapa.width, mapa.height)
}

const opciones: ReaderOptions = { formats: ['PDF417'], tryHarder: true, maxNumberOfSymbols: 1 }
const intentos: ((a: Blob) => ReturnType<typeof readBarcodes>)[] = [
  (a) => readBarcodes(a, opciones),
  // El navegador abre formatos que zxing no conoce, como HEIC.
  async (a) => readBarcodes(await aPixeles(a), { ...opciones, tryDenoise: true }),
]

onmessage = async ({ data }: MessageEvent<Blob>) => {
  try {
    await modulo
  } catch {
    // La librería recuerda la falla: solo recargar la página vuelve a descargar el lector.
    postMessage({ bytes: null, sinLector: true } satisfies Lectura)
    return
  }
  let bytes: Lectura['bytes'] = null
  for (const leer of intentos) {
    try {
      const [r] = await leer(data)
      // Una imagen que zxing no sabe abrir llega como resultado inválido, no como excepción.
      if (r?.isValid) {
        bytes = r.bytes
        break
      }
    } catch (e) {
      console.warn(e)
    }
  }
  postMessage({ bytes } satisfies Lectura)
}
