# Research om KI-generering før PRD

## 2026-11-30 kl. 23:15 — Steffen Melheim

### Oppgave
Finne ut hva som bør undersøkes før PRD-en lages, og gjennomføre grundig research på KI-generering via OpenRouter (R1) og spørsmålskvalitet og kildehenvisninger (R2). Idémyldring om testmodus (B1) kommer etterpå.

Prompt: «/bmad-help»

Oppfølging, prompt: «Jeg ønsker at du kommer med potensielle research topics eller brainstorming topics som jeg burde sjekke opp før jeg lager PRD filen»

Oppfølging, prompt: «Ok, lets do R1, R2 anf B1 go deep»

Oppfølging, prompt: «A» (valgte tre parallelle research-agenter framfor research uten agenter)

### Plan
- `bmad-help` for status, deretter forslag til research- og brainstorming-temaer (R1–R4, B1–B4).
- `bmad-deep-recon` (technical, preset deep, normal validering) på branchen `docs/research-prd-input`, med fem områder fordelt på tre agenter. Instruksen til agentene er lagret i [brief.md](../../.docs/planning-artifacts/research/technical-ai-question-generation-and-quality-2026-11-30/brief.md).
- Andre runde for personvern og for spørsmålskvalitet. Stikkprøver av sentrale funn før rapporten skrives.

### Resultat
- Rapport: [research.md](../../.docs/planning-artifacts/research/technical-ai-question-generation-and-quality-2026-11-30/research.md), med agentnotater i `digests/` og beslutningslogg i `.memlog.md`. Foreslår kravene P1–P11 til PRD. Researchfilene er ikke committet. Ingen kode eller tester.
- Hovedfunn: kostnaden er lav (anslag, ikke målt), strukturert output er ikke garantert, modeller feilsiterer, plassering av riktig svar er skjevfordelt, og personvern kan bare bes om, ikke garanteres. Ingen kilder måler spørsmålskvalitet på norske notater.
- Godtatt av brukeren: R1, R2 og B1 av forslagene (R3 og R4 ble ikke valgt), og alternativ A. Brukeren har ikke vurdert rapporten ennå.
- Kontrollert av hovedøkten: norske benchmarktall, priser og antall endepunkter uten datalagring mot de offentlige listene, sitat-tallene i de to studiene, og ordlyden om språkbytte i NorEval. `recon_kit.py citations` fant ingen løse eller ubrukte kildehenvisninger.
- Rettet i KI-utkastet under korrekturlesing: (1) formuleringen antydet at kategoriserte prompts lagres, mens vilkårene sier teksten ikke lagres etterpå; (2) en studie av eldre modeller var omtalt som studie av nyere; (3) kolonne og tekst om lagring for misbruksdeteksjon var mer bastante enn OpenRouters merking; (4) funnet om språkbytte gjelder åpne modeller i en test fra 2025.
- Svakheter: mye bygger på én kilde (ofte leverandøren selv), flere sider er lest gjennom oppsummeringsverktøy, og noen studier bare som sammendrag. Egen sitatkontroll med fersk agent og red team er ikke kjørt. HTML-versjon av rapporten er utelatt for å holde repoet ryddig.
- Merket under `bmad-help`: `technology.md` kan forveksles med arkitekturen for dette prosjektet og ligger i det offentlige repoet.

### Åpne punkter
- Gjennomføre idémyldringen B1 om testmodus.
- Ta med anbefalingene P1–P11 fra researchrapporten i PRD.
- Beslutte i PRD: tre eller fire svaralternativer, sletting av dårlige kort/spørsmål, om nynorsk loves, og grense for opplasting.
- Teste modellkandidatene på egne notater (bokmål, nynorsk, engelsk) med API-nøkkel, og måle feilsitering og kostnad.
- Avklare om OpenRouters databehandleravtale dekker en student, om selskapet står på EU–US Data Privacy Framework-lista, og skolens regler for opplasting av forelesningsstoff til KI-tjenester.
- Undersøke tekstuthenting fra PDF (R3) i arkitektursteget eller første opplastingsstory.
- Avklare om `technology.md` kan ligge i det offentlige repoet.
