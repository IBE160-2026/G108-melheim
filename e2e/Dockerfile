# E2E tier (AD-15): Playwright + axe in the official Playwright image, whose
# browsers match @playwright/test 1.66.0. Run through compose.e2e.yml.
FROM mcr.microsoft.com/playwright:v1.66.0-noble
WORKDIR /e2e
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Formatting and type checks first, then the browser tests.
CMD ["sh", "-c", "npm run format:check && npm run typecheck && npm test"]
