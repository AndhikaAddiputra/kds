FROM python:3.12-slim

RUN apt-get update && apt-get install -y nodejs npm && rm -rf /var/lib/apt/lists/* && \
    useradd -m -u 1000 user

USER user
ENV PATH="/home/user/.local/bin:$PATH"

WORKDIR /app

COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=user frontend/package.json frontend/package-lock.json* ./frontend/
RUN npm install --prefix frontend

COPY --chown=user frontend/ ./frontend/
RUN npm run build --prefix frontend

COPY --chown=user backend/ backend/
COPY --chown=user molpksim/ molpksim/

EXPOSE 7860
CMD uvicorn backend.main:app --host 0.0.0.0 --port 7860
