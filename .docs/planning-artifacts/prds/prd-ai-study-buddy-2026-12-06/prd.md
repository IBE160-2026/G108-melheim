---
title: "PRD: AI Study Buddy"
status: final
created: 2026-12-06
updated: 2026-12-14
---

# PRD: AI Study Buddy

## 0. Document purpose

This PRD says what AI Study Buddy v1 must do. It is written for the group, the examiner and the next planning steps: UX, architecture, and epics and stories. It builds on these inputs and does not repeat them:

- [Product brief](../../briefs/brief-ai-study-buddy-2026-09-27/brief.md) and its [addendum](../../briefs/brief-ai-study-buddy-2026-09-27/addendum.md)
- [Lecturer's feedback on the brief](../../briefs/brief-ai-study-buddy-2026-09-27/tilbakemelding-product-brief.md), 2026-10-06, in Norwegian
- [Research: AI question generation and quality](../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md), recommendations P1–P11
- [Brainstorm: test mode without AI](../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md)
- [Examiner guide, part 1](../../../course/sensorveiledning-del1.md)

Section 4 groups the functional requirements (FR-1 to FR-29) by feature. Section 5 holds the requirements for the whole site (NFR-1 to NFR-12). Words defined in the Glossary (section 3) always have that meaning.

- Every FR and NFR has one priority next to its ID: Must, Should or Could (section 6.1).
- Requirements taken from the research or the brainstorm name their source, for example "(research P6)".
- Section 8 lists the open questions, and section 9 is the change log.
- Exact screen layout and wording belong to the UX step.
- Technical detail for the architecture step, rejected alternatives and how each input was used are in [addendum.md](addendum.md).

**Traceability.** Each story names the FR and NFR IDs it delivers. Test names or descriptions include those IDs, for example "FR-27: streak is 0 after a missed day". Each pull request names its story and the IDs. Manual tests, including the manual review of AI items (NFR-5), are logged with the ID, date and result in one file: `.docs/testing/manual-test-log.md`. Later changes to this PRD are listed in the change log (section 9).

## 1. Vision

Research shows that testing yourself works better than re-reading, but many students just re-read. Making flashcards and quiz questions by hand takes time, and when a student has ten free minutes, the phone wins.

AI Study Buddy is a website that turns a student's own notes into flashcards and short quizzes. Every question shows where in the notes it comes from, so the student can check it. Correct answers give XP, and practising every day builds a streak. Practice should feel like a short, rewarding game on the phone, within the limits in SM-C3. The site works in the browser on PC and mobile.

**The bet:** if the questions are made for them, take only a few minutes and give a visible reward, students will spend free minutes on their own course material instead of scrolling.

AI Study Buddy differs from other study tools in two ways (brief). It competes with the phone, not with other study tools, as the bet says. And it is **made for Norway first**: the interface is in Norwegian, and the notes can be in Bokmål, Nynorsk or English (FR-12, NFR-12).

Two principles shape v1:

- **The AI writes, the program checks.** The AI is useful but unreliable. The program checks every item, and the program, not the AI, finds the quote and the page number.
- **The site always works.** With no AI key, or when the AI fails, the site makes simple items from the notes by fixed rules. Anyone can run and test it without paying for AI.

## 2. Target users

The main users are students at Norwegian universities and university colleges who mostly use their phones (brief).

### 2.1 Jobs to be done

- Turn my own notes into practice questions without writing them myself.
- Use five to ten free minutes on the bus or between lectures for something better than scrolling.
- Feel more prepared and less stressed before the exam, and get a small reward for keeping going.
- Check quickly whether an AI-made question is right before I trust it.
- *Examiner:* run, use and test the project from the README alone, without an AI key.

### 2.2 Non-users in v1

- Teachers and classes. There are no teacher tools.
- Students with scanned or handwritten notes.
- Students who want to study with or against friends.
- Students who want a long-term repetition planner (spaced repetition).

### 2.3 Key user journeys

The journeys are based on the brief's bus example and the examiner guide, not on observed study sessions. The optional user check (SM-6) can confirm UJ-1 and UJ-2. These two journeys show the intended use. In v1, phones reach the site only over the same Wi-Fi as the computer that runs it (section 6.2).

**UJ-1. Sara turns a week of lecture notes into flashcards.**
Sara, a second-year nursing student, has 14 pages of lecture notes as a PDF and an exam in five weeks. Re-reading has not worked, and a classmate shares the link. On the phone, Sara signs up with a username and password and lands on an empty home page that says what to do first. Sara taps **Add notes**, reads the short privacy notice, uploads the PDF and sees that the study set is being made. After a short wait the study set opens: 15 items, labelled as made by AI and possibly wrong. In the first flashcard round Sara turns each flashcard, sees the answer, the quote and "page 6", and checks one quote against the PDF. When the last flashcard has been turned, the streak shows 1.
**Edge case:** Sara's next file is a scanned PDF. The site says the file has no selectable text and suggests exporting the notes to PDF from Word or Google Docs. Nothing is saved.
*Realized by FR-1, FR-5, FR-8, FR-9, FR-11, FR-13 to FR-15, FR-21, FR-22, FR-27 and FR-28.*

**UJ-2. Jonas keeps the streak going on the bus.**
Jonas, a first-year economics student, has ten minutes on the bus before a lecture and a streak of 6. Jonas is still logged in on the phone. The home page shows the streak and that today is not a counting day yet. Jonas picks last week's study set and starts the quiz: 12 quiz questions with three options each. After each answer the site shows right or wrong, the correct answer and the quote with its page number. One quiz question looks odd. The quote on page 4 shows that the question got the notes wrong, and the generation label reminds Jonas that AI-made items can contain errors. At the end: 9 of 12, 90 XP and a streak of 7.
**Edge case:** the bus arrives after question 8 and Jonas closes the browser. Nothing is saved, today is not a counting day yet, and the next quiz starts at question 1.
*Realized by FR-2, FR-11, FR-14 and FR-23 to FR-28.*

**UJ-3. Kari, an examiner, runs the site from the README.**
Kari examines IBE160 projects and has about 15 to 20 minutes to get each one running. Kari has no OpenRouter key. On a clean machine with the prerequisites the README lists, Kari copies `.env.example` to `.env` without changes. The key is empty there, so the site runs in test mode. Kari runs the one start command, which pulls and builds the Docker images on the first run and therefore needs network once, and logs in as the test user. The home page already has a sample study set labelled as made without AI. Kari uploads the Nynorsk sample PDF from the repo, opens the PDF next to the study set and finds each quote on the page the flashcard names. A quiz gives XP and updates the streak. The test command runs in containers and passes with no key and no network.
**Edge case:** a two-page sample PDF gives a study set with only a few items and a message that says why there are fewer than 10.
*Realized by FR-3, FR-11, FR-13, FR-14, FR-19 and NFR-1 to NFR-3.*

**UJ-4. Jonas's upload falls back to test mode.**
The site is set up with an OpenRouter key that has run out of credit. Jonas adds new notes. OpenRouter refuses the request. A second try cannot succeed, so the site makes the study set in test mode at once. Its generation label says that it was made without AI, because the AI service refused the request: no credit left. Jonas practises as normal. The server log records the fallback and the reason, so the developer notices.
*Realized by FR-14, FR-16 to FR-18 and FR-20.*

## 3. Glossary

- **Student** — a person with an account. Has zero or more study sets, a total XP and a streak.
- **Test user** — a student account that exists after setup, with the username and password given in the README.
- **Notes** — the text a student adds in one go: an uploaded PDF with selectable text, or pasted text. Text from a PDF is kept page by page.
- **Study set** — what the site makes from one set of notes: the notes, a name, a generation label and 1 to 15 items. Belongs to one student.
- **Item** — one fact from the notes as a question, one correct answer, two wrong options and a reference. Every item is shown both as a flashcard and as a quiz question.
- **Flashcard** — an item shown with the question on the front, and the correct answer and the reference on the back.
- **Quiz question** — an item shown as the question and three options: the correct answer and the two wrong options.
- **Reference** — where an item comes from: a quote, plus the page number when the notes are a PDF.
- **Quote** — text of at most 40 words from one page of the notes. It counts as found when it matches the page text after the normalisation in FR-11.
- **Page number** — the page of the PDF file that holds the quote. The first page of the file is page 1.
- **Flashcard round** — going through all flashcards of a study set once. Completed when the back of every flashcard has been shown.
- **Quiz** — answering all quiz questions of a study set once. Completed when every quiz question is answered.
- **XP** — points: 10 for each correct answer in a completed quiz.
- **Counting day** — a calendar day in Norwegian time on which the student completed at least one quiz or flashcard round.
- **Streak** — the number of counting days in a row, as defined in FR-27.
- **Home page** — the page a student sees after logging in: XP, streak and the list of study sets.
- **Study set page** — the page for one study set: its name, number of items and generation label, with buttons for a flashcard round and a quiz.
- **OpenRouter** — the AI service the site uses. It passes each request on to an AI provider, a company that runs the AI model.
- **AI mode** — making items by sending the notes text to an AI model through OpenRouter. Used when an API key is set, that is, when `OPENROUTER_API_KEY` in `.env` is not empty. The key is empty in `.env.example`.
- **Test mode** — making items from sentences in the notes by fixed rules, without AI and without network. Used when no API key is set, for the test user's sample study set, and on fallback.
- **Fallback** — AI mode failed, so the site makes the study set in test mode instead.
- **Checker** — the program step that checks every item from AI mode or test mode before it is saved.
- **Fake AI provider** — a stand-in for OpenRouter in the tests. It returns saved answers and never uses the network (NFR-3).
- **Generation label** — the text on a study set that says whether it was made in AI mode, in test mode or by fallback, and why.
- **Privacy notice** — the short text on the add-notes page about where the notes go.
- **Sample notes** — notes files in the repo, written for the project, used for tests, the manual review (NFR-5) and the test user's study set.

## 4. Features

### 4.1 Accounts and the test user

A student signs up with a username and a password and stays logged in on that browser. There is no email (addendum 2.5), password reset or login through other services (brief). A test user exists after setup, so nobody has to sign up to try the site.

#### FR-1 (Must): Sign up

A visitor can create an account with a username and a password. Realizes UJ-1.

- The username has 3 to 30 characters (letters, digits, `-` and `_`) and is unique, ignoring case. "Letters" means a–z and æ, ø, å in either case; other letters such as «é» or «ü» are refused, and surrounding spaces are removed. A username is used instead of an email, to store less personal data.
- The password has at least 8 characters and at most 72 bytes (the limit of bcrypt; æ, ø and å count as two).
- A taken username or invalid input gives a message next to the field, and the form keeps the username.
- After signing up, the student is logged in and sees the home page. (Built in two steps: Story 1.3 created the account; Story 1.4 added the log-in right after sign-up.)

#### FR-2 (Must): Log in and log out

A student can log in with username and password, and log out. Realizes UJ-2.

- A wrong username or password gives one message that does not say which of them was wrong.
- The student stays logged in on that browser until logging out, for at most 30 days.
- After logging out, no page with student data opens without logging in again.

#### FR-3 (Must): Test user

After the setup step in the README, a test user exists with the username and password given in the README. Realizes UJ-3.

- The test user has one study set, made at setup by test mode from a sample notes file, not written by hand (brainstorm). Its generation label says so (FR-14).
- Running setup again creates no second test user and no second sample study set.

#### FR-4 (Must): Own data only

A student can see and change only their own study sets, XP and streak.

- Opening the address of another student's study set gives "not found".
- A test with two students shows that each sees only their own study sets.

### 4.2 Adding notes

A student adds notes by uploading a PDF with selectable text or by pasting text. The add-notes page always shows the privacy notice for the current mode. Adding notes either creates a study set or fails with a clear message, and a failed attempt saves nothing. Realizes UJ-1 and UJ-3.

#### FR-5 (Must): Upload a PDF

A student can upload a PDF with selectable text of at most 30 pages (research P7) and 10 MB.

- A file over a limit is refused with a message that states the limit.
- The site keeps the text of each page with its page number, not the PDF file itself.
- **Should:** lines that repeat on most pages, such as headers and footers, and lines that are only a page number are removed from the text before it is stored. This applies in both modes.

#### FR-6 (Must): Paste text

A student can paste text of at most 15,000 words as notes.

- Empty text, or text over the limit, is refused with a message.
- Pasted text has no page numbers, so its references are quotes only.

#### FR-7 (Must): Name the study set

A student can type a name for the study set when adding notes.

- If the name is left empty, it becomes the PDF file name without `.pdf`, or the first five words of the pasted text.
- The name has at most 80 characters; a longer name is refused with a message (NFR-11). Decided in the UX step (2026-12-14), so that "very long names" in NFR-11 has a limit that can be tested.

#### FR-8 (Must): Privacy notice

The add-notes page shows a short privacy notice above the upload button. The notice matches the current mode. (research P10) Realizes UJ-1.

- In AI mode it says that the notes text is sent to OpenRouter in the USA, outside the EEA, and on to an AI provider. It says that on every request the site asks them to keep no data and not to train on it. It also says that some providers may still keep the text for a limited time to detect abuse, so the site cannot guarantee this (NFR-6). It asks the student not to add sensitive personal data, other people's personal data, or material they do not have the right to share.
- In test mode it says that the notes are not sent to any AI service.

#### FR-9 (Must): Clear upload errors

When notes cannot be used, the student gets a message that says what is wrong and what to do, and nothing is saved. (brainstorm) Realizes UJ-1.

- Each case has its own message and its own test: not a PDF; a PDF without selectable text, for example a scanned one; a damaged PDF; a password-protected PDF; over the size or page limit; empty or too long pasted text; notes from which no item can be made.
- No case shows a crash page or technical error text.

### 4.3 Study sets and items

Each time a student adds notes, the site makes one study set with up to 15 items. Each item is one fact from the notes as a question with one correct answer, two wrong options and a reference. The same item is used as a flashcard and as a quiz question, so the quiz tests what the flashcards practised.

#### FR-10 (Must): Items

Every study set holds 1 to 15 items. Every item has a question, one correct answer, two wrong options and a reference.

- Every quiz question has exactly three options (research P5). The item marks exactly one of them as correct, and no two options are the same, ignoring case and surrounding spaces. The manual review checks that only one option is really right (NFR-5).
- No two items in a study set have the same question.
- The program, not the AI, shuffles the options with a fixed seed for each study set. The order is the same each time the quiz is taken, so tests can repeat it.
- Items follow simple item-writing rules (research section 4): one fact per item; wrong options that are plausible and of the same kind as the correct answer; no "all of the above" or "none of the above"; and no trick or negative questions. AI mode asks the AI to follow them (addendum 1.1), and the manual review checks them (NFR-5).

#### FR-11 (Must): References

Every item has a reference the student can check: a quote from the notes, plus the page number when the notes are a PDF. (research P6) Realizes UJ-1, UJ-2 and UJ-3.

- The quote has at most 40 words and must be found in the notes. Found means that it matches the page text after the normalisation in addendum 1.2, so harmless differences, such as spaces, line breaks, hyphenation and quote styles, do not count.
- The quote the student sees is the matching text from the notes.
- The program finds the quote in the notes and sets the page number. A page number from the AI is never used.
- An item whose quote is not found within one page of the notes is never saved or shown. Pasted text counts as one page.
- Page numbers count the first page of the PDF file as page 1, even if the document prints other numbers on its pages.

#### FR-12 (Must): Language of items

Items are in the language of the notes. (research P9)

- Bokmål notes give Bokmål items, and English notes give English items.
- Nynorsk notes are supported and tested. In AI mode, Nynorsk output is best effort: no study has measured AI-made questions in Norwegian, and in a 2025 benchmark of open models, results were generally weaker in Nynorsk than in Bokmål (research section 4).
- Test mode keeps the language of the notes, because its items reuse sentences from the notes.
- The manual review (NFR-5) checks the language of every reviewed AI item. There is no automatic language check (addendum 2.14).
- The add-notes page has an optional choice of the notes' language: Bokmål (default), Nynorsk or English. It is stored with the study set and marks the item text with that language, so screen readers read it with the right voice (WCAG 3.1.2, NFR-9). In AI mode it is also passed on as the language to write in. Decided in the UX step (2026-12-14), because the site has no language detection and the page itself is in Bokmål.

#### FR-13 (Must): Number of items

In test mode, notes with at least 800 words of running text (full sentences, not bullet lists) give at least 10 items. The number is checked with the sample notes (OQ-5).

- Every sample notes file with at least 800 words of running text gives at least 10 items in test mode (automated test).
- In AI mode, the site asks the AI for up to 15 items. If only 1 to 9 pass the checker, the site keeps them and tells the student how many were made and why (FR-18).
- With less text, the study set is made with as many items as possible, and the student is told how many were made and why.
- If no item can be made, adding the notes fails (FR-9).

#### FR-14 (Must): Generation label

Every study set shows how it was made: in the list on the home page, on its study set page and at the top of every flashcard round and quiz. (research P8) Realizes UJ-1 to UJ-4.

- AI mode: "Made by AI. It can contain errors, so check the quote."
- Made without AI: the label says so and names the cause:
  - no AI key is set (test mode)
  - the AI service refused the request, for example because the key has no credit left
  - the AI service gave no answer in time
  - the AI gave no usable items
  - sample notes, made at setup for the test user (FR-3)
- The exact Norwegian wording is decided in the UX step.

#### FR-15 (Must): Making a study set

While a study set is being made, the student sees that the work is in progress. Realizes UJ-1.

- When the study set is ready, its study set page opens.
- If the student leaves or reloads the page during the wait, the server still finishes the study set, and it appears on the home page when it is ready.
- A study set appears on the home page only when it is complete. A half-made study set is never shown.
- Reloading or clicking the button again during the wait never makes a second study set.
- Every check in FR-9, including a quick test-mode dry run that proves at least one item can be made, runs before the making screen opens, and its errors show on the add-notes page. Making a study set then always ends in a study set, from AI mode or by fallback. Decided in the UX step (2026-12-14), because a student who has left the making screen would otherwise never see the error.

### 4.4 AI mode, test mode and fallback

The site has two ways to make items behind the same interface: AI mode when an OpenRouter API key is set, and test mode when it is not. Both go through the same checker. If AI mode fails, the site falls back to test mode and says so. The site therefore keeps working when the AI model is down or the key has no credit left. Realizes UJ-3 and UJ-4.

#### FR-16 (Must): AI mode setup

When an OpenRouter API key is set in `.env`, the site makes study sets in AI mode with the model named in `.env`. (research P1)

- The model is a setting, so changing it needs no code change.
- The default model in `.env.example` is a low-cost paid model that has a zero-data-retention endpoint and supports structured output. The model is `openai/gpt-6-luna` (OQ-2, decided 2026-12-14).
- Every request asks for structured output in the site's fixed format, and only providers that follow it may answer (research P3, addendum 1.1).
- **Could:** a backup model can be set. It is used for the second try in FR-18.
- The README explains how to create an OpenRouter key, how to add a small amount of credit, and where to put the key. It tells the reader to leave OpenRouter's account settings for prompt logging and training turned off. It says plainly that the site uses test mode when there is no key, or when the key has no credit (fallback, FR-18), so AI mode needs credit.
- The README shows screenshots of a study set made in AI mode and one made in test mode, so a reader without credit can see what AI mode gives. It also says what test mode cannot do (addendum 1.3).
- The API key is used only on the server. It never reaches the browser and is never written to a log.

#### FR-17 (Must): Shared checker

Every item from AI mode or test mode goes through the same checker before it is saved. (research P4, brainstorm)

- The checker removes every item that breaks FR-11, that does not have three different options with exactly one marked correct, or that repeats a question (FR-10). It then shuffles the options with the study set's fixed seed (FR-10).
- An AI answer that cannot be read gives zero items, not a crash.
- Tests feed the checker broken answers from a fake AI provider: invalid JSON, missing fields, the wrong number of options, two correct options, a quote that is not in the notes, a quote that spans two pages, an empty answer, an error message inside a normal answer, and a refusal.

#### FR-18 (Must): Fallback to test mode

If AI mode fails, the site makes the study set in test mode and says why. Realizes UJ-4.

- AI mode fails when OpenRouter answers with an error (for example a rate limit, a key with no credit left, or no provider that meets the privacy settings in NFR-6), when there is no usable answer within 90 seconds in total, or when no item passes the checker.
- Before falling back, the site tries once more, with the backup model if one is set, when the error might pass on a second try (a time-out, a rate limit or a server error) and there is time left within the 90 seconds.
- When OpenRouter refuses the key (an invalid key or no credit left), the site falls back at once, without a second try.
- If AI mode gives 1 to 9 items that pass the checker, the site keeps them and tells the student how many were made and why (FR-13). It does not fall back.
- A fallback is never silent: the generation label says that the study set was made without AI and names the cause (FR-14).
- Every fallback is written to the server log with the time, the reason and the model, but without the notes text or the key.

#### FR-19 (Must): Test mode

When no API key is set, the site makes study sets in test mode, with no network calls. (brainstorm) Realizes UJ-3.

- Each item comes from one sentence in the notes. The question is the sentence with the answer word blanked wherever it appears in that sentence, and the correct answer is that word. The quote is the whole sentence.
- Only full sentences of normal length are used, and a sentence never spans two pages. Sentences that point back (such as those that start with "Dette" or "This"), links and reference lines are skipped.
- The answer word is never a stopword (a common small word) and never the first word of the sentence. Numbers and names are chosen first, and each word is the answer at most once per study set.
- The two wrong options are other words from the same notes, of the same kind as the answer (number, name or other word) and of similar length, and they are not in the sentence. A sentence without two such words gives no item.
- The same notes always give the same study set (same items, order and options), so tests can compare against saved expected output.
- **Should:** when more sentences qualify than are needed, they are taken from across the pages.
- Addendum 1.3 has the detailed rules and their starting values. The test-mode story fixes the values and records them. From then on, the saved expected output (NFR-4) is the acceptance test.

#### FR-20 (Must): Same experience in both modes

Items from AI mode and test mode look and work the same in flashcard rounds and quizzes. Only the generation label differs. (brainstorm)

- A test runs a study set from the fake AI provider and one from test mode through the same flashcard round and quiz.

### 4.5 Flashcards

#### FR-21 (Must): Flashcard round

A student can start a flashcard round on a study set and see one flashcard at a time. Realizes UJ-1.

- The front shows the question. Tapping, clicking, Enter or Space shows the back: the correct answer and the reference.
- The round shows progress, for example "3 of 12".
- **Next** appears only after the back has been shown. There is no skipping, so every round that reaches the end is complete.
- Flashcards come in the order of the study set.

#### FR-22 (Must): Completing a flashcard round

A flashcard round is completed when the back of every flashcard in the study set has been shown. Realizes UJ-1.

- A completed flashcard round makes today a counting day (FR-26) and gives no XP.
- The end screen shows the streak.
- A flashcard round left before the end saves nothing.

### 4.6 Quiz

#### FR-23 (Must): Taking a quiz

A student can take a quiz on a study set: every quiz question once, one at a time. Realizes UJ-2.

- After the student picks an option, the site shows whether it was right, in text and not by colour alone, together with the correct answer and the reference.
- The answer cannot be changed once picked.
- The quiz shows progress, for example "5 of 12".
- A quiz left before the last quiz question saves nothing: no XP and no counting day. The next quiz starts at question 1.

#### FR-24 (Must): Quiz result

After the last quiz question, the student sees the score (for example "9 of 12"), the XP earned and the current streak. Realizes UJ-2.

- XP earned is 10 times the number of correct answers.
- A quiz can be taken again any number of times, and correct answers give XP every time (brief), with one limit (decided in Story 3.3): per study set per Oslo day, only the first 3 completed quizzes earn XP. The 4th and later keep their score but give 0 XP, and the end screen says so. This stops XP farming by repeating one quiz; the next Oslo day starts again.

### 4.7 XP and streak

#### FR-25 (Must): XP

A student earns 10 XP for each correct answer in a completed quiz, 0 XP for a wrong answer and no XP for flashcard rounds. Realizes UJ-2.

- XP is added when the quiz is completed, so an unfinished quiz needs no saving.
- Total XP is the sum of XP from all completed quizzes.
- Quizzes over the daily limit per set (FR-24) are completed quizzes with 0 XP.

#### FR-26 (Must): Counting days

A day is a counting day when the student completes at least one quiz or flashcard round that day. Days are calendar days in Norwegian time (Europe/Oslo, including summer time).

- A quiz or flashcard round counts on the day it is completed, not the day it was started.

#### FR-27 (Must): Streak

The streak is the number of counting days in a row, ending today if today is a counting day, and otherwise ending yesterday. If neither today nor yesterday is a counting day, the streak is 0. Realizes UJ-1 and UJ-2.

- The streak goes up by at most 1 per day.
- These examples are test cases (Norwegian time):

| Counting days | Time of check | Streak |
|---|---|---|
| Mon, Tue | Tue 21:00 | 2 |
| Mon, Tue | Wed 08:00, nothing done yet | 2 (Wednesday can still count) |
| Mon, Tue | Thu 08:00 | 0 (all of Wednesday passed) |
| Mon, Tue, Thu | Thu 21:00 | 1 |
| Mon, with two quizzes | Mon 22:00 | 1 |
| Quiz completed Mon 23:59 | Tue 00:01 | 1 (the quiz counts for Monday) |

### 4.8 Home page and study sets

The site has eight screens: sign up, log in, home page, add notes, making a study set, study set page, flashcard round, and quiz. The flashcard round and the quiz each end with an end screen. Layout and navigation are decided in the UX step.

#### FR-28 (Must): Home page

After logging in, the student sees the home page: total XP, the current streak, whether today is already a counting day, and the list of study sets. Realizes UJ-1 and UJ-2.

- Each study set in the list shows its name, date, number of items and generation label, with buttons for a flashcard round and a quiz. The newest study set comes first.
- A student with no study sets sees a short explanation of the first step and the **Add notes** button.
- **Should:** on wide screens (desktop), the home page also shows the last seven days, marking each counting day. It is display only and uses the counting days the site already stores (FR-26). Added in the UX step (2026-12-14) because it makes the streak easier to read and costs little to build.

#### FR-29 (Must): Delete a study set

A student can delete a study set after confirming. (research P10)

- The notes text and the items of the study set are removed from the database, which a test checks.
- XP and past counting days do not change, so neither does the streak. The same test checks this.

## 5. Requirements for the whole site

#### NFR-1 (Must): Runs from the README without an AI key

A person new to the project can start the site, log in as the test user and complete a quiz by following only the README on a clean machine. No AI key, paid account or help from the group is needed. (examiner criterion 6)

- The prerequisites are Docker Desktop (with Docker Compose v2.24 or newer) and git. Node.js, Python and a database do not need to be installed on the machine itself. No paid service and no cloud account are needed.
- One command, `docker compose up --build`, starts the site in test mode, with no AI key.
- The README gives: what the site does, prerequisites with versions, including the Docker version, exact commands to copy for setup, start and tests, how to view the logs (`docker compose logs`), how to reset the data (`docker compose down -v`), how to find the computer's LAN IP address to open the site on a phone, the test user's login, how to add an optional OpenRouter key and credit (FR-16), screenshots of both modes (FR-16), the Should and Could items not built (section 6.1), the folder structure, and links to the planning documents in `.docs/`, the session logs in `.logs/` and the manual test log (section 0).
- After the Docker images are pulled and built on the first run, the site and the tests work in test mode without network access.
- A dry run checks this before submission (SM-2).
- *Changed 2026-12-14:* this requirement first said "no Docker, no separate database server". In the architecture step Steffen chose Docker Compose with a PostgreSQL database server instead, because he wants a real database server and the same Docker setup as his preferred stack (`.docs/planning-artifacts/architecture/technology.md`). The examiner still needs no AI key, and one command starts everything (architecture AD-1).

#### NFR-2 (Must): Settings and secrets

- All settings are in `.env`, which is listed in `.gitignore`. `.env.example` lists every setting. `OPENROUTER_API_KEY` is empty there, and a comment and the README show what a key looks like.
- No real API key or password, and no `.env` file, is in the repo or its history. The test user's password in the README is made up for local testing.
- The database lives in a Docker volume and the logs go to the console, so neither is committed. README images and sample files are kept small.
- With an empty or missing key, the site starts in test mode without an error.
- The README recommends a credit limit on the key, because the default model is paid. (research P7) The limit is $5 (the spend cap of the whole project, OQ-2).

#### NFR-3 (Must): Automated tests without key or network

All automated tests run with one command from the README, without an API key and without network access. Tests never call OpenRouter. (examiner criterion 3)

- A fake AI provider takes OpenRouter's place. For normal answers it replays real OpenRouter responses that were recorded once from the sample notes and stored without the key. The broken answers in FR-17 are written by hand.
- The test setup empties the key and blocks the network, so a real call fails the test. Time limits are tested with a fake clock.
- The tests cover at least:
  - copying `.env.example` to `.env` unchanged starts the site in test mode, with no network calls (NFR-2)
  - the checker with broken AI answers, and the seeded shuffle of the options (FR-10, FR-17)
  - fallback, including the 90-second limit and the label for each cause (FR-14, FR-18)
  - test mode giving the same output twice, and matching the saved expected output for each sample notes file (FR-19)
  - sentence splitting in awkward cases, such as abbreviations, decimals and initials (FR-19)
  - removing header, footer and page-number lines (FR-5)
  - every quote found on the page it names (FR-11)
  - every upload error (FR-9)
  - XP and streak, including midnight and the summer-time change days (FR-25 to FR-27)
  - own data only (FR-4)
- A person reads the saved expected test-mode output (the golden files) once before it is committed.
- All tests pass before a pull request is merged.

#### NFR-4 (Must): Sample notes

A folder in the repo holds sample notes written for the project. Each notes file comes with its saved expected test-mode output, and each problem file with the message it should give. Files used in the manual review also list their expected key points. (research P11, brainstorm)

- At least one PDF and one text file (used as pasted text) each in Bokmål, Nynorsk and English.
- At least one problem file each: a scanned PDF, a password-protected PDF, a damaged PDF and notes that are too short.

#### NFR-5 (Must): Manual review of AI items

Before submission, and after each change of the AI model, at least 30 AI items made from the sample notes are reviewed by hand. (research P11)

- Each item passes or fails on five checks:
  - the correct answer is right
  - only one option is right
  - the quote supports the answer
  - the item is in the language of the notes
  - the item follows the item-writing rules in FR-10
- Each review is recorded in the manual test log (section 0), which the README links: the date, the model, the version of the instructions to the AI, the result of each check and what was changed because of it.
- No AI decides the result alone.

#### NFR-6 (Must): Privacy

(research P10)

- The site stores only the username, the hashed password, the study sets (name, date, generation label, notes text and items), completed quizzes and flashcard rounds, and XP. It stores no email and no original files.
- Only the notes text is sent to the AI, never the file or the username.
- The privacy notice (FR-8) and deleting study sets (FR-29) give the student control over the notes.
- The project is developed and tested only with own or made-up notes, and the README says so.
- Every AI request asks the provider to keep no data and not to use the text for training (zero data retention and no data collection). If the configured model cannot meet this, the request fails and the site falls back to test mode (FR-18). The site never loosens these settings by itself. (research P3)

#### NFR-7 (Must): Security

- Passwords are stored only as salted hashes made with a standard password-hashing method.
- Login sessions use cookies that page scripts cannot read.
- Every page and action checks that the data belongs to the logged-in student (FR-4).
- Upload limits (FR-5, FR-6) are checked on the server.
- Notes text and AI output are always shown as plain text, never as HTML.
- The server works out the score and XP from the submitted answers and never trusts a result sent by the browser.
- Messages shown to the student never contain error traces, file paths or keys.

#### NFR-8 (Must): Screens and browsers

- The site works in one current desktop browser and one current phone browser, for example Chrome on a laptop and Safari on an iPhone.
- **Should:** it also works in current versions of Chrome, Safari, Firefox and Edge on desktop and phone.
- Every screen works from 360 px wide (phone) to desktop without sideways scrolling, with touch, mouse and keyboard.
- For phone checks, the site runs on a computer and is opened from a phone on the same Wi-Fi, as the README explains (section 6.2).

#### NFR-9 (Must): Accessibility

The site is based on the basic WCAG 2.1 AA requirements that apply to its screens. (examiner criterion 4)

- UJ-1, UJ-2 and UJ-3 can be done with the keyboard alone, with a visible focus marker.
- Text contrast is at least 4.5:1. Right, wrong and labels are never shown by colour alone.
- Every form field has a visible label, and every error message is tied to its field.
- Images and buttons that show only an icon have a text alternative.
- The page language is set to Norwegian Bokmål.
- Feedback that appears without a new page, such as right or wrong, progress and error messages, is read out by screen readers.
- Pages work at 200% zoom, and touch targets are at least 44 × 44 px (the group's own choice, stricter than AA).
- An automated accessibility checker and a manual keyboard test check this.

#### NFR-10 (Should): Speed

- In test mode, a study set from a 30-page PDF is ready within 10 seconds on a normal laptop.
- Other pages and actions respond within 1 second when the site runs locally.
- In AI mode, the student waits at most 90 seconds before the study set is ready or the site falls back (FR-18).

#### NFR-11 (Must): Stability

Wrong input and repeated actions never show a crash page. (examiner criterion 2)

- Covered cases: double clicks, reload or the back button during a quiz or flashcard round, empty forms, very long names, and addresses that do not exist.
- Every case gives a message and a way back to the home page.
- Closing a flashcard round or quiz with its close button first asks the student to confirm, because nothing is saved (FR-22, FR-23). Decided in the UX step (2026-12-14), so a round is not lost by one mistaken tap.
- Reloading a flashcard or quiz end screen opens the study set page instead of starting a new round, and gives no XP or counting day again. Decided in the UX step (2026-12-14), because the result is already saved when the end screen shows.

#### NFR-12 (Must): Interface language

The whole interface is in Norwegian Bokmål, in short and plain sentences. Items keep the language of the notes (FR-12).

## 6. Scope

v1 is kept at easy-to-medium difficulty. When two solutions meet a requirement, choose the simpler one. (brief addendum) One exception is made on purpose: Docker Compose with a PostgreSQL server is used instead of a local database file. Steffen chose it in the architecture step, because he wants a real database server and Docker like his preferred stack, and one command still starts the site (NFR-1).

### 6.1 In scope for v1

**Must** means that a requirement is needed for UJ-1 to UJ-3, for the examiner's run from the README, or for the tests. **Should** improves quality, but the site works without it, and **Could** is nice to have. Every FR and NFR has one of these priorities next to its ID, and a bullet marked Should or Could has that lower priority within its requirement. Should and Could items not built in v1 are listed in the README with a reason.

- Accounts with username and password, and a ready-made test user
- Adding notes: a PDF with selectable text (at most 30 pages) or pasted text
- Study sets with up to 15 items, each with a checked reference
- AI mode through OpenRouter, test mode, and fallback from AI mode to test mode
- Flashcard rounds and quizzes
- XP, counting days and streak
- Home page and deleting study sets
- One website for PC and mobile

### 6.2 Out of scope for v1

- **Friends, duels, leaderboards and multiplayer:** removed after the lecturer's feedback (2026-10-06), because they were too much for one semester.
- **Premium and payment, AI summaries, native apps, teacher tools and Canvas:** excluded by the brief.
- **Password reset, email verification, login through other services and deleting the account:** keeps accounts simple. Deleting study sets already removes the notes.
- **Scanned or handwritten notes:** would need text recognition. The site explains the problem instead (FR-9).
- **Editing, deleting or reporting single items:** the brief excludes editing, and the quote lets the student judge an item. Research P8 suggested considering deletion. v1 keeps to deleting whole study sets.
- **Uploading .txt or Word files:** pasting covers text, and Word and Google Docs can export to PDF.
- **Spaced repetition and rating your own flashcard answers:** outside the brief.
- **Two-column PDF layouts, notes in mixed languages and renaming a study set:** accepted limits for v1.
- **Public hosting:** v1 runs locally only, because of the open privacy points (OQ-3), the cost of the paid key and the effort. Phone checks reach the site over the same Wi-Fi (NFR-8).

### 6.3 Non-goals

- AI Study Buddy is not social. No other student is visible anywhere on the site.
- It does not replace the course material. Every item points back to the notes and adds nothing beyond them.
- It is not an AI tutor or chat.
- It does not promise that AI-made items are correct. It labels them and shows the source instead.
- XP and the streak reward practice. They are not a measure of learning.

## 7. Success metrics

The v1 metrics check that the site works as specified. They do not test the bet in section 1.

**Primary**

- **SM-1: The brief's success criteria pass.** Every criterion under "Success Criteria" in the brief has at least one automated test or written manual test, and all of them pass at the submission commit. A criterion that the PRD narrows (addendum section 3) is tested in its narrowed form, for example "at least 10 flashcards" through FR-13. Validates FR-5, FR-6, FR-10 to FR-13, FR-19, FR-21 to FR-27, NFR-1 and NFR-8.
- **SM-2: The README works for a newcomer.** A classmate who has not worked on the project completes UJ-3 from the README alone, in at most 15 minutes and without help. The 15 minutes include the first pull and build of the Docker images. Validates NFR-1, NFR-2 and FR-3.
- **SM-3: AI items are good enough.** In the manual review (NFR-5) of at least 30 items, at least 80% pass all five checks. The review record is in the repo and linked from the README. Validates FR-10 to FR-12 and FR-17.

**Secondary**

- **SM-4: References are right.** 100% of saved items have their quote on the page they name, checked automatically over all sample notes. Validates FR-11.
- **SM-5: Works on a phone and with a keyboard.** UJ-1 and the quiz in UJ-2 are completed on a 360 px wide screen and with the keyboard alone, and the results are recorded in the manual test log. Validates NFR-8 and NFR-9.
- **SM-6 (optional): Real students understand it.** Three fellow students complete UJ-1 and the quiz in UJ-2 on their own phones, over the same Wi-Fi and with the sample notes, without help. What confused them goes into the UX document.

**Counter-metrics (do not optimise)**

- **SM-C1: Items per study set.** More items is not the goal. Do not loosen the checker or the quote rule to reach 10 or 15 items. Counterbalances FR-13.
- **SM-C2: Fallback rate.** Fallback keeps the site running but hides AI problems. A study set made by fallback never counts as an AI success in SM-3, and the fallback log (FR-18) is checked after every AI test. Counterbalances SM-3.
- **SM-C3: Time spent on the site.** Longer sessions are not the goal. The site succeeds when free minutes become study time. Quizzes stay at 15 quiz questions or fewer, and no extra XP rules are added to drive use. Counterbalances FR-25 to FR-27.

## 8. Open questions

1. **OQ-1: Free model, or paid model with zero data retention?** Decided: a low-cost paid model with zero data retention, see FR-16.
2. **OQ-2: Which model, and how often does it misquote?** Decided 2026-12-14 (epics step): `openai/gpt-6-luna`, the cheapest model with the most stable price on the research shortlist (about $0.003–0.011 for a 30-page set). If OpenRouter does not offer it with a zero-retention endpoint and structured output when the AI-mode story is built, the cheapest shortlist model that does is used, and the reason is logged. Steffen set a cost cap: first at most 50 NOK, changed on 2026-12-16 (Story 4.1) to a credit limit of $5 on the key for the whole project, including testing, because he set the limit on the key to $5. So there is no comparison of several models. Story 4.1 checked that OpenRouter serves `openai/gpt-6-luna` under the fixed privacy settings: the three recording calls cost about $0.002 in all. Misquotes and cost are logged when the chosen model is checked on the sample notes (Story 4.3).
3. **OQ-3: Legal points.** Does OpenRouter's data processing agreement cover a student? Is OpenRouter on the EU–US Data Privacy Framework list? Does GDPR's household exemption cover a course project? What are the school's rules for uploading lecture material to AI services? Until these are answered, only own or made-up notes are used (NFR-6). This does not block building.
4. **OQ-4: How well does PDF text extraction work on real lecture PDFs?** Answered 2026-12-15 for the project's own sample PDFs only (Story 2.4); real lecture slides are still to be tried by Steffen. pypdf 7.4.0 (AD-4) reads the project's own sample PDFs well (text order, split words, headers and page numbers removed, every quote found on its page; see `.docs/testing/manual-test-log.md`). Extraction adds or drops spaces inside lines on some PDFs, so the checker also tries the quote with spaces ignored on PDF pages. No real lecture PDFs were used (NFR-4); a test on a real one is a manual row for Steffen.
5. **OQ-5: Is 800 words of running text the right promise for 10 items?** Decided 2026-12-15 (Story 2.2): yes. The three sample notes (Bokmål 1 151 words, Nynorsk 903, English 1 105) each give at least 10 checked items in test mode (15 kept), checked by `backend/tests/test_sample_notes.py`. FR-13 and the «Minst 800 ord» copy stay as they are.

## 9. Change log

- 2026-12-11: first final version.
- 2026-12-14: FR-28 gets a Should for a seven-day strip on the desktop home page, chosen in the UX step (concept B, Lommearkade).
- 2026-12-14: rules added from the UX step, each with its reason: an 80-character name limit (FR-7), all FR-9 checks before the making screen (FR-15), and a leave-round dialog and end-screen reload behaviour (NFR-11).
- 2026-12-14: FR-12 gets an optional language choice on the add-notes page, so item text is marked with the notes' language (WCAG 3.1.2).
- 2026-12-14: NFR-1 changed from "no Docker, no separate database server" to Docker Compose with PostgreSQL, chosen by Steffen in the architecture step. UJ-3, NFR-2, section 6 and SM-2 updated to match.
- 2026-12-15: FR-1 says which letters a username may use (a–z, æ, ø, å), as built in Story 1.3 and set in the epics (readiness finding N1). The rule is narrower than "letters", so names such as «René» are refused; the reason is one simple, testable rule that matches the hint text.
- 2026-12-15: FR-1 states the 72-byte password limit that the architecture already set (AD-11, bcrypt), found in the Story 1.3 code review, and notes that log-in after sign-up arrives in Story 1.4.
- 2026-12-15: FR-1 note updated: Story 1.4 built the log-in right after sign-up. FR-2 is unchanged.
