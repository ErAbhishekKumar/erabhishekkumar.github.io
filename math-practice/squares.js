/* ============================================
   SQUARES MODULE LOGIC
   ============================================ */

// ============================================
// DEFAULT SQUARES (2-100)
// ============================================

function initSquares() {
  let html = '';
  for (let i = 2; i <= 100; i++) {
    html += `
      <div class="practice-card">
        ${i}² = <br>
        <input type="number" class="square-input" data-ans="${i * i}" oninput="MathPractice.validateInput(this, 'Squares')" onwheel="event.preventDefault()">
      </div>`;
  }
  document.getElementById('square-container').innerHTML = html;
}

// ============================================
// TAB SWITCHING
// ============================================

function switchSquareTab(tabId) {
  document.querySelectorAll('#square-module .tab-content').forEach(c => c.style.display = 'none');
  document.querySelectorAll('#square-module .tab-btn').forEach(b => {
    b.style.background = '#f8f9fa';
    b.style.color = '#333';
  });
  const tabEl = document.getElementById(tabId);
  if (tabEl) tabEl.style.display = 'block';
  const activeBtn = document.querySelector(`#square-module .tab-btn[data-tab="${tabId}"]`);
  if (activeBtn) {
    activeBtn.style.background = '#007bff';
    activeBtn.style.color = 'white';
  }
  if (tabId === 'square-analytics') renderSquareAnalytics();
}

// ============================================
// PRACTICE RANDOM STATE
// ============================================

let sqRandConfig = { digits: 2, modes: ['forward', 'reverse'], type: 'mcq' };
let sqRandSession = { questions: [], current: 0, correct: 0, streak: 0, startTime: 0, questionStart: 0, timerInterval: null };
let sqRandCurrentAnswer = 0;
let sqRandCurrentQuestion = null;
let sqRandOptions = [];

// Digit ranges: up to 5 digits
const sqRandRanges = {
  1: { min: 2, max: 9, label: '2-9' },
  2: { min: 10, max: 99, label: '10-99' },
  3: { min: 100, max: 316, label: '100-316' },
  4: { min: 1000, max: 3162, label: '1000-3162' },
  5: { min: 10000, max: 31622, label: '10000-31622' }
};

// ============================================
// CONFIG HANDLERS
// ============================================

function selectSquareDigits(d) {
  sqRandConfig.digits = d;
  document.querySelectorAll('.digit-btn').forEach(b => {
    b.classList.remove('active');
    b.style.background = 'var(--bg-tertiary)';
    b.style.color = 'var(--text-primary)';
    b.style.border = '2px solid var(--border-color)';
  });
  const btn = document.querySelector(`.digit-btn[data-digits="${d}"]`);
  if (btn) {
    btn.classList.add('active');
    btn.style.background = 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))';
    btn.style.color = 'white';
    btn.style.border = '2px solid var(--primary-color)';
  }
  document.getElementById('square-range-display').innerText = sqRandRanges[d].label;
}

function toggleSquareMode(m) {
  const idx = sqRandConfig.modes.indexOf(m);
  if (idx === -1) {
    sqRandConfig.modes.push(m);
  } else {
    if (sqRandConfig.modes.length > 1) {
      sqRandConfig.modes.splice(idx, 1);
    }
  }
  updateModeButtons();
  updateTypeButtonsForModes();
}

function updateModeButtons() {
  document.querySelectorAll('.option-btn.mode').forEach(b => {
    const mode = b.dataset.mode;
    const isActive = sqRandConfig.modes.includes(mode);
    if (isActive) {
      b.classList.add('active');
      b.style.background = mode === 'forward'
        ? 'linear-gradient(135deg, var(--success-color), #20c997)'
        : 'linear-gradient(135deg, var(--warning-color), #e86100)';
      b.style.color = 'white';
      b.style.borderColor = 'transparent';
    } else {
      b.classList.remove('active');
      b.style.background = 'var(--bg-tertiary)';
      b.style.color = 'var(--text-primary)';
      b.style.borderColor = 'var(--border-color)';
    }
  });
}

function updateTypeButtonsForModes() {
  const hasReverse = sqRandConfig.modes.includes('reverse');
  const hasForward = sqRandConfig.modes.includes('forward');

  document.querySelectorAll('.type-btn').forEach(b => {
    if (hasReverse && !hasForward && b.dataset.type === 'input') {
      b.style.pointerEvents = 'none';
      b.style.opacity = '0.5';
    } else {
      b.style.pointerEvents = 'auto';
      b.style.opacity = '1';
    }
  });

  if (hasReverse && !hasForward && sqRandConfig.type !== 'mcq') {
    selectSquareType('mcq');
  }
}

function selectSquareType(t) {
  sqRandConfig.type = t;
  document.querySelectorAll('.type-btn').forEach(b => {
    const isActive = b.dataset.type === t;
    if (isActive) {
      b.classList.add('active');
      b.style.background = t === 'input'
        ? 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))'
        : 'linear-gradient(135deg, var(--purple-color), #5a32a3)';
      b.style.color = 'white';
      b.style.borderColor = 'transparent';
    } else {
      b.classList.remove('active');
      b.style.background = 'var(--bg-tertiary)';
      b.style.color = 'var(--text-primary)';
      b.style.borderColor = 'var(--border-color)';
    }
  });
}

// ============================================
// PRACTICE SESSION LOGIC
// ============================================

function startSquareRandom() {
  sqRandSession = {
    questions: [],
    current: 0,
    correct: 0,
    streak: 0,
    startTime: Date.now(),
    questionStart: 0,
    timerInterval: null,
    questionReady: false
  };
  generateInitialQuestions();
  document.getElementById('square-random-arena').style.display = 'block';
  document.getElementById('square-config-panel').style.display = 'none';
  updateNavigationButtons();
  nextSquareRandomQuestion();
}

function resetSquareRandom() {
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
  sqRandSession = { questions: [], current: 0, correct: 0, streak: 0, startTime: 0, questionStart: 0, timerInterval: null };
  document.getElementById('square-random-arena').style.display = 'none';
  document.getElementById('square-config-panel').style.display = 'block';
  document.getElementById('sq-rand-answer').value = '';
  document.getElementById('sq-rand-feedback').innerText = '';
  document.getElementById('sq-rand-feedback').className = 'feedback-msg';
}

function stopSquareRandom() {
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
  saveSquareRandomSession();
  resetSquareRandom();
  switchSquareTab('square-analytics');
}

// Helper: Generate challenging MCQ options
function generateChallengingOptions(answer, questionMode, range) {
  const options = [answer];
  const isForward = questionMode === 'forward';

  if (isForward) {
    // Forward mode: n² = ?
    // Generate distractors that are close to the correct square
    const baseNum = Math.sqrt(answer);

    // Strategy 1: Nearby numbers squared (±1 to ±5 from base)
    const nearbyOffsets = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
    nearbyOffsets.sort(() => Math.random() - 0.5); // Shuffle

    for (const offset of nearbyOffsets) {
      if (options.length >= 4) break;
      const candidateNum = baseNum + offset;
      if (candidateNum >= range.min && candidateNum <= range.max) {
        const candidateSq = candidateNum * candidateNum;
        if (!options.includes(candidateSq)) {
          options.push(candidateSq);
        }
      }
    }

    // Strategy 2: Numbers with same unit digit (squares ending in same digit)
    if (options.length < 4) {
      const unitDigit = baseNum % 10;
      const sameUnitCandidates = [];
      for (let n = range.min; n <= range.max; n++) {
        if (n % 10 === unitDigit && n !== baseNum) {
          sameUnitCandidates.push(n * n);
        }
      }
      sameUnitCandidates.sort(() => Math.random() - 0.5);
      for (const sq of sameUnitCandidates) {
        if (options.length >= 4) break;
        if (!options.includes(sq)) options.push(sq);
      }
    }

    // Strategy 3: Numbers ending in 5 (if not already used) - distinct pattern
    if (options.length < 4 && baseNum % 10 !== 5) {
      const candidates = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95].filter(n => n >= range.min && n <= range.max);
      candidates.sort(() => Math.random() - 0.5);
      for (const n of candidates) {
        if (options.length >= 4) break;
        const sq = n * n;
        if (!options.includes(sq)) options.push(sq);
      }
    }

    // Strategy 4: Numbers with squares close in magnitude (±15-25%)
    if (options.length < 4) {
      const magnitudeRange = Math.max(1, Math.floor(answer * 0.15));
      const minVal = Math.max(1, answer - magnitudeRange);
      const maxVal = answer + magnitudeRange;
      const magnitudeCandidates = [];
      for (let n = range.min; n <= range.max; n++) {
        const sq = n * n;
        if (sq >= minVal && sq <= maxVal && sq !== answer) {
          magnitudeCandidates.push(sq);
        }
      }
      magnitudeCandidates.sort(() => Math.random() - 0.5);
      for (const sq of magnitudeCandidates) {
        if (options.length >= 4) break;
        if (!options.includes(sq)) options.push(sq);
      }
    }
  } else {
    // Reverse mode: √n = ? (answer is the root)
    // Generate distractors close to the correct root
    const root = answer;

    // Strategy 1: Nearby roots (±1 to ±5)
    const nearbyOffsets = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
    nearbyOffsets.sort(() => Math.random() - 0.5);

    for (const offset of nearbyOffsets) {
      if (options.length >= 4) break;
      const candidate = root + offset;
      if (candidate >= range.min && candidate <= range.max && candidate > 0) {
        if (!options.includes(candidate)) options.push(candidate);
      }
    }

    // Strategy 2: Same unit digit roots
    if (options.length < 4) {
      const unitDigit = root % 10;
      const sameUnitCandidates = [];
      for (let n = range.min; n <= range.max; n++) {
        if (n % 10 === unitDigit && n !== root) {
          sameUnitCandidates.push(n);
        }
      }
      sameUnitCandidates.sort(() => Math.random() - 0.5);
      for (const n of sameUnitCandidates) {
        if (options.length >= 4) break;
        if (!options.includes(n)) options.push(n);
      }
    }

    // Strategy 3: Roots whose squares are close in magnitude
    if (options.length < 4) {
      const square = root * root;
      const magnitudeRange = Math.max(1, Math.floor(square * 0.15));
      const minVal = Math.max(1, square - magnitudeRange);
      const maxVal = square + magnitudeRange;
      const magnitudeCandidates = [];
      for (let n = range.min; n <= range.max; n++) {
        const sq = n * n;
        if (sq >= minVal && sq <= maxVal && n !== root) {
          magnitudeCandidates.push(n);
        }
      }
      magnitudeCandidates.sort(() => Math.random() - 0.5);
      for (const n of magnitudeCandidates) {
        if (options.length >= 4) break;
        if (!options.includes(n)) options.push(n);
      }
    }
  }

  // Fallback: if still not enough, fill with random
  while (options.length < 4) {
    if (isForward) {
      const wrong = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
      const wrongAns = wrong * wrong;
      if (!options.includes(wrongAns)) options.push(wrongAns);
    } else {
      const wrong = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
      if (!options.includes(wrong)) options.push(wrong);
    }
  }

  // Shuffle
  for (let j = options.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [options[j], options[k]] = [options[k], options[j]];
  }

  return options;
}

function generateSquareRandomQuestion() {
  const range = sqRandRanges[sqRandConfig.digits];
  let num, answer, questionText, options = [];

  // Randomly pick mode from selected modes for this question
  const questionMode = sqRandConfig.modes[Math.floor(Math.random() * sqRandConfig.modes.length)];
  // For this question, determine type: if reverse mode, must be MCQ
  const questionType = (questionMode === 'reverse') ? 'mcq' : sqRandConfig.type;

  if (questionMode === 'forward') {
    num = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
    answer = num * num;
    questionText = `${num}² = ?`;

    // Generate MCQ options for forward mode if type is MCQ
    if (questionType === 'mcq') {
      options = generateChallengingOptions(answer, 'forward', range);
    }
  } else {
    num = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
    answer = num;
    const square = num * num;
    questionText = `√${square} = ?`;

    if (questionType === 'mcq') {
      options = generateChallengingOptions(answer, 'reverse', range);
    } else {
      options = [answer];
      while (options.length < 4) {
        let wrong = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
        if (!options.includes(wrong)) options.push(wrong);
      }
      // Shuffle
      for (let j = options.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [options[j], options[k]] = [options[k], options[j]];
      }
    }
  }

  return {
    num: num,
    answer: answer,
    questionText: questionText,
    options: options,
    mode: questionMode,
    type: questionType,
    digits: sqRandConfig.digits,
    startTime: 0,
    userAnswer: null,
    isCorrect: false,
    timeTaken: 0,
    answered: false
  };
}

function generateInitialQuestions() {
  sqRandSession.questions = [];
  // Pre-generate first 5 questions
  for (let i = 0; i < 5; i++) {
    sqRandSession.questions.push(generateSquareRandomQuestion());
  }
}

function nextSquareRandomQuestion() {
  // Generate more questions if needed (keep 5 ahead)
  while (sqRandSession.questions.length < sqRandSession.current + 5) {
    sqRandSession.questions.push(generateSquareRandomQuestion());
  }

  const q = sqRandSession.questions[sqRandSession.current];
  sqRandCurrentQuestion = q;
  sqRandCurrentAnswer = q.answer;
  sqRandOptions = q.options;

  // Update UI
  document.getElementById('sq-rand-level').innerText = `Question: ${sqRandSession.current + 1}`;
  document.getElementById('sq-rand-streak').innerText = `Streak: ${sqRandSession.streak}`;
  document.getElementById('sq-rand-question').innerText = q.questionText;
  document.getElementById('sq-rand-feedback').innerText = '';
  document.getElementById('sq-rand-feedback').className = 'feedback-msg';
  document.getElementById('sq-rand-answer').value = '';

  // Show/hide input vs MCQ - hide both first
  document.getElementById('sq-rand-input-mode').style.display = 'none';
  document.getElementById('sq-rand-options').style.display = 'none';
  document.getElementById('sq-rand-numpad').style.display = 'none';

  if (q.type === 'input') {
    document.getElementById('sq-rand-input-mode').style.display = 'flex';
    document.getElementById('sq-rand-numpad').style.display = 'grid';
  } else {
    document.getElementById('sq-rand-options').style.display = 'grid';
    renderSquareRandomMCQ();
  }

  updateNavigationButtons();

  // Mark question as ready, timer will start on user interaction
  sqRandSession.questionReady = true;
  q.startTime = Date.now();
  startSquareRandomTimer();
}

function renderSquareRandomMCQ() {
  const container = document.getElementById('sq-rand-options');
  container.innerHTML = '';
  sqRandOptions.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'mcq-option-card';
    btn.innerText = opt;
    btn.onclick = () => selectSquareRandomMCQ(btn, opt);
    container.appendChild(btn);
  });
}

function selectSquareRandomMCQ(btn, selected) {
  const q = sqRandSession.questions[sqRandSession.current];
  if (q.answered) return; // Prevent double answer

  const isCorrect = selected === q.answer;
  q.userAnswer = selected;
  q.isCorrect = isCorrect;
  q.timeTaken = (Date.now() - q.startTime) / 1000;
  q.answered = true;

  // Stop timer immediately on answer
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
  sqRandSession.questionReady = false;

  // Visual feedback
  const allBtns = document.querySelectorAll('#sq-rand-options .mcq-option-card');
  allBtns.forEach(b => {
    b.onclick = null;
    b.classList.add('disabled');
    if (parseInt(b.innerText) === q.answer) {
      b.classList.add('correct');
    } else if (b === btn) {
      b.classList.add('wrong');
    }
  });

  if (isCorrect) {
    sqRandSession.correct++;
    sqRandSession.streak++;
    document.getElementById('sq-rand-feedback').innerText = `✅ Correct! (${q.timeTaken.toFixed(1)}s)`;
    document.getElementById('sq-rand-feedback').className = 'feedback-msg feedback-correct';
  } else {
    sqRandSession.streak = 0;
    document.getElementById('sq-rand-feedback').innerText = `❌ Wrong! Answer: ${q.answer} (${q.timeTaken.toFixed(1)}s)`;
    document.getElementById('sq-rand-feedback').className = 'feedback-msg feedback-wrong';
  }

  // Auto-advance after 1.5s
  setTimeout(() => {
    sqRandSession.current++;
    nextSquareRandomQuestion();
  }, 1500);
}

function checkSquareRandomAnswer() {
  const input = document.getElementById('sq-rand-answer');
  const userVal = input.value.trim();
  if (userVal === '') return;

  const q = sqRandSession.questions[sqRandSession.current];
  if (q.answered) return; // Prevent double answer

  const isCorrect = parseInt(userVal) === q.answer;
  q.userAnswer = parseInt(userVal);
  q.isCorrect = isCorrect;
  q.timeTaken = (Date.now() - q.startTime) / 1000;
  q.answered = true;

  // Stop timer immediately on answer
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
  sqRandSession.questionReady = false;

  if (isCorrect) {
    sqRandSession.correct++;
    sqRandSession.streak++;
    document.getElementById('sq-rand-feedback').innerText = `✅ Correct! (${q.timeTaken.toFixed(1)}s)`;
    document.getElementById('sq-rand-feedback').className = 'feedback-msg feedback-correct';
    input.classList.remove('error', 'partial');
    input.classList.add('correct');
  } else {
    sqRandSession.streak = 0;
    document.getElementById('sq-rand-feedback').innerText = `❌ Wrong! Answer: ${q.answer} (${q.timeTaken.toFixed(1)}s)`;
    document.getElementById('sq-rand-feedback').className = 'feedback-msg feedback-wrong';
    input.classList.remove('correct', 'partial');
    input.classList.add('error');
  }

  // Auto-advance after 1.5s
  setTimeout(() => {
    sqRandSession.current++;
    nextSquareRandomQuestion();
  }, 1500);
}

function typeSquareRand(action) {
  const input = document.getElementById('sq-rand-answer');
  if (!input) return;

  if (action === 'clear') {
    input.value = '';
    input.classList.remove('correct', 'error');
  } else if (action === 'back') {
    input.value = input.value.slice(0, -1);
    input.classList.remove('correct', 'error');
  } else {
    input.value += action;
    input.classList.remove('correct', 'error');
  }
}

// Keyboard handler for input mode (Type Answer)
document.addEventListener('keydown', (e) => {
  // Only handle when in input mode (not MCQ)
  const inputMode = document.getElementById('sq-rand-input-mode');
  const isInputMode = inputMode && inputMode.style.display !== 'none';
  const input = document.getElementById('sq-rand-answer');

  if (!isInputMode || !input) return;

  if (e.key >= '0' && e.key <= '9') {
    e.preventDefault();
    input.value += e.key;
    input.classList.remove('correct', 'error');
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    input.value = input.value.slice(0, -1);
    input.classList.remove('correct', 'error');
  } else if (e.key === 'Escape') {
    e.preventDefault();
    input.value = '';
    input.classList.remove('correct', 'error');
  } else if (e.key === 'Enter') {
    e.preventDefault();
    checkSquareRandomAnswer();
  }
});

function startSquareRandomTimer() {
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
  sqRandSession.timerInterval = setInterval(() => {
    if (sqRandSession.questionReady && sqRandCurrentQuestion) {
      const elapsed = Math.floor((Date.now() - sqRandCurrentQuestion.startTime) / 1000);
      document.getElementById('sq-rand-timer').innerText = `⏱️ ${elapsed}s`;
    }
  }, 1000);
}

function finishSquareRandomSession() {
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);

  // Only count answered questions
  const answeredQuestions = sqRandSession.questions.filter(q => q.answered);
  const totalTime = Math.floor((Date.now() - sqRandSession.startTime) / 1000);
  const accuracy = answeredQuestions.length > 0 ? ((sqRandSession.correct / answeredQuestions.length) * 100).toFixed(1) : 0;
  const avgTime = answeredQuestions.length > 0 ? (answeredQuestions.reduce((sum, q) => sum + (q.timeTaken || 0), 0) / answeredQuestions.length).toFixed(1) : 0;

  // Save session
  saveSquareRandomSession();

  // Show summary
  document.getElementById('sq-rand-question').innerHTML = `
    <div style="font-size:20px; line-height:2;">
      <strong>Session Complete!</strong><br>
      Answered: ${sqRandSession.correct} / ${answeredQuestions.length} (${accuracy}%)<br>
      Total Questions: ${sqRandSession.current + 1} | Total Time: ${totalTime}s | Avg: ${avgTime}s/q<br>
      Best Streak: ${Math.max(...sqRandSession.questions.map((_, i) => {
        let s = 0, max = 0;
        for (let j = 0; j <= i; j++) {
          if (sqRandSession.questions[j].isCorrect) { s++; max = Math.max(max, s); } else s = 0;
        }
        return max;
      }))}
    </div>
  `;
  document.getElementById('sq-rand-input-mode').style.display = 'none';
  document.getElementById('sq-rand-options').style.display = 'none';
  document.getElementById('sq-rand-numpad').style.display = 'none';
  document.getElementById('sq-rand-feedback').innerText = '';
  document.getElementById('sq-rand-timer').innerText = '';

  setTimeout(() => {
    resetSquareRandom();
    switchSquareTab('square-analytics');
  }, 4000);
}

// ============================================
// NAVIGATION & REVIEW
// ============================================

function goToPrevSquareQuestion() {
  if (sqRandSession.current > 0) {
    // Stop current timer
    if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);
    sqRandSession.current--;
    nextSquareRandomQuestion();
  }
}

function goToNextSquareQuestion() {
  // Stop current timer
  if (sqRandSession.timerInterval) clearInterval(sqRandSession.timerInterval);

  // If current question not answered, mark as skipped
  const currentQ = sqRandSession.questions[sqRandSession.current];
  if (currentQ && !currentQ.answered) {
    currentQ.skipped = true;
  }

  sqRandSession.current++;
  nextSquareRandomQuestion();
}

function updateNavigationButtons() {
  const prevBtn = document.getElementById('sq-rand-prev-btn');
  const nextBtn = document.getElementById('sq-rand-next-btn');

  if (prevBtn) {
    prevBtn.disabled = sqRandSession.current === 0;
    prevBtn.style.opacity = sqRandSession.current === 0 ? '0.5' : '1';
  }
  if (nextBtn) {
    // Always enabled for unlimited questions - useful when navigating back
    nextBtn.disabled = false;
    nextBtn.style.opacity = '1';
  }
}

function showSquareQuestionReview() {
  const modal = document.getElementById('sq-rand-review-modal');
  const body = document.getElementById('sq-rand-review-body');
  if (!modal || !body) return;

  let html = '';
  sqRandSession.questions.forEach((q, i) => {
    const isCurrent = i === sqRandSession.current;
    const status = q.answered ? (q.isCorrect ? 'correct' : 'wrong') : (q.skipped ? 'skipped' : 'pending');
    const statusText = q.answered ? (q.isCorrect ? '✅ Correct' : '❌ Wrong') : (q.skipped ? '⏭️ Skipped' : '⏳ Pending');
    const statusClass = q.answered ? (q.isCorrect ? 'correct' : 'wrong') : (q.skipped ? 'skipped' : 'pending');

    html += `
      <div class="review-question ${isCurrent ? 'current' : ''}">
        <div class="review-question-header">
          <span class="review-question-num">Q${i + 1}${isCurrent ? ' (Current)' : ''}</span>
          <span class="review-question-status ${statusClass}">
            <span class="status-icon">${statusText.split(' ')[0]}</span>
            <span>${statusText.split(' ').slice(1).join(' ')}</span>
          </span>
        </div>
        <div class="review-question-text">${q.questionText}</div>
        <div class="review-question-answer">
          ${q.answered ? `
            <span class="your-answer">Your: ${q.userAnswer}</span>
            <span class="correct-answer">Correct: ${q.answer}</span>
            <span class="time-taken">${q.timeTaken.toFixed(1)}s</span>
          ` : q.skipped ? `
            <span class="correct-answer">Correct: ${q.answer}</span>
          ` : `
            <span class="time-taken">Not answered yet</span>
          `}
        </div>
      </div>
    `;
  });

  body.innerHTML = html;
  modal.style.display = 'flex';
}

function hideSquareQuestionReview() {
  const modal = document.getElementById('sq-rand-review-modal');
  if (modal) modal.style.display = 'none';
}

// ============================================
// ANALYTICS
// ============================================

function getSquareAnalytics() {
  return JSON.parse(localStorage.getItem('squareAnalytics')) || { sessions: [] };
}

function saveSquareRandomSession() {
  const analytics = getSquareAnalytics();
  const session = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: MathPractice.formatDate(),
    time: MathPractice.formatTime(),
    config: { ...sqRandConfig },
    questions: sqRandSession.questions.map(q => ({
      num: q.num,
      answer: q.answer,
      userAnswer: q.userAnswer,
      isCorrect: q.isCorrect,
      timeTaken: q.timeTaken,
      mode: q.mode,
      type: q.type
    })),
    stats: {
      total: sqRandSession.questions.length,
      correct: sqRandSession.correct,
      accuracy: ((sqRandSession.correct / sqRandSession.questions.length) * 100).toFixed(1),
      totalTime: Math.floor((Date.now() - sqRandSession.startTime) / 1000),
      avgTime: (sqRandSession.questions.reduce((sum, q) => sum + (q.timeTaken || 0), 0) / sqRandSession.questions.length).toFixed(1),
      maxStreak: (() => {
        let s = 0, max = 0;
        sqRandSession.questions.forEach(q => {
          if (q.isCorrect) { s++; max = Math.max(max, s); } else s = 0;
        });
        return max;
      })()
    }
  };

  analytics.sessions.unshift(session);
  if (analytics.sessions.length > 50) analytics.sessions = analytics.sessions.slice(0, 50);
  localStorage.setItem('squareAnalytics', JSON.stringify(analytics));

  // Also save to main report analytics
  const modeLabels = sqRandConfig.modes.map(m => m === 'forward' ? 'Fwd' : 'Rev').join('+');
  const typeLabel = sqRandConfig.type === 'input' ? 'Type' : 'MCQ';
  MathPractice.saveSessionAnalytics(`Squares Random (${sqRandConfig.digits}-digit, ${modeLabels}, ${typeLabel})`, {
    attempted: sqRandSession.questions.length,
    correct: sqRandSession.correct,
    accuracy: parseFloat(((sqRandSession.correct / sqRandSession.questions.length) * 100).toFixed(1)),
    timeSpent: Math.floor((Date.now() - sqRandSession.startTime) / 1000)
  });
}

function getLast7SquareSessions() {
  const analytics = getSquareAnalytics();
  return analytics.sessions.slice(0, 7);
}

function renderSquareAnalytics() {
  const container = document.getElementById('square-analytics-content');
  const sessions = getLast7SquareSessions();

  if (sessions.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <h3>No Practice Data Yet</h3>
        <p>Complete a "Practice Random" session to see your analytics here.</p>
      </div>
    `;
    return;
  }

  // Calculate stats
  const totalSessions = sessions.length;
  const totalQuestions = sessions.reduce((sum, s) => sum + s.stats.total, 0);
  const totalCorrect = sessions.reduce((sum, s) => sum + s.stats.correct, 0);
  const overallAccuracy = ((totalCorrect / totalQuestions) * 100).toFixed(1);
  const avgSessionTime = Math.round(sessions.reduce((sum, s) => sum + s.stats.totalTime, 0) / totalSessions);

  // Latest vs previous
  const latest = sessions[0];
  const prev = sessions[1];
  let improvementHtml = '';
  if (prev) {
    const accDiff = (latest.stats.accuracy - prev.stats.accuracy).toFixed(1);
    const timeDiff = (latest.stats.avgTime - prev.stats.avgTime).toFixed(1);
    const trend = accDiff > 0 ? 'Improving' : accDiff < 0 ? 'Needs Work' : 'Stable';
    const trendColor = accDiff > 0 ? '#28a745' : accDiff < 0 ? '#dc3545' : '#ffc107';
    const trendIcon = accDiff > 0 ? '📈' : accDiff < 0 ? '📉' : '➡️';
    improvementHtml = `
      <div class="improvement-banner" style="background:${trendColor}15; border-color:${trendColor}; color:${trendColor};">
        <strong>${trendIcon} ${trend}</strong> vs Previous Session<br>
        Accuracy: <strong>${prev.stats.accuracy}%</strong> → <strong>${latest.stats.accuracy}%</strong> (${accDiff > 0 ? '+' : ''}${accDiff}%)<br>
        Avg Time: <strong>${prev.stats.avgTime}s</strong> → <strong>${latest.stats.avgTime}s</strong> (${timeDiff > 0 ? '+' : ''}${timeDiff}s)
      </div>
    `;
  }

  // Sessions list
  let sessionsHtml = sessions.map((s, i) => `
    <div class="session-card ${i === 0 ? 'latest' : ''}">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <strong>${s.date} ${s.time}</strong> ${i === 0 ? '<span style="background:#007bff; color:white; padding:2px 8px; border-radius:4px; font-size:12px; margin-left:8px;">LATEST</span>' : ''}
          <br><small style="color:#6c757d;">${s.config.digits}-digit | ${s.config.modes.map(m => m === 'forward' ? 'Fwd' : 'Rev').join('+')} | ${s.config.type === 'input' ? 'Type' : 'MCQ'}</small>
        </div>
        <div style="text-align:right;">
          <div style="font-size:20px; font-weight:bold; color:${s.stats.accuracy >= 80 ? '#28a745' : s.stats.accuracy >= 60 ? '#ffc107' : '#dc3545'};">${s.stats.accuracy}%</div>
          <small>${s.stats.correct}/${s.stats.total} • ${s.stats.totalTime}s • Streak: ${s.stats.maxStreak}</small>
        </div>
      </div>
    </div>
  `).join('');

  // Suggestions
  const suggestions = generateSquareSuggestions(sessions);

  // Chart
  const chartHtml = `
    <div class="chart-container">
      <h4 style="margin-top:0; margin-bottom:15px; color:#333;">📈 Accuracy Trend (Last 7 Sessions)</h4>
      <div class="chart-bars">
        ${sessions.slice().reverse().map((s, i) => `
          <div class="chart-bar">
            <div class="chart-bar-fill" style="background:${s.stats.accuracy >= 80 ? '#28a745' : s.stats.accuracy >= 60 ? '#ffc107' : '#dc3545'}; height:${Math.max(8, s.stats.accuracy * 1.1)}px;"></div>
            <div class="chart-bar-label">${s.date.split(' ')[0]}</div>
            <div class="chart-bar-value" style="color:${s.stats.accuracy >= 80 ? '#28a745' : s.stats.accuracy >= 60 ? '#ffc107' : '#dc3545'};">${s.stats.accuracy}%</div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex; justify-content:center; gap:20px; margin-top:10px; font-size:12px;">
        <span style="color:#28a745;">● ≥80%</span>
        <span style="color:#ffc107;">● 60-79%</span>
        <span style="color:#dc3545;">● <60%</span>
      </div>
    </div>
  `;

  container.innerHTML = `
    <div>
      <h3 style="margin-bottom:15px; color:#333;">📊 Square Practice Analytics (Last ${sessions.length} Sessions)</h3>

      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap:12px; margin-bottom:20px;">
        <div class="stat-card" style="background:linear-gradient(135deg,#007bff,#0056b3); color:white;">
          <div class="stat-value">${overallAccuracy}%</div>
          <div class="stat-label">Overall Accuracy</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#28a745,#1e7e34); color:white;">
          <div class="stat-value">${totalSessions}</div>
          <div class="stat-label">Sessions (Last 7)</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#ffc107,#e0a800); color:#333;">
          <div class="stat-value">${totalQuestions}</div>
          <div class="stat-label">Total Questions</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#6f42c1,#5a32a3); color:white;">
          <div class="stat-value">${avgSessionTime}s</div>
          <div class="stat-label">Avg Session Time</div>
        </div>
      </div>

      ${improvementHtml}
      ${chartHtml}

      <div style="margin-bottom:20px;">
        <h4 style="margin-bottom:10px; color:#333;">📋 Recent Sessions</h4>
        ${sessionsHtml}
      </div>

      <div class="suggestions-box warning">
        <h4 style="margin-top:0; color:#856404;">💡 Personalized Suggestions</h4>
        <ul style="margin:0; padding-left:20px; line-height:1.8; color:#856404;">
          ${suggestions.map(s => `<li>${s}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top:15px; text-align:center;">
        <button class="btn-main btn-danger" onclick="clearSquareAnalytics()">🗑️ Clear All Analytics Data</button>
      </div>
    </div>
  `;
}

function generateSquareSuggestions(sessions) {
  const suggestions = [];
  const latest = sessions[0];

  if (!latest) return ['Start your first practice session to get personalized suggestions!'];

  if (latest.stats.accuracy < 60) {
    suggestions.push('🎯 Accuracy below 60%. Try 1-digit numbers in Forward mode to build confidence.');
  } else if (latest.stats.accuracy < 80) {
    suggestions.push('📈 Good progress! Practice 2-digit numbers to reach 80%+ accuracy.');
  } else {
    suggestions.push('🏆 Excellent accuracy! Challenge yourself with 3-digit numbers or Reverse mode.');
  }

  if (latest.stats.avgTime > 10) {
    suggestions.push('⚡ Average time >10s. Try timed drills: set a 5s goal per question.');
  } else if (latest.stats.avgTime > 5) {
    suggestions.push('⏱️ Good speed! Aim for under 5s average with more practice.');
  } else {
    suggestions.push('🚀 Lightning fast! You\'re ready for advanced modes.');
  }

  if (latest.stats.maxStreak < 3) {
    suggestions.push('🔥 Work on consistency. Try to build a streak of 5+ correct answers.');
  } else if (latest.stats.maxStreak < 7) {
    suggestions.push('🔥 Nice streak! Push for 10 in a row to master this level.');
  } else {
    suggestions.push('🔥 Incredible streak! You\'ve mastered this difficulty.');
  }

  if (latest.config.mode === 'forward' && latest.config.digits === 1 && latest.stats.accuracy >= 90) {
    suggestions.push('🔄 Ready for Reverse mode? Switch to "√n = ?" to test root recognition.');
  }
  if (latest.config.type === 'input' && latest.stats.accuracy >= 85) {
    suggestions.push('📝 Try MCQ mode for faster practice and pattern recognition.');
  }

  if (latest.config.digits === 1 && latest.stats.accuracy >= 95) {
    suggestions.push('⬆️ Mastered 1-digit! Move to 2-digit numbers (10-99).');
  } else if (latest.config.digits === 2 && latest.stats.accuracy >= 90) {
    suggestions.push('⬆️ Strong on 2-digit! Try 3-digit numbers (100-316).');
  }

  if (sessions.length < 3) {
    suggestions.push('📅 Practice at least 3 sessions to see meaningful trends.');
  } else if (sessions.length >= 7) {
    suggestions.push('📊 You have 7 sessions of data! Your trend analysis is now reliable.');
  }

  return suggestions.length > 0 ? suggestions : ['Keep practicing to unlock more insights!'];
}

function clearSquareAnalytics() {
  if (confirm('Delete ALL square practice analytics? This cannot be undone.')) {
    localStorage.removeItem('squareAnalytics');
    renderSquareAnalytics();
  }
}

// ============================================
// LEARNINGS INTERACTIVE TESTS
// ============================================

function testTrickEnding5() {
  const nums = [15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 205, 995];
  const num = nums[Math.floor(Math.random() * nums.length)];
  const firstPart = Math.floor(num / 10);
  const answer = firstPart * (firstPart + 1) * 100 + 25;
  const userAns = prompt(`🎯 Trick: Numbers ending in 5\n\nCalculate: ${num}²\n\nHint: ${firstPart} × ${firstPart + 1} = ${firstPart * (firstPart + 1)}, then append 25\n\nYour answer:`);
  if (userAns !== null) {
    const parsed = parseInt(userAns);
    if (parsed === answer) {
      alert(`✅ Correct! ${num}² = ${answer}\n\nMethod: ${firstPart} × ${firstPart + 1} = ${firstPart * (firstPart + 1)} → append 25 = ${answer}`);
    } else {
      alert(`❌ Wrong! ${num}² = ${answer}\n\nMethod: ${firstPart} × ${firstPart + 1} = ${firstPart * (firstPart + 1)} → append 25 = ${answer}`);
    }
  }
}

function testVedicDuplex() {
  const nums = [23, 34, 45, 56, 67, 78, 89, 12, 24, 36, 48, 59, 132, 245, 356];
  const num = nums[Math.floor(Math.random() * nums.length)];
  const answer = num * num;

  let steps = '';
  if (num < 100) {
    const a = Math.floor(num / 10);
    const b = num % 10;
    steps = `Duplex Steps for ${num}²:\n`;
    steps += `D(${b}) = ${b}² = ${b*b} → write ${(b*b)%10}, carry ${Math.floor(b*b/10)}\n`;
    const d2 = 2*a*b + Math.floor(b*b/10);
    steps += `D(${a}${b}) = 2×${a}×${b} + carry = ${2*a*b} + ${Math.floor(b*b/10)} = ${d2} → write ${d2%10}, carry ${Math.floor(d2/10)}\n`;
    const d3 = a*a + Math.floor(d2/10);
    steps += `D(${a}) = ${a}² + carry = ${a*a} + ${Math.floor(d2/10)} = ${d3} → write ${d3}\n\n`;
  } else {
    const a = Math.floor(num / 10);
    const b = num % 10;
    steps = `Duplex Steps for ${num}² (treat as ${a} | ${b}):\n`;
    steps += `D(${b}) = ${b}² = ${b*b} → write ${b*b}\n`;
    const d2 = 2*a*b;
    steps += `D(${a}${b}) = 2×${a}×${b} = ${d2} → write ${d2%10}, carry ${Math.floor(d2/10)}\n`;
    const d3 = a*a + Math.floor(d2/10);
    steps += `D(${a}) = ${a}² + carry = ${a*a} + ${Math.floor(d2/10)} = ${d3} → write ${d3}\n\n`;
  }

  const userAns = prompt(`${steps}Calculate: ${num}²\n\nYour answer:`);
  if (userAns !== null) {
    const parsed = parseInt(userAns);
    if (parsed === answer) {
      alert(`✅ Correct! ${num}² = ${answer}`);
    } else {
      alert(`❌ Wrong! ${num}² = ${answer}\n\nKeep practicing the duplex method!`);
    }
  }
}

function testNearBase() {
  const bases = [10, 100, 1000];
  const base = bases[Math.floor(Math.random() * bases.length)];
  let num;

  if (base === 10) {
    num = [6,7,8,9,11,12,13,14][Math.floor(Math.random()*8)];
  } else if (base === 100) {
    num = [91,92,93,94,95,96,97,98,99,101,102,103,104,105,106,107,108,109][Math.floor(Math.random()*18)];
  } else {
    num = [991,992,993,994,995,996,997,998,999,1001,1002,1003,1004,1005][Math.floor(Math.random()*14)];
  }

  const answer = num * num;
  const diff = num > base ? num - base : base - num;
  const isAbove = num > base;
  const left = isAbove ? num + diff : num - diff;
  const right = diff * diff;
  const rightStr = right.toString().padStart(String(base).length - 1, '0');

  const hint = `${num}² using Base ${base}:\n${isAbove ? 'Surplus' : 'Deficiency'} = ${diff}\nLeft side: ${num} ${isAbove ? '+' : '-'} ${diff} = ${left}\nRight side: ${diff}² = ${rightStr} (${String(base).length-1} digits)\n\nAnswer: ${left}${rightStr}`;

  const userAns = prompt(`🎯 Trick: Numbers Near Base\n\nCalculate: ${num}²\n\nHint:\n${hint}\n\nYour answer:`);
  if (userAns !== null) {
    const parsed = parseInt(userAns);
    if (parsed === answer) {
      alert(`✅ Correct! ${num}² = ${answer}`);
    } else {
      alert(`❌ Wrong! ${num}² = ${answer}\n\nMethod: ${left}${rightStr}`);
    }
  }
}