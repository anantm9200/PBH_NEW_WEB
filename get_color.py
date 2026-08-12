from PIL import Image
import sys

img = Image.open(sys.argv[1]).convert('RGB')
w, h = img.size
r, g, b = img.getpixel((w//2, h//2))
print('#%02x%02x%02x' % (r, g, b))
