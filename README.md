---
title: Molpk Sim
emoji: 🏆
colorFrom: yellow
colorTo: indigo
sdk: docker
pinned: false
---

# MolPK-Sim

**Molar-Aware Pharmacokinetic Concentration Simulator**

An educational pharmacokinetic simulation tool that models drug concentration in the bloodstream over time. The system automatically converts doses (mg/kg) to molar concentration (µmol/L) based on the drug's molecular weight and patient body weight, using Ordinary Differential Equations (ODE) solved numerically.

## Architecture

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  React UI    │────▶│  FastAPI Backend │────▶│  Python Core     │
│  (Vite + TS) │◀────│  (Port 8081)     │◀────│  (scipy ODE)     │
└──────────────┘     └──────────────────┘     └──────────────────┘
```

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui + Plotly.js
- **Backend**: FastAPI REST API wrapping the Python core
- **Core**: NumPy + SciPy ODE solver (`solve_ivp`) for PK simulation

## Features

- **Drug database** — 7 pre-loaded drugs with validated PK parameters (MW, Vd, CL, ke)
- **PK models** — 1-compartment IV, 1-compartment Oral (first-order absorption), 2-compartment distribution
- **Molar conversion** — Automatic pipeline: mg/kg → mol → mmol → µmol → C0 (µmol/L)
- **Real-time simulation** — Adjust sliders, see results immediately
- **PK metrics** — Cmax, Tmax, AUC, t½ computed from the concentration-time curve
- **Therapeutic indicators** — MEC (green), MTC (orange), Toxic threshold (red) on chart + status badge
- **Input validation** — Biologically plausible parameter bounds enforced server-side

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 22+

### 1. Backend

```bash
cd kds
pip install -r requirements.txt
python3 -m uvicorn backend.main:app --reload --port 8081
```

### 2. Frontend

```bash
cd kds/frontend
npm install
npm run dev
```

### 3. Open

Navigate to `http://localhost:5173`

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/drugs` | List all drugs |
| `GET` | `/api/drugs/{name}` | Get drug details |
| `POST` | `/api/simulate` | Run PK simulation |

### POST `/api/simulate`

```json
{
  "drug_name": "Paracetamol",
  "model_type": "1-comp-Oral",
  "dose_mg_kg": 10.0,
  "weight_kg": 70.0,
  "time_h": 72.0,
  "ka_per_h": 1.0
}
```

## Project Structure

```
kds/
├── backend/                  # FastAPI server
│   ├── main.py               # App entry + CORS
│   └── routes.py             # API routes
├── frontend/                 # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/       # InputPanel, ChartPanel, SummaryCard
│   │   │   └── ui/           # shadcn/ui primitives
│   │   ├── api/              # API client
│   │   ├── types/            # TypeScript interfaces
│   │   └── lib/              # Utilities (cn)
│   ├── index.html
│   └── vite.config.ts
├── molpksim/                 # Python core (unchanged)
│   ├── core/                 # converter, pk_model, ode_solver, validator
│   ├── data/                 # drug_db.py, schema.json
│   └── tests/                # 49 pytest tests
├── requirements.txt
└── README.md
```

## Testing

```bash
# Python tests (49 tests)
python3 -m pytest molpksim/tests/ -v

# Frontend build check
cd frontend && npm run build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 3, shadcn/ui, Plotly.js |
| Backend | Python 3, FastAPI, Uvicorn |
| Core | NumPy, SciPy (`solve_ivp`), Pydantic |
| Testing | pytest (Python) |
