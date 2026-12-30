# Flujo git

## Ramas y PR

- **Una rama por trabajo**, con prefijo `feat/`, `fix/`, `chore/` o `docs/`.
  - Una sola rama para trabajo relacionado, no una por subtarea.
  - La rama default es `master`.
- **PR obligatorio para todo lo que se ejecuta:** código, scripts, hooks, CI y skills con scripts.
  - Docs y notas que nadie ejecuta pueden ir directo a `master`, pero solo si el operador lo acepta de forma explícita.
  - Ante la duda, PR.
- **Nunca commit, push ni PR sin un pedido explícito. Nunca force-push.** El operador revisa y mergea.
- **Merge commits**, no squash.
- **Después del merge:** `git fetch --prune && git pull && git branch -d <rama>`.

## Commits

- En español, con formato Conventional Commits y scope. Por ejemplo: `fix(firma): valida el padding completo (#12)`.
- Si el commit corresponde a un issue, lleva `(#N)`.
- El trailer `Co-Authored-By` va según la atribución de la sesión.
- El cuerpo del PR lleva `Closes #N`.

## CI y secretos

- **CI con recursos compartidos.** Todo workflow que use un recurso compartido (una BD de test, un entorno) va en un grupo `concurrency` fijo con `cancel-in-progress: false`.
- **Secretos.** Nunca escribas credenciales literales en un comando: al aprobar con "always allow", el comando completo queda guardado en `.claude/settings.local.json`. Los archivos `.env*` están denegados en `.claude/settings.json`.
