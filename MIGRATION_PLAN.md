# RZER vanilla HTML/CSS/JavaScript migration

This branch is the replacement workspace. The original TypeScript/React source remains untouched on the backup branch:
`backup/rzer-typescript-before-html-migration`.

## Rules

- Do not replace the production branch until the vanilla implementation passes the acceptance checks below.
- Keep the migration on this branch and preserve the backup branch.
- No Windows builds or paid services.
- The target web app is semantic HTML, CSS, and browser JavaScript modules. Remove React, TSX, TypeScript, and TypeScript build tooling from the final web build.
- Keep Electron-specific code separate; convert its main/preload code to JavaScript only if the desktop wrapper is retained. Do not create Windows release workflows.

## Migration order

1. Establish a vanilla HTML/CSS/JS entry point and shared app state/storage layer.
2. Port the RZER shell: sidebar, chat layout, navigation, responsive behavior, dark/light themes, and settings.
3. Port chat sessions, local history, OpenRouter chat/model settings, attachments, and streaming/error handling.
4. Port exact calculator/math handling, including compact huge-integer powers.
5. Port Image Studio and its existing provider/settings behavior.
6. Port Game Studio and tactical AI; keep Three.js as a browser module dependency.
7. Add Kimi 3D asset workflow: generated map/weapon assets are exported from Kimi 3D Make as GLB and imported into Game Studio. Do not claim a Kimi generation API unless a documented API becomes available.
8. Port chess/Stockfish, voice, code workspace, GitHub publishing, and remaining settings/updater behavior.
9. Remove unused TypeScript/React source and dependencies only after feature parity is verified.

## Acceptance checks before production replacement

- `npm run build:web` succeeds without TypeScript or React.
- Chat can create, persist, restore, and delete sessions.
- Model settings and API-key handling remain functional.
- Calculator handles exact integer arithmetic and compact huge powers without generating impossible full outputs.
- Image Studio can generate and display images using configured providers.
- Game Studio renders, moves, shoots, and handles enemies without a blank screen.
- Game Studio can import a GLB map and a GLB weapon asset; unsupported/malformed files show a useful error.
- Chess loads Stockfish and supports legal moves.
- Dark and light themes, sidebar, and settings work.
- The deployed preview is manually checked before any production branch change.
