import os
import glob

# 1. Rename directories safely
if os.path.exists('キャラクター'):
    os.rename('キャラクター', 'characters')
elif os.path.exists('キャラクタ一'): # Just in case
    os.rename('キャラクタ一', 'characters')

# Logo dir has a full-width space and might have NFD
for d in os.listdir('.'):
    if os.path.isdir(d) and 'セット' in d:
        os.rename(d, 'logos')

# 2. Rename files in characters
char_map = {
    'ちびぴよ': 'chibipiyo',
    'ちびぴよ': 'chibipiyo',
    'ブラぴよ 旗変更': 'burapiyo_flag',
    'ブラぴよ 旗変更': 'burapiyo_flag',
    'ブラぴよ': 'burapiyo',
    'ブラぴよ': 'burapiyo',
    'レインボー': 'rainbow',
    'レインボー': 'rainbow',
    'みどぴよ 2': 'midopiyo_2',
    'みどぴよ 2': 'midopiyo_2',
    'ももぴよ 2': 'momopiyo_2',
    'ももぴよ 2': 'momopiyo_2',
    'あおぴよ 2': 'aopiyo_2',
    'あおぴよ 2': 'aopiyo_2',
    'ぱるぴよ': 'parupiyo',
    'ぱるぴよ': 'parupiyo',
    'げるちき': 'geruchiki',
    'げるちき': 'geruchiki',
    'ワルぴよ': 'warupiyo',
    'ワルぴよ': 'warupiyo',
    'わるぴよ 旗変更': 'warupiyo_flag',
    'わるぴよ 旗変更': 'warupiyo_flag',
    'げるぴよ': 'gelpiyo',
    'げるぴよ': 'gelpiyo',
}

if os.path.exists('characters'):
    for filename in os.listdir('characters'):
        name, ext = os.path.splitext(filename)
        for k, v in char_map.items():
            if k in name:
                new_name = v + ext
                # If target exists, maybe we already renamed
                tgt = os.path.join('characters', new_name)
                if not os.path.exists(tgt):
                    os.rename(os.path.join('characters', filename), tgt)
                break

if os.path.exists('logos'):
    for filename in os.listdir('logos'):
        name, ext = os.path.splitext(filename)
        if 'ゲルぴよ' in name or 'ゲルぴよ' in name:
            tgt = os.path.join('logos', 'logo_gelpiyo' + ext)
            if not os.path.exists(tgt): os.rename(os.path.join('logos', filename), tgt)
        elif 'gelpiyo' in name:
            tgt = os.path.join('logos', 'logo_gelpiyo_games' + ext)
            if not os.path.exists(tgt): os.rename(os.path.join('logos', filename), tgt)

# 3. Replace in files
replace_pairs = [
    ("キャラクター/ちびぴよ.png", "characters/chibipiyo.png"),
    ("キャラクター/ちびぴよ.png", "characters/chibipiyo.png"),
    ("キャラクター/ブラぴよ 旗変更.png", "characters/burapiyo_flag.png"),
    ("キャラクター/ブラぴよ 旗変更.png", "characters/burapiyo_flag.png"),
    ("キャラクター/ブラぴよ.png", "characters/burapiyo.png"),
    ("キャラクター/ブラぴよ.png", "characters/burapiyo.png"),
    ("キャラクター/レインボー.png", "characters/rainbow.png"),
    ("キャラクター/レインボー.png", "characters/rainbow.png"),
    ("キャラクター/みどぴよ 2.png", "characters/midopiyo_2.png"),
    ("キャラクター/みどぴよ 2.png", "characters/midopiyo_2.png"),
    ("キャラクター/ももぴよ 2.png", "characters/momopiyo_2.png"),
    ("キャラクター/ももぴよ 2.png", "characters/momopiyo_2.png"),
    ("キャラクター/あおぴよ 2.png", "characters/aopiyo_2.png"),
    ("キャラクター/あおぴよ 2.png", "characters/aopiyo_2.png"),
    ("キャラクター/ぱるぴよ.png", "characters/parupiyo.png"),
    ("キャラクター/ぱるぴよ.png", "characters/parupiyo.png"),
    ("キャラクター/げるちき.png", "characters/geruchiki.png"),
    ("キャラクター/げるちき.png", "characters/geruchiki.png"),
    ("キャラクター/ワルぴよ.png", "characters/warupiyo.png"),
    ("キャラクター/ワルぴよ.png", "characters/warupiyo.png"),
    ("キャラクター/わるぴよ 旗変更.png", "characters/warupiyo_flag.png"),
    ("キャラクター/わるぴよ 旗変更.png", "characters/warupiyo_flag.png"),
    ("キャラクター/げるぴよ.png", "characters/gelpiyo.png"),
    ("キャラクター/げるぴよ.png", "characters/gelpiyo.png")
]

# We must also do logos
# Logos directory might have space or NFD space
# We will do a generic regex replace for logos
import re

files_to_check = ['index.html', 'style.css'] + glob.glob('js/*.js')

for fpath in files_to_check:
    if not os.path.exists(fpath): continue
    with open(fpath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 1. Specific char replaces
    for old, new in replace_pairs:
        content = content.replace(old, new)
        
    # 2. Logo replaces (regex to catch spaces and NFD)
    content = re.sub(r'ロゴセット\s*?/(ゲルぴよ|ゲルぴよ)\.png', 'logos/logo_gelpiyo.png', content)
    content = re.sub(r'ロゴセット\s*?/(ゲルぴよ|ゲルぴよ)\.png', 'logos/logo_gelpiyo.png', content)
    
    content = re.sub(r'ロゴセット\s*?/(gelpiyo games)\.png', 'logos/logo_gelpiyo_games.png', content)
    content = re.sub(r'ロゴセット\s*?/(gelpiyo games)\.png', 'logos/logo_gelpiyo_games.png', content)
    
    with open(fpath, 'w', encoding='utf-8') as f:
        f.write(content)

print("Asset renaming and code replacement completed.")
