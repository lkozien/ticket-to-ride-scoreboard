const playerCards = [...document.querySelectorAll(".player-card")];
const colorColumns = [...document.querySelectorAll(".color-heading")];
const scoreRows = document.querySelector("#score-rows");
const gameStatus = document.querySelector("#game-status");
const resetButton = document.querySelector("#reset-button");
const routeLengths = [1, 2, 3, 4, 6, 8];
const routePointsByLength = [0, 1, 2, 4, 7, 10, 15, 18, 21];

function createCell(tag, text, className) {
  const cell = document.createElement(tag);
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function appendSectionHeading(title) {
  const row = document.createElement("tr");
  row.className = "section-row";
  const heading = createCell("th", title);
  heading.scope = "rowgroup";
  const spacer = document.createElement("td");
  spacer.colSpan = colorColumns.length * 2;
  row.append(heading, spacer);
  scoreRows.append(row);
}

function createScoreInput(className, color, label, attributes = {}) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.value = "0";
  input.inputMode = "numeric";
  input.className = className;
  input.dataset.color = color;
  Object.entries(attributes).forEach(([key, value]) => {
    input.dataset[key] = value;
  });
  input.setAttribute("aria-label", label);
  return input;
}

function appendSummaryRow(title, outputClass) {
  const row = document.createElement("tr");
  row.className = "summary-row";
  const heading = createCell("th", title);
  heading.scope = "row";
  row.append(heading);

  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    cell.colSpan = 2;
    cell.className = outputClass;
    cell.dataset.color = column.dataset.color;
    cell.textContent = "0";
    row.append(cell);
  });
  scoreRows.append(row);
}

function buildScoreRows() {
  appendSectionHeading("Route Length");

  routeLengths.forEach((length) => {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    const points = document.createElement("small");
    heading.scope = "row";
    heading.append(document.createTextNode(`${length} train${length === 1 ? "" : "s"}`));
    points.textContent = `${routePointsByLength[length]} points`;
    heading.append(points);
    row.append(heading);

    colorColumns.forEach((column) => {
      const cell = document.createElement("td");
      const input = createScoreInput(
        "route-count",
        column.dataset.color,
        `${column.dataset.color} routes with ${length} trains`,
        { routeLength: String(length) }
      );
      cell.colSpan = 2;
      cell.append(input);
      row.append(cell);
    });

    scoreRows.append(row);
  });

  appendSummaryRow("Route Length", "route-summary-value");
  appendSectionHeading("Routes");

  const subheader = document.createElement("tr");
  subheader.className = "route-subheader";
  subheader.append(document.createElement("th"));
  colorColumns.forEach(() => {
    subheader.append(createCell("th", "Completed"), createCell("th", "Incomplete"));
  });
  scoreRows.append(subheader);

  const ticketsRow = document.createElement("tr");
  const ticketsHeading = createCell("th", "Destination tickets");
  ticketsHeading.scope = "row";
  ticketsRow.append(ticketsHeading);
  colorColumns.forEach((column) => {
    const color = column.dataset.color;
    ["completed", "incomplete"].forEach((status) => {
      const cell = document.createElement("td");
      const title = `${color} ${status} ticket points`;
      cell.append(createScoreInput("ticket-points", color, title, { ticketStatus: status }));
      ticketsRow.append(cell);
    });
  });
  scoreRows.append(ticketsRow);

  appendSummaryRow("Routes", "ticket-summary-value");
}

function readBonusScore(card) {
  const input = card.querySelector('[data-score="bonus"]');
  return Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : 0;
}

function updateScores() {
  const routeScores = Array(playerCards.length).fill(0);
  const ticketScores = Array(playerCards.length).fill(0);

  colorColumns.forEach((column, colorIndex) => {
    const color = column.dataset.color;
    const routePoints = [...scoreRows.querySelectorAll(`.route-count[data-color="${color}"]`)].reduce((total, input) => {
      const count = input.valueAsNumber;
      const length = Number(input.dataset.routeLength);
      return total + (Number.isFinite(count) ? Math.max(0, count) * routePointsByLength[length] : 0);
    }, 0);
    const ticketPoints = [...scoreRows.querySelectorAll(`.ticket-points[data-color="${color}"]`)].reduce((total, input) => {
      const points = input.valueAsNumber;
      if (!Number.isFinite(points)) {
        return total;
      }
      return total + (input.dataset.ticketStatus === "completed" ? Math.max(0, points) : -Math.max(0, points));
    }, 0);

    scoreRows.querySelector(`.route-summary-value[data-color="${color}"]`).textContent = routePoints;
    scoreRows.querySelector(`.ticket-summary-value[data-color="${color}"]`).textContent = ticketPoints;
    if (colorIndex < playerCards.length) {
      routeScores[colorIndex] = routePoints;
      ticketScores[colorIndex] = ticketPoints;
    }
  });

  const scores = playerCards.map((card, index) => {
    card.querySelector(".route-score").textContent = routeScores[index];
    card.querySelector(".ticket-score").textContent = ticketScores[index];
    return routeScores[index] + ticketScores[index] + readBonusScore(card);
  });
  const highestScore = Math.max(...scores);
  const leaders = scores.filter((score) => score === highestScore).length;
  const gameHasScores = scores.some((score) => score !== 0);

  playerCards.forEach((card, index) => {
    const name = card.querySelector(".player-name").value.trim() || `Player ${index + 1}`;
    const total = card.querySelector(".total");
    const badge = card.querySelector(".winner-badge");
    const isLeading = gameHasScores && scores[index] === highestScore;

    total.textContent = scores[index];
    total.setAttribute("aria-label", `${name} total score: ${scores[index]}`);
    badge.hidden = !isLeading;
    card.classList.toggle("is-leading", isLeading);
  });

  if (!gameHasScores) {
    gameStatus.textContent = "Ready to play";
  } else if (leaders > 1) {
    gameStatus.textContent = "It's a tie for the lead";
  } else {
    const leaderIndex = scores.indexOf(highestScore);
    const leaderName = playerCards[leaderIndex].querySelector(".player-name").value.trim() || `Player ${leaderIndex + 1}`;
    gameStatus.textContent = `${leaderName} is in the lead`;
  }
}

function resetGame() {
  playerCards.forEach((card, index) => {
    card.querySelector(".player-name").value = `Player ${index + 1}`;
    card.querySelector('[data-score="bonus"]').value = "0";
  });
  colorColumns.forEach((column, index) => {
    const nameInput = column.querySelector(".color-name");
    nameInput.value = playerCards[index] ? `Player ${index + 1}` : "";
  });
  scoreRows.querySelectorAll(".route-count, .ticket-points").forEach((input) => {
    input.value = "0";
  });
  updateScores();
}

function syncPlayerName(index, name) {
  if (colorColumns[index]) {
    colorColumns[index].querySelector(".color-name").value = name;
  }
}

buildScoreRows();

colorColumns.forEach((column, index) => {
  const nameInput = column.querySelector(".color-name");
  const playerNameInput = playerCards[index]?.querySelector(".player-name");
  if (playerNameInput) {
    nameInput.value = playerNameInput.value;
  }
  nameInput.addEventListener("input", () => {
    if (playerNameInput) {
      playerNameInput.value = nameInput.value;
    }
    updateScores();
  });
});

playerCards.forEach((card, index) => {
  card.addEventListener("input", (event) => {
    if (event.target.matches(".player-name")) {
      syncPlayerName(index, event.target.value);
    }
    updateScores();
  });
});

scoreRows.addEventListener("input", updateScores);
resetButton.addEventListener("click", resetGame);
updateScores();
