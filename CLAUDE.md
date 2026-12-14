## Sesjonslogg

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`, og før åpne punkter i `.logs/<bruker>/issues.md`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.

## Assessment rules (IBE160 part 1)

Submission deadline for both the application (part 1) and the reflection report: **15 December 2026**. Keep the examiner guide below in mind in every task, and check results against the relevant criteria. `.docs/assessment-checklist.md` has a short checklist.

- Work on one branch per story and merge it through a pull request. Ask before pushing or opening a pull request.
- Make small commits with a descriptive message that names the story, for example `Story 1.2: add PDF upload`.
- Keep the chain traceable: requirement → story → commit or pull request → test.
- Add tests with each feature. All tests must pass before merging.
- Run a code review before merging, and record errors found in AI-generated code and how they were fixed.
- When the code deviates from the brief, PRD, architecture or stories, update the document and say why.
- In each session log, quote the user's prompts word for word (leave out secrets and personal data) and note what was accepted, rejected or corrected.
- Never commit secrets, `.env` files, dependencies or build output. Never backdate or rewrite history.
- The app must run by following `README.md` alone, without an AI key. Update the README when setup changes.

## Autonomous build run (temporary)

While running all stories unattended, Claude may push each story branch, open its pull request and merge it into main with a merge commit, but only after the story's tests all pass and a code review has been run and logged. Never force-push, rewrite history or merge a PR with failing tests. Remove this section when the run is finished.

## Examiner guide (always loaded)

Original: `.docs/course/sensorveiledning-del1.pdf`.

@.docs/course/sensorveiledning-del1.md
