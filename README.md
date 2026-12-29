# Library Seat Board

Local prototype for the CodeOrCope hackathon idea **Library Seat Board**. Students see which campus library seats are free, claim a desk, and release it when they leave. Demo data is stored in this repo. No paid API key is required.

This folder is the project root inside `06-codeorcope-library-seat-board.zip`.

## What you can try

1. Open the board and check free-seat counts for Central Campus Library.
2. Filter to **Upper floor** and **Window**.
3. Claim free seat **W02** as `Demo student`.
4. Release **W02**.
5. Use **Reset demo data** to restore `data/seed.json`.

## Run locally

Requirements: Node.js 18 or newer, npm.

```bash
cd codeorcope-library-seat-board
npm install
npm start
```

Then open [http://localhost:3006](http://localhost:3006).

The server listens on port **3006**. To use another port:

```bash
PORT=3456 npm start
```

No build step is required. The first start copies `data/seed.json` to `data/store.json`. Later claims and releases update `data/store.json`.

## Idea brief

Round 1 asks for one short PDF covering the problem, who faces it, how the idea helps, and what will be built.

- PDF: `docs/idea.pdf`
- Source: `docs/idea.md`

## Seeded demo data

`data/seed.json` includes two floors, four zones, and 24 seats with mixed statuses: free, occupied, held, and offline.

## Project layout

```text
codeorcope-library-seat-board/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
  docs/idea.md
  docs/idea.pdf
```
