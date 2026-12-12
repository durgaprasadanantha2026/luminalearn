# LuminaLearn

LuminaLearn is an AI study assistant. It turns raw notes into clean study guides and flashcards.

## Features

- Upload PDF, DOCX, Markdown, or text files.
- Simplify notes into key concepts, definitions, and formulas.
- Generate flashcards for review.
- Ask an AI tutor questions about your uploaded materials.
- Solve math problems, including equations and derivatives.
- Focus timer with ambient sounds.
- Offline-first: notes stay local in the browser.

## Tech stack

- Vite + React 19 + TypeScript
- Tailwind CSS 4
- KaTeX for math rendering
- mathjs for math solving
- mammoth and pdfjs-dist for document text extraction

## Getting started

```bash
bun install
bun run dev
```

Open http://127.0.0.1:5173 in your browser.

## Build

```bash
bun run build
bun run preview
```

## Privacy

Notes are stored locally in your browser. LuminaLearn does not train on your materials.
