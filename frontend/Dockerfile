# Frontend image. Default target `runtime` is what `docker compose up` runs
# (next build + next start); target `test` runs the checks (compose.test.yml).
FROM node:24-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .

FROM base AS test
CMD ["npm", "run", "check"]

FROM base AS runtime
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
