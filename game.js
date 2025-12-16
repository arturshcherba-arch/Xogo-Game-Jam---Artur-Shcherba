// --------- REFERENCIAS ----------
const startBtn = document.getElementById("startBtn");
const menu = document.getElementById("menu");

const scoreSpan = document.getElementById("score");
const timeLeftSpan = document.getElementById("timeLeft");
const statusText = document.getElementById("statusText");
const infoText = document.getElementById("infoText");

const sequenceSlots = document.getElementById("sequenceSlots");
const fishButtonsContainer = document.getElementById("fishButtons");
const inputSlots = document.getElementById("inputSlots");

const confirmBtn = document.getElementById("confirmBtn");
const clearBtn = document.getElementById("clearBtn");

const endPanel = document.getElementById("endPanel");
const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");
const retryBtn = document.getElementById("retryBtn");

// --------- CONFIG ----------
const MEMO_TIME = 5;      // segundos para memorizar
const ANSWER_TIME = 30;   // segundos para responder
const SEQ_LENGTH = 4;     // longitud de la combinación

// 5 peces posibles
const fishTypes = [
  { id: "sardina",  name: "Sardina",  class: "fish-sardina" },
  { id: "xurelo",   name: "Xurelo",   class: "fish-xurelo" },
  { id: "robaliza", name: "Robaliza", class: "fish-robaliza" },
  { id: "pulpo",    name: "Pulpo",    class: "fish-pulpo" },
  { id: "rodaballo", name: "Rodaballo", class: "fish-rodaballo" }
];

// estado
let score = 0;
let currentSequence = [];
let playerInput = [];
let phase = "idle"; // "memorize" | "answer"
let timer = null;
let timeLeft = 0;

// --------- CREAR UI PECES ----------
function createFishIcon(fishClass) {
  const icon = document.createElement("div");
  icon.className = "fish-icon " + fishClass;

  const body = document.createElement("div");
  body.className = "fish-body";
  icon.appendChild(body);

  const tail = document.createElement("div");
  tail.className = "fish-tail";
  icon.appendChild(tail);

  const eye = document.createElement("div");
  eye.className = "fish-eye";
  icon.appendChild(eye);

  return icon;
}

function createFishButtons() {
  fishButtonsContainer.innerHTML = "";
  fishTypes.forEach((fish) => {
    const btn = document.createElement("button");
    btn.className = "fish-btn";
    btn.type = "button";

    const icon = createFishIcon(fish.class);
    btn.appendChild(icon);

    const label = document.createElement("span");
    label.textContent = fish.name;
    label.style.fontSize = "0.75rem";
    btn.appendChild(label);

    btn.addEventListener("click", () => handleFishClick(fish.id));
    fishButtonsContainer.appendChild(btn);
  });
}

function createSlots(container, length) {
  container.innerHTML = "";
  for (let i = 0; i < length; i++) {
    const slot = document.createElement("div");
    slot.className = "slot";
    container.appendChild(slot);
  }
}

// --------- LÓGICA DE JUEGO ----------
function randomSequence() {
  const seq = [];
  for (let i = 0; i < SEQ_LENGTH; i++) {
    const idx = Math.floor(Math.random() * fishTypes.length);
    seq.push(fishTypes[idx].id);
  }
  return seq;
}

function showSequence(seq) {
  const slots = sequenceSlots.querySelectorAll(".slot");
  slots.forEach((slot, i) => {
    const fishId = seq[i];
    const fish = fishTypes.find((f) => f.id === fishId);
    slot.textContent = "";
    slot.style.borderStyle = "solid";
    slot.innerHTML = "";
    if (fish) {
      const icon = createFishIcon(fish.class);
      slot.appendChild(icon);
    }
  });
}

function hideSequence() {
  const slots = sequenceSlots.querySelectorAll(".slot");
  slots.forEach((slot) => {
    slot.innerHTML = "";
    slot.style.borderStyle = "dashed";
    slot.style.background = "rgba(15,23,42,0.9)";
  });
}

function updateInputSlots() {
  const slots = inputSlots.querySelectorAll(".slot");
  slots.forEach((slot, i) => {
    const fishId = playerInput[i];
    slot.innerHTML = "";
    slot.style.borderStyle = "dashed";
    if (fishId) {
      const fish = fishTypes.find((f) => f.id === fishId);
      if (fish) {
        slot.style.borderStyle = "solid";
        const icon = createFishIcon(fish.class);
        slot.appendChild(icon);
      }
    } else {
      slot.style.background = "rgba(15,23,42,0.9)";
    }
  });

  const full = playerInput.length === SEQ_LENGTH;
  confirmBtn.disabled = !full;
  clearBtn.disabled = playerInput.length === 0;
}

function handleFishClick(fishId) {
  if (phase !== "answer") return;
  if (playerInput.length >= SEQ_LENGTH) return;
  playerInput.push(fishId);
  updateInputSlots();
}

function startTimer(seconds, onEnd) {
  if (timer) clearInterval(timer);
  timeLeft = seconds;
  timeLeftSpan.textContent = timeLeft;
  timer = setInterval(() => {
    timeLeft--;
    timeLeftSpan.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      timer = null;
      onEnd();
    }
  }, 1000);
}

// --------- FASES ---------
function startRound() {
  phase = "memorize";
  statusText.textContent = "memoriza";
  infoText.textContent = "Tes 5 segundos para lembrar a combinación.";
  playerInput = [];
  updateInputSlots();

  currentSequence = randomSequence();
  showSequence(currentSequence);

  confirmBtn.disabled = true;
  clearBtn.disabled = true;

  startTimer(MEMO_TIME, () => {
    hideSequence();
    startAnswerPhase();
  });
}

function startAnswerPhase() {
  phase = "answer";
  statusText.textContent = "responde";
  infoText.textContent = "Escolle os 4 peixes na orde correcta.";
  playerInput = [];
  updateInputSlots();

  startTimer(ANSWER_TIME, () => {
    endGame(false, "Se che acabou o tempo para responder.");
  });
}

function checkAnswer() {
  if (playerInput.length !== SEQ_LENGTH) return;
  const correct = playerInput.every((id, i) => id === currentSequence[i]);
  if (correct) {
    score++;
    scoreSpan.textContent = score;
    statusText.textContent = "correcto!";
    infoText.textContent = "Ben feito! Nova combinación...";
    setTimeout(() => {
      startRound();
    }, 1000);
  } else {
    endGame(false, "A combinación non é correcta.");
  }
}

function endGame(won, reason) {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  phase = "idle";
  statusText.textContent = "fin da partida";
  endTitle.textContent = won ? "Bo traballo!" : "Has perdido";
  endMessage.textContent = reason + ` Puntuación final: ${score}.`;
  endPanel.classList.remove("hidden");
}

// --------- EVENTOS ---------
startBtn.addEventListener("click", () => {
  menu.style.display = "none";
  score = 0;
  scoreSpan.textContent = score;
  endPanel.classList.add("hidden");
  startRound();
});

confirmBtn.addEventListener("click", () => {
  if (phase === "answer") {
    checkAnswer();
  }
});

clearBtn.addEventListener("click", () => {
  if (phase === "answer") {
    playerInput = [];
    updateInputSlots();
  }
});

retryBtn.addEventListener("click", () => {
  endPanel.classList.add("hidden");
  score = 0;
  scoreSpan.textContent = score;
  startRound();
});

// --------- INICIO ---------
createFishButtons();
createSlots(sequenceSlots, SEQ_LENGTH);
createSlots(inputSlots, SEQ_LENGTH);
updateInputSlots();
timeLeftSpan.textContent = "0";
statusText.textContent = "esperando...";