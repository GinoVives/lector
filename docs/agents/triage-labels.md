# Labels de triage

Las skills hablan de cinco roles de triage canónicos. Esta tabla los traduce a los labels reales del tracker.

| Rol | Label | Significado |
|---|---|---|
| `needs-triage` | `needs-triage` | El mantenedor tiene que evaluarlo |
| `needs-info` | `needs-info` | Falta información del autor |
| `ready-for-agent` | `ready-for-agent` | Especificado por completo; un agente AFK lo puede tomar sin contexto humano |
| `ready-for-human` | `ready-for-human` | Requiere trabajo o una decisión humana. Los planes vivos también llevan este label, para que ningún lote AFK los tome |
| `wontfix` | `wontfix` | No se va a abordar |

## Categorías

Cada issue lleva **una categoría y un estado**. Las categorías son:

- `bug`: algo no funciona.
- `enhancement`: funcionalidad nueva o una mejora.
- `chore`: mantenimiento, curación o auditoría.
