/* ============================
   Game Manager — State Machine & Main Loop
   ============================ */
class GameManager {
  constructor() {
    // State: TITLE, COUNTDOWN, QUESTION, BUZZ_WAIT, ANSWER, JUDGE, NEXT, RESULT
    this.state = 'TITLE';
    this.selectedMode = 'easy';

    this.questionTimer = null;
    this.answerTimer = null;
    this.buzzWinner = null; // Who buzzed first
    this.buzzOrder = []; // Order of buzz-ins
    this.lockedPlayers = []; // お手つきしたプレイヤー
    this.playerIds = ['player', 'npc0', 'npc1', 'npc2'];
    this.timerInterval = null;
    this.currentTimeLeft = 0;
    this.totalTime = 0;

    // charImages は npcController.getCharImages() で動的に取得

    this.MODE_NAMES = {
      easy: 'Easy • 一般常識',
      normal: 'Normal • 雑学',
      hard: 'Hard • 超難問',
      chemistry: 'Chemistry • 化学',
      english: 'English • 英語',
      spanish: 'Spanish • スペイン語',
      art: 'Art • アート',
      gossip: 'Gossip • ゴシップ',
      soccer: 'Soccer • サッカー',
      history: 'History • 歴史',
      japanese: 'Japanese • 日本語',
      math: 'Math • 計算'
    };
  }

  async init() {
    // Initialize all managers
    soundManager.init();
    effectsManager.init();
    npcController.init();
    uiController.init();

    // Load questions
    await quizManager.loadQuestions();

    // Bind events
    this.bindEvents();

    // Show splash screen sequence
    this.state = 'SPLASH';
    uiController.showScreen('splash');
    await this.playSplashSequence();

    // Show title
    this.state = 'TITLE';
    uiController.showScreen('title');
    // flash-overlay が残っていないことを保証
    const flash = document.getElementById('flash-overlay');
    if (flash) flash.className = '';
  }

  async playSplashSequence() {
    return new Promise(resolve => {
      const logo1 = document.getElementById('splash-logo-1');
      const logo2 = document.getElementById('splash-logo-2');

      if (!logo1 || !logo2) {
        resolve();
        return;
      }

      // ゲルぴよロゴ (Fade in after 0.5s)
      setTimeout(() => {
        logo1.classList.add('show');
        setTimeout(() => {
          // Fade out ゲルぴよロゴ
          logo1.classList.remove('show');
          
          // GELPIYO GAMESロゴ (Wait 1s, then fade in)
          setTimeout(() => {
            logo2.classList.add('show');
            setTimeout(() => {
              // Fade out GELPIYO GAMESロゴ
              logo2.classList.remove('show');
              
              // Wait 1s, then resolve and go to Title
              setTimeout(resolve, 1000);
            }, 1800); // Hold for 1.8s
          }, 1000); // Wait 1s between logos
        }, 1800); // Hold for 1.8s
      }, 500); // Wait 0.5s before starting sequence
    });
  }

  bindEvents() {
    // Prevent double-tap zoom on iOS Safari
    document.addEventListener('dblclick', (e) => {
      e.preventDefault();
    }, { passive: false });

    // Global Fullscreen Trigger (like G123)
    const enterFullscreen = () => {
      uiController.requestFullscreen();
      document.removeEventListener('click', enterFullscreen);
      document.removeEventListener('touchstart', enterFullscreen);
    };
    document.addEventListener('click', enterFullscreen);
    document.addEventListener('touchstart', enterFullscreen);

    // Mode selection cards
    const modeGrid = document.getElementById('mode-grid');
    if (modeGrid) {
      modeGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.mode-card');
        if (card) {
          const mode = card.dataset.mode;
          if (mode) {
            soundManager.ensureContext();
            this.selectedMode = mode;
            this.startGame(mode);
          }
        }
      });
    }

    // Buzz button
    uiController.elements.btnBuzz.addEventListener('click', (e) => {
      this.handlePlayerBuzz(e);
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.state === 'BUZZ_WAIT') {
        e.preventDefault();
        this.handlePlayerBuzz(e);
      }
    });

    // Retry & Title buttons
    uiController.elements.btnRetry.addEventListener('click', () => {
      this.startGame(this.selectedMode);
    });

    uiController.elements.btnTitle.addEventListener('click', () => {
      this.state = 'TITLE';
      uiController.transitionScreen('title');
    });

    if (uiController.elements.btnExitGame) {
      uiController.elements.btnExitGame.addEventListener('click', () => {
        if (confirm('ゲームを終了してタイトルに戻りますか？')) {
          this.quitToTitle();
        }
      });
    }

    // Debug: Skip to result
    const btnSkip = document.getElementById('btn-debug-skip');
    if (btnSkip) {
      btnSkip.addEventListener('click', () => {
        this.stopTimer();
        this.clearAnswerTimer();
        uiController.stopTypeWriter();
        npcController.clearBuzzTimers();
        this.showResult();
      });
    }
  }

  quitToTitle() {
    this.state = 'TITLE';
    this.stopTimer();
    this.clearAnswerTimer();
    uiController.stopTypeWriter();
    npcController.clearBuzzTimers();
    uiController.transitionScreen('title');
  }

  // ===== GAME FLOW =====

  async startGame(mode) {
    if (this.state === 'STARTING') return;
    this.state = 'STARTING';

    soundManager.ensureContext();

    this.state = 'COUNTDOWN';
    this.selectedMode = mode || 'easy';

    // ランダムNPC選出 & DOM反映
    npcController.selectRandomNPCs();
    npcController.applyToDOM();

    // Initialize scores
    scoreManager.init(this.playerIds);

    // Prepare round with mode
    quizManager.prepareRound(10, this.selectedMode);

    // Update score displays
    this.updateAllScoreDisplays();

    // Countdown
    await uiController.showCountdown();

    // Start first question
    await uiController.transitionScreen('game');
    this.showNextQuestion();
  }

  showNextQuestion() {
    const question = quizManager.getCurrentQuestion();
    if (!question) {
      this.showResult();
      return;
    }

    this.state = 'QUESTION';
    this.buzzWinner = null;
    this.buzzOrder = [];
    this.lockedPlayers = [];

    // Display question
    uiController.showQuestion(
      question,
      quizManager.getQuestionNumber(),
      quizManager.getTotalQuestions(),
      this.MODE_NAMES[this.selectedMode] || this.selectedMode
    );

    // Start buzz phase immediately (typewriter still running — player can buzz while text is displaying)
    setTimeout(() => {
      this.startBuzzPhase(question);
    }, 300);
  }

  startBuzzPhase(question, resume = false) {
    this.state = 'BUZZ_WAIT';

    // Start question timer
    if (!resume) {
      this.totalTime = question.timeLimit || 10;
      this.currentTimeLeft = this.totalTime;
    }
    this.startTimer(resume);

    // Start NPC buzz timers
    npcController.startBuzzTimers(question.difficulty, (npcId) => {
      this.handleNPCBuzz(npcId);
    }, this.lockedPlayers);

    // Show NPC idle speeches randomly
    npcController.getNPCs().forEach(npc => {
      if (!this.lockedPlayers.includes(npc.id) && Math.random() < 0.4) {
        setTimeout(() => {
          if (this.state === 'BUZZ_WAIT') {
            const speech = npcController.getSpeech(npc.id, 'idle');
            uiController.showSpeech(npc.id, speech, 1500);
          }
        }, 500 + Math.random() * 1500);
      }
    });
  }

  handlePlayerBuzz(e) {
    if (this.state !== 'BUZZ_WAIT' || this.buzzWinner || this.lockedPlayers.includes('player')) return;

    this.buzzWinner = 'player';
    this.buzzOrder.push('player');

    // Stop typewriter — question text freezes at current display
    uiController.stopTypeWriter();

    // Stop timers
    npcController.clearBuzzTimers();
    this.stopTimer();

    // Effects
    soundManager.playBuzz();
    effectsManager.flashBuzz();
    if (e && e.clientX) {
      effectsManager.ripple(e.clientX, e.clientY);
    }

    // UI updates
    uiController.playerBuzzed();
    uiController.showBuzzIndicator('player');
    uiController.setCharacterState('player', 'buzzing');
    uiController.showSpeech('player', 'ポチッ！', 1500);
    scoreManager.addBuzz('player');

    // Show choices
    this.showAnswerPhase('player');
  }

  handleNPCBuzz(npcId) {
    if (this.state !== 'BUZZ_WAIT' || this.buzzWinner || this.lockedPlayers.includes(npcId)) return;

    this.buzzWinner = npcId;
    this.buzzOrder.push(npcId);

    // Stop typewriter — question text freezes
    uiController.stopTypeWriter();

    // Stop timers
    npcController.clearBuzzTimers();
    this.stopTimer();

    // Effects
    soundManager.playBuzz();
    effectsManager.flashBuzz();

    // UI updates
    uiController.lockBuzzButton(`${npcController.getNPC(npcId).name}が先に押した！`);
    uiController.showBuzzIndicator(npcId);
    uiController.setCharacterState(npcId, 'buzzing');
    scoreManager.addBuzz(npcId);

    // NPC speech
    const speech = npcController.getSpeech(npcId, 'buzz');
    uiController.showSpeech(npcId, speech, 1500);

    // NPC answers after short delay
    setTimeout(() => {
      this.npcAnswer(npcId);
    }, 1000 + Math.random() * 500);
  }

  showAnswerPhase(playerId) {
    this.state = 'ANSWER';
    const question = quizManager.getCurrentQuestion();

    if (playerId === 'player') {
      // Player answers via choice buttons
      uiController.showChoices(question.choices, (choiceIndex) => {
        this.handlePlayerAnswer(choiceIndex);
      });

      // Answer time limit (5 seconds)
      this.startAnswerTimer(5);
    }
  }

  handlePlayerAnswer(choiceIndex) {
    if (this.state !== 'ANSWER') return;
    this.state = 'JUDGE';
    this.clearAnswerTimer();

    const question = quizManager.getCurrentQuestion();
    const isCorrect = choiceIndex === question.answer;

    uiController.disableChoices();

    if (isCorrect) {
      uiController.highlightChoice(choiceIndex, 'correct');
    } else {
      uiController.highlightChoice(choiceIndex, 'wrong');
    }

    this.processJudgement('player', isCorrect, question);
  }

  npcAnswer(npcId) {
    if (this.state !== 'BUZZ_WAIT' && this.state !== 'ANSWER') return;
    this.state = 'JUDGE';

    const question = quizManager.getCurrentQuestion();
    const npcChoice = npcController.decideAnswer(
      npcId,
      question.difficulty,
      question.answer,
      question.choices
    );
    const isCorrect = npcChoice === question.answer;

    this.processJudgement(npcId, isCorrect, question);
  }

  processJudgement(responderId, isCorrect, question) {
    const isPlayer = responderId === 'player';
    let points = 0;
    let combo = 0;

    if (isCorrect) {
      this.playerIds.forEach(id => scoreManager.addQuestionAttempt(id));
      const result = scoreManager.addCorrect(responderId, this.currentTimeLeft, this.totalTime);
      points = result.points;
      combo = result.combo;

      // 回答者名を取得
      const names = npcController.getCharNames();
      const responderName = names[responderId] || responderId;

      // Effects
      soundManager.playCorrect();
      effectsManager.flashCorrect();
      uiController.setCharacterState(responderId, 'correct');

      if (isPlayer) {
        effectsManager.confetti(window.innerWidth / 2, window.innerHeight / 2, 25);
        uiController.showSpeech('player', 'やった！', 2000);
      } else {
        const speech = npcController.getSpeech(responderId, 'correct');
        uiController.showSpeech(responderId, speech, 2000);
      }

      // Combo
      if (combo >= 2) {
        soundManager.playCombo();
        uiController.showCombo(responderId, combo);
        if (isPlayer) {
          effectsManager.starBurst(window.innerWidth / 2, window.innerHeight * 0.7);
        }
      }

      uiController.showJudge(isCorrect, question.explanation, points, responderName, {
        basePoints: result.basePoints,
        speedBonus: result.speedBonus,
        comboBonus: result.comboBonus
      });
      this.updateAllScoreDisplays();
      setTimeout(() => this.advanceToNext(), 2500);

    } else {
      const result = scoreManager.addWrong(responderId);
      points = result.points;
      // 他の人が間違えたら過去のお手つきを解除（今回間違えた人のみロック）
      this.lockedPlayers = [responderId];

      const names = npcController.getCharNames();
      const responderName = names[responderId] || responderId;

      // Effects
      soundManager.playWrong();
      effectsManager.flashWrong();
      effectsManager.screenShake(4, 300);
      uiController.setCharacterState(responderId, 'wrong');

      if (isPlayer) {
        uiController.showSpeech('player', 'うーん...', 2000);
      } else {
        const speech = npcController.getSpeech(responderId, 'wrong');
        uiController.showSpeech(responderId, speech, 2000);
      }

      uiController.showJudge(false, null, points, responderName, null);
      this.updateAllScoreDisplays();

      if (this.lockedPlayers.length >= 4) {
        this.playerIds.forEach(id => scoreManager.addQuestionAttempt(id));
        setTimeout(() => {
          uiController.showJudge(false, `全員不正解！正解は「${question.choices[question.answer]}」でした。${question.explanation}`, 0, '', null);
          setTimeout(() => this.advanceToNext(), 2500);
        }, 1500);
      } else {
        setTimeout(() => {
          this.resumeBuzzPhase();
        }, 1500);
      }
    }
  }

  resumeBuzzPhase() {
    this.state = 'BUZZ_WAIT';
    this.buzzWinner = null;
    uiController.hideJudge();
    uiController.hideChoices();
    uiController.showBuzzArea();

    if (this.lockedPlayers.includes('player')) {
      uiController.lockBuzzButton('お手つき中...');
    }

    uiController.resetBuzzIndicators();

    // キャラクター状態をリセット（お手つきしたキャラはwrongのまま維持するかグレーアウトしたいが、一旦通常リセットで良い）
    this.playerIds.forEach(id => {
      if (!this.lockedPlayers.includes(id)) {
        uiController.setCharacterState(id, 'idle');
      }
    });

    uiController.resumeTypeWriter();

    const question = quizManager.getCurrentQuestion();
    this.startBuzzPhase(question, true);
  }

  handleTimeUp() {
    if (this.state !== 'BUZZ_WAIT') return;
    this.state = 'JUDGE';

    npcController.clearBuzzTimers();
    uiController.stopTypeWriter();
    soundManager.playTimeup();

    // Nobody buzzed
    uiController.lockBuzzButton('タイムアップ！');

    const question = quizManager.getCurrentQuestion();

    // Reset all combos
    this.playerIds.forEach(id => {
      scoreManager.combos[id] = 0;
      scoreManager.addQuestionAttempt(id);
    });

    uiController.showJudge(false, `正解は「${question.choices[question.answer]}」でした。${question.explanation}`, 0, false);
    uiController.elements.judgeIcon.textContent = '⏰';
    uiController.elements.judgeText.textContent = 'タイムアップ！';
    uiController.elements.judgeText.className = 'judge-text wrong';
    uiController.elements.judgePoints.textContent = '';

    setTimeout(() => {
      this.advanceToNext();
    }, 2500);
  }

  handleAnswerTimeUp() {
    if (this.state !== 'ANSWER') return;
    // Player didn't answer in time — treated as wrong
    this.state = 'JUDGE';
    this.clearAnswerTimer();

    const question = quizManager.getCurrentQuestion();

    soundManager.playTimeup();
    uiController.disableChoices();

    const result = scoreManager.addWrong('player');
    this.lockedPlayers = ['player'];

    uiController.showJudge(false, null, result.points, true);
    uiController.setCharacterState('player', 'wrong');
    effectsManager.flashWrong();
    this.updateAllScoreDisplays();

    if (this.lockedPlayers.length >= 4) {
      this.playerIds.forEach(id => scoreManager.addQuestionAttempt(id));
      setTimeout(() => {
        uiController.showJudge(false, `全員不正解！正解は「${question.choices[question.answer]}」でした。${question.explanation}`, 0, false);
        setTimeout(() => this.advanceToNext(), 2500);
      }, 1500);
    } else {
      setTimeout(() => {
        this.resumeBuzzPhase();
      }, 1500);
    }
  }

  advanceToNext() {
    const hasMore = quizManager.nextQuestion();

    if (hasMore) {
      this.showNextQuestion();
    } else {
      this.showResult();
    }
  }

  showResult() {
    this.state = 'RESULT';
    this.stopTimer();
    npcController.clearBuzzTimers();

    const ranking = scoreManager.getRanking();
    const charImages = npcController.getCharImages();
    uiController.showResult(ranking, charImages);
  }

  // ===== TIMER MANAGEMENT =====

  startTimer(resume = false) {
    this.stopTimer();

    const startTime = Date.now();
    let initialTimeLeft = this.totalTime;
    if (resume && this.currentTimeLeft !== undefined) {
      initialTimeLeft = this.currentTimeLeft;
    } else {
      this.currentTimeLeft = this.totalTime;
    }
    const duration = initialTimeLeft * 1000;

    this.timerInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      this.currentTimeLeft = Math.max(0, (duration - elapsed) / 1000);

      uiController.updateTimer(this.currentTimeLeft, this.totalTime);

      if (this.currentTimeLeft <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 50);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  startAnswerTimer(seconds) {
    this.clearAnswerTimer();
    this.answerTimer = setTimeout(() => {
      this.handleAnswerTimeUp();
    }, seconds * 1000);
  }

  clearAnswerTimer() {
    if (this.answerTimer) {
      clearTimeout(this.answerTimer);
      this.answerTimer = null;
    }
  }

  // ===== HELPERS =====

  updateAllScoreDisplays() {
    this.playerIds.forEach(id => {
      const score = scoreManager.getScore(id);
      uiController.updateScore(id, score);
    });
  }

  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ===== Initialize on DOM load =====
document.addEventListener('DOMContentLoaded', () => {
  const game = new GameManager();
  game.init();
});
