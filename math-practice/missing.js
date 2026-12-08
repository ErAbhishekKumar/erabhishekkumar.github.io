/* ============================================
   MISSING NUMBER (ALGEBRA) LOGIC
   ============================================ */

let missingCorrectAns = 0;
let missingCorrectAnsStr = ''; // String version for length comparison

function startMissingNum() {
  const val1 = Math.floor(Math.random() * 20) + 2; // 2-21
  const val2 = Math.floor(Math.random() * 10) + 2; // 2-11
  const res = val1 * val2;
  missingCorrectAns = val2;
  missingCorrectAnsStr = missingCorrectAns.toString();
  document.getElementById('missing-q').innerText = `${val1} × ? = ${res}`;
  document.getElementById('missing-answer').value = '';
  document.getElementById('missing-feedback').innerText = '';
  document.getElementById('missing-feedback').className = 'feedback-msg';

  // Focus input for keyboard
  setTimeout(() => {
    const input = document.getElementById('missing-answer');
    if (input) input.focus();
  }, 50);
}

function checkMissing() {
  const userInput = document.getElementById('missing-answer').value;
  if (userInput === "") return;

  const isCorrect = parseInt(userInput) === missingCorrectAns;
  const feedbackEl = document.getElementById('missing-feedback');
  const inputEl = document.getElementById('missing-answer');

  // Save as micro-session
  MathPractice.saveSessionAnalytics('Missing Number', {
    attempted: 1,
    correct: isCorrect ? 1 : 0,
    accuracy: isCorrect ? 100 : 0,
    timeSpent: 0
  });

  MathPractice.updateDailyStats('Missing Number', isCorrect);

  if (isCorrect) {
    feedbackEl.innerText = "🔥 Correct Answer!";
    feedbackEl.className = 'feedback-msg feedback-correct';
    inputEl.classList.remove('error', 'partial');
    inputEl.classList.add('correct');
  } else {
    feedbackEl.innerText = `❌ Oops! It was ${missingCorrectAns}`;
    feedbackEl.className = 'feedback-msg feedback-wrong';
    inputEl.classList.remove('correct', 'partial');
    inputEl.classList.add('error');
  }

  setTimeout(() => {
    inputEl.classList.remove('correct', 'error');
    feedbackEl.innerText = '';
    startMissingNum();
  }, 1500);
}

function typeMissing(action) {
  const input = document.getElementById('missing-answer');
  if (action === 'clear') {
    input.value = '';
    input.classList.remove('correct', 'error', 'partial');
  } else if (action === 'back') {
    input.value = input.value.slice(0, -1);
    input.classList.remove('correct', 'error', 'partial');
  } else {
    input.value += action;
    input.classList.remove('correct', 'error', 'partial');
    checkAutoSubmit(input);
  }
}

function checkAutoSubmit(input) {
  const val = input.value;
  // Auto-submit when length matches correct answer length
  if (val.length === missingCorrectAnsStr.length) {
    checkMissing();
  }
}

// Keyboard support for PC
document.addEventListener('keydown', (e) => {
  const input = document.getElementById('missing-answer');
  if (!input) return;
  // Only handle when input is focused or on desktop (no touch)
  const isDesktop = !('ontouchstart' in window) || navigator.maxTouchPoints === 0;
  if (!isDesktop && document.activeElement !== input) return;

  if (e.key >= '0' && e.key <= '9') {
    e.preventDefault();
    input.value += e.key;
    input.classList.remove('correct', 'error', 'partial');
    checkAutoSubmit(input);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    input.value = input.value.slice(0, -1);
    input.classList.remove('correct', 'error', 'partial');
  } else if (e.key === 'Escape') {
    e.preventDefault();
    input.value = '';
    input.classList.remove('correct', 'error', 'partial');
  } else if (e.key === 'Enter') {
    e.preventDefault();
    checkMissing();
  }
});