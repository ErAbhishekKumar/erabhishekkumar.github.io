/* ============================================
   SHARED JAVASCRIPT - Math Practice Modules
   ============================================ */

// ============================================
// UTILITY FUNCTIONS
// ============================================

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ============================================
// DAILY STATS (Today's Practice)
// ============================================

function updateDailyStats(moduleName, isCorrect) {
  const today = getTodayDate();
  let stats = JSON.parse(localStorage.getItem('mathDailyStats')) || {};

  if (stats.date !== today) {
    stats = { date: today, data: {} };
  }

  if (!stats.data[moduleName]) {
    stats.data[moduleName] = { attempted: 0, correct: 0 };
  }

  stats.data[moduleName].attempted++;
  if (isCorrect) stats.data[moduleName].correct++;

  localStorage.setItem('mathDailyStats', JSON.stringify(stats));
}

function getDailyStats() {
  const stats = JSON.parse(localStorage.getItem('mathDailyStats')) || { data: {} };
  return stats.data;
}

function clearDailyStats() {
  localStorage.removeItem('mathDailyStats');
}

// ============================================
// SESSION ANALYTICS (Last 7 Sessions)
// ============================================

function saveSessionAnalytics(moduleName, sessionData) {
  const analytics = getSessionAnalytics();
  const session = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    date: formatDate(),
    time: formatTime(),
    module: moduleName,
    ...sessionData
  };

  analytics.sessions.unshift(session);

  // Keep last 100 sessions
  if (analytics.sessions.length > 100) {
    analytics.sessions = analytics.sessions.slice(0, 100);
  }

  localStorage.setItem('mathSessionAnalytics', JSON.stringify(analytics));
}

function getSessionAnalytics() {
  return JSON.parse(localStorage.getItem('mathSessionAnalytics')) || { sessions: [] };
}

function getLast7Sessions() {
  const analytics = getSessionAnalytics();
  return analytics.sessions.slice(0, 7);
}

function clearSessionAnalytics() {
  localStorage.removeItem('mathSessionAnalytics');
}

// ============================================
// REPORT RENDERING (Daily Performance Report)
// ============================================

function renderDailyReport() {
  const container = document.getElementById('report-body');
  if (!container) return;

  const stats = getDailyStats();
  container.innerHTML = '';

  if (Object.keys(stats).length === 0) {
    container.innerHTML = `
      <tr style="text-align:center; color:#6c757d;">
        <td colspan="4" style="padding:40px;">No practice data for today</td>
      </tr>
    `;
    return;
  }

  for (const [module, info] of Object.entries(stats)) {
    const accuracy = info.attempted > 0 ? ((info.correct / info.attempted) * 100).toFixed(1) : 0;
    container.innerHTML += `
      <tr style="border-bottom: 1px solid #dee2e6; text-align: center;">
        <td style="padding: 12px; font-weight: 600;">${module}</td>
        <td style="padding: 12px;">${info.attempted}</td>
        <td style="padding: 12px;">${info.correct}</td>
        <td style="padding: 12px; color: ${accuracy >= 80 ? '#28a745' : accuracy >= 60 ? '#ffc107' : '#dc3545'}; font-weight: 600;">${accuracy}%</td>
      </tr>
    `;
  }
}

function renderReportAnalytics() {
  const container = document.getElementById('report-analytics-content');
  if (!container) return;

  const sessions = getLast7Sessions();

  if (sessions.length === 0) {
    container.innerHTML = getEmptyAnalyticsHTML();
    return;
  }

  // Calculate stats
  const stats = calculateAnalyticsStats(sessions);
  const improvementHtml = getImprovementHTML(sessions);
  const chartHtml = getChartHTML(sessions);
  const moduleCardsHtml = getModuleCardsHTML(sessions);
  const sessionsListHtml = getSessionsListHTML(sessions);
  const suggestions = generateSuggestions(sessions, stats.moduleStats);

  container.innerHTML = `
    <div>
      <h3 style="margin-bottom:20px; color:#333;">📊 Performance Analytics (Last ${sessions.length} Sessions)</h3>

      <!-- Overall Stats Cards -->
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap:12px; margin-bottom:20px;">
        <div class="stat-card" style="background:linear-gradient(135deg,#6f42c1,#5a32a3); color:white;">
          <div class="stat-value">${stats.overallAccuracy}%</div>
          <div class="stat-label">Overall Accuracy</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#007bff,#0056b3); color:white;">
          <div class="stat-value">${sessions.length}</div>
          <div class="stat-label">Sessions (Last 7)</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#28a745,#1e7e34); color:white;">
          <div class="stat-value">${stats.totalQuestions}</div>
          <div class="stat-label">Total Questions</div>
        </div>
        <div class="stat-card" style="background:linear-gradient(135deg,#ffc107,#e0a800); color:#333;">
          <div class="stat-value">${stats.avgSessionTime}s</div>
          <div class="stat-label">Avg Session Time</div>
        </div>
      </div>

      ${improvementHtml}
      ${chartHtml}

      <!-- Module Breakdown -->
      <div style="margin-bottom:20px;">
        <h4 style="margin-bottom:10px; color:#333;">📚 Module Performance</h4>
        ${moduleCardsHtml}
      </div>

      <!-- Sessions List -->
      <div style="margin-bottom:20px;">
        <h4 style="margin-bottom:10px; color:#333;">📋 Recent Sessions</h4>
        ${sessionsListHtml}
      </div>

      <!-- Suggestions -->
      <div class="suggestions-box">
        <h4 style="margin-top:0; color:#084298;">💡 Personalized Suggestions</h4>
        <ul style="margin:0; padding-left:20px; line-height:1.8; color:#084298;">
          ${suggestions.map(s => `<li>${s}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top:15px; text-align:center;">
        <button class="btn-main btn-danger" onclick="clearAllAnalytics()">🗑️ Clear All Analytics Data</button>
      </div>
    </div>
  `;
}

function calculateAnalyticsStats(sessions) {
  const totalSessions = sessions.length;
  const totalQuestions = sessions.reduce((sum, s) => sum + (s.attempted || s.total || 0), 0);
  const totalCorrect = sessions.reduce((sum, s) => sum + (s.correct || 0), 0);
  const overallAccuracy = totalQuestions > 0 ? ((totalCorrect / totalQuestions) * 100).toFixed(1) : 0;
  const avgSessionTime = totalSessions > 0 ? Math.round(sessions.reduce((sum, s) => sum + (s.timeSpent || s.totalTime || 0), 0) / totalSessions) : 0;

  // Group by module
  const moduleStats = {};
  sessions.forEach(s => {
    if (!moduleStats[s.module]) {
      moduleStats[s.module] = { sessions: 0, totalAttempted: 0, totalCorrect: 0, accuracies: [], times: [] };
    }
    moduleStats[s.module].sessions++;
    moduleStats[s.module].totalAttempted += s.attempted || s.total || 0;
    moduleStats[s.module].totalCorrect += s.correct || 0;
    moduleStats[s.module].accuracies.push(s.accuracy);
    moduleStats[s.module].times.push(s.timeSpent || s.totalTime || 0);
  });

  return { totalSessions, totalQuestions, totalCorrect, overallAccuracy, avgSessionTime, moduleStats };
}

function getImprovementHTML(sessions) {
  if (sessions.length < 2) return '';

  const latest = sessions[0];
  const prev = sessions[1];
  const accDiff = (latest.accuracy - prev.accuracy).toFixed(1);
  const timeDiff = ((latest.timeSpent || latest.totalTime || 0) - (prev.timeSpent || prev.totalTime || 0)).toFixed(1);

  let trend, trendColor, trendIcon;
  if (accDiff > 0) { trend = 'Improving'; trendColor = '#28a745'; trendIcon = '📈'; }
  else if (accDiff < 0) { trend = 'Needs Work'; trendColor = '#dc3545'; trendIcon = '📉'; }
  else { trend = 'Stable'; trendColor = '#ffc107'; trendIcon = '➡️'; }

  return `
    <div class="improvement-banner ${accDiff > 0 ? 'improving' : accDiff < 0 ? 'declining' : 'stable'}" style="background:${trendColor}15; border-color:${trendColor}; color:${trendColor};">
      <strong>${trendIcon} ${trend}</strong> vs Previous Session (${prev.module})<br>
      Accuracy: <strong>${prev.accuracy.toFixed(1)}%</strong> → <strong>${latest.accuracy.toFixed(1)}%</strong> (${accDiff > 0 ? '+' : ''}${accDiff}%)<br>
      Time: <strong>${prev.timeSpent || prev.totalTime || 0}s</strong> → <strong>${latest.timeSpent || latest.totalTime || 0}s</strong> (${timeDiff > 0 ? '+' : ''}${timeDiff}s)
    </div>
  `;
}

function getChartHTML(sessions) {
  return `
    <div class="chart-container">
      <h4 style="margin-top:0; margin-bottom:15px; color:#333;">📈 Accuracy Trend (Last 7 Sessions)</h4>
      <div class="chart-bars">
        ${sessions.slice().reverse().map((s, i) => `
          <div class="chart-bar">
            <div class="chart-bar-fill" style="
              background:${s.accuracy >= 80 ? '#28a745' : s.accuracy >= 60 ? '#ffc107' : '#dc3545'};
              height:${Math.max(8, s.accuracy * 1.1)}px;
            "></div>
            <div class="chart-bar-label">${s.date.split(' ')[0]}</div>
            <div class="chart-bar-value" style="color:${s.accuracy >= 80 ? '#28a745' : s.accuracy >= 60 ? '#ffc107' : '#dc3545'};">${s.accuracy.toFixed(1)}%</div>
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
}

function getModuleCardsHTML(sessions) {
  const moduleStats = {};
  sessions.forEach(s => {
    if (!moduleStats[s.module]) {
      moduleStats[s.module] = { sessions: 0, totalAttempted: 0, totalCorrect: 0, accuracies: [], times: [] };
    }
    moduleStats[s.module].sessions++;
    moduleStats[s.module].totalAttempted += s.attempted || s.total || 0;
    moduleStats[s.module].totalCorrect += s.correct || 0;
    moduleStats[s.module].accuracies.push(s.accuracy);
    moduleStats[s.module].times.push(s.timeSpent || s.totalTime || 0);
  });

  return Object.entries(moduleStats).map(([mod, stats]) => {
    const modAccuracy = ((stats.totalCorrect / stats.totalAttempted) * 100).toFixed(1);
    const modAvgTime = stats.times.length > 0 ? Math.round(stats.times.reduce((a, b) => a + b, 0) / stats.times.length) : 0;
    const trend = stats.accuracies.length > 1 ?
      (stats.accuracies[0] > stats.accuracies[1] ? '📈' : stats.accuracies[0] < stats.accuracies[1] ? '📉' : '➡️') : '🆕';

    return `
      <div class="module-card">
        <div>
          <strong>${mod}</strong> ${trend}
          <br><small style="color:#6c757d;">${stats.sessions} sessions • ${stats.totalAttempted} questions</small>
        </div>
        <div style="text-align:right;">
          <div style="font-size:20px; font-weight:700; color:${modAccuracy >= 80 ? '#28a745' : modAccuracy >= 60 ? '#ffc107' : '#dc3545'};">${modAccuracy}%</div>
          <small>Avg: ${modAvgTime}s/session</small>
        </div>
      </div>
    `;
  }).join('');
}

function getSessionsListHTML(sessions) {
  return sessions.map((s, i) => `
    <div class="session-card ${i === 0 ? 'latest' : ''}">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong>${s.module}</strong> ${i === 0 ? '<span style="background:#6f42c1; color:white; padding:2px 8px; border-radius:4px; font-size:11px; margin-left:8px;">LATEST</span>' : ''}
          <br><small style="color:#6c757d;">${s.date} ${s.time}</small>
        </div>
        <div style="text-align:right;">
          <div style="font-size:18px; font-weight:700; color:${s.accuracy >= 80 ? '#28a745' : s.accuracy >= 60 ? '#ffc107' : '#dc3545'};">${s.accuracy.toFixed(1)}%</div>
          <small>${s.correct}/${s.attempted || s.total} • ${s.timeSpent || s.totalTime || 0}s</small>
        </div>
      </div>
    </div>
  `).join('');
}

function getEmptyAnalyticsHTML() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">📊</div>
      <h3>No Session Data Yet</h3>
      <p>Complete practice sessions in any module to see analytics here.</p>
    </div>
  `;
}

function generateSuggestions(sessions, moduleStats) {
  const suggestions = [];
  const latest = sessions[0];

  if (!latest) return ['Start practicing to get personalized suggestions!'];

  // Overall accuracy
  if (latest.accuracy < 60) {
    suggestions.push('🎯 Current session accuracy below 60%. Focus on accuracy over speed.');
  } else if (latest.accuracy < 80) {
    suggestions.push('📈 Good session! Aim for 80%+ consistency across all modules.');
  } else {
    suggestions.push('🏆 Excellent session accuracy! You\'re on fire.');
  }

  // Weak modules
  const weakModules = Object.entries(moduleStats).filter(([_, stats]) => {
    const acc = (stats.totalCorrect / stats.totalAttempted) * 100;
    return acc < 70 && stats.sessions >= 2;
  });

  if (weakModules.length > 0) {
    suggestions.push(`🔍 Weak areas: ${weakModules.map(([m]) => m).join(', ')}. Spend extra time on these.`);
  }

  // Strong modules
  const strongModules = Object.entries(moduleStats).filter(([_, stats]) => {
    const acc = (stats.totalCorrect / stats.totalAttempted) * 100;
    return acc >= 85 && stats.sessions >= 3;
  });

  if (strongModules.length > 0) {
    suggestions.push(`✅ Mastered: ${strongModules.map(([m]) => m).join(', ')}. Try advanced modes!`);
  }

  // Consistency
  if (sessions.length >= 3) {
    const accuracies = sessions.map(s => s.accuracy);
    const mean = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
    const variance = accuracies.reduce((sum, a) => sum + Math.pow(a - mean, 2), 0) / accuracies.length;
    if (variance > 400) {
      suggestions.push('📊 High variance in accuracy. Try to maintain consistent performance.');
    }
  }

  // Session frequency
  if (sessions.length < 3) {
    suggestions.push('📅 Complete at least 3 sessions to unlock trend analysis.');
  } else if (sessions.length >= 7) {
    suggestions.push('📊 You have 7 sessions of data! Your trends are now reliable.');
  }

  // Time management
  const avgTime = sessions.reduce((sum, s) => sum + (s.timeSpent || s.totalTime || 0), 0) / sessions.length;
  if (avgTime > 120) {
    suggestions.push('⏱️ Sessions are long. Try focused 5-10 minute drills for better retention.');
  }

  return suggestions.length > 0 ? suggestions : ['Keep practicing to unlock more insights!'];
}

function clearAllAnalytics() {
  if (confirm('Delete ALL analytics data? This cannot be undone.')) {
    clearSessionAnalytics();
    renderReportAnalytics();
  }
}

// ============================================
// TAB SWITCHING (Generic)
// ============================================

function switchTab(tabId, modulePrefix = '') {
  const selector = modulePrefix ? `#${modulePrefix}-module .tab-content` : '.tab-content';
  const btnSelector = modulePrefix ? `#${modulePrefix}-module .tab-btn` : '.tab-btn';

  document.querySelectorAll(selector).forEach(c => c.style.display = 'none');
  document.querySelectorAll(btnSelector).forEach(b => {
    b.style.background = '#f8f9fa';
    b.style.color = '#333';
  });

  const tabEl = document.getElementById(tabId);
  if (tabEl) tabEl.style.display = 'block';

  const activeBtn = document.querySelector(`${btnSelector}[data-tab="${tabId}"]`);
  if (activeBtn) {
    activeBtn.style.background = '#007bff';
    activeBtn.style.color = 'white';
  }
}

// ============================================
// VALIDATION HELPER
// ============================================

function validateInput(el, moduleName) {
  const userVal = el.value;
  const correctVal = el.getAttribute('data-ans');

  if (userVal === "") {
    el.classList.remove('error', 'correct', 'partial');
    return;
  }

  if (userVal === correctVal) {
    el.classList.remove('error', 'partial');
    el.classList.add('correct');
    updateDailyStats(moduleName, true);
  } else {
    if (userVal.length >= correctVal.length) {
      el.classList.remove('correct', 'partial');
      el.classList.add('error');
      updateDailyStats(moduleName, false);
    } else {
      el.classList.remove('error', 'correct');
      el.classList.add('partial');
    }
  }
}

// ============================================
// KEYBOARD HANDLERS (Generic)
// ============================================

function setupKeyboardHandler(inputId, enterCallback) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
      e.preventDefault();
      input.value += e.key;
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      input.value = input.value.slice(0, -1);
    } else if (e.key === 'Enter' && enterCallback) {
      e.preventDefault();
      enterCallback();
    }
  });

  // Prevent mobile keyboard
  input.addEventListener('focus', () => input.blur());
}

// ============================================
// NUMPAD HELPER
// ============================================

function createNumpadHandler(inputId) {
  return function(action) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (action === 'clear') {
      input.value = '';
    } else if (action === 'back') {
      input.value = input.value.slice(0, -1);
    } else {
      input.value += action;
    }
  };
}

// ============================================
// EXPORT FOR MODULES
// ============================================

window.MathPractice = {
  updateDailyStats,
  getDailyStats,
  clearDailyStats,
  saveSessionAnalytics,
  getSessionAnalytics,
  getLast7Sessions,
  clearSessionAnalytics,
  renderDailyReport,
  renderReportAnalytics,
  switchTab,
  validateInput,
  setupKeyboardHandler,
  createNumpadHandler,
  formatDate,
  formatTime
};