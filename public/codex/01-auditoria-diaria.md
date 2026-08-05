# Codex Scheduled · Auditoría diaria de entradas

## Cadencia sugerida

`RRULE:FREQ=DAILY;BYHOUR=8;BYMINUTE=30`

## Destino

Tarea independiente, modo solo lectura, dentro del proyecto que contiene las entradas exportadas.

## Prompt durable

Revisa únicamente los archivos nuevos de `inputs/` y `logs/` desde la última ejecución. No envíes mensajes, no actives workflows y no modifiques fuentes. Para cada CaseId:

1. valida campos obligatorios;
2. separa hechos, supuestos, WIP y riesgos;
3. detecta duplicados por CaseId + hash de entrada;
4. prepara un brief en Markdown con owner, fecha, riesgo y siguiente acción;
5. si falta evidencia escribe exactamente `No se tiene claro`;
6. reporta archivos revisados, archivos omitidos y errores;
7. detente y solicita decisión si una acción externa fuera necesaria.

Salida: un solo brief revisable; no cambies datos operativos.
