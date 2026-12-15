# GOAL: autonomous build run

Start it from the project root:

```text
/goal gjennomfør oppgaven som står i GOAL.md
```

Start the session with `caffeinate -i claude --dangerously-skip-permissions` first, so the Mac stays awake (lid open, charger in). Check progress with `/goal` and stop with `/goal clear`.

Why the first step below exists: after each turn, `/goal` lets a small model read the `/goal` line and the conversation and decide whether the goal is met (code.claude.com/docs/en/goal, checked 2026-12-15). It cannot open this file, so the "Done when" section has to appear in the conversation. Steffen decided the settings on 2026-12-15 (see `.logs/steffen-melheim/990-…-forberedelse-autonom-bygging.md`).

---

Claude: first quote the "Done when" section below word for word in the conversation, then start.

## Task

Build every story in .docs/implementation-artifacts/sprint-status.yaml, in file order (1.1 → 4.3), unattended. Follow CLAUDE.md, including the section "Autonomous build run (temporary)".

For each story whose status is not done:
1. Spawn ONE subagent for the story. Give it the story key and tell it to run the bmad-build skill for that story. It returns a short summary, so the main session's context stays small.
2. The subagent works on its own branch (story/<story-key>), with small commits named after the story, for example "Story 1.1: add docker compose skeleton".
3. Every story adds tests. The one test command must pass with no API key and no network. UI stories also run the Playwright + axe e2e tier. They also save Playwright screenshots of the changed screens at 360 px and desktop width. Look at each screenshot and fix layout problems (overlap, cut-off text, broken spacing) before the review. Keep the screenshots in a gitignored folder.
4. Run bmad-code-review on the branch. Fix the findings, and record in the session log which errors were found in the AI-generated code and how they were fixed.
5. Update the README when setup or commands change. Update the PRD, architecture or story when the code deviates from them, and say why.
6. Write the session log with the sesjonslogg skill.
7. Push the branch, open a PR, and merge it with a merge commit, but only when all tests pass and the review is logged. Then update sprint-status.yaml and pull main before the next story.

Decisions already made (do not ask):
- Fix the readiness findings in the story they affect: M2 (linter/formatter) and M4 (401/500 error codes) in 1.1/1.4, M1 (AD-6 "first page") in 2.2, M3 (first_today on a repeated completion) in 3.1, M5 (4xx mapping in AD-8) in 4.2. See .docs/planning-artifacts/implementation-readiness.md.
- No real lecture PDFs. Test PDF extraction on the sample notes you write (NFR-4).
- The OpenRouter key is in .env. Use it only in 4.1 (record the fixture responses once) and 4.3 (check the chosen model). Never print, log or commit it. Steffen set the key's limit to $5; update the 50 NOK / about $4 cap in PRD OQ-2 and spine AD-8 to $5 in 4.1.
- Retrospectives are optional. Skip them.

Work that needs a person (golden files read once in 2.2, the review of 30 AI items in 4.3, the manual keyboard test and 360 px check, the clean-machine README run): prepare everything (files, review sheet, rows in .docs/testing/manual-test-log.md), add an open item to issues.md, and carry on. Do not fill in results on Steffen's behalf.

If a story is still red after five attempts to fix it, or needs a decision nothing records: do not merge it. Leave the PR open, mark the story "blocked" in the session log and add an open item to issues.md. Continue only with stories that do not depend on it; otherwise stop.

Never force-push, rewrite history, commit .env or merge a PR with failing tests. Do not remove the temporary section from CLAUDE.md; Steffen does that.

After the last story: on a branch story/final-check, start the app from a clean clone following README.md only, with no API key. Write one Playwright e2e test that runs the core flows from the PRD end to end, including bad input and repeated actions, plus axe. Take screenshots at 360 px and desktop width and fix what you find. Review, log and merge it the same way as a story.

## Emergency brake

Stop the whole run, and start no more stories, if:
- five stories in a row end as blocked,
- eight stories in total end as blocked, or
- the test command on main (v1 has no CI) still fails after five attempts to fix it.

A stop means the goal is NOT met. It is a failure to report, not another way to finish.

When done, or when you stop, write a short summary:
- Stories merged into main.
- A separate list of stories that are blocked or were never started, each with its reason.
- Open items for Steffen.

If the run stopped, the summary starts with GOAL NOT MET: STOPPED BY EMERGENCY BRAKE and the reason, and the session log explains why the run stopped.

## Done when

The goal is met only when all of these are true:
1. Every story in sprint-status.yaml, and the final check, is merged into main through a PR and marked done.
2. main is green: the one test command (and the e2e tier) passes on main after the last merge.
3. The summary is written, and just before it you have shown the output of that final test run on main and the contents of sprint-status.yaml.

A blocked story, an open PR or an emergency-brake stop means the goal is not met. Do not report it as met.
