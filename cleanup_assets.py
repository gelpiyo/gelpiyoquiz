import os
import glob
import shutil

char_dir = 'characters'
logo_dir = 'logos'

if not os.path.exists(char_dir):
    print("No characters dir")
    exit()

used_files = set()

files_to_check = ['index.html', 'style.css'] + glob.glob('js/*.js')
for fpath in files_to_check:
    if not os.path.exists(fpath): continue
    with open(fpath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Very simple extraction: any string that looks like characters/... or logos/...
    import re
    matches = re.findall(r'characters/[a-zA-Z0-9_.]+', content)
    for m in matches: used_files.add(m)
    
    matches = re.findall(r'logos/[a-zA-Z0-9_.]+', content)
    for m in matches: used_files.add(m)

# Let's move unused files to a folder outside the project
unused_dir = '../gelpiyo-Quiz_unused_assets'
if not os.path.exists(unused_dir):
    os.makedirs(unused_dir)

moved_count = 0
for d in [char_dir, logo_dir]:
    if not os.path.exists(d): continue
    for filename in os.listdir(d):
        rel_path = f"{d}/{filename}"
        if rel_path not in used_files and filename != '.DS_Store' and filename != 'Thumbs.db':
            # move it
            src = os.path.join(d, filename)
            dst = os.path.join(unused_dir, filename)
            shutil.move(src, dst)
            moved_count += 1

print(f"Moved {moved_count} unused files to {unused_dir}")
