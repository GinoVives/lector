# Issue tracker: GitHub

Los issues y PRDs de este repo viven en GitHub Issues de `GinoVives/lector`. Todas las operaciones se hacen con `gh`.

## Identidad

Antes de cualquier acción externa (crear, comentar, editar o cerrar), verifica que la cuenta de `gh` tenga acceso con `gh repo view GinoVives/lector`.

## Comandos

- **Crear.** `gh issue create --title "..." --body-file <archivo>`.
  - Título y cuerpo en español.
  - Antes de crear, busca duplicados con `gh issue list --state all --search "<palabras clave>"`.
  - Los enlaces a archivos del repo van absolutos: `https://github.com/GinoVives/lector/blob/<rama default>/<ruta>` (con `?plain=1#L<n>` para apuntar a una línea). Vale para issues, descripciones de PR y comentarios: ahí GitHub resuelve un enlace relativo como `docs/prd/x.md` contra la URL de la página (`/issues/docs/prd/x.md`, `/pull/…`) y da 404.
- **Leer.** `gh issue view <n> --comments`.
- **Listar.** `gh issue list --state open --json number,title,body,labels --jq '…'`, con los filtros `--label` y `--state` que correspondan.
- **Comentar.** `gh issue comment <n> --body "..."`.
- **Labels.** `gh issue edit <n> --add-label "..."` o `--remove-label "..."`.
- **Cerrar.** `gh issue close <n> --comment "..."`.

## Dependencias y sub-issues (relaciones nativas)

Los bloqueos y la relación padre/hijo se modelan con las relaciones nativas de GitHub, no solo como texto. Estas llamadas usan el `id` de base de datos del issue (`gh api repos/{owner}/{repo}/issues/<n> -q .id`), no su número.

- **Blocked by:**
  ```
  gh api -X POST 'repos/{owner}/{repo}/issues/<bloqueado>/dependencies/blocked_by' -F issue_id=<id del bloqueador>
  ```
- **Sub-issue:**
  ```
  gh api -X POST 'repos/{owner}/{repo}/issues/<padre>/sub_issues' -F sub_issue_id=<id del hijo>
  ```
  Un hijo tiene un solo padre.

Ambas relaciones funcionan entre repos de la misma organización: un PRD puede tener sub-issues en otros repos, y un issue puede estar bloqueado por uno de otro repo.

La sección `## Blocked by` del cuerpo se mantiene, porque los agentes leen el cuerpo. Todo issue nuevo con bloqueadores lleva las dos cosas: la sección de texto y la relación nativa.

## Planes vivos

Los planes de trabajo y los runbooks se publican como issues `ready-for-human` cuyos ítems cuelgan como sub-issues. Así, el progreso y los bloqueos los muestra GitHub, y el cuerpo no repite una lista de estados.

Cuando hay dos planes hermanos (por ejemplo, tareas del operador y runbook de agentes), cada uno menciona al otro en su cuerpo.

## Cuando una skill diga "publicar en el issue tracker"

Crea un issue en GitHub siguiendo este orden:

1. Publica primero los bloqueadores.
2. Lístalos en `## Blocked by` y crea la relación nativa para cada uno.
3. Si el issue viene de un `## Parent`, enlázalo como sub-issue de ese padre.

## Cuando una skill diga "buscar el ticket"

`gh issue view <n> --comments`.

## Pull requests

El cuerpo del PR lleva `Closes #N` por cada issue que resuelve.
