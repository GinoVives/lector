# Configuración AFK

Lo leen `/afk-issues` (orquestador), `afk-implementer` y `afk-reviewer`. Los comandos
corren desde la raíz del repo (o del worktree) sin estado previo del shell.

Requisito: `package.json` con los scripts `test`, `typecheck` y `build`. Mientras no
existan, no se lanzan lotes.

## Lote

- **Tope por lote:** 3
- **Rama default:** `master`

## Preparación (orquestador, una vez por lote)

`npm ci`

## Recurso efímero por agente

ninguno

## Dependencias en el worktree

`[ -d node_modules ] || npm ci`

## Política de tests

TDD obligatorio para parser, RUT, CAF, firma y formatos de copia: lee la skill tdd antes de escribir código.

- **Test puntual durante el loop:** `npm test -- <ruta>`

## Verificación del implementer (una vez, al final; todas obligatorias)

1. `npm run typecheck`
2. `npm test`
3. `npm run build`

Redirige las salidas largas a `/tmp/afk-<ISSUE>.log` e inspecciona el archivo.

## Verificación de integración (orquestador, tras los merges)

`npm ci && npm run typecheck && npm test && npm run build`

## Lecturas obligatorias antes de tocar código

- `CLAUDE.md` (en especial Reglas)
- `CONTEXT.md` y los ADRs de `docs/adr/`, si existen

## Revisión

- **Rutas sensibles (regex ERE):** `(firma|caf|ted|parser|csp)|^index\.html$|^vite\.config\.|^package(-lock)?\.json$|^\.github/`
- **Umbral de líneas para revisión obligatoria:** 150
- **Invariantes que el reviewer verifica siempre:** las Reglas de `CLAUDE.md`; sin peticiones de red con datos del timbre; sin dependencias nuevas que el issue no pida

## Límites (además de los del hook)

- Nunca publicar el sitio ni cambiar la configuración de GitHub Pages.
- La lectura con cámara en un Android y un iPhone reales es siempre un paso humano: anótala en NOTES, no la des por verificada.

## CI

- **Workflow que comparte recursos (bloquea el PR si está corriendo):** ninguno
- **Avisos para el cuerpo del PR:** si cambia la lectura o la imagen, pedir una prueba en ambos teléfonos
- **Reviewers del PR:** ninguno

## Auditoría

- **Review del PR integrado:** `/ponytail-review <URL>`
- **Review visual:** ninguna
- **Auditoría por complejidad:** `/ponytail-audit`, umbral 1500 líneas nuevas desde el último commit en `docs/audits/`
