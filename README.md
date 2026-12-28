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

Copy `backend/.env.example` to `backend/.env` and set:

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

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` (e.g. `http://localhost:8000`) to target your local backend. If unset, the frontend defaults to `https://ai-scientist-backend.onrender.com`.

Available scripts: `dev`, `build`, `preview`, `lint`, `test`.

## Deployment Notes

- Set your frontend host root directory to `frontend/` and configure `VITE_API_BASE_URL` to your deployed backend URL.
- Set your backend host root directory to `backend/`.
