import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// El teléfono exige HTTPS para crypto.subtle; `npm run telefono` crea este certificado local.
const https = existsSync('.cert/key.pem')
  ? { key: readFileSync('.cert/key.pem'), cert: readFileSync('.cert/cert.pem') }
  : undefined

export default defineConfig({
  base: './',
  server: { https },
  preview: { https },
  plugins: [
    VitePWA({
      // Una versión nueva se descarga al abrir la app y se ve en la apertura siguiente, sin recargar a mitad de uso.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer', // archivo aparte: la CSP no permite scripts en línea
      includeManifestIcons: false, // ya los toma globPatterns
      workbox: { globPatterns: ['**/*.{html,js,css,wasm,png,svg}'] },
      manifest: {
        name: 'Lector SII',
        short_name: 'Lector SII',
        description: 'Lee el timbre electrónico de facturas y boletas en tu teléfono',
        lang: 'es',
        display: 'standalone',
        background_color: '#f6f7f9',
        theme_color: '#1259a8',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
