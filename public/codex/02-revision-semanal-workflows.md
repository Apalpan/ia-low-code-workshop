# Codex Scheduled · Revisión semanal de workflows

## Cadencia sugerida

`RRULE:FREQ=WEEKLY;BYDAY=FR;BYHOUR=16;BYMINUTE=0`

## Prompt durable

Analiza en modo lectura los exports sanitizados de `logs/n8n/` de los últimos siete días. Calcula solo métricas demostrables: ejecuciones, aprobaciones, rechazos, timeouts, entradas inválidas y errores por nodo. No infieras ahorro de tiempo si no existe medición de baseline.

Entrega:

- Estado.
- Punto clave.
- Siguiente acción.
- Top 3 fallas por frecuencia e impacto.
- Recomendaciones como propuesta, no como cambio aplicado.
- Lista de CaseId para revisión humana.

No edites workflows, no actives automatizaciones y no toques credenciales.
