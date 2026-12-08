/* ============================================
   FRACTIONS & PERCENTAGES LOGIC
   ============================================ */

let fractionCorrectAns = 0;

function startFraction() {
  const types = ['perc', 'frac'];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === 'perc') {
    const commonPerc = [10, 20, 25, 50, 75];
    const p = commonPerc[Math.floor(Math.random() * commonPerc.length)];
    const num = Math.floor(Math.random() * 10) * 40 + 40; // Multiples of 40 for clean percentages
    fractionCorrectAns = (p / 100) * num;
    document.getElementById('fraction-q').innerText = `${p}% of ${num} = ?`;
  } else {
    const num = Math.floor(Math.random() * 20) + 10;
    fractionCorrectAns = num * 2;
    document.getElementById('fraction-q').innerText = `1/2 of ? = ${num}`;
  }
  document.getElementById('fraction-answer').value = '';
  document.getElementById('fraction-feedback').innerText = '';
  document.getElementById('fraction-feedback').className = 'feedback-msg';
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
  } else if (action === 'back') {
    input.value = input.value.slice(0, -1);
  } else {
    input.value += action;
  }
}