import re

with open('src/components/TermsPage.jsx', 'r') as f:
    lines = f.readlines()

new_lines = []
for line in lines:
    # Check if line contains a subpoint like 1.1.
    if re.search(r'(>|<li>)([0-9]+\.[0-9]+\.)', line):
        # Case 1: has a subtitle ending with a colon
        # e.g. 16.1. Entire agreement:
        # We only want to match short subtitles, let's say less than 50 chars before the colon.
        match = re.search(r'(>|<li>)([0-9]+\.[0-9]+\.\s+[^:<]{1,50}:)', line)
        if match:
            line = re.sub(r'(>|<li>)([0-9]+\.[0-9]+\.\s+[^:<]{1,50}:)', r'\1<strong>\2</strong>', line)
        else:
            # Case 2: no subtitle, just the number
            line = re.sub(r'(>|<li>)([0-9]+\.[0-9]+\.)', r'\1<strong>\2</strong>', line)
            
        # Also handle a), b), etc. if needed, but they asked for "subpoint and its subtitle"
    
    new_lines.append(line)

with open('src/components/TermsPage.jsx', 'w') as f:
    f.writelines(new_lines)
