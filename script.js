
const $ = (id) => document.getElementById(id);

const state = {
  language: "ko",
  duration: 30,
  sentence: "",
  started: false,
  finished: false,
  startedAt: 0,
  deadline: Infinity,
  timer: null,
  baseTyped: 0,
  baseCorrect: 0,
  baseErrors: 0
};

const koreanTexts = [
  "프로그래밍은 단순히 코드를 작성하는 일이 아니다. 문제를 이해하고 해결 방법을 고민하며, 그것을 컴퓨터가 실행할 수 있는 형태로 표현하는 과정이다. 처음에는 작은 오류 하나를 찾는 데에도 많은 시간이 걸릴 수 있지만, 경험이 쌓이면 문제를 더 빠르게 분석하고 해결할 수 있다. 중요한 것은 완벽한 코드를 처음부터 작성하는 것이 아니라, 계속 실험하고 개선하는 태도다.",
  "인터넷은 전 세계의 컴퓨터와 네트워크를 연결하는 거대한 시스템이다. 우리는 인터넷을 통해 정보를 검색하고, 다른 사람과 소통하고, 다양한 서비스를 이용한다. 하지만 인터넷에 있는 모든 정보가 정확한 것은 아니다. 정보를 사용할 때는 출처를 확인하고 여러 자료를 비교하는 습관이 필요하다. 기술이 발전할수록 정보를 올바르게 판단하는 능력도 중요해진다.",
  "컴퓨터는 사람이 입력한 명령을 처리하고 그 결과를 출력하는 기계다. CPU는 명령을 실행하고 메모리는 작업에 필요한 데이터를 저장한다. 저장 장치는 파일과 프로그램을 보관하며 운영체제는 하드웨어와 소프트웨어 사이에서 다양한 작업을 관리한다. 각각의 부품은 서로 협력하여 하나의 컴퓨터를 구성한다. 컴퓨터의 구조를 이해하면 프로그램이 동작하는 원리도 더 쉽게 이해할 수 있다.",
  "좋은 프로젝트를 만들기 위해서는 먼저 해결하려는 문제가 무엇인지 생각해야 한다. 기능을 무작정 추가하기보다는 실제로 필요한 기능부터 구현하는 것이 좋다. 작은 기능을 하나씩 완성하고 테스트하면 오류를 찾기도 쉽다. 사용자가 직접 프로그램을 실행해 보고 불편한 점을 알려 주면 더 나은 결과물을 만들 수 있다. 완성도는 기능의 개수보다 세부적인 부분에서 결정되기도 한다.",
  "과학은 자연에서 일어나는 현상을 관찰하고 그 원리를 설명하려는 학문이다. 과학자들은 가설을 세우고 실험과 관찰을 통해 그 가설이 맞는지 확인한다. 예상과 다른 결과가 나오더라도 그것은 새로운 사실을 발견할 기회가 될 수 있다. 기존의 생각을 의심하고 증거를 바탕으로 판단하는 태도는 과학뿐 아니라 일상생활에서도 중요하다.",
  "우주에는 우리가 아직 알지 못하는 수많은 천체와 현상이 존재한다. 별은 내부에서 일어나는 핵융합 반응을 통해 에너지를 방출하며 행성은 별 주위를 공전한다. 은하에는 수많은 별과 가스, 먼지 등이 모여 있다. 천문학자들은 망원경과 탐사선을 이용해 우주의 구조와 역사를 연구한다. 새로운 관측 기술이 발전할수록 인류가 이해하는 우주의 범위도 넓어지고 있다.",
  "역사는 과거에 일어난 사건을 기록하고 분석하는 학문이다. 단순히 연도와 인물의 이름을 외우는 것만으로는 역사적 사건을 충분히 이해하기 어렵다. 당시 사람들의 상황과 사회 구조, 경제적 조건, 주변 국가와의 관계 등을 함께 살펴보아야 한다. 같은 사건도 관점에 따라 다르게 해석될 수 있기 때문에 다양한 자료를 비교하는 과정이 중요하다.",
  "소프트웨어를 개발할 때 테스트는 매우 중요한 과정이다. 프로그램이 정상적으로 작동하는 상황뿐 아니라 예상하지 못한 입력이나 예외적인 상황에서도 올바르게 동작하는지 확인해야 한다. 오류를 발견하면 원인을 분석하고 수정한 뒤 다시 테스트한다. 이런 과정을 반복하면 프로그램의 안정성과 신뢰성을 높일 수 있다. 테스트는 개발이 끝난 뒤에만 하는 작업이 아니라 개발 전체에 걸쳐 이루어져야 한다.",
  "새로운 기술을 배우는 가장 좋은 방법 중 하나는 직접 만들어 보는 것이다. 설명을 읽는 것만으로는 이해하기 어려운 개념도 작은 실습을 진행하면 훨씬 명확해진다. 처음부터 복잡한 결과물을 목표로 삼을 필요는 없다. 간단한 프로그램을 만들고 기능을 하나씩 추가하면서 작동 원리를 확인하면 된다. 실패한 시도 역시 다음 단계로 나아가는 데 도움이 되는 경험이다.",
  "시간을 효율적으로 사용하려면 해야 할 일을 구체적으로 나누는 것이 좋다. 막연하게 큰 목표만 생각하면 어디서부터 시작해야 할지 결정하기 어렵다. 하지만 목표를 작은 단계로 나누면 지금 해야 할 일이 분명해진다. 모든 일을 한 번에 끝내려고 하기보다는 중요한 작업부터 차근차근 진행하는 편이 효과적이다. 꾸준한 실천은 작은 결과를 모아 큰 성과로 이어지게 한다."
];

const englishTexts = [
  "Programming is not simply the act of writing code. It is a process of understanding problems, designing solutions, and expressing those solutions in a form that a computer can execute. Beginners may spend a long time finding a single mistake, but experience makes it easier to analyze problems and solve them. The most important skill is not writing perfect code immediately. It is the ability to experiment, learn from mistakes, and improve a project step by step.",
  "The internet connects computers and networks across the world. People use it to search for information, communicate with others, and access countless services. However, not everything published online is accurate or trustworthy. It is important to check where information comes from and compare different sources before accepting a claim. As technology continues to develop, the ability to evaluate information carefully becomes increasingly valuable in everyday life.",
  "A computer is a machine that processes instructions and produces results. The central processing unit executes instructions, while memory temporarily stores information needed for current tasks. Storage devices keep programs and files for later use. The operating system manages hardware resources and provides an environment in which applications can run. Understanding how these components work together makes it easier to understand what happens when software is executed.",
  "Building a useful project begins with identifying a problem worth solving. Adding many features does not automatically make a program better. It is often more effective to implement the most important functions first and test them carefully. Small improvements can make a significant difference to the final result. Feedback from people who actually use the software can reveal problems that developers might not notice on their own.",
  "Science is a way of understanding the natural world through observation, experiments, and evidence. Scientists develop hypotheses and test them to discover whether their explanations match reality. Unexpected results are not necessarily failures because they can lead to new questions and discoveries. Scientific progress depends on curiosity, careful reasoning, and a willingness to change existing ideas when reliable evidence supports a better explanation.",
  "The universe contains countless objects and phenomena that humans have not fully understood. Stars release energy through nuclear fusion, while planets travel around stars along their orbital paths. Galaxies contain enormous collections of stars, gas, and dust. Astronomers study these objects using telescopes and space missions. As observation technology improves, researchers can explore distant regions of space and learn more about the history of the universe.",
  "History is the study of events, societies, and people from the past. Memorizing dates and names alone does not provide a complete understanding of historical events. It is also necessary to examine the political, economic, and social conditions of each period. Different sources may describe the same event in different ways, so historians compare evidence and consider multiple perspectives before reaching a conclusion.",
  "Testing is an essential part of software development. A program should be checked not only under normal conditions but also when users provide unexpected input or unusual situations occur. When a problem is discovered, developers investigate its cause, make a correction, and test the program again. Repeating this process improves reliability and helps prevent similar problems from appearing later. Testing should continue throughout the development process.",
  "One of the most effective ways to learn a new technology is to build something with it. Reading explanations is useful, but practical experiments often make difficult concepts easier to understand. A beginner does not need to create a complicated application immediately. Starting with a small project and adding features gradually provides opportunities to observe how each part works. Even unsuccessful attempts can become valuable learning experiences.",
  "Using time effectively begins with turning large goals into smaller tasks. A vague objective can make it difficult to decide what to do first. Breaking it into clear steps makes progress easier to measure and manage. Instead of trying to complete everything at once, it is usually better to focus on the most important task and continue consistently. Small achievements can eventually combine into meaningful results."
];

const textPool = () =>
  state.language === "ko" ? koreanTexts : englishTexts;

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

let sentenceQueue = [];

function nextSentence() {
  if (sentenceQueue.length === 0) {
    sentenceQueue = shuffle(textPool());
  }

  state.sentence = sentenceQueue.pop();

  $("typingInput").value = "";
  renderSentence();
  updateStats();
  $("typingInput").focus();
}

function renderSentence() {
  const display = $("textDisplay");
  if (!display) return;

  display.innerHTML = "";

  for (const char of state.sentence) {
    const span = document.createElement("span");
    span.textContent = char;
    display.appendChild(span);
  }
}

function getCurrentStats() {
  const typed = $("typingInput").value;
  let correct = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === state.sentence[i]) {
      correct++;
    }
  }

  const typedCount = state.baseTyped + typed.length;
  const correctCount = state.baseCorrect + correct;
  const errorCount = state.baseErrors + typed.length - correct;

  return {
    typedCount,
    correctCount,
    errorCount
  };
}

function getElapsedSeconds() {
  if (!state.started && !state.finished) return 0;

  return (Date.now() - state.startedAt) / 1000;
}

function updateStats() {
  const stats = getCurrentStats();
  const elapsed = getElapsedSeconds();

  const accuracy = stats.typedCount > 0
    ? (stats.correctCount / stats.typedCount) * 100
    : 100;

  const cpm = elapsed > 0
    ? stats.correctCount / elapsed * 60
    : 0;

  const speed = state.language === "en"
    ? cpm / 5
    : cpm;

  if ($("speed")) {
    $("speed").textContent = Math.round(speed);
  }

  if ($("accuracy")) {
    $("accuracy").textContent = `${accuracy.toFixed(1)}%`;
  }

  if ($("errors")) {
    $("errors").textContent = stats.errorCount;
  }

  if ($("characterCount")) {
    $("characterCount").textContent = `${stats.typedCount}자`;
  }

  if ($("progressBar")) {
    const progress = state.duration === 0
      ? 0
      : Math.min(100, elapsed / state.duration * 100);

    $("progressBar").style.width = `${progress}%`;
  }

  return {
    ...stats,
    accuracy,
    speed
  };
}

function updateTimer() {
  if (!state.started || state.finished) return;

  if (state.duration === 0) {
    if ($("timeLeft")) {
      $("timeLeft").textContent = "∞";
    }

    updateStats();
    return;
  }

  const remaining = Math.max(
    0,
    (state.deadline - Date.now()) / 1000
  );

  if ($("timeLeft")) {
    $("timeLeft").textContent = Math.ceil(remaining);
  }

  updateStats();

  if (remaining <= 0) {
    finishGame();
  }
}

function commitCurrentSentence() {
  const typed = $("typingInput").value;
  let correct = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === state.sentence[i]) {
      correct++;
    }
  }

  state.baseTyped += typed.length;
  state.baseCorrect += correct;
  state.baseErrors += typed.length - correct;
}

function onTyping() {
  if (!state.started || state.finished) return;

  const typed = $("typingInput").value;

  // 오타가 있어도 문장 길이만큼 입력하면 다음 문장으로 이동
  if (typed.length >= state.sentence.length) {
    commitCurrentSentence();
    nextSentence();
    return;
  }

  const spans = $("textDisplay").children;

  for (let i = 0; i < spans.length; i++) {
    spans[i].className = "";

    if (i < typed.length) {
      spans[i].classList.add(
        typed[i] === state.sentence[i]
          ? "correct"
          : "incorrect"
      );
    } else if (i === typed.length) {
      spans[i].classList.add("current");
    }
  }

  updateStats();
}

function startGame() {
  if (state.started && !state.finished) return;

  state.started = true;
  state.finished = false;
  state.startedAt = Date.now();

  state.deadline = state.duration === 0
    ? Infinity
    : state.startedAt + state.duration * 1000;

  state.baseTyped = 0;
  state.baseCorrect = 0;
  state.baseErrors = 0;

  sentenceQueue = shuffle(textPool());

  $("resultPanel").hidden = true;
  $("typingInput").disabled = false;
  $("typingInput").value = "";

  if ($("gameStatus")) {
    $("gameStatus").textContent = "진행 중";
  }

  if ($("startButtonText")) {
    $("startButtonText").textContent = "진행 중";
  }

  if ($("timeLeft")) {
    $("timeLeft").textContent =
      state.duration === 0 ? "∞" : state.duration;
  }

  nextSentence();

  clearInterval(state.timer);
  state.timer = setInterval(updateTimer, 100);
}

function finishGame() {
  if (state.finished) return;

  state.finished = true;
  state.started = false;

  clearInterval(state.timer);

  commitCurrentSentence();

  $("typingInput").disabled = true;

  const result = updateStats();

  if ($("timeLeft")) {
    $("timeLeft").textContent =
      state.duration === 0 ? "완료" : "0";
  }

  if ($("gameStatus")) {
    $("gameStatus").textContent = "완료";
  }

  if ($("startButtonText")) {
    $("startButtonText").textContent = "다시 시작";
  }

  if ($("finalSpeed")) {
    $("finalSpeed").textContent = Math.round(result.speed);
  }

  if ($("speedUnit")) {
    $("speedUnit").textContent =
      state.language === "en" ? "WPM" : "CPM";
  }

  if ($("finalAccuracy")) {
    $("finalAccuracy").textContent =
      `${result.accuracy.toFixed(1)}%`;
  }

  if ($("finalCharacters")) {
    $("finalCharacters").textContent = result.typedCount;
  }

  if ($("finalErrors")) {
    $("finalErrors").textContent = result.errorCount;
  }

  if ($("finalCompletion")) {
    $("finalCompletion").textContent =
      `${result.correctCount}자`;
  }

  if ($("resultMessage")) {
    $("resultMessage").textContent =
      result.accuracy >= 98
        ? "정확도가 정말 높아!"
        : result.accuracy >= 90
          ? "좋은 결과야! 조금만 더 연습해 보자."
          : "계속 연습하면 더 좋아질 거야!";
  }

  $("resultPanel").hidden = false;

  saveBestRecord(result.speed);
}

function saveBestRecord(speed) {
  const key = `typing-arena-best-${state.language}`;
  const previous = Number(localStorage.getItem(key) || 0);
  const best = Math.max(previous, Math.round(speed));

  localStorage.setItem(key, best);

  if ($("bestRecord")) {
    $("bestRecord").textContent = best;
  }
}

function loadBestRecord() {
  const key = `typing-arena-best-${state.language}`;
  const best = Number(localStorage.getItem(key) || 0);

  if ($("bestRecord")) {
    $("bestRecord").textContent = best;
  }
}

function resetGame() {
  clearInterval(state.timer);

  state.started = false;
  state.finished = false;
  state.baseTyped = 0;
  state.baseCorrect = 0;
  state.baseErrors = 0;

  $("typingInput").disabled = true;
  $("typingInput").value = "";

  if ($("timeLeft")) {
    $("timeLeft").textContent =
      state.duration === 0 ? "∞" : state.duration;
  }

  if ($("gameStatus")) {
    $("gameStatus").textContent = "대기 중";
  }

  if ($("startButtonText")) {
    $("startButtonText").textContent = "시작하기";
  }

  $("resultPanel").hidden = true;

  sentenceQueue = shuffle(textPool());
  nextSentence();

  if ($("speed")) $("speed").textContent = "0";
  if ($("accuracy")) $("accuracy").textContent = "100%";
  if ($("errors")) $("errors").textContent = "0";
  if ($("characterCount")) {
    $("characterCount").textContent = "0자";
  }

  if ($("progressBar")) {
    $("progressBar").style.width = "0%";
  }

  loadBestRecord();
}

function setupOptions() {
  document
    .querySelectorAll("#languageOptions button")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (state.started) return;

        const value =
          button.dataset.language ||
          button.dataset.value;

        if (!value) return;

        state.language = value;

        document
          .querySelectorAll("#languageOptions button")
          .forEach((item) => item.classList.remove("active"));

        button.classList.add("active");

        resetGame();
      });
    });

  document
    .querySelectorAll("#durationOptions button")
    .forEach((button) => {
      button.addEventListener("click", () => {
        if (state.started) return;

        const value = Number(
          button.dataset.duration ||
          button.dataset.value
        );

        if (![30, 60, 0].includes(value)) return;

        state.duration = value;

        document
          .querySelectorAll("#durationOptions button")
          .forEach((item) => item.classList.remove("active"));

        button.classList.add("active");

        resetGame();
      });
    });
}

function initialize() {
  $("typingInput").disabled = true;

  $("typingInput").addEventListener("input", onTyping);
  $("startButton").addEventListener("click", startGame);
  $("resetButton").addEventListener("click", resetGame);
  $("replayButton").addEventListener("click", startGame);

  setupOptions();
  resetGame();
}

document.addEventListener("DOMContentLoaded", initialize);
