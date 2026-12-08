/* ============================================
   MISSING NUMBER (ALGEBRA) LOGIC
   ============================================ */

let missingCorrectAns = 0;

function startMissingNum() {
  const val1 = Math.floor(Math.random() * 20) + 2; // 2-21
  const val2 = Math.floor(Math.random() * 10) + 2; // 2-11
  const res = val1 * val2;
  missingCorrectAns = val2;
  document.getElementById('missing-q').innerText = `${val1} × ? = ${res}`;
  document.getElementById('missing-answer').value = '';
  document.getElementById('missing-feedback').innerText = '';
  document.getElementById('missing-feedback').className = 'feedback-msg';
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
  } else if (action === 'back') {
    input.value = input.value.slice(0, -1);
  } else {
    input.value += action;
  }
}