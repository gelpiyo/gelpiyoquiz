/* ============================
   Score Manager — GP (Gelpiyo Points) System
   ============================ */
class ScoreManager {
  constructor() {
    this.scores = {};
    this.combos = {};
    this.stats = {};
    this.playerIds = [];
  }

  init(playerIds) {
    this.playerIds = playerIds;
    this.scores = {};
    this.combos = {};
    this.stats = {};

    playerIds.forEach(id => {
      this.scores[id] = 0;
      this.combos[id] = 0;
      this.stats[id] = {
        correct: 0,
        wrong: 0,
        buzzed: 0,
        totalQuestions: 0,
        comboMax: 0
      };
    });
  }

  /**
   * 正解時のスコア計算
   * @param {string} playerId
   * @param {number} timeLeft - 回答時の残り時間（秒）
   * @param {number} totalTime - 問題の制限時間（秒）
   * @returns {{ points, combo, comboBonus, speedBonus, basePoints }}
   */
  addCorrect(playerId, timeLeft = 0, totalTime = 10) {
    // ベースポイント: 100 GP
    const basePoints = 100;

    // スピードボーナス: 残り時間の割合に応じて 0〜100 GP
    // 例: 10秒中8秒残り → 80% → +80GP
    const speedRatio = Math.max(0, Math.min(1, timeLeft / totalTime));
    const speedBonus = Math.round(speedRatio * 100);

    // コンボ
    this.combos[playerId]++;
    const combo = this.combos[playerId];
    let comboBonus = 0;
    if (combo >= 5) {
      comboBonus = 100;
    } else if (combo >= 4) {
      comboBonus = 80;
    } else if (combo === 3) {
      comboBonus = 50;
    } else if (combo === 2) {
      comboBonus = 30;
    }

    const points = basePoints + speedBonus + comboBonus;
    this.scores[playerId] += points;
    this.stats[playerId].correct++;
    if (combo > this.stats[playerId].comboMax) {
      this.stats[playerId].comboMax = combo;
    }

    return { points, combo, comboBonus, speedBonus, basePoints };
  }

  addWrong(playerId) {
    this.scores[playerId] -= 50;
    this.combos[playerId] = 0; // コンボリセット
    this.stats[playerId].wrong++;
    return { points: -50 };
  }

  addBuzz(playerId) {
    this.stats[playerId].buzzed++;
  }

  addQuestionAttempt(playerId) {
    this.stats[playerId].totalQuestions++;
  }

  getScore(playerId) {
    return this.scores[playerId] || 0;
  }

  getCombo(playerId) {
    return this.combos[playerId] || 0;
  }

  // ランキング取得（スコア降順）
  getRanking() {
    return this.playerIds
      .map(id => ({
        id,
        score: this.scores[id],
        stats: this.stats[id]
      }))
      .sort((a, b) => b.score - a.score);
  }

  getPlayerStats(playerId) {
    return this.stats[playerId];
  }
}

// Global instance
const scoreManager = new ScoreManager();
