# Codex + n8n: reparto operativo

## Criterio de selección

| Necesidad | Superficie |
|---|---|
| Evento inmediato, webhook, correo o archivo nuevo | n8n |
| Conectar OpenAI, correo, Sheets y otras APIs | n8n |
| Auditar un repositorio o carpeta y producir un brief | Codex |
| Revisión programada que requiere contexto del proyecto | Codex Scheduled |
| Flujo híbrido | n8n mueve y registra; Codex analiza un artefacto exportado |

## Automatizaciones Codex incluidas

- `01-auditoria-diaria.md`: revisión independiente diaria.
- `02-revision-semanal-workflows.md`: analiza logs exportados por n8n.
- `03-seguimiento-en-chat.md`: loop temporal dentro del mismo chat.

Prueba cada prompt manualmente antes de programarlo. Para tareas con archivos locales, usa la app de escritorio, mantén el equipo encendido y el proyecto disponible. En repos Git, usa worktree cuando una ejecución programada pueda modificar archivos.

## Contrato de automatización

Toda automatización declara:

1. Trigger.
2. Input y validación.
3. Dedupe o idempotencia.
4. Estado y almacenamiento.
5. Paso de razonamiento.
6. Herramientas y permisos.
7. Output.
8. Logs.
9. Retries.
10. Falla y fallback.
11. Punto de aprobación humana.

## Fuente oficial Codex

- [Scheduled tasks](https://learn.chatgpt.com/docs/automations)
- [Build skills](https://learn.chatgpt.com/docs/build-skills)
