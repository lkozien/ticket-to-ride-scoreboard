const allColorColumns = [...document.querySelectorAll(".color-heading")];
let colorColumns = allColorColumns;
const scoreRows = document.querySelector("#score-rows");
const resetButton = document.querySelector("#reset-button");
const languageButtons = [...document.querySelectorAll(".language-button")];
const setupForm = document.querySelector("#player-setup-form");
const playerOptions = document.querySelector("#player-options");
const setupError = document.querySelector("#setup-error");
const setupSection = document.querySelector("#player-setup");
const routeTracker = document.querySelector("#route-tracker");
const routeLengths = [1, 2, 3, 4, 6, 8];
const routePointsByLength = [0, 1, 2, 4, 7, 10, 15, 18, 21];
const translations = {
  pl: {
    documentTitle: "Wsiąść do pociągu — Tablica wyników",
    gameTitle: "Wsiąść do pociągu",
    gameNight: "WIECZÓR GIER",
    scoreboard: "Tablica wyników",
    intro: "Śledź przebieg gry. Wpisuj punkty każdego gracza.",
    resetGame: "Resetuj grę",
    setupEyebrow: "NOWA GRA",
    setupTitle: "Wybierz graczy i kolory",
    setupIntro: "Zaznacz kolory graczy i wpisz ich imiona. Wybierz co najmniej dwóch graczy.",
    setupError: "Wybierz co najmniej dwóch graczy.",
    startGame: "Rozpocznij grę",
    addTicket: "+",
    addTicketLabel: "Dodaj nowy bilet",
    languageSelector: "Wybór języka",
    routeEyebrow: "PUNKTACJA TRAS",
    routeTitle: "Trasy według koloru pociągu",
    routeIntro: "Prowadź punktację tras, biletów docelowych i dworców wybranych graczy.",
    routeLengthHeader: "Długość trasy",
    playerName: "Imię gracza",
    colorYellow: "Żółty",
    colorBlue: "Niebieski",
    colorBlack: "Czarny",
    colorRed: "Czerwony",
    colorGreen: "Zielony",
    colorPink: "Różowy",
    routeLengthSection: "Długość trasy",
    routeLengthSummary: "Długość trasy",
    routesSection: "Trasy",
    completed: "Ukończone",
    incomplete: "Niezrealizowane",
    destinationTicket: "Bilet docelowy {number}",
    routesSummary: "Trasy",
    stationsSection: "Dworce",
    unusedStations: "Niewykorzystane dworce",
    stationsEach: "4 pkt za każdy",
    stationsSummary: "Dworce",
    europeanExpressSection: "Europejski Ekspres",
    expressBonus: "Bonus 10 pkt",
    noPlayer: "Bez bonusu",
    expressSummary: "Europejski Ekspres",
    summary: "Podsumowanie",
    statusReady: "Gotowi do gry",
    statusTie: "Remis: {players}",
    statusLeader: "{name} prowadzi",
    routeLengthValue: "{count} {unit}",
    trainSingular: "wagon",
    trainFew: "wagony",
    trainMany: "wagonów",
    pointValue: "{points} pkt",
    point: "punkt",
    points: "punkty",
    routeInput: "Trasa {color}, długość: {count} {unit}",
    ticketInput: "{color}, bilet docelowy {number}: {status}",
    stationInput: "Liczba niewykorzystanych dworców ({color})",
    expressInput: "Przyznaj bonus Europejski Ekspres graczowi: {name}",
    playerDefault: "Gracz {number}"
  },
  en: {
    documentTitle: "Ticket to Ride Scoreboard",
    gameTitle: "Ticket to Ride",
    gameNight: "GAME NIGHT",
    scoreboard: "Scoreboard",
    intro: "Keep track of the journey. Add each player's points as you play.",
    resetGame: "Reset game",
    setupEyebrow: "NEW GAME",
    setupTitle: "Choose players and colors",
    setupIntro: "Select each player's color and enter their name. Choose at least two players.",
    setupError: "Choose at least two players.",
    startGame: "Start game",
    addTicket: "+",
    addTicketLabel: "Add ticket",
    languageSelector: "Choose language",
    routeEyebrow: "ROUTE SCORECARD",
    routeTitle: "Routes by train color",
    routeIntro: "Track route points, destination tickets and stations for the selected players.",
    routeLengthHeader: "Route length",
    playerName: "Player name",
    colorYellow: "Yellow",
    colorBlue: "Blue",
    colorBlack: "Black",
    colorRed: "Red",
    colorGreen: "Green",
    colorPink: "Pink",
    routeLengthSection: "Route Length",
    routeLengthSummary: "Route Length",
    routesSection: "Routes",
    completed: "Completed",
    incomplete: "Incomplete",
    destinationTicket: "Destination ticket {number}",
    routesSummary: "Routes",
    stationsSection: "Stations",
    unusedStations: "Unused stations",
    stationsEach: "4 points each",
    stationsSummary: "Stations",
    europeanExpressSection: "European Express",
    expressBonus: "10-point bonus",
    noPlayer: "No player",
    expressSummary: "European Express",
    summary: "Summary",
    statusReady: "Ready to play",
    statusTie: "Tie: {players}",
    statusLeader: "{name} is leading",
    routeLengthValue: "{count} {unit}",
    trainSingular: "train",
    trainFew: "trains",
    trainMany: "trains",
    pointValue: "{points} {unit}",
    point: "point",
    points: "points",
    routeInput: "{color} routes with {count} trains",
    ticketInput: "{color} destination ticket {number}: {status}",
    stationInput: "{color} unused stations",
    expressInput: "Give the 10-point European Express bonus to {name}",
    playerDefault: "Player {number}"
  }
};
let currentLanguage = "pl";
let gameStatus;
let gameStarted = false;
let ticketAddRow;
let ticketRowCount = 0;

function translate(key, values = {}) {
  return translations[currentLanguage][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

function trainUnit(count) {
  if (currentLanguage === "en") {
    return translate(count === 1 ? "trainSingular" : "trainFew");
  }
  if (count === 1) {
    return translate("trainSingular");
  }
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)
    ? translate("trainFew")
    : translate("trainMany");
}

function translatedColor(color) {
  const key = `color${color[0].toUpperCase()}${color.slice(1)}`;
  return translate(key);
}

function buildPlayerSetup() {
  allColorColumns.forEach((column, index) => {
    const color = column.dataset.color;
    const colorKey = `color${color[0].toUpperCase()}${color.slice(1)}`;
    const option = document.createElement("div");
    option.className = "player-option";

    const colorChoice = document.createElement("label");
    colorChoice.className = "player-color-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "player-color-checkbox";
    checkbox.dataset.color = color;
    const train = column.querySelector(".train-illustration").cloneNode(true);
    const colorLabel = document.createElement("span");
    colorLabel.className = "setup-color-name";
    colorLabel.dataset.i18n = colorKey;
    colorLabel.textContent = translate(colorKey);
    colorChoice.append(checkbox, train, colorLabel);

    const nameLabel = document.createElement("label");
    nameLabel.className = "setup-name-field";
    const nameLabelText = document.createElement("span");
    nameLabelText.dataset.i18n = "playerName";
    nameLabelText.textContent = translate("playerName");
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "setup-player-name";
    nameInput.dataset.playerIndex = String(index);
    nameInput.value = translate("playerDefault", { number: index + 1 });
    nameInput.maxLength = 24;
    nameInput.autocomplete = "off";
    nameInput.disabled = true;
    nameLabel.append(nameLabelText, nameInput);

    checkbox.addEventListener("change", () => {
      nameInput.disabled = !checkbox.checked;
      if (playerOptions.querySelectorAll(".player-color-checkbox:checked").length >= 2) {
        setupError.hidden = true;
      }
    });

    option.append(colorChoice, nameLabel);
    playerOptions.append(option);
  });
}

function applyLanguage(language) {
  if (language !== currentLanguage) {
    allColorColumns.forEach((column, index) => {
      const previousDefault = translate("playerDefault", { number: index + 1 });
      const nextDefault = translations[language].playerDefault.replace("{number}", index + 1);
      [
        column.querySelector(".color-name"),
        playerOptions.querySelector(`.setup-player-name[data-player-index="${index}"]`)
      ].forEach((nameInput) => {
        if (nameInput.value === previousDefault) {
          nameInput.value = nextDefault;
        }
      });
    });
  }
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const values = {};
    if (element.dataset.count) {
      const count = Number(element.dataset.count);
      values.count = count;
      values.unit = trainUnit(count);
    }
    if (element.dataset.points) {
      const points = Number(element.dataset.points);
      values.points = points;
      values.unit = points === 1 ? translate("point") : translate("points");
    }
    if (element.dataset.number) {
      values.number = element.dataset.number;
    }
    element.textContent = translate(element.dataset.i18n, values);
  });
  document.title = translate("documentTitle");
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
  });
  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });
  if (gameStarted) {
    updateDynamicTranslations();
    updateScores();
  }
}

function updateDynamicTranslations() {
  scoreRows.querySelectorAll("[data-aria-key]").forEach((element) => {
    const values = {};
    if (element.dataset.color) {
      values.color = translatedColor(element.dataset.color);
    }
    if (element.dataset.routeLength) {
      const count = Number(element.dataset.routeLength);
      values.count = count;
      values.unit = trainUnit(count);
    }
    if (element.dataset.ticketNumber) {
      values.number = element.dataset.ticketNumber;
    }
    if (element.dataset.ticketStatus) {
      values.status = translate(element.dataset.ticketStatus);
    }
    if (element.dataset.ariaKey === "expressInput") {
      const index = colorColumns.findIndex((column) => column.dataset.color === element.dataset.color);
      values.name = colorColumns[index].querySelector(".color-name").value.trim()
        || translate("playerDefault", { number: index + 1 });
    }
    element.setAttribute("aria-label", translate(element.dataset.ariaKey, values));
  });
}

function createCell(tag, text, className) {
  const cell = document.createElement(tag);
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

function createTranslatedCell(tag, key, className) {
  const cell = createCell(tag, translate(key), className);
  cell.dataset.i18n = key;
  return cell;
}

function appendSectionHeading(titleKey) {
  const row = document.createElement("tr");
  row.className = "section-row";
  const heading = createTranslatedCell("th", titleKey);
  heading.scope = "rowgroup";
  const spacer = document.createElement("td");
  spacer.colSpan = colorColumns.length * 2;
  row.append(heading, spacer);
  scoreRows.append(row);
}

function createScoreInput(className, color, ariaKey, attributes = {}) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.value = "0";
  input.inputMode = "numeric";
  input.className = className;
  input.dataset.color = color;
  input.dataset.ariaKey = ariaKey;
  Object.entries(attributes).forEach(([key, value]) => {
    input.dataset[key] = value;
  });
  return input;
}

function appendSummaryRow(titleKey, outputClass) {
  const row = document.createElement("tr");
  row.className = "summary-row";
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.append(createTranslatedCell("span", titleKey));

  if (titleKey === "summary") {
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

function appendSingleInputRow(titleKey, inputClass, ariaKey, noteKey = "") {
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  heading.append(createTranslatedCell("span", titleKey));
  if (noteKey) {
    heading.append(createTranslatedCell("small", noteKey));
  }
  row.append(heading);

  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    const color = column.dataset.color;
    cell.colSpan = 2;
    cell.append(createScoreInput(inputClass, color, ariaKey));
    row.append(cell);
  });
  scoreRows.append(row);
}

function createDestinationTicketRow(ticketNumber) {
  const row = document.createElement("tr");
  row.className = "destination-ticket-row";
  const heading = createTranslatedCell("th", "destinationTicket");
  heading.dataset.number = ticketNumber;
  heading.textContent = translate("destinationTicket", { number: ticketNumber });
  heading.scope = "row";
  row.append(heading);

  colorColumns.forEach((column) => {
    const color = column.dataset.color;
    ["completed", "incomplete"].forEach((status) => {
      const cell = document.createElement("td");
      cell.append(createScoreInput("ticket-points", color, "ticketInput", {
        ticketNumber: String(ticketNumber),
        ticketStatus: status
      }));
      row.append(cell);
    });
  });
  return row;
}

function addDestinationTicket(updateScore = true) {
  ticketRowCount += 1;
  scoreRows.insertBefore(createDestinationTicketRow(ticketRowCount), ticketAddRow);
  if (updateScore) {
    updateScores();
  }
}

function buildScoreRows() {
  appendSectionHeading("routeLengthSection");
  routeLengths.forEach((length) => {
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    const points = document.createElement("small");
    heading.scope = "row";
    const lengthLabel = createTranslatedCell("span", "routeLengthValue");
    lengthLabel.dataset.count = length;
    points.dataset.i18n = "pointValue";
    points.dataset.points = routePointsByLength[length];
    heading.append(lengthLabel, points);
    row.append(heading);

    colorColumns.forEach((column) => {
      const cell = document.createElement("td");
      const input = createScoreInput(
        "route-count",
        column.dataset.color,
        "routeInput",
        { routeLength: String(length) }
      );
      cell.colSpan = 2;
      cell.append(input);
      row.append(cell);
    });
    scoreRows.append(row);
  });
  appendSummaryRow("routeLengthSummary", "route-summary-value");

  appendSectionHeading("routesSection");
  const subheader = document.createElement("tr");
  subheader.className = "route-subheader";
  subheader.append(document.createElement("th"));
  colorColumns.forEach(() => {
    subheader.append(createTranslatedCell("th", "completed"), createTranslatedCell("th", "incomplete"));
  });
  scoreRows.append(subheader);

  ticketRowCount = 0;
  ticketAddRow = document.createElement("tr");
  ticketAddRow.className = "add-ticket-row";
  const ticketButtonCell = document.createElement("td");
  ticketButtonCell.colSpan = 1 + colorColumns.length * 2;
  const ticketButton = document.createElement("button");
  ticketButton.type = "button";
  ticketButton.className = "reset-button";
  ticketButton.dataset.i18n = "addTicket";
  ticketButton.dataset.i18nAriaLabel = "addTicketLabel";
  ticketButton.textContent = translate("addTicket");
  ticketButton.setAttribute("aria-label", translate("addTicketLabel"));
  ticketButton.addEventListener("click", () => addDestinationTicket());
  ticketButtonCell.append(ticketButton);
  ticketAddRow.append(ticketButtonCell);
  scoreRows.append(ticketAddRow);
  addDestinationTicket(false);
  appendSummaryRow("routesSummary", "ticket-summary-value");

  appendSectionHeading("stationsSection");
  appendSingleInputRow("unusedStations", "station-count", "stationInput", "stationsEach");
  appendSummaryRow("stationsSummary", "station-summary-value");

  appendSectionHeading("europeanExpressSection");
  const expressRow = document.createElement("tr");
  const expressHeading = createTranslatedCell("th", "expressBonus");
  expressHeading.scope = "row";
  const noneLabel = document.createElement("label");
  noneLabel.className = "express-choice-label";
  const noneChoice = document.createElement("input");
  noneChoice.type = "radio";
  noneChoice.name = "european-express";
  noneChoice.value = "none";
  noneChoice.checked = true;
  noneChoice.className = "express-choice";
  noneLabel.append(noneChoice, createTranslatedCell("span", "noPlayer"));
  expressHeading.append(noneLabel);
  expressRow.append(expressHeading);

  colorColumns.forEach((column) => {
    const cell = document.createElement("td");
    const color = column.dataset.color;
    const label = document.createElement("label");
    const choice = document.createElement("input");
    cell.colSpan = 2;
    label.className = "express-choice-label";
    choice.type = "radio";
    choice.name = "european-express";
    choice.value = color;
    choice.className = "express-choice";
    choice.dataset.color = color;
    choice.dataset.ariaKey = "expressInput";
    label.append(choice, document.createTextNode("+10"));
    cell.append(label);
    expressRow.append(cell);
  });
  scoreRows.append(expressRow);
  appendSummaryRow("expressSummary", "express-summary-value");

  appendSummaryRow("summary", "player-summary-value");
}

function updateScores() {
  const totals = [];
  const expressColor = scoreRows.querySelector('input[name="european-express"]:checked')?.value;
  updateDynamicTranslations();

  colorColumns.forEach((column) => {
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
  });

  const maxScore = Math.max(...totals);
  const ranking = totals
    .map((score, index) => ({ score, index }))
    .sort((first, second) => second.score - first.score);
  let rank = 0;
  let previousScore;
  ranking.forEach(({ score, index }, position) => {
    if (position === 0 || score !== previousScore) {
      rank = position + 1;
    }
    const color = colorColumns[index].dataset.color;
    const summaryCell = scoreRows.querySelector(`.player-summary-value[data-color="${color}"]`);
    if (maxScore !== 0 && rank <= 3) {
      summaryCell.dataset.rank = String(rank);
    } else {
      delete summaryCell.dataset.rank;
    }
    previousScore = score;
  });

  const leaders = totals
    .map((score, index) => ({
      score,
      name: colorColumns[index].querySelector(".color-name").value.trim()
        || translate("playerDefault", { number: index + 1 })
    }))
    .filter((player) => player.score === maxScore);

  if (maxScore === 0) {
    gameStatus.textContent = translate("statusReady");
  } else if (leaders.length > 1) {
    gameStatus.textContent = translate("statusTie", { players: leaders.map((player) => player.name).join(", ") });
  } else {
    gameStatus.textContent = translate("statusLeader", { name: leaders[0].name });
  }
}

function startGame(event) {
  event.preventDefault();
  const selectedColors = new Set(
    [...playerOptions.querySelectorAll(".player-color-checkbox:checked")]
      .map((checkbox) => checkbox.dataset.color)
  );
  if (selectedColors.size < 2) {
    setupError.hidden = false;
    playerOptions.querySelector(".player-color-checkbox").focus();
    return;
  }

  colorColumns = allColorColumns.filter((column) => selectedColors.has(column.dataset.color));
  routeTracker.style.setProperty("--player-count", String(colorColumns.length));
  allColorColumns.forEach((column, index) => {
    const selected = selectedColors.has(column.dataset.color);
    column.hidden = !selected;
    if (selected) {
      const setupName = playerOptions.querySelector(`.setup-player-name[data-player-index="${index}"]`);
      column.querySelector(".color-name").value = setupName.value.trim()
        || translate("playerDefault", { number: index + 1 });
    }
  });

  setupSection.hidden = true;
  routeTracker.hidden = false;
  resetButton.hidden = false;
  gameStarted = true;
  buildScoreRows();
  colorColumns.forEach((column) => {
    column.querySelector(".color-name").addEventListener("input", updateScores);
  });
  gameStatus = document.querySelector("#game-status");
  scoreRows.addEventListener("input", updateScores);
  scoreRows.addEventListener("change", updateScores);
  applyLanguage(currentLanguage);
}

function resetGame() {
  colorColumns.forEach((column) => {
    const index = allColorColumns.indexOf(column);
    column.querySelector(".color-name").value = translate("playerDefault", { number: index + 1 });
  });
  scoreRows.querySelectorAll(".destination-ticket-row").forEach((row) => row.remove());
  ticketRowCount = 0;
  addDestinationTicket(false);
  scoreRows.querySelectorAll(".route-count, .ticket-points, .station-count").forEach((input) => {
    input.value = "0";
  });
  scoreRows.querySelector('.express-choice[value="none"]').checked = true;
  updateScores();
}

buildPlayerSetup();
setupForm.addEventListener("submit", startGame);
languageButtons.forEach((button) => {
  button.addEventListener("click", () => applyLanguage(button.dataset.language));
});
resetButton.addEventListener("click", resetGame);
applyLanguage(currentLanguage);
