/* ============================================
   FRACTIONS & PERCENTAGES LOGIC
   ============================================ */

let fractionCorrectAns = 0;
let fractionCorrectAnsStr = ''; // String version for length comparison

function startFraction() {
  const types = ['perc', 'frac'];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === 'perc') {
    const commonPerc = [10, 20, 25, 50, 75];
    const p = commonPerc[Math.floor(Math.random() * commonPerc.length)];
    const num = Math.floor(Math.random() * 10) * 40 + 40; // Multiples of 40 for clean percentages
    fractionCorrectAns = (p / 100) * num;
    fractionCorrectAnsStr = fractionCorrectAns.toString();
    document.getElementById('fraction-q').innerText = `${p}% of ${num} = ?`;
  } else {
    const num = Math.floor(Math.random() * 20) + 10;
    fractionCorrectAns = num * 2;
    fractionCorrectAnsStr = fractionCorrectAns.toString();
    document.getElementById('fraction-q').innerText = `1/2 of ? = ${num}`;
  }
  document.getElementById('fraction-answer').value = '';
  document.getElementById('fraction-feedback').innerText = '';
  document.getElementById('fraction-feedback').className = 'feedback-msg';

  // Focus input for keyboard
  setTimeout(() => {
    const input = document.getElementById('fraction-answer');
    if (input) input.focus();
  }, 50);
}

function checkFraction() {
  const userInput = document.getElementById('fraction-answer').value;
  if (userInput === "") return;

  const isCorrect = parseInt(userInput) === fractionCorrectAns;
  const feedbackEl = document.getElementById('fraction-feedback');
  const inputEl = document.getElementById('fraction-answer');

  // Save as micro-session
  MathPractice.saveSessionAnalytics('Fractions & Percentages', {
    attempted: 1,
    correct: isCorrect ? 1 : 0,
    accuracy: isCorrect ? 100 : 0,
    timeSpent: 0
  });

  MathPractice.updateDailyStats('Fractions & Percentages', isCorrect);

  if (isCorrect) {
    feedbackEl.innerText = "✅ Correct! Well done.";
    feedbackEl.className = 'feedback-msg feedback-correct';
    inputEl.classList.remove('error', 'partial');
    inputEl.classList.add('correct');
  } else {
    feedbackEl.innerText = `❌ Wrong! Correct was ${fractionCorrectAns}`;
    feedbackEl.className = 'feedback-msg feedback-wrong';
    inputEl.classList.remove('correct', 'partial');
    inputEl.classList.add('error');
  }

  setTimeout(() => {
    inputEl.classList.remove('correct', 'error');
    feedbackEl.innerText = '';
    startFraction();
  }, 1500);
}

function typeFraction(action) {
  const input = document.getElementById('fraction-answer');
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
  if (val.length === fractionCorrectAnsStr.length) {
    checkFraction();
  }
}

// Keyboard support for PC
document.addEventListener('keydown', (e) => {
  const input = document.getElementById('fraction-answer');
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
    checkFraction();
  }
});