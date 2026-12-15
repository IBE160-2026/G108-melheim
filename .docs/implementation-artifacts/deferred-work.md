- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Map HTTP 403/413/429 to fitting error codes instead of `invalid_input`.
  evidence: `_code_for_http_status` sends every unmapped 4xx to `invalid_input`; first real source is auth (Story 1.3/1.4) and uploads (2.4).
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Run images as a non-root user and slim the frontend runtime image.
  evidence: Neither Dockerfile sets `USER`; runtime stage ships dev deps. Local-only stack, so low priority.
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Add a README screenshot once the start page is styled (Story 1.2).
  evidence: Examiner guide suggests a screenshot; the 1.1 page is deliberately unstyled.
- source_spec: `.docs/implementation-artifacts/spec-1-1-start-the-site-with-docker-compose.md`
  summary: Add an automated check against Postgres (not only SQLite) once feature tables exist.
  evidence: Postgres path is verified only by the manual `docker compose up`.
