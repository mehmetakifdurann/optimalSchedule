# OptiSched Integrated Project

This workspace contains:

- `frontend-files/`: React + Vite user interface
- `backend/`: FastAPI service and PostgreSQL-backed scheduler API
- `algorithm/shared/optisched_core/`: shared OR-Tools solver
- `database/migrations/`: additive PostgreSQL migrations
- `real_deal_database/`: source spreadsheets and exported reference tables

## Scheduler constraint architecture

PostgreSQL is the source of truth for all editable scheduler constraints.

1. The frontend loads the period/department bundle.
2. The constraint wizard edits a local working copy.
3. The bundle is saved before the algorithm runs.
4. The backend reloads it from PostgreSQL.
5. OR-Tools applies the persisted rules.

Persisted values include calendar slots, solver weights, system rule switches,
instructor availability, fixed/blocked course slots, split patterns, and linked
course groups.

## Schedule flow

The user selects only `Güz` or `Bahar` and starts scheduling once. The backend
then runs the original two-phase faculty algorithm:

1. Read and schedule the selected term's `ORTAK` workbook.
2. Keep the common schedule fixed and propagate its instructor occupancy.
3. Schedule all 12 engineering department workbooks sequentially.
4. Save the common and department schedules under the selected term.

The department selector changes which generated program is displayed; it does
not limit the algorithm to a single department.

## Database

Apply the additive migration to the existing university database:

```bash
psql "$DATABASE_URL" -f database/migrations/001_scheduler_constraints.sql
```

The migration is idempotent and does not drop existing university tables.

## Backend

```bash
source .venv/bin/activate
export DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/optisched
PYTHONPATH=. uvicorn backend.app.main:app --reload --port 8000
```

## Frontend

`frontend-files/.env` already points to `http://127.0.0.1:8000/api`.

```bash
cd frontend-files
npm install
npm run dev
```

## Verification

```bash
PYTHONPATH=. .venv/bin/python -m unittest backend.tests.test_solver_constraints -v
npm --prefix frontend-files run check
```

Database integration tests additionally require a migrated PostgreSQL database:

```bash
RUN_DB_TESTS=1 DATABASE_URL="$DATABASE_URL" PYTHONPATH=. \
  .venv/bin/python -m unittest backend.tests.test_constraint_repository -v
```
