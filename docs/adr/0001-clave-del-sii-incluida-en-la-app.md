# La app incluye la clave pública del SII, obtenida de terceros

Para detectar un CAF inventado, la app verifica la firma del SII (FRMA) sin conexión, con las claves públicas 100 (prueba) y 300 (producción) incluidas en el código. No encontramos la clave 300 publicada en sii.cl: la tomamos de CryptoSys y de `LibreDTE/libredte-lib-core`, que publican el mismo certificado, y la confirmamos al verificar una factura real. La clave 100 verifica el ejemplo oficial de sii.cl.

## Opciones consideradas

- **Verificar solo la firma del emisor (FRMT):** su clave viene en el mismo timbre, así que no detecta un timbre inventado.
- **Consultar al SII:** exige conexión y un backend, ambos fuera de alcance.

## Consecuencias

- Un CAF firmado con una clave desconocida se muestra como "no verificado", nunca como inválido: el SII puede agregar claves.
- Las claves son RSA de 512 bits y se pueden romper con recursos moderados. La app dice "CAF auténtico", nunca "documento válido".

## Huellas SHA-256 de los certificados

- 100: `7E:F2:4D:3B:B3:25:44:EA:C0:1E:49:9A:44:B9:E3:99:BB:DA:D2:51:62:EF:65:8E:FE:CE:74:E6:CD:CD:79:9F`
- 300: `25:1D:EA:DB:D2:08:DA:38:B1:A1:52:D9:06:17:CA:65:F8:5D:85:C3:BE:CE:D4:71:1C:28:9E:69:A2:72:5A:F9`
