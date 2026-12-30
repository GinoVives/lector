#!/bin/sh
# Sirve la app por HTTPS en la red local para probarla en un teléfono (macOS).
set -eu
ip=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)
mkdir -p .cert
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=lector local" \
  -addext "subjectAltName=IP:$ip" -keyout .cert/key.pem -out .cert/cert.pem 2>/dev/null
npm run build
echo "Abre en el teléfono: https://$ip:4173/"
exec npx vite preview --host "$ip" --port 4173 --strictPort
