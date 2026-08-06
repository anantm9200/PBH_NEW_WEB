import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

# We need to extract the "How it works" + "Logo Marquee" + "Global Mission" block.
# And the "Selected Work" block.

# Find the start of How it works
how_it_works_start = content.find('<section ref={meshGlowRef3}')
# Find the start of Selected Work
selected_work_start = content.find('<section className="py-32 px-[3%] relative w-full" style={{ backgroundColor: palette.bgDeep }}>\n        {/* Decorative geometric shapes — reduced & intentional */}')
# Find the end of Selected Work (starts before Latest Thinking)
latest_thinking_start = content.find('{/* Latest Thinking (Journal) */}')

if how_it_works_start == -1 or selected_work_start == -1 or latest_thinking_start == -1:
    print("Could not find sections")
    exit(1)

# Extract the blocks
block1_how_it_works = content[how_it_works_start:selected_work_start]
block2_selected_work = content[selected_work_start:latest_thinking_start]

# Rearrange:
# Everything before How it works
# + Selected Work
# + How It Works
# + Latest Thinking (and everything after)

new_content = content[:how_it_works_start] + block2_selected_work + block1_how_it_works + content[latest_thinking_start:]

with open('src/App.jsx', 'w') as f:
    f.write(new_content)

print("Successfully rearranged sections")
