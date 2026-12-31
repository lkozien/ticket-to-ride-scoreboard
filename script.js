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

  for (let ticketNumber = 1; ticketNumber <= 6; ticketNumber += 1) {
    const ticketsRow = document.createElement("tr");
    const ticketsHeading = createCell("th", `Destination ticket ${ticketNumber}`);
    ticketsHeading.scope = "row";
    ticketsRow.append(ticketsHeading);
    colorColumns.forEach((column) => {
      const color = column.dataset.color;
      ["completed", "incomplete"].forEach((status) => {
        const cell = document.createElement("td");
        const title = `${color} destination ticket ${ticketNumber}: ${status}`;
        cell.append(createScoreInput("ticket-points", color, title, { ticketStatus: status }));
        ticketsRow.append(cell);
      });
    });
    scoreRows.append(ticketsRow);
  }

  appendSummaryRow("Routes", "ticket-summary-value");

  appendSectionHeading("Stations");
  const stationsRow = document.createElement("tr");
  const stationsHeading = createCell("th", "Unused stations");
  const stationPointsNote = document.createElement("small");
  stationPointsNote.textContent = "4 points each";
  stationsHeading.scope = "row";
  stationsHeading.append(stationPointsNote);
  stationsRow.append(stationsHeading);
  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    const color = column.dataset.color;
    cell.colSpan = 2;
    cell.append(createScoreInput("station-count", color, `${color} unused stations`));
    stationsRow.append(cell);
  });
  scoreRows.append(stationsRow);

  appendSummaryRow("Stations", "station-summary-value");

  appendSectionHeading("Europejski Ekspres");
  const expressRow = document.createElement("tr");
  const expressHeading = createCell("th", "10-point bonus");
  expressHeading.scope = "row";
  const noneLabel = document.createElement("label");
  noneLabel.className = "express-choice-label";
  const noneChoice = document.createElement("input");
  noneChoice.type = "radio";
  noneChoice.name = "european-express";
  noneChoice.value = "none";
  noneChoice.checked = true;
  noneChoice.className = "express-choice";
  noneLabel.append(noneChoice, document.createTextNode("No player"));
  expressHeading.append(noneLabel);
  expressRow.append(expressHeading);

  colorColumns.forEach((column, index) => {
    const cell = document.createElement("td");
    cell.colSpan = 2;
    if (index < playerCards.length) {
      const color = column.dataset.color;
      const playerName = column.querySelector(".color-name").value || `Player ${index + 1}`;
      const label = document.createElement("label");
      const choice = document.createElement("input");
      label.className = "express-choice-label";
      choice.type = "radio";
      choice.name = "european-express";
      choice.value = color;
      choice.className = "express-choice";
      choice.setAttribute("aria-label", `Give the 10-point Europejski Ekspres bonus to ${playerName}`);
      label.append(choice, document.createTextNode("+10"));
      cell.append(label);
    } else {
      cell.textContent = "Not in play";
      cell.className = "not-in-play";
    }
    expressRow.append(cell);
  });
  scoreRows.append(expressRow);
  appendSummaryRow("Europejski Ekspres", "express-summary-value");
}

function readBonusScore(card) {
  const input = card.querySelector('[data-score="bonus"]');
  return Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : 0;
}

function updateScores() {
  const routeScores = Array(playerCards.length).fill(0);
  const ticketScores = Array(playerCards.length).fill(0);
  const stationScores = Array(playerCards.length).fill(0);
  const expressScores = Array(playerCards.length).fill(0);
  const expressColor = scoreRows.querySelector('input[name="european-express"]:checked')?.value;
  const expressColorIndex = colorColumns.findIndex((column) => column.dataset.color === expressColor);

  colorColumns.slice(0, playerCards.length).forEach((column, index) => {
    const playerName = column.querySelector(".color-name").value.trim() || `Player ${index + 1}`;
    const choice = scoreRows.querySelector(`.express-choice[value="${column.dataset.color}"]`);
    choice.setAttribute("aria-label", `Give the 10-point Europejski Ekspres bonus to ${playerName}`);
  });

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
    const stationPoints = [...scoreRows.querySelectorAll(`.station-count[data-color="${color}"]`)].reduce((total, input) => {
      const count = input.valueAsNumber;
      return total + (Number.isFinite(count) ? Math.max(0, count) * 4 : 0);
    }, 0);

    scoreRows.querySelector(`.route-summary-value[data-color="${color}"]`).textContent = routePoints;
    scoreRows.querySelector(`.ticket-summary-value[data-color="${color}"]`).textContent = ticketPoints;
    scoreRows.querySelector(`.station-summary-value[data-color="${color}"]`).textContent = stationPoints;
    const expressPoints = expressColorIndex === colorIndex ? 10 : 0;
    scoreRows.querySelector(`.express-summary-value[data-color="${color}"]`).textContent = expressPoints;
    if (colorIndex < playerCards.length) {
      routeScores[colorIndex] = routePoints;
      ticketScores[colorIndex] = ticketPoints;
      stationScores[colorIndex] = stationPoints;
      expressScores[colorIndex] = expressPoints;
    }
  });

  const scores = playerCards.map((card, index) => {
    card.querySelector(".route-score").textContent = routeScores[index];
    card.querySelector(".ticket-score").textContent = ticketScores[index];
    card.querySelector(".station-score").textContent = stationScores[index];
    card.querySelector(".express-score").textContent = expressScores[index];
    return routeScores[index] + ticketScores[index] + stationScores[index] + expressScores[index] + readBonusScore(card);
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
  scoreRows.querySelectorAll(".route-count, .ticket-points, .station-count").forEach((input) => {
    input.value = "0";
  });
  scoreRows.querySelector('.express-choice[value="none"]').checked = true;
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
scoreRows.addEventListener("change", updateScores);
resetButton.addEventListener("click", resetGame);
updateScores();
