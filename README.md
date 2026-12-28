# The AI Scientist (Science Genie Monorepo)

Combined monorepo containing the frontend and FastAPI backend for **The AI Scientist**, imported with full commit history via `git subtree`.

## Structure

- `frontend/` — React + Vite + TypeScript + Tailwind (shadcn/ui) web app (from [`Danyal-Yousafzai/science-genie-ai`](https://github.com/Danyal-Yousafzai/science-genie-ai))
- `backend/` — FastAPI + LangChain (Groq) + Tavily API server (from [`Danyal-Yousafzai/ai-scientist-backend`](https://github.com/Danyal-Yousafzai/ai-scientist-backend))

## Running Locally

### Backend (`backend/`)

```bash
cd backend
python -m venv .venv
# Activate venv, then install dependencies:
pip install -r requirements.txt
```

Set the required environment variables (e.g. in `backend/.env`):

- `TAVILY_API_KEY` — Tavily search API key
- `GROQ_API_KEY` — Groq API key (used by `langchain-groq`)

Start the server:

```bash
uvicorn app:app --reload
```

### Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Available scripts: `dev`, `build`, `preview`, `lint`, `test`.

## Deployment Notes

- Set your frontend host root directory to `frontend/`.
- Set your backend host root directory to `backend/`.
- Note: `frontend/src/pages/Index.tsx` currently points to `https://ai-scientist-backend.onrender.com/api/generate`. Update that URL (or move it to a `VITE_` environment variable) when pointing at a different backend deployment or local server.
