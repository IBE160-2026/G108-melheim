# Autonomous build run: start prompt

Written 2026-12-15 so the overnight run is traceable. Run it with `/goal` so it keeps going across turns:

1. In the project root, start a new session with `caffeinate -i claude --dangerously-skip-permissions` (`caffeinate` keeps the Mac awake; leave the lid open and the charger in).
2. Type `/goal `, paste the text in the box below after it (about 3,980 characters; the limit is 4,000), and press Enter. The run starts at once.
3. Check progress with `/goal`, which shows turns, time and token spend. Stop it with `/goal clear`.

How `/goal` works (code.claude.com/docs/en/goal, checked 2026-12-15): after each turn a small model reads the condition and the conversation and decides "met", "not yet met" or "impossible". It cannot run commands or read files, so the last paragraph of the prompt says what Claude must show in the transcript. There is no built-in cap on turns, time or cost; usage limits pause the goal, and it resumes when the limit resets. Steffen decided the settings on 2026-12-15 (see `.logs/steffen-melheim/990-…-forberedelse-autonom-bygging.md`).

---

```text
Build every story in .docs/implementation-artifacts/sprint-status.yaml, in file order (1.1 → 4.3), unattended. Follow CLAUDE.md, including the section "Autonomous build run (temporary)".

For each story whose status is not done:
1. Spawn ONE subagent for the story. Tell it to run the bmad-build skill for that story key, and return a short summary.
2. The subagent works on its own branch (story/<story-key>), with small commits named after the story, for example "Story 1.1: add compose skeleton".
3. Every story adds tests. The one test command must pass with no API key and no network. UI stories also run the Playwright + axe e2e tier. They also save Playwright screenshots of the changed screens at 360 px and desktop width. Look at each one and fix layout problems (overlap, cut-off text) before the review. Keep them gitignored.
4. Run bmad-code-review on the branch. Fix the findings, and record in the session log which errors were found in the AI-generated code and how they were fixed.
5. Update the README when setup or commands change. Update the PRD, architecture or story when the code deviates from them, and say why.
6. Write the session log with the sesjonslogg skill.
7. Push the branch, open a PR, and merge it with a merge commit, but only when all tests pass and the review is logged. Then update sprint-status.yaml and pull main before the next story.

Decisions already made (do not ask):
- Fix the readiness findings in the story they affect: M2 (linter/formatter) and M4 (401/500 error codes) in 1.1/1.4, M1 (AD-6 "first page") in 2.2, M3 (first_today on a repeated completion) in 3.1, M5 (4xx mapping in AD-8) in 4.2. See .docs/planning-artifacts/implementation-readiness.md.
- No real lecture PDFs. Test PDF extraction on the sample notes you write (NFR-4).
- The OpenRouter key is in .env. Use it only in 4.1 (record the fixture responses once) and 4.3 (check the chosen model). Never print, log or commit it. Steffen set the key's limit to $5; update the 50 NOK / about $4 cap in PRD OQ-2 and spine AD-8 to $5 in 4.1.
- Skip retrospectives.

Work that needs a person (golden files read once in 2.2, the review of 30 AI items in 4.3, the manual keyboard test and 360 px check, the clean-machine README run): prepare everything (files, review sheet, rows in .docs/testing/manual-test-log.md), add an open item to issues.md, and carry on. Do not fill in results on Steffen's behalf.

If a story cannot be made green after a real effort, or needs a decision nothing records: do not merge it. Leave the PR open, mark the story "blocked" in the session log and add an open item to issues.md. Continue only with stories that do not depend on it; otherwise stop.

Never force-push, rewrite history, commit .env or merge a PR with failing tests. Do not remove the temporary section from CLAUDE.md; Steffen does that.

After the last story: on a branch story/final-check, start the app from a clean clone following README.md only, with no API key. Write one Playwright e2e test that runs the core flows from the PRD end to end, including bad input and repeated actions, plus axe. Take screenshots at 360 px and desktop width and fix what you find. Review, log and merge it the same way as a story.

Emergency brake. Stop the whole run if five stories in a row end as blocked, or if the test command on main (v1 has no CI) still fails after five attempts to fix it. Write the summary with STOPPED BY EMERGENCY BRAKE and the reason first.

When done, or when you stop, write a short summary: stories merged, stories blocked and why, and open items for Steffen.

The goal is met when the emergency brake stopped the run and that summary is written, or when sprint-status.yaml shows every story as done, or as blocked with a logged reason and an open item in issues.md, the final check is merged or blocked the same way, and that summary has been written. Before you write it, show the output of the final test run on main and the contents of sprint-status.yaml.
```
