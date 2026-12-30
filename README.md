# Lector SII

**Abrir la app: <https://ginovives.github.io/lector/>**

App web que lee el timbre electrónico (PDF417) de facturas y boletas chilenas con la cámara del teléfono, muestra sus datos y permite copiarlos o compartirlos, por ejemplo por WhatsApp.

Todo ocurre en el teléfono: la foto y los datos no se suben ni se guardan. Es un proyecto independiente, sin relación con el SII.

## Uso

1. Toca **Tomar foto** o **Elegir imagen**. Conviene que el timbre ocupe casi todo el ancho, con buena luz y sin reflejos.
2. Revisa los datos y las advertencias.
3. **Compartir** abre el menú del teléfono, **Copiar todo** copia el mismo texto y tocar una fila copia solo ese valor.

El comprobante de la máquina de tarjetas no trae timbre, así que no se puede leer.

### Instalarla en el teléfono

- **Android (Chrome):** menú → Instalar app.
- **iPhone (Safari):** Compartir → Agregar a inicio.

Ábrela una vez con internet. Desde ahí funciona sin conexión. Una versión nueva se descarga al abrir la app y se ve en la apertura siguiente.

## Qué valida y qué no

| Comprobación | Qué detecta |
|---|---|
| Dígito verificador | RUT del emisor o del receptor mal formado |
| Datos del CAF | Folio fuera del rango autorizado, u otro emisor o tipo de documento |
| Firma del emisor (FRMT) | Datos del timbre alterados |
| Firma del SII (FRMA) | CAF inventado |

"Timbre íntegro y CAF auténtico" **no significa que el documento sea válido**: la app no consulta al SII, así que no sabe si fue anulado ni si el papel es una copia. Las claves son RSA de 512 bits, por lo que las firmas son una buena señal, no una prueba. El origen de la clave del SII está en el [ADR 0001](docs/adr/0001-clave-del-sii-incluida-en-la-app.md).

El timbre tampoco trae el neto, el IVA ni la lista completa de ítems: "Detalle corto" es solo el primero, de hasta 40 caracteres.

## Desarrollo

Requiere Node 24.

```sh
npm ci
npm run dev        # servidor local
npm test
npm run typecheck
npm run build      # deja el sitio en dist/
npm run telefono   # sirve la app por HTTPS en la red local (macOS)
```

`npm run telefono` usa un certificado propio y el navegador lo advierte. Sirve para probar la lectura, copiar y compartir, pero no para instalar la app ni para el modo avión: los navegadores exigen un certificado de confianza.

**El repo es público:** nunca subas facturas, fotos ni timbres reales. Los tests usan timbres sintéticos y el ejemplo publicado por el SII.

| Archivo | Contenido |
|---|---|
| `src/worker.ts` | Lectura del PDF417 con `zxing-wasm` |
| `src/timbre.ts` | Verificación de las dos firmas |
| `src/documento.ts` | Datos, advertencias y texto para compartir |
| `src/main.ts` | Pantalla |

El vocabulario está en [CONTEXT.md](CONTEXT.md) y las convenciones de trabajo en [CLAUDE.md](CLAUDE.md).

## Publicación

La app está en GitHub Pages: <https://ginovives.github.io/lector/>. El workflow [`sitio`](.github/workflows/sitio.yml) verifica cada PR, y cada merge a `master` publica.

Si algún día se publica en otro hosting, no le pongas clave: Chrome pide el manifest sin enviarla y no deja instalar la app.

## Pendiente

- Medir la lectura con 10 facturas y 10 boletas en Android y en iPhone. Aún no hay registro de pruebas con boletas térmicas ni con iPhone.
- Segunda versión, por decidir: guardar las compras y asignarlas a una empresa. Cambiaría dos reglas actuales, "nada se guarda" y "sin backend".
