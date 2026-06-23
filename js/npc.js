/* ============================
   NPC Controller — AI Behavior System
   ============================ */
class NPCController {
  constructor() {
    this.npcs = [];
    this.buzzTimeouts = [];
    this.activeNPCs = []; // 現在のゲームで選ばれたNPC
  }

  // 全キャラクタープール（プレイヤーのげるぴよを除く）
  getAllCharacters() {
    return [
      {
        name: 'ももぴよ',
        image: 'characters/momopiyo_2.png',
        personality: 'aggressive',
        reactionTime: { min: 3800, max: 6000 },
        buzzProbability: 0.90,
        correctRate: { easy: 0.70, normal: 0.50, hard: 0.30 },
        speeches: {
          buzz: ['はやい！', 'ぴよ！', 'まかせて！'],
          correct: ['やったぴよ！', 'かんたん♪', 'ぴよぴよ〜'],
          wrong: ['あれ…？', 'うそぴよ', 'まちがえた…'],
          idle: ['ふ〜ん', 'むむ…', 'どれだろ'],
          win: ['1ばんぴよ！', 'さすがぴよ♪']
        }
      },
      {
        name: 'あおぴよ',
        image: 'characters/aopiyo_2.png',
        personality: 'careful',
        reactionTime: { min: 5000, max: 7500 },
        buzzProbability: 0.75,
        correctRate: { easy: 0.90, normal: 0.75, hard: 0.55 },
        speeches: {
          buzz: ['…ぽちっ', 'これかな', 'たぶん…'],
          correct: ['やはり', '想定通り', 'ふふん♪'],
          wrong: ['計算外…', 'なぜ…', 'おかしい'],
          idle: ['考え中…', 'うーん', '分析中…'],
          win: ['知識の勝利', '当然の結果']
        }
      },
      {
        name: 'みどぴよ',
        image: 'characters/midopiyo_2.png',
        personality: 'balanced',
        reactionTime: { min: 4500, max: 6800 },
        buzzProbability: 0.80,
        correctRate: { easy: 0.80, normal: 0.60, hard: 0.40 },
        speeches: {
          buzz: ['いくぴよ！', 'よし！', 'えいっ'],
          correct: ['知ってた！', 'やった〜', 'うれしい♪'],
          wrong: ['くやしい…', 'あちゃ〜', 'うーむ'],
          idle: ['どうかな', 'むずい…', 'わかるかも'],
          win: ['バランスの勝利！', 'やったぴよ♪']
        }
      },
      {
        name: 'ちびぴよ',
        image: 'characters/chibipiyo.png',
        personality: 'aggressive',
        reactionTime: { min: 3600, max: 5800 },
        buzzProbability: 0.95,
        correctRate: { easy: 0.60, normal: 0.40, hard: 0.20 },
        speeches: {
          buzz: ['ぴよっ！', 'はいはい！', 'ぼくぼく！'],
          correct: ['やた！', 'ちびでも勝つ！', 'えへへ♪'],
          wrong: ['ちーん', 'うぇーん', 'ぴよ…'],
          idle: ['ちびちび', 'えっと〜', 'わかんない'],
          win: ['ちびの大勝利！', 'すごいでしょ♪']
        }
      },
      {
        name: 'ブラぴよ',
        image: 'characters/burapiyo.png',
        personality: 'careful',
        reactionTime: { min: 4800, max: 7200 },
        buzzProbability: 0.70,
        correctRate: { easy: 0.85, normal: 0.70, hard: 0.50 },
        speeches: {
          buzz: ['…ふっ', 'わかった', '押す'],
          correct: ['当然だ', 'ふん♪', '余裕'],
          wrong: ['…まさか', 'ありえん', '…くっ'],
          idle: ['…', 'ふーん', '考え中だ'],
          win: ['実力の差だな', '圧勝だ']
        }
      },
      {
        name: 'レインボー',
        image: 'characters/rainbow.png',
        personality: 'balanced',
        reactionTime: { min: 4200, max: 6500 },
        buzzProbability: 0.85,
        correctRate: { easy: 0.85, normal: 0.65, hard: 0.45 },
        speeches: {
          buzz: ['レインボー！', 'きらり！', 'いっくよ〜'],
          correct: ['輝いてる✨', 'にじいろ正解！', 'きらきら♪'],
          wrong: ['あわわ…', '色あせた…', 'がーん'],
          idle: ['ひかってる？', '7色で考え中', 'キラキラ〜'],
          win: ['虹の頂点！', 'レインボー大勝利✨']
        }
      },
      {
        name: 'ぱるぴよ',
        image: 'characters/parupiyo.png',
        personality: 'aggressive',
        reactionTime: { min: 3900, max: 6200 },
        buzzProbability: 0.88,
        correctRate: { easy: 0.75, normal: 0.55, hard: 0.35 },
        speeches: {
          buzz: ['ぱるっ！', 'いくぜ！', 'まかせろ！'],
          correct: ['どんなもんだ！', 'ぱるぱる♪', 'やったぜ！'],
          wrong: ['マジか…', 'ぱる…', 'くそー'],
          idle: ['ふむふむ', 'どれだ？', '考え中ぱる'],
          win: ['ぱるの天下！', '最強ぱるぴよ！']
        }
      },
      {
        name: 'げるちき',
        image: 'characters/geruchiki.png',
        personality: 'careful',
        reactionTime: { min: 5200, max: 7800 },
        buzzProbability: 0.65,
        correctRate: { easy: 0.92, normal: 0.78, hard: 0.60 },
        speeches: {
          buzz: ['…コッコ', '答えは見えた', '間違いない'],
          correct: ['予想通りだ', '正解は常識', 'コッコ♪'],
          wrong: ['…嘘だろ', 'ありえない', 'コケッ'],
          idle: ['分析中…', '…ふむ', 'データ収集中'],
          win: ['知略の勝利だ', '賢者げるちき']
        }
      },
      {
        name: 'わるぴよ',
        image: 'characters/warupiyo_flag.png',
        personality: 'aggressive',
        reactionTime: { min: 3700, max: 5900 },
        buzzProbability: 0.92,
        correctRate: { easy: 0.65, normal: 0.45, hard: 0.25 },
        speeches: {
          buzz: ['フハハ！', 'オレ様だ！', '邪魔するぜ！'],
          correct: ['楽勝だぜ！', '天才だろ？', 'ワルだが賢い！'],
          wrong: ['くっ…', 'うるせー！', '次は負けねえ'],
          idle: ['チッ…', 'つまんねー', '早くしろ'],
          win: ['オレ様が1位だ！', 'ワルぴよ最強！']
        }
      },
      {
        name: 'メカぴよ',
        image: 'キャラクター/メカぴよ_正面.png',
        personality: 'careful',
        reactionTime: { min: 1000, max: 2000 },
        buzzProbability: 0.82,
        correctRate: { easy: 0.88, normal: 0.72, hard: 0.52 },
        speeches: {
          buzz: ['…ピピッ', '演算完了', '回答開始'],
          correct: ['正解率UP', '想定内です', 'ピピピ♪'],
          wrong: ['エラー発生', 'バグ？', '再計算中…'],
          idle: ['処理中…', 'スキャン中', 'データ照合'],
          win: ['最適解達成', 'メカの勝利です']
        }
      },
      {
        name: 'ゴールドぴよ',
        image: 'キャラクター/ゴールドぴよ.png',
        personality: 'balanced',
        reactionTime: { min: 1300, max: 2600 },
        buzzProbability: 0.83,
        correctRate: { easy: 0.82, normal: 0.62, hard: 0.42 },
        speeches: {
          buzz: ['ゴールド！', 'きんきら！', '光るぜ！'],
          correct: ['金メダル級！', 'ゴールドの輝き！', 'ピカーン✨'],
          wrong: ['メッキが…', 'くすんだ…', 'うう…'],
          idle: ['キラキラ', 'ゴールドに考え中', 'ふむ…'],
          win: ['金色の頂点！', 'ゴールドぴよ優勝✨']
        }
      },
      {
        name: 'スモぴよ',
        image: 'キャラクター/スモぴよ.png',
        personality: 'balanced',
        reactionTime: { min: 1400, max: 2700 },
        buzzProbability: 0.78,
        correctRate: { easy: 0.78, normal: 0.58, hard: 0.38 },
        speeches: {
          buzz: ['もわ〜', 'スモスモ！', 'いくよ〜'],
          correct: ['すもーくOK♪', 'もわもわ♪', 'やった〜'],
          wrong: ['けむい…', 'スモ…', '見えなかった…'],
          idle: ['もや〜', 'けむけむ', 'スモスモ…'],
          win: ['煙に巻いた！', 'スモぴよ1位♪']
        }
      }
    ];
  }

  init() {
    // 初回はデフォルト3体をセット
    this.selectRandomNPCs();
  }

  // ランダムに3体のNPCを選出
  selectRandomNPCs() {
    const pool = this.getAllCharacters();
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 3);

    this.npcs = selected.map((char, i) => ({
      ...char,
      id: `npc${i}`
    }));

    this.activeNPCs = this.npcs;
    return this.npcs;
  }

  // ゲーム画面のキャラ画像・名前をDOMに反映
  applyToDOM() {
    this.npcs.forEach((npc, i) => {
      const imgEl = document.getElementById(`img-npc${i}`);
      const nameEl = document.getElementById(`name-npc${i}`);
      if (imgEl) imgEl.src = npc.image;
      if (nameEl) nameEl.textContent = npc.name;
    });
  }

  // charImages マッピングを生成（リザルト画面用）
  getCharImages() {
    const images = { player: 'characters/gelpiyo.png' };
    this.npcs.forEach(npc => {
      images[npc.id] = npc.image;
    });
    return images;
  }

  // 名前マッピングを生成（リザルト画面用）
  getCharNames() {
    const names = { player: 'あなた' };
    this.npcs.forEach(npc => {
      names[npc.id] = npc.name;
    });
    return names;
  }

  getNPCs() {
    return this.npcs;
  }

  getNPC(id) {
    return this.npcs.find(n => n.id === id);
  }

  // 早押し判定 — NPCが押すかどうか & いつ押すか
  decideBuzz(npcId, difficulty) {
    const npc = this.getNPC(npcId);
    if (!npc) return null;

    const willBuzz = Math.random() < npc.buzzProbability;
    if (!willBuzz) return null;

    const diffMultiplier = difficulty === 'easy' ? 0.9 : difficulty === 'hard' ? 1.2 : 1.0;
    const baseTime = npc.reactionTime.min + Math.random() * (npc.reactionTime.max - npc.reactionTime.min);
    const reactionTime = baseTime * diffMultiplier;

    const jitter = (Math.random() - 0.5) * 400;
    return Math.max(500, reactionTime + jitter);
  }

  // 正答判定 — NPCが正解するかどうか
  decideAnswer(npcId, difficulty, correctAnswer, choices) {
    const npc = this.getNPC(npcId);
    if (!npc) return correctAnswer;

    const rate = npc.correctRate[difficulty] || 0.5;
    const isCorrect = Math.random() < rate;

    if (isCorrect) {
      return correctAnswer;
    } else {
      const wrongChoices = choices
        .map((_, i) => i)
        .filter(i => i !== correctAnswer);
      return wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
    }
  }

  // ランダムな台詞を取得
  getSpeech(npcId, type) {
    const npc = this.getNPC(npcId);
    if (!npc || !npc.speeches[type]) return '';
    const speeches = npc.speeches[type];
    return speeches[Math.floor(Math.random() * speeches.length)];
  }

  // 全NPCの早押しタイマーをセット
  startBuzzTimers(difficulty, onBuzz, excludeIds = []) {
    this.clearBuzzTimers();

    this.npcs.forEach(npc => {
      if (excludeIds.includes(npc.id)) return;
      const buzzTime = this.decideBuzz(npc.id, difficulty);
      if (buzzTime !== null) {
        const timeout = setTimeout(() => {
          onBuzz(npc.id, buzzTime);
        }, buzzTime);
        this.buzzTimeouts.push(timeout);
      }
    });
  }

  clearBuzzTimers() {
    this.buzzTimeouts.forEach(t => clearTimeout(t));
    this.buzzTimeouts = [];
  }
}

// Global instance
const npcController = new NPCController();
