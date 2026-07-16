from PIL import Image
from collections import Counter
import sys

img = Image.open(sys.argv[1]).convert('RGB')
pixels = list(img.getdata())
counter = Counter(pixels)
for color, count in counter.most_common(5):
    print(f'#{color[0]:02x}{color[1]:02x}{color[2]:02x} ({count} pixels)')
