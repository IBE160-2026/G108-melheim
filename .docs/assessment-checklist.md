# Assessment Checklist: IBE160 Part 1

A short summary, in our own words, of the examiner guide for part 1 ("Sensorveiledning – Del 1", autumn 2026). If this summary and the [guide](course/sensorveiledning-del1.pdf) differ, the guide applies.

**Deadline: 15 December 2026**, for both the application and the reflection report. The examiner looks at the last commit before the deadline.

Part 1 (application and repository) counts for 70 % of the grade. The reflection report counts for 30 %; its requirements are not covered here, but it is part of the timeline. The weights are guidance, and the requirements are judged against the level of ambition we have chosen.

## 1. Process and AI control (30 %)

- [ ] BMAD documents (brief, PRD, architecture, epics, stories) are used and kept up to date
- [ ] Features can be traced to requirements and stories, and deviations are explained
- [ ] Small commits with descriptive messages, spread over time
- [ ] Branches, pull requests or issues are used to organise the work
- [ ] Prompts and AI sessions are saved, with examples of AI suggestions we corrected or rejected
- [ ] Technology and architecture decisions are written down with reasons

**A–B:** The path from plan to finished app is clear, development is steady, and prompts and decisions are linked to real changes.

## 2. Functionality and scope (20 %)

- [ ] The core flows in the brief and README work from start to finish
- [ ] The scope fits the task, with data storage, integrations and real rules
- [ ] The app handles wrong input and repeated actions without crashing
- [ ] Anything left out or changed from the proposal is described and explained

**A–B:** Core functionality is complete and stable, and matches or exceeds what we promised.

## 3. Quality assurance and testing (15 %)

- [ ] Automated tests run as described in the README and test meaningful logic
- [ ] Manual tests are documented where automated tests do not fit
- [ ] Code reviews are visible, including errors found in AI-generated code and the fixes
- [ ] Error handling and input validation are in place, with no secrets in the code

**A–B:** Relevant tests pass and cover central logic, and quality assurance is systematic and documented.

## 4. Design and user experience (10 %)

- [ ] Consistent colours, text, spacing and components
- [ ] Clear navigation, and the user understands what is happening
- [ ] Understandable feedback, error messages and empty states
- [ ] Readable contrast, keyboard navigation, alt text and form labels
- [ ] Works on PC and mobile
- [ ] Sketches, wireframes or UX descriptions are in the planning documents

**A–B:** The app feels thought through, consistent and easy to use.

## 5. Code quality and architecture (10 %)

- [ ] Folder structure matches the described architecture
- [ ] Readable code with descriptive names, and comments where needed
- [ ] Little duplication, no dead or commented-out code
- [ ] Consistent style, helped by a linter or formatter
- [ ] Configuration and dependencies are handled sensibly

**A–B:** The code is well structured and consistent, and matches the documentation.

## 6. README and running the app (10 %)

- [ ] What the app does and who it is for, with a screenshot
- [ ] Prerequisites with version numbers
- [ ] Step-by-step install and start commands that can be copied
- [ ] Environment variables, with a `.env.example` without real secrets
- [ ] Test user, test data and how to run the tests
- [ ] Folder overview and links to planning and process documents
- [ ] Matches the code as it is now

**A–B:** The examiner gets the app running by following the README with no deviations. If the app cannot be run, criterion 2 is also limited. Screenshots or a video in the repository are the fallback.

## 7. Tidy repository (5 %)

- [ ] Clear separation of code, documentation and resources
- [ ] `.gitignore` keeps out dependencies, build output and local files
- [ ] No secrets or `.env` files, either now or in the history
- [ ] No loose test files, backups, old versions or random files
- [ ] Sensible file and folder names

**A–B:** Only relevant files are tracked, and there are no secrets.

## Warning signs

- Most of the code arrives in a few commits just before the deadline
- Planning documents describe a different app, or were clearly written afterwards
- The README is an unchanged template, or its commands do not work
- Secrets, dependencies, build folders or large binary files are committed
- Tests fail or only test trivial things
- Much dead code, duplicate files or leftovers from rejected AI attempts
- AI documentation is general and cannot be linked to real changes

## Proposed timeline

| Dates | Application | Reflection report |
|---|---|---|
| 28–29 November | Tidy the repository, write the PRD | Start noting examples in the session logs |
| 30 November – 1 December | UX design and architecture | Keep noting examples |
| 2–3 December | Epics, stories and sprint plan; first story gives a runnable app, tests and README | Keep noting examples |
| 4–9 December | Build the core stories, one branch and review at a time; all core features done by 9 December | Keep noting examples |
| 10 December | First mock grading | Outline |
| 11–12 December | Fix the findings, including design and accessibility | Write the first draft |
| 13 December | Second mock grading from a clean clone | Finish the draft |
| 14 December | Final README, buffer and submission | Final edit and submission |
| 15 December | Deadline; no new work planned | Deadline |

## Mock grading

Use a fresh AI session as the examiner:

1. Read the brief, so it knows what was promised.
2. Clone the repository into an empty folder.
3. Install and start the app using only the README, and note every missing or unclear step.
4. Test the core flows, including wrong input, on different screen sizes.
5. Check the history, branches, pull requests, planning documents and saved prompts.
6. Run the tests and spot-check the code.
7. Grade each criterion A–F with a short reason.

Score: A = 5, B = 4, C = 3, D = 2, E = 1, F = 0. Multiply each by its weight and add them up. A ≥ 4.5, B ≥ 3.5, C ≥ 2.5, D ≥ 1.5, E ≥ 0.5, otherwise F. Fix weak criteria with high weight first.
