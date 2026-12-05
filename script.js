
const $ = id => document.getElementById(id);

const elements = {
  languageOptions: $("languageOptions"),
  durationOptions: $("durationOptions"),
  timeLeft: $("timeLeft"),
  speed: $("speed"),
  accuracy: $("accuracy"),
  errors: $("errors"),
  textDisplay: $("textDisplay"),
  typingInput: $("typingInput"),
  typingHint: $("typingHint"),
  characterCount: $("characterCount"),
  progressBar: $("progressBar"),
  gameStatus: $("gameStatus"),
  startButton: $("startButton"),
  startButtonText: $("startButtonText"),
  resetButton: $("resetButton"),
  bestRecord: $("bestRecord"),
  resultPanel: $("resultPanel"),
  finalSpeed: $("finalSpeed"),
  speedUnit: $("speedUnit"),
  finalAccuracy: $("finalAccuracy"),
  finalCharacters: $("finalCharacters"),
  finalErrors: $("finalErrors"),
  finalCompletion: $("finalCompletion"),
  resultMessage: $("resultMessage"),
  replayButton: $("replayButton")
};

const sentences = {
  ko: [
    "작은 아이디어가 모이면 세상을 바꾸는 커다란 결과물이 만들어진다.",
    "꾸준히 연습하는 사람은 결국 자신의 한계를 넘어설 수 있다.",
    "새로운 기술을 배우는 과정은 언제나 흥미롭고 즐거운 모험이다.",
    "빠르게 가는 것보다 올바른 방향으로 꾸준히 나아가는 것이 중요하다.",
    "오늘의 작은 도전이 내일의 놀라운 실력으로 이어질 수 있다.",
    "생각만 하는 것보다 직접 만들어 보는 것이 훨씬 재미있다.",
    "좋은 프로그램은 복잡한 문제를 단순하고 편리하게 해결해 준다.",
    "실패는 끝이 아니라 더 나은 방법을 찾는 과정의 일부이다.",
    "집중력을 발휘하고 키보드 위에서 나만의 기록을 만들어 보자.",
    "배움에는 끝이 없으며 호기심은 언제나 새로운 가능성을 만든다."
  ],
  en: [
    "Great things are done by a series of small things brought together.",
    "Practice makes progress, and every attempt makes you better.",
    "Technology is best when it brings people together.",
    "The secret of getting ahead is getting started.",
    "Never stop learning because life never stops teaching.",
    "Every great developer you know started with a simple idea.",
    "Small steps every day lead to big changes over time.",
    "Focus on progress rather than trying to be perfect.",
    "Create something useful and share it with the world.",
    "Curiosity is the engine that drives innovation and discovery."
  ]
};

const state = {
  language: "ko",
  duration: 30,
  remaining: 30,
  sentence: "",
  startedAt: null,
  timer: null,
  running: false,
  finished: false,
  errors: 0,
  lastInput: "",
  correctCharacters: 0
};

function getRecordKey() {
  return `typing-arena-best-${state.language}-${state.duration}`;
}

function loadBest() {
  const record = localStorage.getItem(getRecordKey());

  elements.bestRecord.textContent = record
    ? `${record} ${state.language === "ko" ? "타/분" : "WPM"}`
    : "기록 없음";
}

function randomSentence() {
  const list = sentences[state.language];
  return list[Math.floor(Math.random() * list.length)];
}

function setStatus(status) {
  elements.gameStatus.textContent = status;
  elements.gameStatus.className = "status";

  if (status === "RUNNING") {
    elements.gameStatus.classList.add("running");
  }

  if (status === "FINISHED") {
    elements.gameStatus.classList.add("finished");
  }
}

function renderSentence() {
  const typed = elements.typingInput.value;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < state.sentence.length; i++) {
    const span = document.createElement("span");
    const expected = state.sentence[i];
    const actual = typed[i];

    span.textContent = expected;

    if (actual !== undefined) {
      span.className = actual === expected ? "correct" : "incorrect";
    } else if (i === typed.length) {
      span.className = "current";
    }

    fragment.appendChild(span);
  }

  elements.textDisplay.replaceChildren(fragment);
}

function calculateStats() {
  const typed = elements.typingInput.value;
  const elapsed = state.duration - state.remaining;

  let correct = 0;
  let errors = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === state.sentence[i]) {
      correct++;
    } else {
      errors++;
    }
  }

  const accuracy = typed.length === 0
    ? 100
    : Math.round(correct / typed.length * 100);

  let speed;

  if (state.language === "ko") {
    speed = elapsed > 0
      ? Math.round(correct / elapsed * 60)
      : 0;
  } else {
    speed = elapsed > 0
      ? Math.round(correct / 5 / elapsed * 60)
      : 0;
  }

  return {
    correct,
    errors,
    accuracy,
    speed,
    typed: typed.length
  };
}

function updateStats() {
  const stats = calculateStats();

  elements.speed.textContent = stats.speed;
  elements.accuracy.innerHTML = `${stats.accuracy}<span>%</span>`;
  elements.errors.textContent = stats.errors;
  elements.characterCount.textContent =
    `${stats.typed} / ${state.sentence.length}`;

  const progress = state.sentence.length
    ? Math.min(100, stats.typed / state.sentence.length * 100)
    : 0;

  elements.progressBar.style.width = `${progress}%`;
}

function updateTimer() {
  elements.timeLeft.innerHTML = `${state.remaining}<span>s</span>`;
}

function setSettingsDisabled(disabled) {
  document.querySelectorAll(".segmented button").forEach(button => {
    button.disabled = disabled;
  });
}

function resetGame() {
  clearInterval(state.timer);

  state.running = false;
  state.finished = false;
  state.remaining = state.duration;
  state.errors = 0;
  state.lastInput = "";
  state.correctCharacters = 0;
  state.startedAt = null;
  state.sentence = randomSentence();

  elements.typingInput.value = "";
  elements.typingInput.disabled = true;

  elements.resultPanel.hidden = true;
  elements.typingHint.textContent = "경기 시작 버튼을 눌러 시작해.";
  elements.startButtonText.textContent = "경기 시작";

  setStatus("READY");
  setSettingsDisabled(false);

  renderSentence();
  updateTimer();
  updateStats();
  loadBest();
}

function startGame() {
  if (state.running) return;

  if (state.finished) {
    resetGame();
  }

  state.running = true;
  state.finished = false;
  state.startedAt = Date.now();

  elements.typingInput.disabled = false;
  elements.typingInput.focus();

  elements.typingHint.textContent = "지금부터 기록을 측정해!";
  elements.startButtonText.textContent = "진행 중...";

  setStatus("RUNNING");
  setSettingsDisabled(true);

  state.timer = setInterval(() => {
    state.remaining--;

    updateTimer();
    updateStats();

    if (state.remaining <= 0) {
      finishGame();
    }
  }, 1000);
}

function finishGame() {
  clearInterval(state.timer);

  state.running = false;
  state.finished = true;
  state.remaining = 0;

  elements.typingInput.disabled = true;
  elements.startButtonText.textContent = "경기 완료";
  elements.typingHint.textContent = "경기가 종료됐어.";

  setStatus("FINISHED");
  setSettingsDisabled(false);

  updateTimer();
  updateStats();
  showResults();
}

function showResults() {
  const stats = calculateStats();
  const unit = state.language === "ko" ? "CPM" : "WPM";

  elements.finalSpeed.textContent = stats.speed;
  elements.speedUnit.textContent = unit;
  elements.finalAccuracy.textContent = `${stats.accuracy}%`;
  elements.finalCharacters.textContent = stats.typed;
  elements.finalErrors.textContent = stats.errors;

  const completion = Math.round(
    Math.min(100, stats.typed / state.sentence.length * 100)
  );

  elements.finalCompletion.textContent = `${completion}%`;

  const key = getRecordKey();
  const oldRecord = Number(localStorage.getItem(key) || 0);

  if (stats.speed > oldRecord) {
    localStorage.setItem(key, stats.speed);
    elements.resultMessage.textContent =
      "🎉 새로운 개인 최고 기록이야! 정말 잘했어!";
  } else if (stats.accuracy >= 95) {
    elements.resultMessage.textContent =
      "정확도가 훌륭해! 이제 속도도 조금씩 높여 보자.";
  } else {
    elements.resultMessage.textContent =
      "좋은 도전이었어. 다시 도전해서 기록을 갱신해 봐!";
  }

  loadBest();
  elements.resultPanel.hidden = false;

  elements.resultPanel.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

function onTyping() {
  if (!state.running) return;

  const typed = elements.typingInput.value;

  if (typed.length > state.sentence.length) {
    elements.typingInput.value = typed.slice(0, state.sentence.length);
  }

  renderSentence();
  updateStats();

  if (elements.typingInput.value === state.sentence) {
    finishGame();
  }
}

function selectOption(container, callback) {
  container.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      if (state.running) return;

      container.querySelectorAll("button").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");
      callback(button.dataset.value);
    });
  });
}

selectOption(elements.languageOptions, value => {
  state.language = value;
  resetGame();
});

selectOption(elements.durationOptions, value => {
  state.duration = Number(value);
  resetGame();
});

elements.startButton.addEventListener("click", () => {
  if (!state.running && !state.finished) {
    startGame();
  }
});

elements.resetButton.addEventListener("click", resetGame);

elements.replayButton.addEventListener("click", () => {
  resetGame();
  startGame();
});

elements.typingInput.addEventListener("input", onTyping);

elements.typingInput.addEventListener("paste", event => {
  event.preventDefault();
});

elements.typingInput.addEventListener("keydown", event => {
  if (event.key === "Tab") {
    event.preventDefault();
  }
});

resetGame();
