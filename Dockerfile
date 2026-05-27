FROM python:3.12-slim

RUN apt-get update && apt-get install -y nodejs npm && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY frontend/package.json frontend/package-lock.json* ./frontend/
RUN npm install --prefix frontend

COPY frontend/ ./frontend/
RUN npm run build --prefix frontend

COPY backend/ backend/
COPY molpksim/ molpksim/

EXPOSE 7860
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-7860}
