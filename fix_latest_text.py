import re

file_path = "src/App.jsx"
with open(file_path, "r") as f:
    content = f.read()

# Fix h3 class
old_h3 = 'className="t-display font-light mb-4 text-white group-hover:text-white/80 transition-colors break-words hyphens-auto"'
# Use smaller text size to prevent overflow without hyphenating
new_h3 = 'className="font-primary text-3xl md:text-4xl font-light mb-4 tracking-tight text-white group-hover:text-white/80 transition-colors"'

# Remove min-w-0 if not needed, or keep it. I'll keep it as it's safe.

if old_h3 in content:
    content = content.replace(old_h3, new_h3)
    with open(file_path, "w") as f:
        f.write(content)
    print("Successfully patched h3")
else:
    print("Could not find the exact strings to replace")

