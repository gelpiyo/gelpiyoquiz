/* ============================
   UI Controller — DOM Management
   ============================ */
class UIController {
  constructor() {
    this.elements = {};
    this.speechTimers = {};
    this.typewriterTimer = null;
    this.typewriterText = '';
  }

  init() {
    // Cache DOM elements
    this.elements = {
      // Screens
      screenSplash: document.getElementById('screen-splash'),
      screenTitle: document.getElementById('screen-title'),
      screenCountdown: document.getElementById('screen-countdown'),
      screenGame: document.getElementById('screen-game'),
      screenResult: document.getElementById('screen-result'),

      // Title
      btnStart: document.getElementById('btn-start'),
      titleGelpiyo: document.getElementById('title-gelpiyo'),
      modeGrid: document.getElementById('mode-grid'),

      // Countdown
      countdownDisplay: document.getElementById('countdown-display'),

      // Game Header
      btnExitGame: document.getElementById('btn-exit-game'),
      qCurrent: document.getElementById('q-current'),
      qTotal: document.getElementById('q-total'),
      timerProgress: document.getElementById('timer-progress'),
      timerDisplay: document.getElementById('timer-display'),
      difficultyBadge: document.getElementById('difficulty-badge'),

      // Question
      questionText: document.getElementById('question-text'),

      // Buzz
      buzzArea: document.getElementById('buzz-area'),
      btnBuzz: document.getElementById('btn-buzz'),
      buzzHint: document.getElementById('buzz-hint'),

      // Choices
      choicesArea: document.getElementById('choices-area'),
      choices: [
        document.getElementById('choice-0'),
        document.getElementById('choice-1'),
        document.getElementById('choice-2'),
        document.getElementById('choice-3')
      ],

      // Judge
      judgeArea: document.getElementById('judge-area'),
      judgeIcon: document.getElementById('judge-icon'),
      judgeText: document.getElementById('judge-text'),
      judgeExplanation: document.getElementById('judge-explanation'),
      judgePoints: document.getElementById('judge-points'),
      judgeResponder: document.getElementById('judge-responder'),
      judgeBreakdown: document.getElementById('judge-breakdown'),

      // Characters
      slotPlayer: document.getElementById('slot-player'),
      slotNpc0: document.getElementById('slot-npc0'),
      slotNpc1: document.getElementById('slot-npc1'),
      slotNpc2: document.getElementById('slot-npc2'),

      // Scores
      scorePlayer: document.getElementById('score-player'),
      scoreNpc0: document.getElementById('score-npc0'),
      scoreNpc1: document.getElementById('score-npc1'),
      scoreNpc2: document.getElementById('score-npc2'),

      // Buzz indicators
      buzzIndPlayer: document.getElementById('buzz-ind-player'),
      buzzIndNpc0: document.getElementById('buzz-ind-npc0'),
      buzzIndNpc1: document.getElementById('buzz-ind-npc1'),
      buzzIndNpc2: document.getElementById('buzz-ind-npc2'),

      // Speech bubbles
      speechPlayer: document.getElementById('speech-player'),
      speechNpc0: document.getElementById('speech-npc0'),
      speechNpc1: document.getElementById('speech-npc1'),
      speechNpc2: document.getElementById('speech-npc2'),

      // Combo
      comboPlayer: document.getElementById('combo-player'),
      comboOverlay: document.getElementById('combo-overlay'),

      // Mode badge
      modeBadge: document.getElementById('mode-badge'),

      // Result
      resultPodium: document.getElementById('result-podium'),
      resultStats: document.getElementById('result-stats'),
      btnRetry: document.getElementById('btn-retry'),
      btnTitle: document.getElementById('btn-title'),
    };
  }

  // --- Screen Management ---
  showScreen(screenName) {
    ['screenSplash', 'screenTitle', 'screenCountdown', 'screenGame', 'screenResult'].forEach(name => {
      if (this.elements[name]) {
        this.elements[name].classList.remove('active');
      }
    });
    const target = this.elements[`screen${screenName.charAt(0).toUpperCase() + screenName.slice(1)}`];
    if (target) {
      target.classList.add('active');
    }
  }

  async transitionScreen(screenName) {
    const flash = document.getElementById('flash-overlay');
    if (flash) {
      flash.className = '';
      void flash.offsetWidth;
      flash.classList.add('fade-transition');
      await this.wait(300);
      this.showScreen(screenName);
      await this.wait(300);
      flash.className = ''; // アニメーション後にクラスを除去してチラつき防止
    } else {
      this.showScreen(screenName);
    }
  }

  // --- Countdown ---
  async showCountdown() {
    await this.transitionScreen('countdown');
    const display = this.elements.countdownDisplay;

    // 前のゲームのテキストが残らないようにクリア
    this.stopTypeWriter();
    this.typewriterText = '';
    this.typewriterIndex = 0;
    this.elements.questionText.textContent = '';
    this.hideChoices();
    this.hideJudge();

    // 途中で中断された場合のためにスタイルをリセット
    display.style.fontSize = '';
    display.style.animation = 'none';

    for (let i = 3; i >= 1; i--) {
      display.textContent = i;
      display.style.animation = 'none';
      void display.offsetWidth;
      display.style.animation = 'countdownPop 0.5s ease-out';
      soundManager.playCountdown();
      await this.wait(800);
    }

    display.textContent = 'GO!';
    display.classList.add('go-text');
    display.style.animation = 'none';
    void display.offsetWidth;
    display.style.animation = 'countdownPop 0.5s ease-out';
    soundManager.playCountdownGo();
    await this.wait(600);
    display.classList.remove('go-text');
  }

  // --- Question Display ---
  showQuestion(question, questionNum, totalQuestions, modeName) {
    this.elements.qCurrent.textContent = questionNum;
    this.elements.qTotal.textContent = totalQuestions;

    // Mode badge
    if (this.elements.modeBadge && modeName) {
      this.elements.modeBadge.textContent = modeName;
    }

    // Difficulty badge
    const badge = this.elements.difficultyBadge;
    badge.textContent = question.difficulty.toUpperCase();
    badge.className = 'difficulty-badge';
    badge.classList.add(`diff-${question.difficulty}`);

    // Question text with typewriter effect
    this.typeWriter(this.elements.questionText, question.question);

    // Reset areas
    this.showBuzzArea();
    this.hideChoices();
    this.hideJudge();
    this.resetBuzzIndicators();
    this.resetCharacterStates();
    this.clearAllSpeeches();
  }

  typeWriter(element, text, speed = 150, startIndex = 0) {
    this.stopTypeWriter();
    if (startIndex === 0) element.textContent = '';
    this.typewriterText = text;
    this.typewriterIndex = startIndex;
    
    this.typewriterTimer = setInterval(() => {
      element.textContent += text.charAt(this.typewriterIndex);
      this.typewriterIndex++;
      if (this.typewriterIndex >= text.length) {
        clearInterval(this.typewriterTimer);
        this.typewriterTimer = null;
      }
    }, speed);
  }

  resumeTypeWriter(speed = 150) {
    if (this.elements.questionText && this.typewriterText && this.typewriterIndex < this.typewriterText.length) {
      this.typeWriter(this.elements.questionText, this.typewriterText, speed, this.typewriterIndex);
    }
  }

  stopTypeWriter() {
    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
  }

  // --- Fullscreen ---
  requestFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  }

  // --- Timer ---
  updateTimer(timeLeft, totalTime) {
    const progress = timeLeft / totalTime;
    const circumference = 2 * Math.PI * 45;
    const offset = circumference * (1 - progress);

    this.elements.timerProgress.style.strokeDasharray = circumference;
    this.elements.timerProgress.style.strokeDashoffset = offset;

    const displaySeconds = Math.ceil(timeLeft);
    const prevDisplay = this.elements.timerDisplay.textContent;
    this.elements.timerDisplay.textContent = displaySeconds;

    // Danger state
    if (timeLeft <= 3) {
      this.elements.timerProgress.classList.add('danger');
      // Only play tick when the displayed second changes
      if (timeLeft > 0 && String(displaySeconds) !== prevDisplay) {
        soundManager.playTick();
      }
    } else {
      this.elements.timerProgress.classList.remove('danger');
    }
  }

  // --- Buzz Area ---
  showBuzzArea() {
    this.elements.buzzArea.style.display = 'flex';
    this.elements.btnBuzz.className = 'buzz-button';
    this.elements.buzzHint.textContent = 'ボタンを押して回答権を獲得！';
  }

  hideBuzzArea() {
    this.elements.buzzArea.style.display = 'none';
  }

  lockBuzzButton(message) {
    this.elements.btnBuzz.classList.add('buzz-locked');
    this.elements.buzzHint.textContent = message || '';
  }

  playerBuzzed() {
    this.elements.btnBuzz.classList.add('buzzed');
    this.elements.buzzHint.textContent = '回答中...';
  }

  // --- Choices ---
  showChoices(choices, onSelect) {
    this.elements.choicesArea.style.display = 'block';
    this.elements.buzzArea.style.display = 'none';

    choices.forEach((text, i) => {
      const btn = this.elements.choices[i];
      btn.querySelector('.choice-text').textContent = text;
      btn.className = 'choice-btn glass-card';
      btn.onclick = () => onSelect(i);
      btn.classList.add('animate-in');
      btn.style.animationDelay = `${i * 0.08}s`;
    });
  }

  hideChoices() {
    this.elements.choicesArea.style.display = 'none';
  }

  // --- Effects ---
  triggerFlash() {
    if (typeof effectsManager !== 'undefined') {
      // flashOverlay要素を直接取得してクラスを追加するか、effectsManagerを使う
      const flash = document.getElementById('flash-overlay');
      if (flash) {
        flash.className = '';
        void flash.offsetWidth;
        flash.classList.add('flash-start');
        setTimeout(() => {
          flash.className = '';
        }, 500);
      }
    }
  }

  disableChoices() {
    this.elements.choices.forEach(btn => {
      btn.classList.add('choice-disabled');
      btn.onclick = null;
    });
  }

  highlightChoice(index, type) {
    this.elements.choices[index].classList.add(`choice-${type}`);
  }

  // --- Judge ---
  showJudge(isCorrect, explanation, points, responderName, scoreDetail) {
    this.elements.judgeArea.style.display = 'flex';
    this.elements.judgeArea.style.animation = 'none';
    void this.elements.judgeArea.offsetWidth;
    this.elements.judgeArea.style.animation = 'slideUp 0.4s ease-out';

    // 回答者名
    if (this.elements.judgeResponder) {
      this.elements.judgeResponder.textContent = responderName ? `👉 ${responderName}` : '';
    }

    if (isCorrect) {
      this.elements.judgeIcon.textContent = '⭕';
      this.elements.judgeText.textContent = '正解！';
      this.elements.judgeText.className = 'judge-text correct';
    } else {
      this.elements.judgeIcon.textContent = '❌';
      this.elements.judgeText.textContent = '不正解...';
      this.elements.judgeText.className = 'judge-text wrong';
    }

    this.elements.judgeIcon.style.animation = 'none';
    void this.elements.judgeIcon.offsetWidth;
    this.elements.judgeIcon.style.animation = 'judgePopIn 0.5s ease-out';

    this.elements.judgeExplanation.textContent = explanation || '';

    if (points > 0) {
      this.elements.judgePoints.textContent = `+${points} GP`;
      this.elements.judgePoints.className = 'judge-points points-plus';
    } else if (points < 0) {
      this.elements.judgePoints.textContent = `${points} GP`;
      this.elements.judgePoints.className = 'judge-points points-minus';
    } else {
      this.elements.judgePoints.textContent = '';
    }

    // スコア内訳
    if (this.elements.judgeBreakdown && scoreDetail) {
      let html = `<span class="breakdown-item">基本 +${scoreDetail.basePoints}</span>`;
      if (scoreDetail.speedBonus > 0) {
        html += `<span class="breakdown-item speed-bonus">⚓ スピード +${scoreDetail.speedBonus}</span>`;
      }
      if (scoreDetail.comboBonus > 0) {
        html += `<span class="breakdown-item combo-bonus">🔥 コンボ +${scoreDetail.comboBonus}</span>`;
      }
      this.elements.judgeBreakdown.innerHTML = html;
    } else if (this.elements.judgeBreakdown) {
      this.elements.judgeBreakdown.innerHTML = '';
    }
  }

  hideJudge() {
    this.elements.judgeArea.style.display = 'none';
  }

  // --- Scores ---
  updateScore(playerId, score) {
    const el = this.elements[`score${playerId.charAt(0).toUpperCase() + playerId.slice(1)}`]
      || document.getElementById(`score-${playerId}`);
    if (el) {
      el.textContent = score;
      el.classList.add('animate-pop');
      setTimeout(() => el.classList.remove('animate-pop'), 300);
    }
  }

  updateAllScores(scores) {
    Object.entries(scores).forEach(([id, score]) => {
      this.updateScore(id, score);
    });
  }

  // --- Buzz Indicators ---
  showBuzzIndicator(playerId) {
    const key = playerId === 'player' ? 'buzzIndPlayer' : `buzzInd${playerId.charAt(0).toUpperCase() + playerId.slice(1)}`;
    const el = this.elements[key];
    if (el) {
      el.textContent = '🔔';
      el.classList.add('active');
    }
  }

  resetBuzzIndicators() {
    ['buzzIndPlayer', 'buzzIndNpc0', 'buzzIndNpc1', 'buzzIndNpc2'].forEach(key => {
      this.elements[key].classList.remove('active');
      this.elements[key].textContent = '';
    });
  }

  // --- Character States ---
  setCharacterState(playerId, state) {
    const key = playerId === 'player' ? 'slotPlayer' : `slot${playerId.charAt(0).toUpperCase() + playerId.slice(1)}`;
    const el = this.elements[key];
    if (el) {
      el.classList.remove('char-buzzing', 'char-correct', 'char-wrong');
      if (state) {
        el.classList.add(`char-${state}`);
      }
    }
  }

  resetCharacterStates() {
    ['player', 'npc0', 'npc1', 'npc2'].forEach(id => {
      this.setCharacterState(id, null);
    });
  }

  // --- Speech Bubbles ---
  showSpeech(playerId, text, duration = 2000) {
    const key = playerId === 'player' ? 'speechPlayer' : `speech${playerId.charAt(0).toUpperCase() + playerId.slice(1)}`;
    const el = this.elements[key];
    if (!el) return;

    // Clear previous timer
    if (this.speechTimers[playerId]) {
      clearTimeout(this.speechTimers[playerId]);
    }

    el.textContent = text;
    el.classList.add('active');

    this.speechTimers[playerId] = setTimeout(() => {
      el.classList.remove('active');
    }, duration);
  }

  clearAllSpeeches() {
    Object.values(this.speechTimers).forEach(t => clearTimeout(t));
    this.speechTimers = {};
    ['speechPlayer', 'speechNpc0', 'speechNpc1', 'speechNpc2'].forEach(key => {
      this.elements[key].classList.remove('active');
    });
  }

  // --- Combo Display ---
  showCombo(playerId, combo) {
    if (combo < 2) return;

    // キャラクタースロットの小さいコンボ表示（プレイヤーのみ）
    if (playerId === 'player') {
      const el = this.elements.comboPlayer;
      if (el) {
        el.textContent = `${combo} COMBO!`;
        el.className = 'combo-display';
        void el.offsetWidth;
        el.classList.add('active');
        setTimeout(() => el.classList.remove('active'), 1000);
      }
    }

    // 画面中央の巨大コンボオーバーレイ
    const overlay = this.elements.comboOverlay;
    if (!overlay) return;

    const comboClass = combo >= 5 ? 'combo-5' : `combo-${combo}`;
    const exclamation = combo >= 5 ? '!!!' : combo >= 4 ? '!!' : '!';

    overlay.innerHTML = `
      <div class="combo-text ${comboClass}">
        <span class="combo-number">${combo}</span>
        <span class="combo-label">COMBO${exclamation}</span>
      </div>
    `;
    overlay.className = 'combo-overlay';
    void overlay.offsetWidth;
    overlay.classList.add('active');

    // コンボ数が多いほど画面を揺らす
    if (combo >= 3) {
      effectsManager.screenShake(combo * 2, 400);
    }

    setTimeout(() => {
      overlay.classList.remove('active');
    }, 1200);
  }

  // --- Result Screen ---
  async showResult(ranking, playerCharImages) {
    await this.transitionScreen('result');
    this.renderPodium(ranking, playerCharImages);
    this.renderStats(ranking);
    soundManager.playResult();
    effectsManager.celebrate();
  }

  renderPodium(ranking, charImages) {
    const podium = this.elements.resultPodium;
    podium.innerHTML = '';

    ranking.forEach((entry, index) => {
      const rank = index + 1;
      const div = document.createElement('div');
      div.className = `podium-entry rank-${rank}`;

      const medals = ['🥇', '🥈', '🥉', '4'];
      const names = npcController.getCharNames();

      div.innerHTML = `
        <span class="podium-rank">${medals[index] || rank}</span>
        <img class="podium-char" src="${charImages[entry.id]}" alt="${names[entry.id]}">
        <div class="podium-info">
          <span class="podium-name">${names[entry.id]}</span>
          <span class="podium-score-display">${entry.score} <span>GP</span></span>
        </div>
      `;

      podium.appendChild(div);
    });
  }

  renderStats(ranking) {
    const statsEl = this.elements.resultStats;
    const playerEntry = ranking.find(r => r.id === 'player');
    if (!playerEntry) return;

    const s = playerEntry.stats;
    const accuracy = s.correct + s.wrong > 0
      ? Math.round((s.correct / (s.correct + s.wrong)) * 100)
      : 0;

    statsEl.innerHTML = `
      <p class="stats-title">📊 あなたの成績</p>
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-value" style="color: var(--clr-correct)">${s.correct}</span>
          <span class="stat-label">正解数</span>
        </div>
        <div class="stat-item">
          <span class="stat-value" style="color: var(--clr-wrong)">${s.wrong}</span>
          <span class="stat-label">不正解</span>
        </div>
        <div class="stat-item">
          <span class="stat-value" style="color: var(--clr-bonus)">${accuracy}%</span>
          <span class="stat-label">正答率</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${s.buzzed}</span>
          <span class="stat-label">早押し成功</span>
        </div>
        <div class="stat-item">
          <span class="stat-value" style="color: var(--clr-primary)">${s.comboMax}</span>
          <span class="stat-label">最大コンボ</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${ranking.findIndex(r => r.id === 'player') + 1}位</span>
          <span class="stat-label">最終順位</span>
        </div>
      </div>
    `;
  }

  // --- Utilities ---
  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Global instance
const uiController = new UIController();
