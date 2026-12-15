# AI-Based Sales & Marketing Budget Optimizer

A full-stack web application that uses a **Genetic Algorithm (GA)** to recommend how to split a
marketing budget (PKR) across four channels: Social Media, Search Ads, Email/SMS and Influencer.

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router, **JSX**), Tailwind CSS, Recharts, lucide-react |
| Backend | Python FastAPI, Pydantic validation |
| AI engine | Genetic Algorithm + NumPy (`backend/ga_agent.py`) |
| Database | MongoDB (PyMongo) - automatic local JSON fallback if MongoDB is not configured |
| Auth | JWT (PyJWT) + PBKDF2 password hashing |

> ROI and saturation values are **synthetic demonstration parameters**. Results are model
> estimates, not guaranteed sales predictions.

---

## How to run in Visual Studio Code

You need: **Python 3.10+**, **Node.js 18+** and VS Code. MongoDB is optional.

1. Unzip the project and open the `AI-Sales-Marketing-Optimizer` folder in VS Code
   (`File > Open Folder...`).
2. Open **two terminals** (`Terminal > New Terminal`, then the `+` button / split icon).

### Terminal 1 - Backend (FastAPI)

```bash
cd backend
python -m venv venv

# Activate the virtual environment
#   Windows (PowerShell / CMD):
venv\Scripts\activate
#   macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt

# (optional) copy the environment file
#   Windows:  copy .env.example .env
#   macOS/Linux: cp .env.example .env

uvicorn main:app --reload
```

Open http://127.0.0.1:8000/docs to test the API. Health check: http://127.0.0.1:8000/health

### Terminal 2 - Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000, click **Get started**, **Register**, and you are in.

> PowerShell blocks `venv\Scripts\activate`? Run
> `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first, or use Command Prompt.

---

## Demo flow

1. Register / log in.
2. **Create Campaign** (or **AI Optimizer** for a quick run). Pick a preset or enter budget (e.g. PKR 500,000),
   ROI, min/max spend per channel and GA settings.
3. Click **Optimize Budget** - the GA runs in the Python backend.
4. Review allocation charts, fitness convergence, equal-allocation comparison and AI insights.
5. Open **Campaign History** to compare saved campaigns, or **Reports** to download a CSV / print as PDF.

## MongoDB (optional)

By default data is stored in `backend/data/store.json` so everything works immediately.
To use MongoDB, set in `backend/.env`:

```
MONGO_URI=mongodb://localhost:27017
# or MongoDB Atlas: mongodb+srv://<user>:<pass>@<cluster>.mongodb.net
```

Collections used: `users`, `campaigns`, `results`.

## Project structure

```
AI-Sales-Marketing-Optimizer/
├── frontend/                 Next.js (JSX)
│   └── src/
│       ├── app/              page.jsx, login, dashboard, campaigns, optimizer, history, reports
│       ├── components/       Sidebar, Navbar, AppShell, StatCard, BudgetForm,
│       │                     AllocationChart, FitnessChart, ResultsView, OptimizerWorkspace
│       └── lib/              api.js, format.js
└── backend/
    ├── main.py               FastAPI app, CORS, health
    ├── ga_agent.py           Genetic Algorithm engine (the AI model)
    ├── models.py             Pydantic validation
    ├── database.py           MongoDB / JSON storage
    ├── auth.py               Register, login, JWT
    ├── routes/               optimizer.py, campaigns.py, reports.py
    └── config/channel_roi.json   Channels and campaign presets
```

## About the Genetic Algorithm

* Revenue model: `Sales_i = Spend_i x ROI_i / (1 + Spend_i / Saturation_i)` (diminishing returns)
* Fitness: total projected sales
* Selection: tournament selection
* Crossover: blend crossover (BLX-alpha)
* Mutation: Gaussian mutation, plus elitism
* Constraints: repair operator `make_feasible()` keeps total = budget and min <= spend <= max

## Deployment (later)

Frontend on Vercel (`NEXT_PUBLIC_API_URL` = backend URL), backend on Render
(`uvicorn main:app --host 0.0.0.0 --port $PORT`, set `FRONTEND_ORIGINS`, `JWT_SECRET`, `MONGO_URI`),
database on MongoDB Atlas.
