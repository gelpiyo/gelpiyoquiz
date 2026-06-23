/* ============================
   Quiz Manager — Question Logic
   ============================ */
class QuizManager {
  constructor() {
    this.allQuestions = [];
    this.currentQuestions = [];
    this.currentIndex = 0;
    this.questionsPerRound = 10;
    this.currentMode = 'easy';
  }

  async loadQuestions() {
    try {
      if (window.GELPIYO_QUESTIONS) {
        this.allQuestions = window.GELPIYO_QUESTIONS;
        return true;
      }
      
      // Fallback
      const res = await fetch(`data/questions.json?v=${new Date().getTime()}`);
      this.allQuestions = await res.json();
      return true;
    } catch (e) {
      console.error('Failed to load questions:', e);
      this.allQuestions = [
        {
          id: 1, question: '日本の首都はどこ？',
          choices: ['大阪', '東京', '京都', '名古屋'],
          answer: 1, difficulty: 'easy', genre: 'general',
          timeLimit: 8, explanation: '東京は日本の首都です。'
        }
      ];
      return false;
    }
  }

  // モード別に問題をフィルタリング
  getQuestionsForMode(mode) {
    switch (mode) {
      case 'easy':
        return this.allQuestions.filter(q => q.difficulty === 'easy' && q.genre === 'general');
      case 'normal':
        return this.allQuestions.filter(q => q.difficulty === 'normal' && q.genre === 'general');
      case 'hard':
        return this.allQuestions.filter(q => q.difficulty === 'hard' && q.genre === 'general');
      case 'hell':
        return this.allQuestions.filter(q => q.difficulty === 'hell' && q.genre === 'general');
      case 'chemistry':
        return this.allQuestions.filter(q => q.genre === 'chemistry');
      case 'english':
        return this.allQuestions.filter(q => q.genre === 'english');
      case 'spanish':
        return this.allQuestions.filter(q => q.genre === 'spanish');
      case 'art':
        return this.allQuestions.filter(q => q.genre === 'art');
      case 'gossip':
        return this.allQuestions.filter(q => q.genre === 'gossip');
      case 'soccer':
        return this.allQuestions.filter(q => q.genre === 'soccer');
      case 'history':
        return this.allQuestions.filter(q => q.genre === 'history');
      case 'japanese':
        return this.allQuestions.filter(q => q.genre === 'japanese');
      case 'math':
        return this.allQuestions.filter(q => q.genre === 'math');
      case 'anime':
        return this.allQuestions.filter(q => q.genre === 'anime');
      case 'game':
        return this.allQuestions.filter(q => q.genre === 'game');
      case 'geography':
        return this.allQuestions.filter(q => q.genre === 'geography');
      default:
        return this.allQuestions;
    }
  }

  // ラウンド用の問題をランダム選出（モード指定）
  prepareRound(count, mode) {
    this.currentMode = mode || 'easy';
    this.questionsPerRound = count || 10;

    let pool = this.getQuestionsForMode(this.currentMode);
    
    // フォールバック: 該当モードに問題がない場合は全問題から出題
    if (pool.length === 0) {
      console.warn(`Mode "${this.currentMode}" has no questions. Falling back to all questions.`);
      pool = [...this.allQuestions];
    }
    
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    this.currentQuestions = shuffled.slice(0, Math.min(this.questionsPerRound, shuffled.length));
    this.currentIndex = 0;
  }

  getCurrentQuestion() {
    return this.currentQuestions[this.currentIndex] || null;
  }

  getQuestionNumber() {
    return this.currentIndex + 1;
  }

  getTotalQuestions() {
    return this.currentQuestions.length;
  }

  nextQuestion() {
    this.currentIndex++;
    return this.currentIndex < this.currentQuestions.length;
  }

  isLastQuestion() {
    return this.currentIndex >= this.currentQuestions.length - 1;
  }

  isCorrect(questionId, choiceIndex) {
    const q = this.currentQuestions.find(q => q.id === questionId);
    if (!q) return false;
    return q.answer === choiceIndex;
  }
}

// Global instance
const quizManager = new QuizManager();
