import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// El teléfono exige HTTPS para crypto.subtle; `npm run telefono` crea este certificado local.
const https = existsSync('.cert/key.pem')
  ? { key: readFileSync('.cert/key.pem'), cert: readFileSync('.cert/cert.pem') }
  : undefined

export default defineConfig({ base: './', server: { https }, preview: { https } })
