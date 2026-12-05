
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
    "배움에는 끝이 없으며 호기심은 언제나 새로운 가능성을 만든다.",
    "프로그래밍은 문제를 분석하고 해결하는 창의적인 과정이다.",
    "세상에 없던 새로운 것을 만드는 일은 정말 멋진 경험이다.",
    "작은 습관이 모여 커다란 변화를 만들어 낼 수 있다.",
    "자신의 생각을 코드로 표현하는 능력은 매우 강력하다.",
    "매일 조금씩 발전하는 것이 결국 가장 빠른 성장 방법이다."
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
    "Curiosity is the engine that drives innovation and discovery.",
    "Good software is built by solving problems one step at a time.",
    "Every challenge is an opportunity to learn something new.",
    "The best way to predict the future is to create it.",
    "Keep exploring and never lose your curiosity about the world.",
    "Great achievements begin with a single small step."
  ]
};

const state = {
  language: "ko",
  duration: 60,
  remaining: 60,
  sentence: "",
  running: false,
  finished: false,
  timer: null,
  startedAt: null,
  totalCharacters: 0,
  correctCharacters: 0,
  errors: 0,
  completedSentences: 0,
  sentencePool: [],
  poolIndex: 0
};

function getRecordKey() {
  return `typing-arena-best-${state.language}-${state.duration}`;
}

function loadBest() {
  const record = localStorage.getItem(getRecordKey());

  elements.bestRecord.textContent = record
    ? `${record} ${state.language === "ko" ? "CPM" : "WPM"}`
    : "기록 없음";
}

function createSentencePool() {
  const source = [...sentences[state.language]];

  // 문장이 부족하지 않도록 여러 번 섞어서 준비
  state.sentencePool = [];

  for (let round = 0; round < 10; round++) {
    const shuffled = [...source];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    state.sentencePool.push(...shuffled);
  }

  state.poolIndex = 0;
}

function getNextSentence() {
  if (state.poolIndex >= state.sentencePool.length) {
    createSentencePool();
  }

  return state.sentencePool[state.poolIndex++];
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

function setSettingsDisabled(disabled) {
  document.querySelectorAll(".segmented button").forEach(button => {
    button.disabled = disabled;
  });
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
      span.className = actual === expected
        ? "correct"
        : "incorrect";
    } else if (i === typed.length) {
      span.className = "current";
    }

    fragment.appendChild(span);
  }

  elements.textDisplay.replaceChildren(fragment);
}

function updateStats() {
  const elapsed = state.duration - state.remaining;

  const speed = elapsed > 0
    ? Math.round(
        state.correctCharacters / elapsed * 60 /
        (state.language === "en" ? 5 : 1)
      )
    : 0;

  const accuracy = state.totalCharacters > 0
    ? Math.round(
        state.correctCharacters / state.totalCharacters * 100
      )
    : 100;

  elements.speed.textContent = speed;
  elements.accuracy.innerHTML = `${accuracy}<span>%</span>`;
  elements.errors.textContent = state.errors;

  elements.characterCount.textContent =
    `${state.totalCharacters} 글자 입력`;

  const progress = (elapsed / state.duration) * 100;
  elements.progressBar.style.width = `${progress}%`;
}

function updateTimer() {
  elements.timeLeft.innerHTML = `${state.remaining}<span>s</span>`;
}

function updateDisplay() {
  renderSentence();
  updateStats();
}

function resetGame() {
  clearInterval(state.timer);

  state.running = false;
  state.finished = false;
  state.remaining = state.duration;
  state.totalCharacters = 0;
  state.correctCharacters = 0;
  state.errors = 0;
  state.completedSentences = 0;
  state.startedAt = null;

  createSentencePool();
  state.sentence = getNextSentence();

  elements.typingInput.value = "";
  elements.typingInput.disabled = true;

  elements.resultPanel.hidden = true;
  elements.typingHint.textContent = "경기 시작 버튼을 눌러 시작해.";
  elements.startButtonText.textContent = "경기 시작";

  setStatus("READY");
  setSettingsDisabled(false);

  updateDisplay();
  updateTimer();
  loadBest();
}

function startGame() {
  if (state.running) return;

  if (state.finished) {
    resetGame();
  }

  state.running = true;
  state.startedAt = Date.now();

  elements.typingInput.disabled = false;
  elements.typingInput.focus();

  elements.typingHint.textContent = "제한 시간 안에 최대한 정확하게 입력해!";
  elements.startButtonText.textContent = "진행 중...";

  setStatus("RUNNING");
  setSettingsDisabled(true);

  state.timer = setInterval(() => {
    const elapsed = Math.floor(
      (Date.now() - state.startedAt) / 1000
    );

    state.remaining = Math.max(0, state.duration - elapsed);

    updateTimer();
    updateStats();

    if (state.remaining <= 0) {
      finishGame();
    }
  }, 100);
}

function nextSentence() {
  state.completedSentences++;
  state.sentence = getNextSentence();

  elements.typingInput.value = "";

  renderSentence();

  elements.typingHint.textContent =
    `다음 문장! 완료한 문장 ${state.completedSentences}개`;
}

function onTyping() {
  if (!state.running) return;

  const input = elements.typingInput.value;

  // 현재 문장보다 길게 입력하지 않도록 제한
  if (input.length > state.sentence.length) {
    elements.typingInput.value =
      input.slice(0, state.sentence.length);
  }

  const typed = elements.typingInput.value;

  // 현재 입력 내용 기준으로 전체 통계 계산
  state.totalCharacters = state.completedCharacterCount +
    typed.length;

  let correct = 0;
  let errors = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === state.sentence[i]) {
      correct++;
    } else {
      errors++;
    }
  }

  state.correctCharacters =
    state.completedCorrectCount + correct;

  state.errors =
    state.completedErrorCount + errors;

  renderSentence();
  updateStats();

  // 문장 전체를 정확하게 입력하면 다음 문장으로 이동
  if (typed === state.sentence) {
    state.completedCharacterCount += typed.length;
    state.completedCorrectCount += typed.length;
    nextSentence();
  }
}

function finishGame() {
  if (!state.running) return;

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
  const elapsed = state.duration;

  const speed = Math.round(
    state.correctCharacters / elapsed * 60 /
    (state.language === "en" ? 5 : 1)
  );

  const accuracy = state.totalCharacters > 0
    ? Math.round(
        state.correctCharacters / state.totalCharacters * 100
      )
    : 100;

  const completion = state.totalCharacters > 0
    ? Math.round(
        state.completedSentences /
        Math.max(1, state.completedSentences + 1) * 100
      )
    : 0;

  elements.finalSpeed.textContent = speed;
  elements.speedUnit.textContent =
    state.language === "ko" ? "CPM" : "WPM";

  elements.finalAccuracy.textContent = `${accuracy}%`;
  elements.finalCharacters.textContent = state.totalCharacters;
  elements.finalErrors.textContent = state.errors;
  elements.finalCompletion.textContent = `${completion}%`;

  const key = getRecordKey();
  const oldRecord = Number(localStorage.getItem(key) || 0);

  if (speed > oldRecord) {
    localStorage.setItem(key, speed);
    elements.resultMessage.textContent =
      "🎉 새로운 개인 최고 기록이야!";
  } else if (accuracy >= 95) {
    elements.resultMessage.textContent =
      "정확도가 훌륭해! 다음에는 속도도 높여 보자.";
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

// 누적 통계
state.completedCharacterCount = 0;
state.completedCorrectCount = 0;
state.completedErrorCount = 0;

// 기존 onTyping의 누적 통계값을 포함하도록 초기화
const originalResetGame = resetGame;

resetGame = function () {
  state.completedCharacterCount = 0;
  state.completedCorrectCount = 0;
  state.completedErrorCount = 0;
  originalResetGame();
};

selectOption(elements.languageOptions, value => {
  state.language = value;
  resetGame();
});

selectOption(elements.durationOptions, value => {
  state.duration = Number(value);
  resetGame();
});

elements.startButton.addEventListener("click", startGame);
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

// 최초 실행
resetGame();
