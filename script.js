const playerCards = [...document.querySelectorAll(".player-card")];
const colorColumns = [...document.querySelectorAll(".color-heading")];
const routeRows = document.querySelector("#route-rows");
const gameStatus = document.querySelector("#game-status");
const resetButton = document.querySelector("#reset-button");
const routePointsByLength = [0, 1, 2, 4, 7, 10, 15, 18, 21];

function readBonusScore(card) {
  const input = card.querySelector('[data-score="bonus"]');
  return Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : 0;
}

function buildRouteRows() {
  for (let length = 1; length <= 8; length += 1) {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    const lengthLabel = document.createElement("span");
    const pointsLabel = document.createElement("small");

    label.scope = "row";
    lengthLabel.textContent = `${length} train${length === 1 ? "" : "s"}`;
    pointsLabel.textContent = `${routePointsByLength[length]} points`;
    label.append(lengthLabel, pointsLabel);
    row.append(label);

    colorColumns.forEach((column) => {
      const cell = document.createElement("td");
      const input = document.createElement("input");
      const color = column.dataset.color;

      input.className = "route-count";
      input.type = "number";
      input.min = "0";
      input.step = "1";
      input.value = "0";
      input.inputMode = "numeric";
      input.dataset.color = color;
      input.dataset.routeLength = length;
      input.setAttribute("aria-label", `${color} routes with ${length} train${length === 1 ? "" : "s"}`);
      cell.append(input);
      row.append(cell);
    });

    routeRows.append(row);
  }
}

function updateScores() {
  const routeScores = Array(playerCards.length).fill(0);
  const ticketScores = Array(playerCards.length).fill(0);

  colorColumns.forEach((column, colorIndex) => {
    const color = column.dataset.color;
    const routePoints = [...routeRows.querySelectorAll(`.route-count[data-color="${color}"]`)].reduce((total, input) => {
      const count = input.valueAsNumber;
      const length = Number(input.dataset.routeLength);
      return total + (Number.isFinite(count) ? Math.max(0, count) * routePointsByLength[length] : 0);
    }, 0);
    const ticketPoints = [...document.querySelectorAll(`.ticket-points[data-color="${color}"]`)].reduce((total, input) => {
      const points = input.valueAsNumber;
      if (!Number.isFinite(points)) {
        return total;
      }
      return total + (input.dataset.ticketStatus === "completed" ? Math.max(0, points) : -Math.max(0, points));
    }, 0);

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

buildRouteRows();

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
    if (event.target.matches(".player-name") && colorColumns[index]) {
      colorColumns[index].querySelector(".color-name").value = event.target.value;
    }
    updateScores();
  });
});

routeRows.addEventListener("input", updateScores);
document.querySelector(".ticket-table").addEventListener("input", updateScores);

resetButton.addEventListener("click", () => {
  playerCards.forEach((card, index) => {
    card.querySelector(".player-name").value = `Player ${index + 1}`;
    card.querySelector('[data-score="bonus"]').value = "0";
  });
  colorColumns.forEach((column, index) => {
    const nameInput = column.querySelector(".color-name");
    nameInput.value = playerCards[index]
      ? `Player ${index + 1}`
      : "";
  });
  document.querySelectorAll(".route-count, .ticket-points").forEach((input) => {
    input.value = "0";
  });
  updateScores();
});

updateScores();
