/* ============================================
   A-Z POSITION QUIZ LOGIC
   ============================================ */

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let currentLetterCorrect = null;

function startLetterQuiz() {
  const qBox = document.getElementById('letter-q-box');
  const optBox = document.getElementById('letter-options');
  const feedback = document.getElementById('letter-feedback');
  feedback.innerText = "";
  feedback.className = 'feedback-msg';
  optBox.innerHTML = "";

  const isLetterToNum = Math.random() > 0.5;
  const randomIndex = Math.floor(Math.random() * 26);
  const correctLetter = letters[randomIndex];
  const correctPos = randomIndex + 1;

  if (isLetterToNum) {
    qBox.innerHTML = `Position of <b style="color:#6f42c1">${correctLetter}</b>?`;
    currentLetterCorrect = correctPos;
  } else {
    qBox.innerHTML = `Which letter is at <b style="color:#6f42c1">${correctPos}</b>?`;
    currentLetterCorrect = correctLetter;
  }

  // Generate 4 Options
  let options = [currentLetterCorrect];
  while (options.length < 4) {
    let wrongIdx = Math.floor(Math.random() * 26);
    let wrongOpt = isLetterToNum ? wrongIdx + 1 : letters[wrongIdx];
    if (!options.includes(wrongOpt)) options.push(wrongOpt);
  }
  // Shuffle
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'mcq-option';
    btn.style.fontSize = '24px';
    btn.style.padding = '20px';
    btn.innerText = opt;
    btn.onclick = () => checkLetterChoice(btn, opt);
    optBox.appendChild(btn);
  });
}

function checkLetterChoice(clickedBtn, selected) {
  const feedback = document.getElementById('letter-feedback');
  const allBtns = document.querySelectorAll('#letter-options .mcq-option');
  const isCorrect = (selected == currentLetterCorrect);

  // Save as micro-session
  MathPractice.saveSessionAnalytics('Letter Position', {
    attempted: 1,
    correct: isCorrect ? 1 : 0,
    accuracy: isCorrect ? 100 : 0,
    timeSpent: 0
  });

  MathPractice.updateDailyStats('Letter Position', isCorrect);

  if (isCorrect) {
    clickedBtn.classList.add('correct');
    feedback.innerText = "✅ Correct!";
    feedback.className = 'feedback-msg feedback-correct';
    setTimeout(startLetterQuiz, 1000);
  } else {
    clickedBtn.classList.add('wrong');
    feedback.innerText = `❌ Wrong! Correct: ${currentLetterCorrect}`;
    feedback.className = 'feedback-msg feedback-wrong';

    // Highlight correct answer
    allBtns.forEach(b => {
      b.classList.add('disabled');
      if (b.innerText == currentLetterCorrect) b.classList.add('correct');
    });
    setTimeout(startLetterQuiz, 2500);
  }

  // Disable all buttons
  allBtns.forEach(b => b.onclick = null);
}

// Keyboard handler for keys 1-4
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '4') {
    const buttons = document.querySelectorAll('#letter-options .mcq-option');
    const idx = parseInt(e.key) - 1;
    if (buttons[idx] && !buttons[idx].onclick) return; // Already answered
    if (buttons[idx]) buttons[idx].click();
  }
});