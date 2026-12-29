const state = {
  board: null,
  floorId: "",
  amenity: "",
  status: "",
};

const banner = document.getElementById("banner");

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function amenityChips(list) {
  if (!list.length) {
    return `<div class="amenity-row"><span class="amenity-chip">standard desk</span></div>`;
  }
  return `<div class="amenity-row">${list
    .map((item) => `<span class="amenity-chip">${item}</span>`)
    .join("")}</div>`;
}

function renderStats(stats) {
  document.getElementById("stats").innerHTML = `
    <div class="stat free"><strong>${stats.free}</strong><span>Free seats</span></div>
    <div class="stat occupied"><strong>${stats.occupied}</strong><span>Occupied</span></div>
    <div class="stat busy"><strong>${stats.occupancyPct}%</strong><span>In use</span></div>
    <div class="stat offline"><strong>${stats.offline}</strong><span>Offline desks</span></div>
  `;
}

function renderBoard() {
  const board = state.board;
  document.getElementById("library-meta").textContent =
    `${board.library} · ${board.campus} · Open ${board.hours}`;

  const floorSelect = document.getElementById("floor-filter");
  if (!floorSelect.options.length) {
    floorSelect.innerHTML =
      `<option value="">All floors</option>` +
      board.floors.map((floor) => `<option value="${floor.id}">${floor.name}</option>`).join("");
  }

  const floors = board.floors.filter((floor) => !state.floorId || floor.id === state.floorId);
  const html = floors
    .map((floor) => {
      const zones = floor.zones
        .map((zone) => {
          const seats = board.seats.filter((seat) => {
            if (seat.zoneId !== zone.id) return false;
            if (state.status && seat.status !== state.status) return false;
            if (state.amenity && !seat.amenities.includes(state.amenity)) return false;
            return true;
          });
          if (!seats.length) return "";
          const cards = seats
            .map((seat) => {
              const action =
                seat.status === "free"
                  ? `<button type="button" data-claim="${seat.id}">Claim seat</button>`
                  : seat.status === "occupied" || seat.status === "held"
                    ? `<button type="button" class="ghost" data-release="${seat.id}">Release</button>`
                    : `<span class="unavailable">Desk unavailable</span>`;
              const occupantText =
                seat.status === "offline"
                  ? "Out of service"
                  : seat.occupant
                    ? seat.occupant
                    : "Ready for a reader";
              return `
                <article class="seat ${seat.status}" data-seat="${seat.id}">
                  <span class="pill ${seat.status}">${seat.status}</span>
                  <div class="label">${seat.label}</div>
                  ${amenityChips(seat.amenities)}
                  <div class="occupant">${occupantText}</div>
                  ${action}
                </article>
              `;
            })
            .join("");
          return `
            <section class="zone">
              <div class="zone-head">
                <div>
                  <h2>${floor.name} · ${zone.name}</h2>
                  <p>${zone.note}</p>
                </div>
                <span class="zone-count">${seats.length} shown</span>
              </div>
              <div class="seats">${cards}</div>
            </section>
          `;
        })
        .join("");
      return zones;
    })
    .join("");

  document.getElementById("board").innerHTML =
    html.trim() || `<section class="zone"><p class="empty-state">No seats match these filters.</p></section>`;
  document.getElementById("activity-list").innerHTML = board.activity
    .map((item) => `<li>${item.text}</li>`)
    .join("");
}

async function loadBoard() {
  const response = await fetch("/api/board");
  state.board = await response.json();
  renderStats(state.board.stats);
  renderBoard();
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : "{}",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

document.getElementById("floor-filter").addEventListener("change", (event) => {
  state.floorId = event.target.value;
  renderBoard();
});
document.getElementById("amenity-filter").addEventListener("change", (event) => {
  state.amenity = event.target.value;
  renderBoard();
});
document.getElementById("status-filter").addEventListener("change", (event) => {
  state.status = event.target.value;
  renderBoard();
});

document.getElementById("board").addEventListener("click", async (event) => {
  const claimButton = event.target.closest("[data-claim]");
  const releaseButton = event.target.closest("[data-release]");
  const claimId = claimButton ? claimButton.getAttribute("data-claim") : null;
  const releaseId = releaseButton ? releaseButton.getAttribute("data-release") : null;
  try {
    if (claimId) {
      const name = document.getElementById("claim-name").value.trim();
      const result = await post(`/api/seats/${claimId}/claim`, { name });
      state.board = result.board;
      showBanner(`Seat ${result.seat.label} is now yours.`);
    } else if (releaseId) {
      const result = await post(`/api/seats/${releaseId}/release`);
      state.board = result.board;
      showBanner(`Seat ${result.seat.label} is free again.`);
    } else {
      return;
    }
    renderStats(state.board.stats);
    renderBoard();
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  state.board = await post("/api/reset");
  renderStats(state.board.stats);
  renderBoard();
  showBanner("Demo data restored from the seed file.");
});

loadBoard().catch((error) => showBanner(error.message));
