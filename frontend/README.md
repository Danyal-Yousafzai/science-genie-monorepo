# The AI Scientist — Frontend

React + Vite + TypeScript + Tailwind (shadcn/ui) frontend for **The AI Scientist**.

This app now lives in a monorepo alongside the FastAPI backend (`../backend`). See the [root README](../README.md) for full setup and deployment instructions.

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` (for example `http://localhost:8000`) to point at your local or deployed backend. When unset, it falls back to `https://ai-scientist-backend.onrender.com`.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — build production bundle
- `npm run preview` — preview production build
- `npm run lint` — run ESLint
- `npm run test` — run Vitest test suite
