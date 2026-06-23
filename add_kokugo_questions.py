import json

questions_file = 'data/questions.json'

try:
    with open(questions_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
except FileNotFoundError:
    data = []

# Filter out old japanese questions if any
data = [q for q in data if q.get('genre') != 'japanese']

new_questions = [
    {
        "question": "「相殺」の正しい読み方は？",
        "choices": ["そうさつ", "そうさい", "あいさつ", "あいさい"],
        "answer": 1,
        "difficulty": "normal",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "「相殺」は「そうさい」と読みます。"
    },
    {
        "question": "四字熟語「以心伝〇」空欄に入る漢字は？",
        "choices": ["信", "真", "心", "新"],
        "answer": 2,
        "difficulty": "easy",
        "genre": "japanese",
        "timeLimit": 8,
        "explanation": "「以心伝心（いしんでんしん）」：心から心へ伝えること。"
    },
    {
        "question": "「怪しい」の正しい送り仮名は？",
        "choices": ["怪しい", "怪やしい", "怪らしい", "怪わしい"],
        "answer": 0,
        "difficulty": "easy",
        "genre": "japanese",
        "timeLimit": 8,
        "explanation": "「あやしい」は「怪しい」と書きます。"
    },
    {
        "question": "「かんぺき」の正しい漢字はどれ？",
        "choices": ["完壁", "完僻", "完璧", "完癖"],
        "answer": 2,
        "difficulty": "normal",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "下の部分は「土」ではなく「玉」の「完璧」が正解です。"
    },
    {
        "question": "「行く」の謙譲語（自分をへりくだる言葉）はどれ？",
        "choices": ["いらっしゃる", "おいでになる", "参る", "行かれる"],
        "answer": 2,
        "difficulty": "normal",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "「参る」や「伺う」が「行く」の謙譲語です。"
    },
    {
        "question": "ことわざ「情けは人の為ならず」の正しい意味は？",
        "choices": ["人に情けをかけるべきではない", "情けをかけると甘やかすことになる", "人に親切にすれば巡り巡って自分に返ってくる", "他人のために生きるべきだ"],
        "answer": 2,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 12,
        "explanation": "他人に親切にすると、結果的に自分にも良い報いが来るという意味です。"
    },
    {
        "question": "「脆弱」の正しい読み方は？",
        "choices": ["きじゃく", "ききょう", "ぜいじゃく", "ひんじゃく"],
        "answer": 2,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "もろくて弱いことを「脆弱（ぜいじゃく）」と言います。"
    },
    {
        "question": "「重複」の本来の正しい読み方は？",
        "choices": ["じゅうふく", "ちょうふく", "じゅうぶく", "ちょうぶく"],
        "answer": 1,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "本来は「ちょうふく」ですが、現在では「じゅうふく」も許容されています。"
    },
    {
        "question": "対義語：「主観」の対義語は？",
        "choices": ["客観", "悲観", "楽観", "達観"],
        "answer": 0,
        "difficulty": "easy",
        "genre": "japanese",
        "timeLimit": 8,
        "explanation": "主観（自分の考え）の反対は客観（第三者の視点）です。"
    },
    {
        "question": "四字熟語「温故知〇」空欄に入る漢字は？",
        "choices": ["心", "新", "真", "信"],
        "answer": 1,
        "difficulty": "easy",
        "genre": "japanese",
        "timeLimit": 8,
        "explanation": "「温故知新」：昔の事柄を研究し、そこから新しい知識や道理を見出すこと。"
    },
    {
        "question": "慣用句「気が置けない」の正しい意味は？",
        "choices": ["油断できない", "気を遣わなくてよい", "信頼できない", "怒りっぽい"],
        "answer": 1,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "「気が置けない」は、遠慮したり気を遣ったりする必要がない親しい間柄を意味します。"
    },
    {
        "question": "「食べる」の尊敬語はどれ？",
        "choices": ["いただく", "申し上げる", "召し上がる", "お食べする"],
        "answer": 2,
        "difficulty": "normal",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "「いただく」は謙譲語、「召し上がる」が尊敬語です。"
    },
    {
        "question": "「貼付」の正しい読み方は？",
        "choices": ["てんぷ", "ちょうふ", "はりつけ", "はっぷ"],
        "answer": 1,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 12,
        "explanation": "本来は「ちょうふ」と読みますが、慣用読みで「てんぷ」と読まれることも多いです。"
    },
    {
        "question": "「五月雨」は何と読む？",
        "choices": ["ごがつあめ", "さつきあめ", "さみだれ", "つゆ"],
        "answer": 2,
        "difficulty": "normal",
        "genre": "japanese",
        "timeLimit": 10,
        "explanation": "「五月雨（さみだれ）」は、陰暦5月ごろに降る長雨のことです。"
    },
    {
        "question": "四字熟語「画竜点〇」空欄に入る漢字は？",
        "choices": ["眼", "晴", "星", "睛"],
        "answer": 3,
        "difficulty": "hard",
        "genre": "japanese",
        "timeLimit": 12,
        "explanation": "「画竜点睛（がりょうてんせい）」：物事を完成させるための最後の仕上げ。「睛」はひとみの意味。"
    }
]

# assign IDs starting from max_id + 1
max_id = max((q.get("id", 0) for q in data), default=0)
for q in new_questions:
    max_id += 1
    q["id"] = max_id

data.extend(new_questions)

with open(questions_file, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Added {len(new_questions)} Kokugo questions successfully.")
