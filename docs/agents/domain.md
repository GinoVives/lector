# Docs de dominio

Así deben leer las skills la documentación de dominio de este repo.

## Antes de explorar, lee

- **`CONTEXT.md`** en la raíz, que es el glosario del dominio.
- **`CONTEXT-MAP.md`**, si existe. Apunta a un `CONTEXT.md` por contexto; lee los que toquen el tema.
- **`docs/adr/`**: los ADRs del área que vas a tocar.
  - Nombre: `NNNN-slug-en-español.md`.
  - En repos multi-context, revisa también `src/<contexto>/docs/adr/`.

Si alguno de estos archivos no existe, **sigue sin avisar**. No sugieras crearlos por adelantado: `/grill-with-docs` los crea cuando se resuelve un término o una decisión.

## Usa el vocabulario del glosario

Cuando nombres un concepto del dominio (en un título de issue, una propuesta, una hipótesis o el nombre de un test), usa el término tal como lo define `CONTEXT.md`. No inventes sinónimos.

Si el término no está en el glosario, es una señal. O estás inventando lenguaje que el proyecto no usa, o hay un vacío real: anótalo para `/grill-with-docs`.

## Marca los conflictos con un ADR

Si lo que propones contradice un ADR existente, dilo explícitamente en vez de pasarlo por alto:

> _Contradice ADR-0007 (…), pero vale la pena reabrirlo porque…_
