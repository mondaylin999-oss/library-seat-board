const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3006;
const DATA_DIR = path.join(__dirname, "data");
const SEED_PATH = path.join(DATA_DIR, "seed.json");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function loadStore() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.copyFileSync(SEED_PATH, STORE_PATH);
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function nowIso() {
  return new Date().toISOString().slice(0, 19);
}

function stats(store) {
  const counts = { free: 0, occupied: 0, held: 0, offline: 0, total: store.seats.length };
  for (const seat of store.seats) {
    counts[seat.status] = (counts[seat.status] || 0) + 1;
  }
  const usable = counts.total - counts.offline;
  counts.occupancyPct = usable === 0 ? 0 : Math.round(((counts.occupied + counts.held) / usable) * 100);
  return counts;
}

function boardPayload(store) {
  return {
    library: store.library,
    campus: store.campus,
    hours: store.hours,
    floors: store.floors,
    seats: store.seats,
    activity: store.activity.slice(0, 8),
    stats: stats(store),
  };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Library Seat Board", port: PORT });
});

app.get("/api/board", (_req, res) => {
  res.json(boardPayload(loadStore()));
});

app.post("/api/seats/:id/claim", (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name) {
    return res.status(400).json({ error: "Enter a name to claim a seat." });
  }
  const store = loadStore();
  const seat = store.seats.find((item) => item.id === req.params.id);
  if (!seat) {
    return res.status(404).json({ error: "Seat not found." });
  }
  if (seat.status !== "free") {
    return res.status(409).json({ error: `Seat ${seat.label} is ${seat.status}.` });
  }
  seat.status = "occupied";
  seat.occupant = name;
  seat.claimedAt = nowIso();
  store.activity.unshift({
    at: seat.claimedAt,
    text: `${name} claimed ${seat.label} (${seat.id}).`,
  });
  saveStore(store);
  res.json({ seat, board: boardPayload(store) });
});

app.post("/api/seats/:id/release", (req, res) => {
  const store = loadStore();
  const seat = store.seats.find((item) => item.id === req.params.id);
  if (!seat) {
    return res.status(404).json({ error: "Seat not found." });
  }
  if (seat.status !== "occupied" && seat.status !== "held") {
    return res.status(409).json({ error: `Seat ${seat.label} is already ${seat.status}.` });
  }
  const previous = seat.occupant || "Someone";
  seat.status = "free";
  seat.occupant = null;
  seat.claimedAt = null;
  store.activity.unshift({
    at: nowIso(),
    text: `${previous} released ${seat.label} (${seat.id}).`,
  });
  saveStore(store);
  res.json({ seat, board: boardPayload(store) });
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED_PATH, STORE_PATH);
  res.json(boardPayload(loadStore()));
});

app.listen(PORT, "0.0.0.0", () => {
  loadStore();
  console.log(`Library Seat Board running at http://localhost:${PORT}`);
});
