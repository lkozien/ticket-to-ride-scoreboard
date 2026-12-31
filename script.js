const colorColumns = [...document.querySelectorAll(".color-heading")];
const scoreRows = document.querySelector("#score-rows");
const resetButton = document.querySelector("#reset-button");
const routeLengths = [1, 2, 3, 4, 6, 8];
const routePointsByLength = [0, 1, 2, 4, 7, 10, 15, 18, 21];
let gameStatus;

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

  if (title === "Summary") {
    gameStatus = document.createElement("small");
    gameStatus.id = "game-status";
    gameStatus.setAttribute("aria-live", "polite");
    gameStatus.textContent = "Ready to play";
    heading.append(gameStatus);
  }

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

function appendSingleInputRow(title, inputClass, ariaLabel, note = "") {
  const row = document.createElement("tr");
  const heading = createCell("th", title);
  heading.scope = "row";
  if (note) {
    const hint = document.createElement("small");
    hint.textContent = note;
    heading.append(hint);
  }
  row.append(heading);

  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    const color = column.dataset.color;
    cell.colSpan = 2;
    cell.append(createScoreInput(inputClass, color, `${color} ${ariaLabel}`));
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
    const row = document.createElement("tr");
    const heading = createCell("th", `Destination ticket ${ticketNumber}`);
    heading.scope = "row";
    row.append(heading);
    colorColumns.forEach((column) => {
      const color = column.dataset.color;
      ["completed", "incomplete"].forEach((status) => {
        const cell = document.createElement("td");
        const label = `${color} destination ticket ${ticketNumber}: ${status}`;
        cell.append(createScoreInput("ticket-points", color, label, { ticketStatus: status }));
        row.append(cell);
      });
    });
    scoreRows.append(row);
  }
  appendSummaryRow("Routes", "ticket-summary-value");

  appendSectionHeading("Stations");
  appendSingleInputRow("Unused stations", "station-count", "unused stations", "4 points each");
  appendSummaryRow("Stations", "station-summary-value");

  appendSectionHeading("European Express");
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

  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    const color = column.dataset.color;
    const name = column.querySelector(".color-name").value.trim() || "player";
    const label = document.createElement("label");
    const choice = document.createElement("input");
    cell.colSpan = 2;
    label.className = "express-choice-label";
    choice.type = "radio";
    choice.name = "european-express";
    choice.value = color;
    choice.className = "express-choice";
    choice.setAttribute("aria-label", `Give the 10-point European Express bonus to ${name}`);
    label.append(choice, document.createTextNode("+10"));
    cell.append(label);
    expressRow.append(cell);
  });
  scoreRows.append(expressRow);
  appendSummaryRow("European Express", "express-summary-value");

  appendSummaryRow("Summary", "player-summary-value");
}

function updateScores() {
  const totals = [];
  const expressColor = scoreRows.querySelector('input[name="european-express"]:checked')?.value;

  colorColumns.forEach((column, index) => {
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
    const expressPoints = expressColor === color ? 10 : 0;
    const totalPoints = routePoints + ticketPoints + stationPoints + expressPoints;

    scoreRows.querySelector(`.route-summary-value[data-color="${color}"]`).textContent = routePoints;
    scoreRows.querySelector(`.ticket-summary-value[data-color="${color}"]`).textContent = ticketPoints;
    scoreRows.querySelector(`.station-summary-value[data-color="${color}"]`).textContent = stationPoints;
    scoreRows.querySelector(`.express-summary-value[data-color="${color}"]`).textContent = expressPoints;
    scoreRows.querySelector(`.player-summary-value[data-color="${color}"]`).textContent = totalPoints;
    totals.push(totalPoints);

    const playerName = column.querySelector(".color-name").value.trim() || `Player ${index + 1}`;
    const expressChoice = scoreRows.querySelector(`.express-choice[value="${color}"]`);
    expressChoice.setAttribute("aria-label", `Give the 10-point European Express bonus to ${playerName}`);
  });

  const maxScore = Math.max(...totals);
  const leaders = totals
    .map((score, index) => ({ score, name: colorColumns[index].querySelector(".color-name").value.trim() || `Player ${index + 1}` }))
    .filter((player) => player.score === maxScore);

  if (maxScore === 0) {
    gameStatus.textContent = "Ready to play";
  } else if (leaders.length > 1) {
    gameStatus.textContent = `Tie: ${leaders.map((player) => player.name).join(", ")}`;
  } else {
    gameStatus.textContent = `${leaders[0].name} is leading`;
  }
}

function resetGame() {
  colorColumns.forEach((column, index) => {
    column.querySelector(".color-name").value = `Player ${index + 1}`;
  });
  scoreRows.querySelectorAll(".route-count, .ticket-points, .station-count").forEach((input) => {
    input.value = "0";
  });
  scoreRows.querySelector('.express-choice[value="none"]').checked = true;
  updateScores();
}

buildScoreRows();
colorColumns.forEach((column) => {
  column.querySelector(".color-name").addEventListener("input", updateScores);
});

gameStatus = document.querySelector("#game-status");
scoreRows.addEventListener("input", updateScores);
scoreRows.addEventListener("change", updateScores);
resetButton.addEventListener("click", resetGame);
updateScores();
