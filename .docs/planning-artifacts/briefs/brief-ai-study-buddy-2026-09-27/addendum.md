---
title: "Addendum: AI Study Buddy Product Brief"
created: 2026-09-27
updated: 2026-11-30
---

# Addendum: AI Study Buddy

Supporting detail for downstream documents (PRD, architecture). Not part of the pitch itself.

## Scope change (added 2026-11-28)

The research from "Competitive landscape" onwards was written on 2026-09-27, when the plan included multiplayer. After the lecturer's feedback of 2026-10-06, the scope was reduced to keep the project at most medium difficulty. Friends, multiplayer, duels, leaderboards, AI summaries, premium and payment, and native apps are **not** in scope. Observations below about multiplayer or a social layer are background research only. `brief.md` is authoritative.

## Input for the PRD (added 2026-11-30)

The target difficulty is easy to medium. When there is a choice, pick the simpler solution.

### Open for the PRD, UX and architecture

- **Short notes:** decide what happens when the notes have too little text for 10 flashcards, and set limits for file size and page count.
- **Page references:** a PDF reference is a page number. Decide what a reference looks like for text notes, for example a short quote.
- **Test mode:** decide how simple cards are made from the text, for example by hiding a key word in a sentence and using other words from the notes as wrong quiz options. The same input should give the same output, so it can be tested.
- **Interface language:** use one language for the website itself. Norwegian and English apply to the notes and the generated material.

### Rejected alternatives

- **Ready-made test content:** cannot give correct page references for a PDF the user chooses.
- **XP only for the first correct answer:** needs more rules and data, and no one competes for XP.
- **A third differentiator based on source references:** NotebookLM already gives citations.

## Competitive landscape (researched 2026-09-27)

Figures come from web research. Items marked (unverified) have weak sourcing and should be checked before they appear in front of investors.

| Product | From uploaded notes | Multiplayer / competitive | Platforms | Pricing | Traction |
|---|---|---|---|---|---|
| Quizlet | Magic Notes / Study Guides: outline, flashcards, practice tests; Course-Powered Quizlet (2025) | Quizlet Live, run by a teacher in class | Web, iOS, Android | Plus about $7.99/mo | 50M+ MAU; about $139M ARR (unverified) |
| Knowt | Flashcards, quizzes, summaries from notes, PDF, PPT, video; lecture notetaker | Live Mode (teacher-led) | Web, iOS, Android | Free-first | About 5M users |
| StudyFetch | Notes, flashcards, quizzes; Spark.E tutor | Arcade: solo or head-to-head, live leaderboards | Web, iOS, Android | Subscription | 6M+ students; $11.5M Series A (2025) |
| Gizmo | Adaptive quizzes with spaced repetition; lives and XP | Gizmo Live: real-time multiplayer via game code. Closest direct competitor | Web, iOS, Android | Free tier; paid about $155/yr | 13M users; $22M Series A (Apr 2026) |
| Google NotebookLM | Grounded summaries, audio overviews, flashcards and quizzes with citations | None | Web, iOS, Android | Free plus paid tiers | About 17M MAU (late 2025) |
| Anki | No native AI; standard for spaced repetition | None | Desktop, Android, iOS (paid) | Free / open source | 86% of US medical students |
| Kahoot! (Oslo) | Kahoot!+ Study: AI-generated kahoots, flashcards, tests from PDFs, URLs, handwritten notes | The benchmark for live competitive quizzes | Web, iOS, Android | From about $3.99/mo | 12B cumulative players; taken private for $1.7B (2023) |
| Wayground (formerly Quizizz) | AI generation for teachers | Live and asynchronous class games | Web, iOS, Android | Freemium for schools | 90% of US schools |
| Brainscape / Revisely / Mindgrasp | AI cards, quizzes, summaries | None | Varies | $9–20/mo | Not disclosed |
| StuderSmartere.no (Oslo) | Norwegian-language quizzes, flashcards, exam simulator from course material | Multiplayer quiz against classmates, XP | Web | Paid after 7-day trial | "10,000+ students in Norway" (self-reported) |
| Studocu (active in Norway) | AI quiz maker from notes, in Norwegian | None | Web and apps | Freemium | Large document library |

### White space observations

1. Multiplayer today is either run by a teacher (Kahoot, Quizlet Live, Wayground, Knowt) or set up by friends with a game code (Gizmo, StudyFetch). Nobody offers standing lobbies for a subject or course where classmates find each other without setup.
2. Norwegian-language support at university level is thin. Nobody is tied to Norwegian course codes (emnekoder), the exam structure, or kollokvie culture. StuderSmartere is the closest and is small.
3. The AI leaders (NotebookLM, Anki) have no social layer.
4. Trust in shared AI-generated questions is unsolved: nobody combines source citations, peer flagging and social play.
5. Kahoot is Norwegian and could move in fast, but it is teacher-first and aimed at K-12.

## Evidence base

- **Norway:** Studiebarometeret 2025 (about 28k students): over 90% have used AI, 80% use it in their studies, 73% use it to explain course material, only 21% feel they get enough AI training.
- **UK:** HEPI 2025: 92% of undergraduates use AI.
- **Testing effect:** Adesope et al. 2017. Practice tests beat re-studying by g=0.51 and beat no activity by g=0.93. The effect is stronger with a 1–6 day retention gap.
- **Gamification:** Sailer & Homner 2020: g=0.49 cognitive, 0.36 motivational, 0.25 behavioral. Competition combined with collaboration works especially well.
- **Market size (analyst estimates, low reliability):** AI tools for students about $3.56B (2025) rising to $15B (2035). Flashcard software about $1.32B (2025) rising to $2.83B (2033).

## Sources

- https://techcrunch.com/2026/04/15/ai-learning-app-gizmo-levels-up-with-13m-users-and-a-22m-investment/
- https://www.gizmo.ai/live/
- https://www.studyfetch.com/features/arcade
- https://quizlet.com/features/study-guides · https://quizlet.com/features/live
- https://knowt.com/
- https://workspaceupdates.googleblog.com/2025/09/flashcards-quizzes-reports-notebook-lm-google-education.html
- https://kahoot.com/kahoot-study/notes-to-flashcards/ · https://www.k12dive.com/news/kahoot-acquired-17-billion-deal/688424/
- https://thejournal.com/articles/2025/06/24/quizizz-rebrands-as-wayground-announces-new-ai-features.aspx
- https://studersmartere.no/ · https://www.studocu.com/no/quiz/new
- https://hkdir.no/rapporter-undersokelser-og-statistikk/les-rapporten/studiebarometeret-uh-2025/kunstig-intelligens
- https://www.nokut.no/nyheter/fire-av-fem-studenter-bruker-kunstig-intelligens-i-studiene/
- https://www.hepi.ac.uk/reports/student-generative-ai-survey-2025/
- https://journals.sagepub.com/doi/abs/10.3102/0034654316689306
- https://link.springer.com/article/10.1007/S10648-019-09498-W
- https://www.wiseguyreports.com/reports/ai-tools-for-students-market
- https://www.verifiedmarketresearch.com/product/flashcard-learning-software-market/
