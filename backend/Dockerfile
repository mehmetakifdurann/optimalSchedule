# OptiSched backend (FastAPI + OR-Tools solver)
# Build context must be the PROJECT ROOT (new_project/) because the backend
# imports the shared algorithm and reads real_deal_database/ at runtime.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

WORKDIR /app

# Install Python deps first for better layer caching.
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy everything the running service needs. Paths mirror the repo layout so
# that settings.PROJECT_ROOT (= /app) and `from algorithm...` keep working.
COPY backend ./backend
COPY algorithm ./algorithm
COPY real_deal_database ./real_deal_database
COPY database ./database

EXPOSE 8000

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
