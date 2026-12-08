/* ============================================
   A-Z POSITION QUIZ LOGIC
   ============================================ */

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let currentLetterCorrect = null;
let currentQuestionType = null; // 'letter-to-num' or 'num-to-letter'

// Default key mapping for PC (spatial 2x2 grid with numpad)
// Physical numpad layout:
// [7] [8] [9]     -> Options: [4] [5] [6] (top row: options[0], options[1])
// [4] [5] [6]     -> Options: [1] [2] [3] (middle row)
// [1] [2] [3]     -> Options: [?] [?] [?] (bottom row)
// Default mapping: 4→option1(top-left), 5→option2(top-right), 1→option3(bottom-left), 2→option4(bottom-right)
const DEFAULT_KEY_MAP = { '4': 0, '5': 1, '1': 2, '2': 3 };

function getKeyMap() {
  const stored = localStorage.getItem('letterKeyMap');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Validate: must have exactly 4 keys mapping to 0,1,2,3
      const values = Object.values(parsed);
      if (values.length === 4 && [0,1,2,3].every(v => values.includes(v))) {
        return parsed;
      }
    } catch (e) {}
  }
  return { ...DEFAULT_KEY_MAP };
}

function saveKeyMap(keyMap) {
  localStorage.setItem('letterKeyMap', JSON.stringify(keyMap));
}

function startLetterQuiz() {
  const qBox = document.getElementById('letter-q-box');
  const optBox = document.getElementById('letter-options');
  const feedback = document.getElementById('letter-feedback');
  const hint = document.getElementById('letter-hint');

  feedback.innerText = "";
  feedback.className = 'feedback-msg';
  optBox.innerHTML = "";

  // Always use MCQ mode (best for learning)
  const isLetterToNum = Math.random() > 0.5;
  const randomIndex = Math.floor(Math.random() * 26);
  const correctLetter = letters[randomIndex];
  const correctPos = randomIndex + 1;

  if (isLetterToNum) {
    qBox.innerHTML = `Position of <b style="color:#6f42c1">${correctLetter}</b>?`;
    currentLetterCorrect = correctPos;
    currentQuestionType = 'letter-to-num';
  } else {
    qBox.innerHTML = `Which letter is at <b style="color:#6f42c1;"> ${correctPos}</b>?`;
    currentLetterCorrect = correctLetter;
    currentQuestionType = 'num-to-letter';
  }

  // MCQ Mode - show options
  optBox.style.display = 'grid';
  const keyMap = getKeyMap();
  const keys = Object.keys(keyMap).join(', ');
  hint.innerText = `Click option or press keys ${keys} to select`;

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

  options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'mcq-option';
    btn.style.fontSize = '24px';
    btn.style.padding = '20px';
    btn.innerText = opt;
    btn.dataset.index = idx;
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

// Keyboard handler using customizable key mapping
document.addEventListener('keydown', (e) => {
  // Only handle mapped keys for MCQ selection
  const keyMap = getKeyMap();
  if (keyMap.hasOwnProperty(e.key)) {
    const buttons = document.querySelectorAll('#letter-options .mcq-option');
    const idx = keyMap[e.key];
    if (buttons[idx] && buttons[idx].onclick) {
      // Prevent default and trigger click
      e.preventDefault();
      buttons[idx].click();
    }
  }
});

// Settings UI for key mapping
function showKeyMapSettings() {
  const keyMap = getKeyMap();
  const keyLabels = { '1': 'Key 1', '2': 'Key 2', '3': 'Key 3', '4': 'Key 4', '5': 'Key 5', '6': 'Key 6', '7': 'Key 7', '8': 'Key 8', '9': 'Key 9' };
  const optionLabels = ['Option 1 (top-left)', 'Option 2 (top-right)', 'Option 3 (bottom-left)', 'Option 4 (bottom-right)'];

  let html = '<div style="max-width:400px; margin:0 auto;">';
  html += '<h4 style="margin-bottom:15px;">⌨️ Custom Key Mapping</h4>';
  html += '<p style="font-size:13px; color:#6c757d; margin-bottom:15px;">Map physical keys to grid positions. Each key must map to a unique option.</p>';

  // Show current mapping
  html += '<div style="background:#f8f9fa; border-radius:8px; padding:15px; margin-bottom:15px;">';
  html += '<strong>Current Mapping:</strong><br>';
  const sortedKeys = Object.keys(keyMap).sort((a,b) => keyMap[a] - keyMap[b]);
  sortedKeys.forEach(k => {
    html += `<span style="display:inline-block; margin:5px 10px; padding:5px 10px; background:var(--primary-color); color:white; border-radius:4px; font-family:monospace;">${keyLabels[k] || k} → ${optionLabels[keyMap[k]]}</span>`;
  });
  html += '</div>';

  // Dropdowns for remapping
  html += '<div style="display:grid; gap:10px;">';
  [0,1,2,3].forEach(optIdx => {
    // Find which key currently maps to this option
    const currentKey = Object.keys(keyMap).find(k => keyMap[k] === optIdx) || '1';
    html += `
      <div style="display:flex; align-items:center; gap:10px;">
        <label style="min-width:160px; font-weight:500; color:var(--text-primary);">${optionLabels[optIdx]}</label>
        <select id="keymap-opt-${optIdx}" style="flex:1; padding:10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-secondary); color:var(--text-primary);">
          ${['1','2','3','4','5','6','7','8','9'].map(k => `<option value="${k}" ${k === currentKey ? 'selected' : ''}>${keyLabels[k]}</option>`).join('')}
        </select>
      </div>
    `;
  });
  html += '</div>';

  html += '<div style="margin-top:15px; display:flex; gap:10px; justify-content:center;">';
  html += '<button class="btn-practice-secondary" onclick="closeKeyMapSettings()">Cancel</button>';
  html += '<button class="btn-practice-primary" onclick="saveKeyMapSettings()">Save</button>';
  html += '</div>';
  html += '<p style="font-size:12px; color:#6c757d; margin-top:10px; text-align:center;">Default: 4→top-left, 5→top-right, 1→bottom-left, 2→bottom-right</p>';
  html += '</div>';

  // Show modal
  const modal = document.createElement('div');
  modal.id = 'keymap-settings-modal';
  modal.style.cssText = `
    position:fixed; top:0; left:0; width:100%; height:100%;
    background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center;
    z-index:1000; padding:20px; box-sizing:border-box;
  `;
  modal.innerHTML = `
    <div style="background:var(--bg-secondary); border-radius:16px; padding:24px; max-width:450px; width:100%; max-height:80vh; overflow:auto; box-shadow:0 20px 60px var(--shadow-medium); border:1px solid var(--border-color);">
      ${html}
    </div>
  `;
  document.body.appendChild(modal);
}

function saveKeyMapSettings() {
  const newMap = {};
  const used = new Set();
  let valid = true;
  [0,1,2,3].forEach(optIdx => {
    const sel = document.getElementById(`keymap-opt-${optIdx}`);
    const val = sel.value;
    if (used.has(val)) {
      valid = false;
      sel.style.borderColor = 'var(--danger-color)';
    } else {
      used.add(val);
      newMap[val] = optIdx;
      sel.style.borderColor = '';
    }
  });

  if (!valid || Object.keys(newMap).length !== 4) {
    alert('Each option must have a unique key mapping!');
    return;
  }

  saveKeyMap(newMap);
  closeKeyMapSettings();
  // Update hint on current question
  const hint = document.getElementById('letter-hint');
  if (hint) {
    const keys = Object.keys(newMap).join(', ');
    hint.innerText = `Click option or press keys ${keys} to select`;
  }
}

function closeKeyMapSettings() {
  const modal = document.getElementById('keymap-settings-modal');
  if (modal) modal.remove();
}

function resetKeyMapToDefault() {
  saveKeyMap({ ...DEFAULT_KEY_MAP });
  closeKeyMapSettings();
  alert('Reset to default mapping!');
}