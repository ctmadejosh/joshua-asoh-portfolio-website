# Rosewood Rounds

A free browser game for nursing students: [nursing.juasoh.com](https://nursing.juasoh.com). The code is public at [ctmadejosh/rosewood-rounds](https://github.com/ctmadejosh/rosewood-rounds), with the full write-up in its [docs/ARCHITECTURE.md](https://github.com/ctmadejosh/rosewood-rounds/blob/main/docs/ARCHITECTURE.md) and a [changelog](https://github.com/ctmadejosh/rosewood-rounds/blob/main/CHANGELOG.md). I set the idea and the rules. Claude wrote the code and drafted the questions.

> It's a study aid, not a clinical reference.

## The 60-second version

> You walk a small town as a doctor and meet patients. For each one you choose checks, pick the cause from look-alikes, and give a handoff in the SBAR format nurses use (situation, background, assessment, recommendation). It's **plain JavaScript on an HTML canvas**, served as static files. There's no server code, no account and no database: progress is saved in the player's browser.

```mermaid
flowchart LR
  D[data.js: questions and patients] --> G[game.js: town, missions, scoring]
  P[bedside.js: patient condition] --> G
  G <--> S[(localStorage: progress)]
  N[notebook.js: notes and review] <--> S
  F[Student's PDF or Word file] -- read in the browser --> N
```

## What's in it

- 143 practice questions, 27 in the style of the NCLEX licensing exam, including "select all that apply"
- 16 patient cases
- Topics: medical terminology, anatomy and physiology, fundamentals, med-surg, pharmacology, dose calculation and SBAR

## One patient

1. **Assess:** up to four checks. Some findings matter more than others.
2. **Diagnose:** pick the cause from four conditions that look alike.
3. **Hand over:** put four sentences in SBAR order.
4. **Follow up:** one question about care, then up to three stars.

**The patient's condition is one number**, from stable to critical. It drives the monitor, breathing, skin color and what they say. It rises with time and wrong answers and falls with right ones. Urgent patients get worse faster.

## A student's own notes

1. The browser reads a PDF (pdf.js), a Word file (mammoth.js) or pasted text. The file isn't uploaded.
2. Lines like `term: meaning` become flashcards.
3. For full questions, the game writes a prompt that the student pastes into their own AI chat, then reads the JSON reply they paste back. Incomplete questions and cases are skipped.

That needs no API key and costs nothing to run. The notes leave the device only if the student pastes them into a chat.

## Storage

Everything is one saved object in `localStorage`, written after each answer and every 30 seconds. Players can export it to a file and load it on another device.

## Trade-offs

- **No game engine:** a small download and full control, but every feature is hand-built.
- **Copy and paste to an AI chat:** free and private from me, but more steps for the student than a button would be.
