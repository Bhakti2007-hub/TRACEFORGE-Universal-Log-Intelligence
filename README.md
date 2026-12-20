# TRACEFORGE
### A Computing Engine for Universal Log Intelligence

TRACEFORGE is an independent computing project focused on making log data from different systems easier to process, organize, and analyze through a unified architecture.

Modern computing environments generate logs in different formats and structures. Working with these sources individually makes standardization, correlation, and further analysis difficult. TRACEFORGE explores how a common processing framework can address this problem.

## Project Overview

The objective is to develop a modular, vendor-independent log intelligence engine that can accept heterogeneous log sources and progressively transform them into a consistent representation.

The architecture is designed around:

- **Universal Log Processing:** A common foundation for handling logs from different sources.
- **Normalization:** Converting different log structures into a consistent format.
- **Source Traceability:** Maintaining the relationship between processed records and their original input.
- **Modular Architecture:** Keeping processing components independent and extensible.
- **System Integration:** Designing APIs that can support future analytics and monitoring integrations.

## Core Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| API Communication | REST APIs |
| Styling | CSS |
| Version Control | Git and GitHub |

## Repository Structure

```text
TRACEFORGE/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Bhakti2007-hub/TRACEFORGE-Universal-Log-Intelligence.git
cd TRACEFORGE-Universal-Log-Intelligence
```

### 2. Start the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the API:

```bash
uvicorn app.main:app --reload
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local address displayed by Vite in your terminal.

## Development Status

TRACEFORGE is being developed incrementally.

The current repository establishes the initial application foundation, including the frontend structure, backend application structure, API endpoints, system schemas, and initial health testing.

The broader engineering roadmap includes:

1. Log ingestion and source identification.
2. Format parsing and normalization.
3. Unified event representation.
4. Data validation and provenance tracking.
5. Storage and querying.
6. Processing analytics and system integration.
7. Testing, performance evaluation, and documentation.

Features are considered implemented only when their corresponding code and tests are available in the repository.

## Engineering Principles

- Preserve original input data wherever possible.
- Keep processing logic modular and maintainable.
- Avoid dependence on a single log vendor.
- Design APIs with clear contracts.
- Validate processing results instead of assuming successful transformations.
- Document limitations and supported input formats.

## Project Inspiration

This project is independently developed as a technical exploration inspired by the problem of universal log preprocessing described in SIH problem statement SIH26156.

It is not an official NTRO product or an officially affiliated implementation.

## Author

**Bhakti Shinde**

B.Tech – Information Technology

GitHub: [Bhakti2007-hub](https://github.com/Bhakti2007-hub)

---

*TRACEFORGE — Bringing heterogeneous system logs into a unified computing framework.*