---
title: "PRD: AI Study Buddy"
status: draft
created: 2026-12-06
updated: 2026-12-06
---

# PRD: AI Study Buddy

## 0. Document purpose

This PRD says what AI Study Buddy v1 must do. It is written for the group, the examiner and the next planning steps: UX, architecture, and epics and stories. It builds on these inputs and does not repeat them:

- [Product brief](../../briefs/brief-ai-study-buddy-2026-09-27/brief.md) and its [addendum](../../briefs/brief-ai-study-buddy-2026-09-27/addendum.md)
- [Research: AI question generation and quality](../../research/technical-ai-question-generation-and-quality-2026-11-30/research.md), recommendations P1–P11
- [Brainstorm: test mode without AI](../../../brainstorming/brainstorm-test-mode-question-generation-2026-12-03/brainstorm-intent.md)
- [Examiner guide, part 1](../../../course/sensorveiledning-del1.md)

Section 4 groups the functional requirements (FR-1 to FR-29) by feature. Section 5 holds the requirements for the whole site (NFR-1 to NFR-12). Words defined in the Glossary (section 3) always have that meaning.

- Requirements taken from the research or the brainstorm name their source, for example "(research P6)".
- `[ASSUMPTION: …]` marks a choice made in this draft that Steffen has not confirmed yet. Section 9 lists them all.
- Exact screen layout and wording belong to the UX step.
- Technical detail for the architecture step, rejected alternatives and how each input was used are in [addendum.md](addendum.md).

## 1. Vision

Students know that testing themselves works better than re-reading. But making flashcards and quiz questions by hand takes time, and when a student has ten free minutes, the phone wins.

AI Study Buddy is a website that turns a student's own notes into flashcards and short quizzes. Every question shows where in the notes it comes from, so the student can check it. Correct answers give XP, and practising every day builds a streak. The site works in the browser on PC and mobile.

**The bet:** if the questions are made for them, take only a few minutes and give a visible reward, students will spend free minutes on their own course material instead of scrolling.

Two principles shape v1:

- **The AI writes, the program checks.** The AI is useful but unreliable. The program checks every item, and the program, not the AI, finds the quote and the page number.
- **The site always works.** With no AI key, or when the AI fails, the site makes simple items from the notes by fixed rules. Anyone can run and test it without paying for AI.

## 2. Target users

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

[ASSUMPTION: the journeys are drafted from the brief's bus example and the examiner guide, not from real sessions. Confirm or replace them in the coaching pass.]

**UJ-1. Sara turns a week of lecture notes into flashcards.**
Sara, a second-year nursing student, has 14 pages of lecture notes as a PDF and an exam in five weeks. Re-reading has not worked, and a classmate shares the link. On the phone, Sara signs up with a username and password and lands on an empty home page that says what to do first. Sara taps **Add notes**, reads the short privacy notice, uploads the PDF and sees that the study set is being made. After a short wait the study set opens: 15 items, labelled as made by AI and possibly wrong. In the first flashcard round Sara turns each flashcard, sees the answer, the quote and "page 6", and checks one quote against the PDF. When the last flashcard has been turned, the streak shows 1.
**Edge case:** Sara's next file is a scanned PDF. The site says it has no selectable text and suggests exporting the notes to PDF from Word or Google Docs. Nothing is saved.
*Realized by FR-1, FR-5, FR-8, FR-9, FR-13 to FR-15, FR-21, FR-22 and FR-27.*

**UJ-2. Jonas keeps the streak going on the bus.**
Jonas, a first-year economics student, has ten minutes on the bus before a lecture and a streak of 6. Jonas is still logged in on the phone. The home page shows the streak and that today is not a counting day yet. Jonas picks last week's study set and starts the quiz: 12 quiz questions with three options each. After each answer the site shows right or wrong, the correct answer and the quote with its page number. One quiz question looks odd. The quote on page 4 shows that the question got the notes wrong, and the generation label reminds Jonas that AI-made items can contain errors. At the end: 9 of 12, 90 XP and a streak of 7.
**Edge case:** the bus arrives after question 8 and Jonas closes the browser. Nothing is saved, today is not a counting day yet, and the next quiz starts at question 1.
*Realized by FR-2, FR-14 and FR-23 to FR-28.*

**UJ-3. Kari, an examiner, runs the site from the README.**
Kari examines IBE160 projects and has about 15 to 20 minutes to get each one running. Kari has no OpenRouter key. On a clean machine with the prerequisites the README lists, Kari copies `.env.example` to `.env`, runs the setup and start commands and logs in as the test user. The home page already has a sample study set labelled as made without AI. Kari uploads the Nynorsk sample PDF from the repo, opens the PDF next to the study set and finds each quote on the page the flashcard names. A quiz gives XP and updates the streak. The test command passes with no key and no network.
**Edge case:** a two-page sample PDF gives a study set with only a few items and a message that says why there are fewer than 10.
*Realized by FR-3, FR-11, FR-13, FR-14, FR-19 and NFR-1 to NFR-3.*

**UJ-4. Jonas's upload falls back to test mode.**
The site runs with a free AI model whose daily quota is used up. Jonas adds new notes. The AI call fails twice, so after a short wait the site makes the study set in test mode and labels it "Made without AI: the AI service did not answer". Jonas practises as normal. The server log records the fallback and the reason, so the developer notices.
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
- **Quote** — text of at most 40 words copied exactly from one page of the notes.
- **Page number** — the page of the PDF file that holds the quote. The first page of the file is page 1.
- **Flashcard round** — going through all flashcards of a study set once. Completed when the back of every flashcard has been shown.
- **Quiz** — answering all quiz questions of a study set once. Completed when every quiz question is answered.
- **XP** — points: 10 for each correct answer in a completed quiz.
- **Counting day** — a calendar day in Norwegian time on which the student completed at least one quiz or flashcard round.
- **Streak** — the number of counting days in a row, as defined in FR-27.
- **Home page** — the page a student sees after logging in: XP, streak and the list of study sets.
- **AI mode** — making items by sending the notes text to an AI model through OpenRouter. Used when an API key is set.
- **Test mode** — making items from sentences in the notes by fixed rules, without AI and without network. Used when no API key is set, and on fallback.
- **Fallback** — AI mode failed, so the site makes the study set in test mode instead.
- **Checker** — the program step that checks every item from AI mode or test mode before it is saved.
- **Generation label** — the text on a study set that says whether it was made in AI mode, in test mode or by fallback, and why.
- **Privacy notice** — the short text on the add-notes page about where the notes go.
- **Sample notes** — notes files in the repo, written for the project, used for tests, the AI review and the test user's study set.

## 4. Features

### 4.1 Accounts and the test user

A student signs up with a username and a password and stays logged in on that device. There is no email, password reset or login through other services (brief). A test user exists after setup, so nobody has to sign up to try the site.

#### FR-1: Sign up

A visitor can create an account with a username and a password. Realizes UJ-1.

- The username has 3 to 30 characters (letters, digits, `-` and `_`) and is unique, ignoring case. [ASSUMPTION: username instead of email, to store less personal data]
- The password has at least 8 characters.
- A taken username or invalid input gives a message next to the field, and the form keeps the username.
- After signing up, the student is logged in and sees the home page.

#### FR-2: Log in and log out

A student can log in with username and password, and log out. Realizes UJ-2.

- A wrong username or password gives one message that does not say which of them was wrong.
- The student stays logged in on that browser until logging out, for at most 30 days. [ASSUMPTION: 30 days]
- After logging out, no page with student data opens without logging in again.

#### FR-3: Test user

After the setup step in the README, a test user exists with the username and password given in the README. Realizes UJ-3.

- The test user has one study set, made at setup by test mode from a sample notes file. [ASSUMPTION: seed a sample study set. It is made by the same generator, not written by hand]
- Running setup again creates no second test user and no second sample study set.

#### FR-4: Own data only

A student can see and change only their own study sets, XP and streak.

- Opening the address of another student's study set gives "not found".
- A test with two students shows that each sees only their own study sets.

### 4.2 Adding notes

A student adds notes by uploading a PDF with selectable text or by pasting text. The add-notes page always shows the privacy notice for the current mode. Adding notes either creates a study set or fails with a clear message, and a failed attempt saves nothing. Realizes UJ-1 and UJ-3.

#### FR-5: Upload a PDF

A student can upload a PDF with selectable text of at most 30 pages and 10 MB. [ASSUMPTION: 30 pages (research P7) and 10 MB]

- A file over a limit is refused with a message that states the limit.
- The site keeps the text of each page with its page number, not the PDF file itself. [ASSUMPTION: the original file is not stored]
- Lines repeated on most pages, such as headers, footers and page numbers, are not used for items. (brainstorm)

#### FR-6: Paste text

A student can paste text of at most 15,000 words as notes. [ASSUMPTION: pasting instead of uploading a .txt file, and the 15,000-word limit]

- Empty text, or text over the limit, is refused with a message.
- Pasted text has no page numbers, so its references are quotes only.

#### FR-7: Name the study set

A student can type a name for the study set when adding notes.

- If the name is left empty, it becomes the PDF file name without `.pdf`, or the first five words of the pasted text.

#### FR-8: Privacy notice

The add-notes page shows a short privacy notice above the upload button. The notice matches the current mode. (research P10) Realizes UJ-1.

- In AI mode it says that the notes text is sent to OpenRouter and an AI provider outside Norway, and that they may keep it (see OQ-1). It asks the student not to add sensitive personal data, other people's personal data, or material they do not have the right to share.
- In test mode it says that the notes are not sent to any AI service.

#### FR-9: Clear upload errors

When notes cannot be used, the student gets a message that says what is wrong and what to do, and nothing is saved. (brainstorm) Realizes UJ-1.

- Each case has its own message and its own test: not a PDF; a PDF without selectable text, for example a scanned one; a damaged PDF; a password-protected PDF; over the size or page limit; empty or too long pasted text; notes from which no item can be made.
- No case shows a crash page or technical error text.

### 4.3 Study sets and items

Each time a student adds notes, the site makes one study set with up to 15 items. Each item is one fact from the notes as a question with one correct answer, two wrong options and a reference. The same item is used as a flashcard and as a quiz question, so the quiz tests what the flashcards practised. [ASSUMPTION: flashcards and quiz share the same items instead of using different sentences]

#### FR-10: Items

Every study set holds 1 to 15 items. Every item has a question, one correct answer, two wrong options and a reference. [ASSUMPTION: three options (research P5) and at most 15 items]

- Every quiz question has exactly three options. Exactly one of them is the correct answer, and no two options are the same, ignoring case and surrounding spaces.
- No two items in a study set have the same question.
- The program, not the AI, sets the order of the options, and the order stays the same each time the quiz is taken. [ASSUMPTION: option order fixed when the study set is made]

#### FR-11: References

Every item has a reference the student can check: a quote from the notes, plus the page number when the notes are a PDF. (research P6) Realizes UJ-1, UJ-2 and UJ-3.

- The quote is copied exactly from the notes and has at most 40 words. [ASSUMPTION: 40 words]
- The program finds the quote in the notes and sets the page number. A page number from the AI is never used.
- An item whose quote is not found within one page of the notes is never saved or shown.
- Page numbers count the first page of the PDF file as page 1, even if the document prints other numbers on its pages.

#### FR-12: Language of items

Items are in the language of the notes. (research P9)

- Bokmål notes give Bokmål items, and English notes give English items.
- Nynorsk notes are supported and tested. In AI mode, Nynorsk output is best effort, because AI models are weaker in Nynorsk (research section 1). [ASSUMPTION: Nynorsk is tested but not promised in AI mode]
- Test mode keeps the language of the notes, because its items reuse sentences from the notes.
- The manual review (NFR-5) checks the language of every reviewed AI item.

#### FR-13: Number of items

Notes with at least 800 words of running text (full sentences, not bullet lists) give at least 10 items. [ASSUMPTION: 800 words, to be checked with the sample notes, see OQ-5]

- In test mode, every sample notes file with at least 800 words of running text gives at least 10 items (automated test).
- With less text, the study set is made with as many items as possible, and the student is told how many were made and why.
- If no item can be made, adding the notes fails (FR-9).
- Items are spread over the pages of the notes rather than taken from the first pages only. (brainstorm)

#### FR-14: Generation label

Every study set shows how it was made, in the list on the home page and at the top of every flashcard round and quiz. (research P8) Realizes UJ-2, UJ-3 and UJ-4.

- AI mode: "Made by AI. It can contain errors, so check the quote."
- Test mode because no API key is set: "Made without AI (test mode)."
- Fallback: "Made without AI: the AI service did not answer."
- The exact Norwegian wording is decided in the UX step.

#### FR-15: Making a study set

While a study set is being made, the student sees that the work is in progress. Realizes UJ-1.

- A study set appears on the home page only when it is complete. A half-made study set is never shown.
- Clicking the button again while the study set is being made does not create a second study set.

### 4.4 AI mode, test mode and fallback

The site has two ways to make items behind the same interface: AI mode when an OpenRouter API key is set, and test mode when it is not. Both go through the same checker. If AI mode fails, the site falls back to test mode and says so. The site therefore keeps working when a free AI model is down or out of quota. Realizes UJ-3 and UJ-4.

#### FR-16: AI mode setup

When an OpenRouter API key is set in `.env`, the site makes study sets in AI mode with the model named in `.env`. (research P1)

- The model is a setting, so changing it needs no code change.
- An optional backup model can be set. It is used for the second try in FR-18.
- The README explains how to create a free OpenRouter key and where to put it, and names a model that works with a free key at the time of writing. [ASSUMPTION: the default model is a free model, see OQ-1]
- The API key is used only on the server. It never reaches the browser and is never written to a log.

#### FR-17: Shared checker

Every item from AI mode or test mode goes through the same checker before it is saved. (research P4, brainstorm)

- The checker removes every item that breaks FR-10 or FR-11, and it sets the order of the options.
- An AI answer that cannot be read gives zero items, not a crash.
- Tests feed the checker broken answers from a fake AI provider: invalid JSON, missing fields, the wrong number of options, two correct options, a quote that is not in the notes, a quote that spans two pages, an empty answer, an error message inside a normal answer, and a refusal.

#### FR-18: Fallback to test mode

If AI mode fails, the site makes the study set in test mode and says why. Realizes UJ-4.

- AI mode fails when OpenRouter returns an error (including a rate limit or a used-up quota), when there is no usable answer within 90 seconds in total, or when no item passes the checker. [ASSUMPTION: 90 seconds]
- Before falling back, the site tries once more if there is time left within the 90 seconds, with the backup model if one is set.
- If AI mode gives 1 to 9 items that pass the checker, the site keeps them and tells the student how many were made and why (FR-13). It does not fall back. [ASSUMPTION: a short AI study set is kept]
- A fallback is never silent: the generation label says that the study set was made without AI and why (FR-14).
- Every fallback is written to the server log with the time, the reason and the model, but without the notes text or the key.

#### FR-19: Test mode

When no API key is set, the site makes study sets in test mode, with no network calls. (brainstorm) Realizes UJ-3.

- Each item comes from one sentence in the notes. The question is the sentence with one key word blanked, and the correct answer is that word. The two wrong options are other words of the same kind from the same notes. The quote is the whole sentence. The detailed rules are in the addendum.
- A sentence never spans two pages.
- The same notes always give the same study set (same items, order and options), so tests can compare against saved expected output.

#### FR-20: Same experience in both modes

Items from AI mode and test mode look and work the same in flashcard rounds and quizzes. Only the generation label differs.

- A test runs a study set from the fake AI provider and one from test mode through the same flashcard round and quiz.

### 4.5 Flashcards

#### FR-21: Flashcard round

A student can start a flashcard round on a study set and see one flashcard at a time. Realizes UJ-1.

- The front shows the question. Tapping, clicking, Enter or Space shows the back: the correct answer and the reference.
- The round shows progress, for example "3 of 12".
- **Next** appears only after the back has been shown. [ASSUMPTION: no skipping, so every round that reaches the end is complete]
- Flashcards come in the order of the study set.

#### FR-22: Completing a flashcard round

A flashcard round is completed when the back of every flashcard in the study set has been shown. Realizes UJ-1.

- A completed flashcard round makes today a counting day (FR-26) and gives no XP.
- The end screen shows the streak.
- A flashcard round left before the end saves nothing.

### 4.6 Quiz

#### FR-23: Taking a quiz

A student can take a quiz on a study set: every quiz question once, one at a time. Realizes UJ-2.

- After the student picks an option, the site shows whether it was right, in text and not by colour alone, together with the correct answer and the reference.
- The answer cannot be changed once picked.
- The quiz shows progress, for example "5 of 12".
- A quiz left before the last quiz question saves nothing: no XP and no counting day. The next quiz starts at question 1.

#### FR-24: Quiz result

After the last quiz question, the student sees the score (for example "9 of 12"), the XP earned and the current streak. Realizes UJ-2.

- XP earned is 10 times the number of correct answers.
- A quiz can be taken again any number of times, and correct answers give XP every time (brief).

### 4.7 XP and streak

#### FR-25: XP

A student earns 10 XP for each correct answer in a completed quiz, 0 XP for a wrong answer and no XP for flashcard rounds. Realizes UJ-2.

- XP is added when the quiz is completed. [ASSUMPTION: the brief gives XP per correct answer; adding it at completion means an unfinished quiz needs no saving]
- Total XP is the sum of XP from all completed quizzes.

#### FR-26: Counting days

A day is a counting day when the student completes at least one quiz or flashcard round that day. Days are calendar days in Norwegian time (Europe/Oslo, including summer time).

- A quiz or flashcard round counts on the day it is completed, not the day it was started.

#### FR-27: Streak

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

The site has seven screens: sign up, log in, home page, add notes, making a study set, flashcard round, and quiz. The flashcard round and the quiz each end with an end screen. Layout and navigation are decided in the UX step.

#### FR-28: Home page

After logging in, the student sees the home page: total XP, the current streak, whether today is already a counting day, and the list of study sets. Realizes UJ-1 and UJ-2.

- Each study set in the list shows its name, date, number of items and generation label, with buttons for a flashcard round and a quiz. The newest study set comes first.
- A student with no study sets sees a short explanation of the first step and the **Add notes** button.

#### FR-29: Delete a study set

A student can delete a study set after confirming. (research P10)

- The notes text and the items of the study set are removed from the database, which a test checks.
- XP and past counting days do not change, so neither does the streak. [ASSUMPTION: deleting a study set keeps XP and streak]

## 5. Requirements for the whole site

#### NFR-1: Runs from the README without an AI key

A person new to the project can start the site, log in as the test user and complete a quiz by following only the README on a clean machine. No AI key, paid account or help from the group is needed. (examiner criterion 6)

- The README gives: what the site does, prerequisites with versions, exact commands to copy for setup, start and tests, the test user's login, how to add an optional OpenRouter key, the folder structure, and links to the planning documents.
- After the dependencies are installed, the site and the tests work in test mode without network access.
- A dry run checks this before submission (SM-2).

#### NFR-2: Settings and secrets

- All settings are in `.env`, which is listed in `.gitignore`. `.env.example` lists every setting with a safe example value, such as `OPENROUTER_API_KEY=din-nøkkel-her`.
- No API key, password or `.env` file is in the repo or its history.
- With an empty or missing key, the site starts in test mode without an error.
- If a paid model is used, the README recommends a credit limit on the key. (research P7)

#### NFR-3: Automated tests without key or network

All automated tests run with one command from the README, without an API key and without network access. Tests never call OpenRouter. A fake AI provider returns saved answers instead.

- The tests cover at least:
  - the checker with broken AI answers (FR-17)
  - fallback, including the 90-second limit (FR-18)
  - test mode giving the same output twice, and matching the saved expected output for each sample notes file (FR-19)
  - every quote found on the page it names (FR-11)
  - every upload error (FR-9)
  - XP and streak, including midnight and the summer-time change days (FR-25 to FR-27)
  - own data only (FR-4)
- All tests pass before a pull request is merged.

#### NFR-4: Sample notes

A folder in the repo holds sample notes written for the project. Each file comes with saved expected test-mode output and expected key points for the AI review. (research P11, brainstorm)

- At least one PDF and one text file each in Bokmål, Nynorsk and English.
- At least one problem file each: a scanned PDF, a password-protected PDF and notes that are too short.

#### NFR-5: Manual review of AI items

When the AI model or the instructions to the AI change, at least 30 AI items made from the sample notes are reviewed by hand. (research P11)

- Each item passes or fails on four checks:
  - the correct answer is right
  - only one option is right
  - the quote supports the answer
  - the item is in the language of the notes
- The results, and what was changed because of them, are recorded in the project documents.
- No AI decides the result alone.

#### NFR-6: Privacy

(research P10)

- The site stores only the username, the hashed password, notes text, items, completed quizzes and flashcard rounds, and XP. It stores no email and no original files.
- Only the notes text is sent to the AI, never the file or the username.
- The privacy notice (FR-8) and deleting study sets (FR-29) give the student control over the notes.
- The project is developed and tested only with own or made-up notes, and the README says so.
- [NOTE FOR PM] A free model cannot be asked to keep no data (OQ-1). If a free model stays the default, the privacy notice must say that the AI provider may keep the text.

#### NFR-7: Security

- Passwords are stored only as salted hashes made with a standard password-hashing method.
- Login sessions use cookies that page scripts cannot read.
- Every page and action checks that the data belongs to the logged-in student (FR-4).
- Upload limits (FR-5, FR-6) are checked on the server.
- Messages shown to the student never contain error traces, file paths or keys.

#### NFR-8: Screens and browsers

- The site works in current versions of Chrome, Safari (including on iPhone), Firefox and Edge.
- Every screen works from 360 px wide (phone) to desktop without sideways scrolling, with touch, mouse and keyboard.

#### NFR-9: Accessibility

The site meets the basic WCAG 2.1 AA requirements that apply to its screens. (examiner criterion 4)

- UJ-1, UJ-2 and UJ-3 can be done with the keyboard alone, with a visible focus marker.
- Text contrast is at least 4.5:1. Right, wrong and labels are never shown by colour alone.
- Every form field has a visible label, and every error message is tied to its field.
- Pages work at 200% zoom, and touch targets are at least 44 × 44 px.
- An automated accessibility checker and a manual keyboard test check this.

#### NFR-10: Speed

[ASSUMPTION: the limits below]

- In test mode, a study set from a 30-page PDF is ready within 10 seconds on a normal laptop.
- Other pages and actions respond within 1 second when the site runs locally.
- In AI mode, the student waits at most 90 seconds before the study set is ready or the site falls back (FR-18).

#### NFR-11: Stability

Wrong input and repeated actions never show a crash page. (examiner criterion 2)

- Covered cases: double clicks, reload or the back button during a quiz or flashcard round, empty forms, very long names, and addresses that do not exist.
- Every case gives a message and a way back to the home page.

#### NFR-12: Interface language

The whole interface is in Norwegian Bokmål, in short and plain sentences. Items keep the language of the notes (FR-12). [ASSUMPTION: Bokmål interface]

## 6. Scope

### 6.1 In scope for v1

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
- **Premium and payment, AI summaries, native apps, teacher tools and Canvas:** outside the brief.
- **Password reset, email verification, login through other services and deleting the account:** keeps accounts simple. Deleting study sets already removes the notes. [ASSUMPTION: no account deletion in v1]
- **Scanned or handwritten notes:** would need text recognition. The site explains the problem instead (FR-9).
- **Editing, deleting or reporting single items:** the brief excludes editing, and the quote lets the student judge an item. Research P8 suggested considering deletion. v1 keeps to deleting whole study sets. [ASSUMPTION: no single-item deletion]
- **Uploading .txt or Word files:** pasting covers text, and Word and Google Docs can export to PDF.
- **Spaced repetition and rating your own flashcard answers:** outside the brief.
- **Two-column PDF layouts, notes in mixed languages and renaming a study set:** accepted limits for v1.

### 6.3 Non-goals

- AI Study Buddy is not social. No other student is visible anywhere on the site.
- It does not replace the course material. Every item points back to the notes and adds nothing beyond them.
- It is not an AI tutor or chat.
- It does not promise that AI-made items are correct. It labels them and shows the source instead.
- XP and the streak reward practice. They are not a measure of learning.

## 7. Success metrics

**Primary**

- **SM-1: The brief's success criteria pass.** Every criterion under "Success Criteria" in the brief has at least one automated test or written manual test, and all of them pass at the submission commit. Validates FR-5, FR-6, FR-10 to FR-13, FR-19, FR-21 to FR-27, NFR-1 and NFR-8.
- **SM-2: The README works for a newcomer.** Someone who has not worked on the project completes UJ-3 from the README alone, in at most 15 minutes and without help. Validates NFR-1, NFR-2 and FR-3. [ASSUMPTION: a classmate does this dry run]
- **SM-3: AI items are good enough.** In the manual review (NFR-5) of at least 30 items, at least 80% pass all four checks. Validates FR-10 to FR-12 and FR-17. [ASSUMPTION: 80%]

**Secondary**

- **SM-4: References are right.** 100% of saved items have their quote on the page they name, checked automatically over all sample notes. Validates FR-11.
- **SM-5: Works on a phone and with a keyboard.** UJ-1 and UJ-2 are completed on a 360 px wide screen and with the keyboard alone, and the results are recorded in a manual test log. Validates NFR-8 and NFR-9.
- **SM-6 (optional): Real students understand it.** Three fellow students complete UJ-1 and UJ-2 on their own phones without help. What confused them goes into the UX document. [ASSUMPTION: optional user check]

**Counter-metrics (do not optimise)**

- **SM-C1: Items per study set.** More items is not the goal. Do not loosen the checker or the quote rule to reach 10 or 15 items. Counterbalances FR-13.
- **SM-C2: Fallback rate.** Fallback keeps the site running but hides AI problems. A study set made by fallback never counts as an AI success in SM-3, and the fallback log (FR-18) is checked after every AI test. Counterbalances SM-2.
- **SM-C3: Time spent on the site.** Longer sessions are not the goal. The site succeeds when free minutes become study time. Quizzes stay at 15 quiz questions or fewer, and no extra XP rules are added to drive use. Counterbalances FR-25 to FR-27.

## 8. Open questions

1. **OQ-1: Free model, or paid model with zero data retention?** [NOTE FOR PM] Steffen wants the README to explain a free OpenRouter key, so the examiner can try AI mode. But the research found three limits on free models:
   - none of them has a zero-retention endpoint
   - only 4 of 10 support structured output
   - they allow only 50 requests a day

   **Option A:** a free model is the default, so a free key works. The privacy notice says that the provider may keep the text.
   **Option B:** a low-cost paid model with zero data retention is the default, at well under USD 0.05 per study set. With a free key and no credit, the site falls back to test mode.

   The site runs either way. Decide before the architecture step.
2. **OQ-2: Which model, and how often does it misquote?** Test the shortlist (research P2) and at least one free model on the sample notes with a key, and log misquotes and token use. Decide before the AI-mode story.
3. **OQ-3: Legal points.** Does OpenRouter's data processing agreement cover a student? Is OpenRouter on the EU–US Data Privacy Framework list? What are the school's rules for uploading lecture material to AI services? Until these are answered, only own or made-up notes are used (NFR-6). This does not block building.
4. **OQ-4: How well does PDF text extraction work on real lecture PDFs?** This is not researched yet (R3). Choose the library in the architecture step, and test it on the sample PDFs in the first upload story.
5. **OQ-5: Is 800 words of running text the right promise for 10 items?** Check it with the sample notes in the test-mode story, and update FR-13.

## 9. Assumptions index

Every `[ASSUMPTION]` in this document, for the coaching pass:

- §2.3: the user journeys are drafted from the brief and the examiner guide, not from real sessions.
- FR-1: username instead of email.
- FR-2: the student stays logged in for at most 30 days.
- FR-3: the test user gets a sample study set made by test mode.
- FR-5: the PDF limit is 30 pages and 10 MB.
- FR-5: the original PDF file is not stored.
- FR-6: text is pasted instead of uploaded as a .txt file, with a limit of 15,000 words.
- §4.3: flashcards and quiz share the same items.
- FR-10: three options per quiz question, and at most 15 items per study set.
- FR-10: the option order is fixed when the study set is made.
- FR-11: a quote has at most 40 words.
- FR-12: Nynorsk is tested but not promised in AI mode.
- FR-13: 800 words of running text give at least 10 items (OQ-5).
- FR-16: the default model is a free model (OQ-1).
- FR-18: AI mode has 90 seconds in total.
- FR-18: 1 to 9 AI items are kept without fallback.
- FR-21: **Next** appears only after the back of the flashcard has been shown.
- FR-25: XP is added when the quiz is completed.
- FR-29: deleting a study set keeps XP and streak.
- NFR-10: the speed limits.
- NFR-12: the interface is in Norwegian Bokmål.
- §6.2: no account deletion in v1.
- §6.2: no editing, deleting or reporting of single items.
- SM-2: a classmate does the README dry run.
- SM-3: the pass rate for AI items is 80%.
- SM-6: the user check with three fellow students is optional.
