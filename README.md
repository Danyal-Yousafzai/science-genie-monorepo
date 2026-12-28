# The AI Scientist

[![Live Demo](https://img.shields.io/badge/Live%20Demo-science--genie--ai.vercel.app-000000?style=flat-square&logo=vercel)](https://science-genie-ai.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=flat-square&logo=render&logoColor=000000)](https://ai-scientist-backend.onrender.com/docs)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20TypeScript-61DAFB?style=flat-square&logo=react&logoColor=000000)](./frontend)
[![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20LangChain%20%7C%20Groq-009688?style=flat-square&logo=fastapi&logoColor=FFFFFF)](./backend)

**The AI Scientist** is a full-stack web application that translates a scientific hypothesis into a structured, literature-grounded experiment plan—complete with prior-art novelty assessment, step-by-step protocol, materials list, budget estimate, phased timeline, and a human-in-the-loop scientist review workflow.

This repository is a unified monorepo combining the frontend and backend codebases, with full commit history preserved from both original repositories via `git subtree`.

---

## Table of Contents

- [Live Deployment](#live-deployment)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Deployment](#deployment)
- [Limitations & Operational Notes](#limitations--operational-notes)
- [Repository History](#repository-history)
- [Author](#author)

---

## Live Deployment

- **Frontend (Vercel):** https://science-genie-ai.vercel.app
- **Backend API (Render):** https://ai-scientist-backend.onrender.com
- **Interactive API Docs (Swagger UI):** https://ai-scientist-backend.onrender.com/docs

> **Note:** The backend runs on Render's free tier, so the first request after a period of inactivity may take ~50 seconds while the instance spins up.

---

## Key Features

- **Hypothesis Submission UI:** Clean interface with a built-in sample hypothesis for immediate testing.
- **Automated Literature Quality Control (QC):** Searches published research and protocols via Tavily (`search_depth="advanced"`, `max_results=4`) and classifies novelty as `not found`, `similar work exists`, or `exact match found`, returning 1–3 relevant references.
- **Structured Experiment Planning:** Uses Groq (`llama-3.1-8b-instant`) with LangChain `PydanticOutputParser` to return a validated JSON plan containing:
  - Step-by-step methodology grounded in retrieved literature
  - Reagents and materials table (`item_name`, `catalog_number`, `supplier`)
  - Estimated budget
  - Phased execution timeline
- **Interactive Results Dashboard:** Displays summary statistics, novelty badges, protocol steps, materials, budget, and timeline phases.
- **Print-Ready PDF Export:** Built-in print stylesheet triggered directly from the dashboard (**Export PDF**).
- **Scientist Feedback Loop:** Allows reviewers to edit/correct individual protocol steps and submit structured feedback to `POST /api/review`.

---

## Architecture

```mermaid
flowchart LR
    User["Researcher (Browser)"] --> FE["Frontend (React + Vite + TypeScript)<br/>Hosted on Vercel"]
    FE -- "POST /api/generate" --> API["FastAPI Backend<br/>Hosted on Render"]
    FE -- "POST /api/review" --> API
    API --> QC["Literature QC Agent<br/>(backend/qc_agent.py)"]
    QC --> Tavily["Tavily Search API"]
    QC --> GroqQC["Groq LLM (llama-3.1-8b-instant)"]
    QC -- "QCResult + context" --> Planner["Experiment Planner<br/>(backend/planner.py)"]
    Planner --> GroqPlan["Groq LLM (llama-3.1-8b-instant)"]
    Planner -- "JSON plan" --> API
    API -- "JSONL append" --> Log["scientist_feedback_log.json"]
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui (Radix UI), React Router, TanStack Query, Lucide Icons, Vitest |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic, LangChain (`langchain-core`, `langchain-groq`), Tavily (`tavily-python`), `python-dotenv` |
| **LLM & Search** | Groq (`llama-3.1-8b-instant`), Tavily Web Search API |
| **Hosting** | Vercel (`frontend/`), Render (`backend/`) |

---

## Repository Structure

```text
science-genie-monorepo/
├── backend/
│   ├── .env.example          # Environment variable template for the API
│   ├── app.py                # FastAPI entrypoint (/api/generate, /api/review)
│   ├── planner.py            # Experiment plan generation chain (Groq + Pydantic)
│   ├── qc_agent.py           # Literature QC and novelty checker (Tavily + Groq)
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── .env.example          # Environment variable template for Vite
│   ├── index.html            # HTML entrypoint
│   ├── package.json          # Node dependencies and scripts
│   ├── package-lock.json     # Locked npm dependency tree
│   ├── public/               # Static assets
│   └── src/
│       ├── components/       # HypothesisHero, LoadingState, ResultsDashboard, ui/
│       ├── data/             # TypeScript ExperimentPlan interface and sample data
│       ├── hooks/            # Shared React hooks
│       ├── lib/
│       │   ├── api.ts        # Configurable API base URL and endpoint map
│       │   └── utils.ts      # Tailwind class merging helper
│       ├── pages/            # Index and NotFound pages
│       └── test/             # Vitest test setup and sample test
├── .gitignore
└── README.md
```

---

## API Reference

### `POST /api/generate`

Runs literature QC and generates a structured experiment plan for a given hypothesis.

**Request body:**

```json
{
  "hypothesis": "Adding 0.1 M trehalose to a standard 10% DMSO freezing medium will improve post-thaw viability of HeLa cells by ≥15% compared to DMSO alone."
}
```

**Response body (`200 OK`):**

```json
{
  "qc_check": {
    "novelty_signal": "similar work exists",
    "references": [
      "Reference Title (https://example.com/paper)"
    ]
  },
  "experiment_plan": {
    "protocol_steps": [
      "Step 1: ..."
    ],
    "materials": [
      {
        "item_name": "HeLa cells",
        "catalog_number": "CCL-2",
        "supplier": "ATCC"
      }
    ],
    "budget_estimate": "Line-item cost estimate...",
    "timeline": {
      "Week 1": "Thaw cells and prepare reagents."
    }
  }
}
```

### `POST /api/review`

Captures reviewer corrections submitted from the Results Dashboard and appends the JSON payload to `scientist_feedback_log.json`.

**Request body (from frontend):**

```json
{
  "hypothesis": "...",
  "corrections": [
    {
      "step_index": 0,
      "original_step": "Original step text...",
      "scientist_correction": "Corrected step text..."
    }
  ]
}
```

**Response body (`200 OK`):**

```json
{
  "status": "success",
  "message": "Feedback captured and saved."
}
```

---

## Environment Variables

| Scope | Variable | Required | Description |
| --- | --- | --- | --- |
| `backend/` | `TAVILY_API_KEY` | Yes | API key for Tavily literature search (`qc_agent.py`). |
| `backend/` | `GROQ_API_KEY` | Yes | API key for Groq LLM inference (`langchain-groq`). |
| `frontend/` | `VITE_API_BASE_URL` | No | Backend base URL without trailing slash. Defaults to `https://ai-scientist-backend.onrender.com`. |

---

## Local Development

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Python** (3.10+ recommended)
- API keys for [Tavily](https://tavily.com/) and [Groq](https://console.groq.com/)

### 1. Clone the repository

```bash
git clone https://github.com/Danyal-Yousafzai/science-genie-monorepo.git
cd science-genie-monorepo
```

### 2. Start the backend (`backend/`)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install dependencies, configure `.env`, and run the server:

```bash
pip install -r requirements.txt
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Edit .env and add your TAVILY_API_KEY and GROQ_API_KEY
uvicorn app:app --reload
```

The API will be available at `http://127.0.0.1:8000` (docs at `http://127.0.0.1:8000/docs`).

You can also run each backend module directly with its built-in sample hypothesis:

```bash
python qc_agent.py
python planner.py
```

### 3. Start the frontend (`frontend/`)

In a separate terminal:

```bash
cd frontend
npm ci
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# .env defaults VITE_API_BASE_URL to http://localhost:8000
npm run dev
```

Available frontend scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend codebase |
| `npm run test` | Run the Vitest test suite |

---

## Deployment

This monorepo is deployed as two independent services using root-directory scoping:

### Frontend (Vercel)

- **Repository:** `Danyal-Yousafzai/science-genie-monorepo` (`main`)
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build` (default)
- **Output Directory:** `dist` (default)
- **Environment Variable (optional):** `VITE_API_BASE_URL` (defaults to `https://ai-scientist-backend.onrender.com`)

### Backend (Render)

- **Repository:** `Danyal-Yousafzai/science-genie-monorepo` (`main`)
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app:app --host 0.0.0.0 --port $PORT`
- **Environment Variables:** `TAVILY_API_KEY`, `GROQ_API_KEY`

---

## Limitations & Operational Notes

- **AI-generated experimental content:** Protocols, catalog numbers, suppliers, and budget estimates are generated by an LLM (`llama-3.1-8b-instant`) and must be independently verified by qualified researchers before laboratory execution or procurement.
- **Feedback storage:** `POST /api/review` currently appends JSON lines to a local file (`scientist_feedback_log.json`). On ephemeral hosting instances (such as Render's free tier), this file is not persisted across restarts or redeploys.
- **CORS configuration:** `backend/app.py` currently sets `allow_origins=["*"]` with `allow_credentials=True` for ease of integration; restrict `allow_origins` to your deployed frontend origin(s) for stricter production security.
- **Cold starts:** Render's free-tier web service spins down during inactivity, causing initial request latency of ~50+ seconds.

---

## Repository History

This monorepo consolidates two previously separate repositories with full commit history preserved via `git subtree`:

- `frontend/` — imported from [`Danyal-Yousafzai/science-genie-ai`](https://github.com/Danyal-Yousafzai/science-genie-ai) (archived)
- `backend/` — imported from [`Danyal-Yousafzai/ai-scientist-backend`](https://github.com/Danyal-Yousafzai/ai-scientist-backend) (archived)

---

## Author

**Danyal Yousafzai**
- GitHub: [@Danyal-Yousafzai](https://github.com/Danyal-Yousafzai)
- LinkedIn: [danyal-khan-yousafzai](https://www.linkedin.com/in/danyal-khan-yousafzai)
