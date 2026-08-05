# IA + herramientas low-code

Workshop interactivo AECODE de 45 minutos para convertir tareas manuales en flujos asistidos, auditables y reutilizables.

## Qué incluye

- Deck React de 25 slides con teclado, swipe, índice, tema y modo presentador.
- Simulador local de tres casos: solicitud, reunión y documento.
- Dos composiciones Remotion reutilizables.
- Tres workflows n8n importables, desactivados y sin credenciales.
- Plantillas de tareas programadas para Codex.
- HTML autocontenido para abrir sin servidor.

## Ejecutar

```bash
npm install
npm run dev
```

Calidad y empaquetado:

```bash
npm run typecheck
npm run lint
npm run build
npm run build:single
npm run remotion:compositions
npm run remotion:render:flow
```

## Controles del deck

- `←` / `→` o `PageUp` / `PageDown`: navegar.
- `G`: índice.
- `N`: notas del presentador y cronómetro.
- `T`: tema claro/oscuro.
- `F`: pantalla completa.
- Swipe horizontal en pantallas táctiles.

## Importar los workflows

1. Abre n8n e importa uno de los archivos en [`public/workflows`](public/workflows).
2. Configura credenciales de OpenAI, correo y Google Sheets dentro de n8n.
3. Reemplaza correos, `REPLACE_WITH_SHEET_ID` y nombres de hoja.
4. Ejecuta manualmente con datos de prueba.
5. Revisa las ramas `approve`, `reject`, entrada inválida y timeout.
6. Activa el workflow solo después de aprobar el dry run.

Nunca publiques exports que contengan IDs de credenciales, tokens, correos reales o datos de clientes.

## Codex + n8n

n8n reacciona a eventos y mueve datos entre sistemas. Codex analiza proyectos, produce artefactos revisables y puede ejecutar tareas programadas. La guía y los prompts están en [`docs/CODEX-Y-N8N.md`](docs/CODEX-Y-N8N.md) y [`public/codex`](public/codex).

## Fuentes

Consulta [`docs/FUENTES.md`](docs/FUENTES.md). Las cifras de productividad del simulador son deliberadamente cualitativas; no se presentan resultados comerciales no verificados.

## Seguridad

- El deck no llama a APIs ni envía los textos del simulador.
- Los workflows se exportan con `active: false`.
- No hay secretos ni referencias a credenciales reales.
- Toda acción externa sensible incluye una aprobación humana.
