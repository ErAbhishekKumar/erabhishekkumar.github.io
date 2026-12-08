/* ============================================
   ADAPTIVE MATH PRACTICE LOGIC
   ============================================ */

// Adaptive Engine State
let currentOp = '';
let currentSym = '';
let userLevel = 1;
let maxLevel = 10;
let questionStartTime = 0;
let correctAns = 0;
let streak = 0;
let autoSkipTimer = null;
let questionTimerInterval = null;
let adaptiveSession = { attempted: 0, correct: 0, startTime: 0, op: '' };

// Difficulty settings for levels [min, max]
const levelBounds = {
  1: [1, 10], 2: [10, 20], 3: [15, 30], 4: [20, 50], 5: [30, 80],
  6: [50, 100], 7: [80, 150], 8: [100, 300], 9: [200, 500], 10: [500, 1000]
};

function startAdaptive(op, sym) {
  currentOp = op;
  currentSym = sym;
  userLevel = 1;
  adaptiveSession = { attempted: 0, correct: 0, startTime: Date.now(), op: op };
  streak = 0;

  document.getElementById('operator-selection').style.display = 'none';
  document.getElementById('practice-arena').style.display = 'block';
  document.getElementById('feedback-msg').innerText = '';

  // Update main header title
  const opNames = { addition: 'Addition (जोड़)', subtraction: 'Subtraction (घटाव)', multiplication: 'Multiplication (गुणा)', division: 'Division (भाग)' };
  document.getElementById('main-title').innerText = `🤖 Adaptive ${opNames[op]}`;

  MathPractice.updateDailyStats(`Adaptive ${opNames[op]}`, true); // Track session start

  generateAdaptiveQuestion();
}

function stopAdaptive() {
  saveAdaptiveSession();
  backToOpSelection();
}

function backToOpSelection() {
  document.getElementById('operator-selection').style.display = 'flex';
  document.getElementById('practice-arena').style.display = 'none';
  // Restore main title
  document.getElementById('main-title').innerText = '🤖 Adaptive Math Practice';
}

function getRandomForLevel(level) {
  let min = levelBounds[level][0];
  let max = levelBounds[level][1];
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateAdaptiveQuestion() {
  clearTimeout(autoSkipTimer);
  clearInterval(questionTimerInterval);

  document.getElementById('level-display').innerText = `Level: ${userLevel} / ${maxLevel}`;
  document.getElementById('streak-display').innerText = `Streak: ${streak}`;
  document.getElementById('math-answer').value = '';
  document.getElementById('timer-display').innerText = '';

  let val1 = getRandomForLevel(userLevel);
  let val2 = getRandomForLevel(userLevel);

  // Vedic Trick Chance (10% chance to get a special pattern)
  if (Math.random() > 0.9 && currentOp === 'multiplication') {
    const tricks = [5, 11, 25];
    val2 = tricks[Math.floor(Math.random() * tricks.length)];
  }

  if (currentOp === 'subtraction' && val1 < val2) [val1, val2] = [val2, val1];
  if (currentOp === 'division') {
    let answer = getRandomForLevel(Math.max(1, userLevel - 1));
    val1 = answer * val2;
  }

  switch (currentOp) {
    case 'addition': correctAns = val1 + val2; break;
    case 'subtraction': correctAns = val1 - val2; break;
    case 'multiplication': correctAns = val1 * val2; break;
    case 'division': correctAns = val1 / val2; break;
  }

  document.getElementById('math-q-text').innerText = `${val1} ${currentSym} ${val2} =`;
  questionStartTime = Date.now();

  // QUESTION TIMER DISPLAY (updates every second)
  questionTimerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - questionStartTime) / 1000);
    document.getElementById('timer-display').innerText = `⏱️ ${elapsed}s`;
  }, 1000);

  // 50 SECOND AUTO-SKIP LOGIC
  autoSkipTimer = setTimeout(() => {
    clearInterval(questionTimerInterval);
    const feedbackEl = document.getElementById('feedback-msg');
    feedbackEl.innerText = `⏳ Time's up! Answer was ${correctAns}. Next...`;
    feedbackEl.style.color = '#6c757d';
    streak = 0;

    setTimeout(() => {
      feedbackEl.innerText = '';
      generateAdaptiveQuestion();
    }, 2500);
  }, 50000); // 50 Seconds
}

function checkAdaptiveAnswer() {
  clearTimeout(autoSkipTimer);
  clearInterval(questionTimerInterval);
  const userInput = document.getElementById('math-answer').value;
  if (userInput === '') return;

  const timeTaken = (Date.now() - questionStartTime) / 1000;
  const isCorrect = (parseInt(userInput) === correctAns);
  const feedbackEl = document.getElementById('feedback-msg');
  const inputEl = document.getElementById('math-answer');

  if (isCorrect) {
    streak++;
    adaptiveSession.correct++;
    if (timeTaken <= 5) {
      feedbackEl.innerText = `🔥 Lightning Fast! (${timeTaken.toFixed(1)}s)`;
      feedbackEl.style.color = '#28a745';
      if (userLevel < maxLevel) userLevel++;
    } else if (timeTaken <= 15) {
      feedbackEl.innerText = `✅ Good! (${timeTaken.toFixed(1)}s)`;
      feedbackEl.style.color = '#17a2b8';
    } else {
      feedbackEl.innerText = `🐢 Correct, but try to be faster!`;
      feedbackEl.style.color = '#fd7e14';
    }
    inputEl.style.background = '#d4edda';
    inputEl.style.borderColor = '#28a745';
  } else {
    feedbackEl.innerText = `❌ Wrong! Correct was ${correctAns}`;
    feedbackEl.style.color = '#dc3545';
    streak = 0;
    if (userLevel > 1) userLevel--;
    inputEl.style.background = '#f8d7da';
    inputEl.style.borderColor = '#dc3545';
  }

  // Track session (original logic)
  adaptiveSession.attempted++;
  if (isCorrect) adaptiveSession.correct++;

  setTimeout(() => {
    inputEl.style.background = '#f0f7ff';
    inputEl.style.borderColor = '#007bff';
    feedbackEl.innerText = '';
    generateAdaptiveQuestion();
  }, 2000);
}

function saveAdaptiveSession() {
  if (adaptiveSession.attempted > 0) {
    const accuracy = ((adaptiveSession.correct / adaptiveSession.attempted) * 100).toFixed(1);
    const timeSpent = Math.floor((Date.now() - adaptiveSession.startTime) / 1000);
    const opNames = { addition: 'Addition', subtraction: 'Subtraction', multiplication: 'Multiplication', division: 'Division' };
    MathPractice.saveSessionAnalytics(`Adaptive ${opNames[adaptiveSession.op]}`, {
      attempted: adaptiveSession.attempted,
      correct: adaptiveSession.correct,
      accuracy: parseFloat(accuracy),
      timeSpent: timeSpent
    });
  }
  adaptiveSession = { attempted: 0, correct: 0, startTime: 0, op: '' };
}

function typeNum(action) {
  const input = document.getElementById('math-answer');
  if (action === 'clear') {
    input.value = '';
  } else if (action === 'back') {
    input.value = input.value.slice(0, -1);
  } else {
    input.value += action;
  }
}