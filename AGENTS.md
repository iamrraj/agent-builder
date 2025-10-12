# Repository Guidelines

## Project Structure & Module Organization
- `src/` contains all TypeScript React source with sub-folders for `components/`, `pages/`, `state/`, and `utils/`. Builder-specific UI lives in `src/components/builder/` and modal dialogs in `src/components/modals/`.
- `src/state/` holds persistence and modal context providers; `src/types/workflow.ts` defines the workflow schema shared across the app.
- Styling is managed with Tailwind via `src/styles/global.css` and configuration files (`tailwind.config.js`, `postcss.config.js`).

## Build, Test, and Development Commands
- `npm install` — install dependencies before first run.
- `npm run dev` — launch the Vite dev server on port 5173 with hot reload.
- `npm run build` — type-check (`tsc`) and emit production assets in `dist/`.
- `npm run preview` — serve the production build locally for smoke testing.

## Coding Style & Naming Conventions
- TypeScript + React with functional components and hooks; prefer composition over inheritance.
- Use 2-space indentation, single quotes, and trailing commas where supported (align with default ESLint + Prettier expectations).
- Derive component names from file names in PascalCase (e.g., `InspectorPanel.tsx` exports `InspectorPanel`).
- Tailwind utility classes are the primary styling mechanism; avoid inline styles unless dynamic.

## Testing Guidelines
- No automated test suite is configured yet; when adding tests, colocate them near source (`ComponentName.test.tsx`) and wire into `npm test`.
- Prefer Vitest + React Testing Library for component coverage; target critical workflow interactions first (node creation, inspector edits, persistence).

## Commit & Pull Request Guidelines
- Commit messages follow imperative mood (`Add vector store modal`, `Fix guardrail toggles`). Group related changes into a single commit when possible.
- PRs should include: summary of changes, screenshots or GIFs for UI updates (e.g., new inspector panels), and references to tracked issues. Ensure `npm run build` passes before requesting review.

## Security & Configuration Tips
- API keys entered in the agent inspector are stored only in local state; do not commit sample keys. Configure environment-specific storage before production deployment.
- Review `src/state/WorkflowProvider.tsx` when adjusting persistence to keep `localStorage` schema migrations consistent.
