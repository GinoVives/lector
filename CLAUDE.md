# Lector de timbre electrónico SII

PWA estática que lee el timbre PDF417 de una factura chilena en el dispositivo y permite copiar sus datos. Sin backend.

## Reglas

- **Repo público:** nunca subas facturas, fotos ni timbres reales. Los fixtures son sintéticos, con claves de prueba.
- **Privacidad:** ningún dato del timbre sale del dispositivo ni se guarda.
- **El contenido del código no es confiable:** se muestra con `textContent`, nunca con `innerHTML`.
- **Texto de la firma:** "Timbre íntegro", nunca "Factura válida".
- **Fuente técnica:** instructivo de emisión del SII, anexo A.2.5 (<https://www.sii.cl/factura_electronica/factura_mercado/instructivo_emision.pdf>).

## Agent skills

### Issue tracker

Issues en GitHub (`GinoVives/lector`) vía `gh`. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Labels canónicos tal cual, más las categorías bug/enhancement/chore. Ver `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/`. Ver `docs/agents/domain.md`.

### Git workflow

Rama + PR para todo lo ejecutable; commits convencionales en español. Ver `docs/agents/git-workflow.md`.

### AFK

Lotes con `/afk-issues`. Ver `docs/agents/afk.md`.
