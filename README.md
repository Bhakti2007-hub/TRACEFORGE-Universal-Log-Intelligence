# TRACEFORGE

**Computing Systems & Universal Log Processing Framework**

An independent computing systems implementation inspired by the published Smart India Hackathon 2026 problem statement **SIH26156 — Universal Log Pre-processing Framework** (National Technical Research Organisation). This project is **not** an official NTRO product.

---

## Current Status: Phase 1 — Foundation and Design System

Phase 1 delivers the modular backend foundation, PostgreSQL-compatible SQLAlchemy schema, FastAPI service with Swagger documentation, and the responsive React + TypeScript interface implementing the **Crimson Protocol** design system.

**Implemented in Phase 1**
- Modular FastAPI backend (`backend/app/`) with typed Pydantic settings, structured JSON logging, safe exception handlers, CORS, and request timing headers (`X-Request-ID`, `X-Process-Time-Ms`).
- SQLAlchemy ORM schema covering all core entities: `log_sources`, `parser_configurations`, `field_mappings`, `ingestion_jobs`, `raw_log_records`, `parsed_events`, `normalized_events`, `integrity_records`, `processing_errors`, and `processing_metrics`.
- SQLite local development database with enforced foreign keys and WAL mode; compatible with PostgreSQL connection strings via `TRACEFORGE_DATABASE_URL`.
- Live REST endpoints: `GET /`, `GET /api/v1/health`, `GET /api/v1/system/overview`, `GET /api/v1/system/architecture`, plus OpenAPI docs at `/docs`.
- React + TypeScript + Vite + Tailwind CSS v4 frontend (`frontend/`) using the Crimson Protocol palette (`#24151B`, `#542635`, `#E65364`, `#F2A65A`, `#F5E9E5`) with `Space Grotesk`, `IBM Plex Sans`, and `IBM Plex Mono`.
- Responsive desktop sidebar and mobile drawer navigation, live Overview dashboard backed by real database counts, live System Documentation view backed by SQLAlchemy metadata, and honest phase-gated specification views for Phases 2–7.

**Not yet implemented (Phases 2–9)**
- Log ingestion and upload endpoints (Phase 2)
- Content-based format detectors for Syslog, JSON, CSV, XML, CEF, and LEEF (Phase 2)
- Plugin-oriented parser registry and individual parsers (Phase 3)
- Canonical event normalization, validation engine, and SHA-256 integrity hashing (Phase 4)
- Batch/incremental pipeline execution and error isolation (Phase 5)
- Source registry CRUD and Event Explorer search/filtering (Phase 6)
- Analytics aggregations, benchmarking, and export (Phase 7)
- Security hardening and Docker deployment (Phase 8)
- Full test suite and final verification (Phase 9)

---

## Project Structure

```text
TRACEFORGE/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Health and system inspection routes
│   │   ├── core/            # Structured logging and exception handlers
│   │   ├── models/          # SQLAlchemy ORM schema (10 core tables)
│   │   ├── schemas/         # Pydantic request/response contracts
│   │   ├── services/        # Live system & architecture metadata service
│   │   ├── config.py        # Environment-based Settings
│   │   ├── database.py      # Engine, session factory, init_database()
│   │   └── main.py          # FastAPI entry point
│   ├── tests/
│   │   └── test_health.py   # Phase 1 API verification tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # BrandMark, PageHeader, StatusBadge
│   │   ├── layouts/         # AppShell & navigation config
│   │   ├── pages/           # Overview, System Documentation, Phase Contracts
│   │   ├── services/        # Typed backend API client
│   │   ├── styles/          # Crimson Protocol Tailwind v4 theme
│   │   ├── types/           # Shared TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Running Locally (Windows PowerShell)

### 1. Backend Setup & Run

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Swagger UI: `http://127.0.0.1:8000/docs`  
Health check: `http://127.0.0.1:8000/api/v1/health`

### 2. Frontend Setup & Run (New Terminal)

```powershell
cd frontend
npm install
npm run dev
```

Frontend UI: `http://127.0.0.1:5173`

### 3. Run Backend Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest -v
```
