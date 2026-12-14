# Arkitektur for AI Study Buddy

## 2026-12-14 kl. 18:06 — Steffen Melheim

### Oppgave
Lage arkitekturen for MVP-en med `bmad-architecture`. Steffen ville bruke `technology.md`, som beskriver oppsettet i et annet prosjekt, som sin foretrukne stack, men tilpasset AI Study Buddy.

Steffens prompts, ordrett:

1. «ja, og benytt'/Users/steffenmelheim/Documents/Bachelor HIM/Høstsemester 2026/IBE 160, Programmering med KI/AI Study Buddy/.docs/planning-artifacts/architecture/technology.md' som min preferanse, men tilpass denne til dette prosjektet for MVP.» (svar på `bmad-help`, som anbefalte arkitektursteget)
2. Svar i spørsmålsdialogen om appens form: «I want to have a database, and also i want to use docker»
3. Valg i dialogene: «Postgres in Docker Compose (Recommended)», «FastAPI + Next.js (Recommended)», «Plain CSS + tokens (Recommended)», «Fast path (Recommended)» og «Architecture doc only (Recommended)».
4. «ja, commit og push» (svar på spørsmålet om å pushe og åpne PR)
5. «bare merge du»

**Godtatt:** KI-anbefalingene for stil (ren CSS etter DESIGN.md, ikke Tailwind/shadcn), arbeidsmåte (fast path), leveranse (bare arkitekturdokumentet) og appens form (FastAPI + Next.js).

**Rettet/avvist:** KI foreslo en SQLite-fil uten Docker, fordi PRD-ens NFR-1 sa «no Docker, no separate database server». Steffen avviste det og ville ha en databaseserver og Docker. Derfor ble PRD-ens NFR-1 og NFR-2 endret.

### Plan
- Arbeidet foregikk på grenen `docs/architecture`, i arbeidsmappen `.docs/planning-artifacts/architecture/architecture-ai-study-buddy-2026-12-14/`.
- En subagent hentet ut arkitekturrelevante krav fra PRD, addendum, UX og research.
- Gjeldende versjoner ble sjekket på PyPI, npm og endoflife.date.
- Valgene som bærer arkitekturen ble lagt fram for Steffen. Resten ble bestemt av KI og logget som delegert i `.memlog.md` (fast path).
- Første utkast av spinen ble skrevet, og deretter vurdert av fem parallelle gjennomganger:
  - avstemming mot PRD
  - avstemming mot UX, research og technology.md
  - rubrikk
  - versjonssjekk
  - en motstander som prøvde å få to stories til å kollidere
- Funnene ble triagert og rettet, og PRD-en ble oppdatert for Docker og Postgres. Til slutt ble spinen satt til `status: final`.

### Resultat
- **`ARCHITECTURE-SPINE.md` (final):**
  - modulær monolitt med vertikale slicer, med port og adaptere mot KI-en
  - beslutningene AD-1 til AD-15
  - en tabell over delte API-former, stack, diagrammer, kartlegging fra FR/NFR til arkitektur, og en liste over det som er utsatt
- **Stack:**
  - FastAPI 0.168 (sync SQLAlchemy 2.1 + psycopg 3, Alembic)
  - Next.js 16.5 / React 19.3 / TypeScript 5.9
  - Postgres 18.7 i Docker Compose, med bare port 3000 publisert
  - pypdf 7.4.0
  - httpx-klient mot OpenRouter med ZDR-parametrene fast i koden
- **Grunnlag i arbeidsmappen:**
  - `.memlog.md` har alle beslutninger med begrunnelse, inkludert KI-beslutningene fra fast path.
  - `reviews/` har de fem gjennomgangsrapportene. De fant 2 kritiske og over 20 høye funn, og alle er rettet i spinen.
- **Bevisste avvik fra technology.md:**
  - sync SQLAlchemy i stedet for async
  - DB-sesjoner i stedet for JWT
  - httpx i stedet for pydantic-ai
  - ren CSS i stedet for Tailwind/shadcn
  - ingen Redis, Supabase, Caddy, Railway, betaling eller e-post
- **Valg for kjøring og testing:**
  - Sensor kjører et produksjonslikt bygg med `docker compose up --build`.
  - Utviklingsmodus ligger i `compose.dev.yml`.
  - Testene har to nivåer: en merge-port uten nøkkel og uten nettverk, og e2e- og a11y-tester med Playwright og axe.
- **OQ-4 (PDF-tekstuthenting) er avgjort:** pypdf, i AD-4.
- **PRD og addendum er oppdatert for Docker og Postgres:** NFR-1, NFR-2, UJ-3, §6, SM-2, endringsloggen og addendum §1 og §4.
- **Commits** (lokalt på `docs/architecture`):
  - `4533de1` arkitekturspine
  - `3747f21` PRD-endringen
- **Push og pull request:** etter Steffens «ja, commit og push» ble grenen pushet og PR #9 åpnet: https://github.com/IBE160-2026/G108-melheim/pull/9. Alt var allerede committet, så det kom ingen nye commits.
- **Merge:** etter «bare merge du» ble PR #9 merget med en merge-commit (`7c93637`), og lokal `main` ble oppdatert.
- **Løste punkter i `issues.md`:**
  - technology.md sin rolle er avklart: foretrukket stack, tilpasset.
  - Tekstuthenting fra PDF (R3) er avgjort i arkitekturen.

### Åpne punkter
- Se over KI-beslutningene i spinens `.memlog.md`, særlig avvikene fra technology.md: sync SQLAlchemy, DB-sesjoner, httpx i stedet for pydantic-ai, og at Tailwind, shadcn og TanStack Query er droppet.
- SM-2 lover 15 minutter fra kloning til kjørende side, men første nedlasting og bygg av tre Docker-images kan gjøre det knapt. Mål tiden i oppsett-storyen.
- Test pypdf-uthentingen (AD-4) på ekte forelesnings-PDF-er i første opplastingsstory.
