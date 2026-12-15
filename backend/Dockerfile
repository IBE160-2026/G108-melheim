# Backend image. Default target `runtime` is what `docker compose up` runs;
# target `test` adds the dev tools for the one test command (compose.test.yml).
FROM python:3.13-slim AS base
COPY --from=ghcr.io/astral-sh/uv:0.12.16 /uv /uvx /bin/
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    PYTHONUNBUFFERED=1
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
COPY . .

FROM base AS test
RUN uv sync --frozen
CMD ["sh", "-c", "ruff check . && ruff format --check . && pytest"]

FROM base AS runtime
EXPOSE 8000
CMD ["sh", "-c", "alembic upgrade head && python -m app.seed && exec uvicorn app.main:app --host 0.0.0.0 --port 8000"]
