---
title: "Product Brief: AI Study Buddy"
status: final
created: 2026-09-27
updated: 2026-11-30
---

# Product Brief: AI Study Buddy

## Executive Summary

Many students find studying boring. When they have a few free minutes, they pick up their phone and scroll or play a game instead of opening their notes.

AI Study Buddy is a website that makes studying feel more like a game. Students upload their own notes, and AI turns them into flashcards and quizzes. Each student practises alone, earns points (XP) and builds a daily streak that gives them a reason to come back.

AI Study Buddy works in the browser on both PC and mobile, so no download is needed. We start with students at Norwegian universities and colleges, where most students already use AI in their studies.

## The Problem

- **Studying loses to the phone.** Students spend their free time scrolling and gaming. Studying feels slow and boring, so it gets put off until just before the exam.
- **Students often study in a way that doesn't work well.** Many just re-read their notes. Research shows that testing yourself with quizzes and flashcards helps you remember much more, but making them yourself takes a lot of time.
- **Studying alone is hard to stick with.** There is little that rewards you for keeping going, so it is easy to stop.

The result is cramming, stress and weaker exam results.

## The Solution

AI Study Buddy works in two simple steps:

1. **Upload.** The student uploads notes as text or PDF.
2. **Practise.** AI creates flashcards and quiz questions from the material, with a reference to where in the notes they come from. The student practises alone at their own pace, earns XP and builds a daily streak.

**Practising on mobile:**
- **Flashcards:** one card on the screen at a time. The student taps to see the answer and the reference to the notes, then moves to the next card.
- **Quiz:** one multiple-choice question on the screen at a time. The student picks an answer, and at the end sees the score, the XP earned and the streak.

## What Makes This Different

Other tools already exist. Quizlet and Google NotebookLM can make flashcards and quizzes with AI, Gizmo lets friends quiz each other, and Kahoot is popular for quizzes in the classroom. AI Study Buddy stands out in two ways:

- **It competes with the phone, not with other study tools.** Short quizzes, XP and a daily streak make it easy to spend a few free minutes on the student's own course material.
- **Made for Norway first.** Most big competitors focus on English-speaking users. We support both Norwegian and English material from the start.

## Who This Serves

**University and college students**, starting in Norway. They use their phones all the time, like games, and would rather do anything than read notes. They want to pass their exams with less stress. For them, success means using spare minutes to actually learn and feeling more prepared for exams.

**Example:** A student is on the bus with ten free minutes before a lecture. They open AI Study Buddy on their phone, take a short quiz made from last week's notes, earn XP and keep their streak going.

## Success Criteria

The project is successful when these can be checked and tested:

- A student can upload a PDF with selectable text and get at least 10 flashcards, each with a page reference to the notes.
- A student can upload text notes and get flashcards and quiz questions with a reference to the notes.
- Norwegian notes give flashcards and quiz questions in Norwegian, and English notes give them in English.
- A quiz gives the correct score and updates the streak.
- XP and streak follow the rules below.
- The website can be run locally in test mode, with a ready-made test user and without an AI key or paid account.
- In test mode, upload, flashcards and quizzes all work, and PDF page references are correct.
- Flashcards and quizzes can be used on both PC and mobile.

## Points and Streak Rules

- Each correct quiz answer gives 10 XP. Wrong answers give 0 XP.
- A quiz can be retaken, and correct answers give XP every time.
- Flashcards give no XP, but they count towards the streak.
- A quiz is completed when every question is answered. A flashcard round is completed when the answer to every card in the set has been shown.
- A day counts when the student completes at least one quiz or one flashcard round.
- The streak goes up by 1 for each day that counts, and by no more than 1 per day.
- If a whole day passes without a completed quiz or flashcard round, the streak starts again from 0.
- Days follow Norwegian time.

## Scope

We have reduced the scope, based on feedback from the course lecturer (2026-10-06). The earlier plan included friends, quiz battles and leaderboards, which was too much for one semester. These are now removed from the project. We aim for easy to medium difficulty, so each included feature is kept simple.

### Included

The website is for one student at a time, with no interaction between users.

- Simple user accounts (sign up and log in), plus a ready-made test user
- Uploading notes (text, and PDF with selectable text)
- AI-made flashcards and multiple-choice quizzes with a reference to the notes
- XP and a daily streak
- A test mode for the AI that works without an AI key
- A website that works well on both PC and mobile

### Not Included

- Friends, duels and leaderboards
- Premium and payment
- AI-made summaries
- Apps in the App Store or Google Play
- Tools for teachers
- Connection to university systems such as Canvas
- Password reset, email verification and login through other services
- Scanned or handwritten notes
- Editing the AI-made cards and questions
- Spaced repetition (automatic planning of when to repeat each card)

## Technical Choices

- One simple web stack, with no real-time technology or payment solution.
- The AI service is OpenRouter, which gives access to several AI models through one API key. Without a key, the website runs in test mode. It then makes simple flashcards and quiz questions directly from the uploaded text, without AI.
- API keys are stored in a `.env` file that is kept out of Git.
- Test notes with expected questions are kept in their own folder, so the quality of the AI questions can be checked.

## Risks

- **The AI can make mistakes.** Wrong questions are bad for learning. Users can see where in their notes an answer comes from, so they can check it.
- **Big competitors could copy us.** Gizmo and Kahoot (a Norwegian company) are much bigger. We need to move fast and build a loyal group of students.
- **AI costs money.** The more students use it, the more it costs. The test mode lets us develop and test the website without paying for AI calls.
- **Privacy.** Student data must be handled according to GDPR, and uploaded material may be protected by copyright.

## Vision

This is a long-term vision and is not part of this project.

In 2–3 years, AI Study Buddy is the place where students at Nordic universities go to revise. Every subject has active players, friends push each other before exams, and practising with a quiz is as natural as opening a game. After that, the goal is to grow to universities across Europe.

**Possible business model:**
- Free to use, with a daily limit on how much the AI can generate. Playing against friends is always free, so more students invite their friends.
- Premium at about 79 NOK a month gives unlimited AI generation and all game modes. `[ASSUMPTION: price to be tested]`
- Partnerships with student organisations or universities.
