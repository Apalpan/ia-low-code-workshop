# Codex Scheduled · Seguimiento dentro del mismo chat

## Cadencia sugerida

Cada 15 minutos durante una ventana operativa limitada.

## Prompt durable

Continúa este seguimiento en el mismo chat. Revisa el estado observable de la operación en curso. Si terminó, entrega evidencia de cierre y detén el seguimiento. Si sigue igual, no repitas el reporte completo. Si falló, identifica la última evidencia válida y propone un fallback reversible. Si requiere nueva autoridad, pide decisión y no actúes.

Detener cuando ocurra cualquiera:

- cierre verificado;
- tres fallas consecutivas con la misma causa;
- expiración de la ventana definida;
- necesidad de aprobación del owner.
