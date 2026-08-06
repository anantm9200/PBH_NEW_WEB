import urllib.request
from PIL import Image
import io

req = urllib.request.Request(
    'https://cdn.sanity.io/images/5nzj8z3i/production/9ab117521d00b47067a86749cdae22b18437c1ea-1920x1200.jpg',
    headers={'User-Agent': 'Mozilla/5.0'}
)
with urllib.request.urlopen(req) as response:
    img_data = response.read()

img = Image.open(io.BytesIO(img_data)).convert('RGB')
w, h = img.size
# Sample colors at the top and bottom edge
top_color = img.getpixel((w//2, 0))
bottom_color = img.getpixel((w//2, h-1))
left_color = img.getpixel((0, h//2))

def rgb2hex(r,g,b):
    return "#{:02x}{:02x}{:02x}".format(r,g,b)

print(f"Top: {rgb2hex(*top_color)}")
print(f"Bottom: {rgb2hex(*bottom_color)}")
print(f"Left: {rgb2hex(*left_color)}")
