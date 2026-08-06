import re

file_path = "src/App.jsx"
with open(file_path, "r") as f:
    content = f.read()

# Replace the text column
old_left_col = 'className="md:w-1/3 p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-center"'
new_left_col = 'className="md:w-1/3 p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-center min-w-0"'

# Add break-words to h3
old_h3 = 'className="t-display font-light mb-4 text-white group-hover:text-white/80 transition-colors"'
new_h3 = 'className="t-display font-light mb-4 text-white group-hover:text-white/80 transition-colors break-words hyphens-auto"'

# Fix right column height
old_right_col = 'className="md:w-2/3 h-[250px] md:h-[350px] relative overflow-hidden bg-[#05050A]"'
new_right_col = 'className="md:w-2/3 min-h-[250px] md:min-h-[350px] relative overflow-hidden bg-[#05050A]"'

if old_left_col in content and old_h3 in content and old_right_col in content:
    content = content.replace(old_left_col, new_left_col)
    content = content.replace(old_h3, new_h3)
    content = content.replace(old_right_col, new_right_col)
    with open(file_path, "w") as f:
        f.write(content)
    print("Successfully patched LatestCredentialsPage")
else:
    print("Could not find the exact strings to replace")

