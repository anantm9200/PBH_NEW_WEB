from PIL import Image

im = Image.open("./combination@3x.png").convert("RGBA")
# Get some non-transparent pixels
pixels = list(im.getdata())
solid_pixels = [p for p in pixels if p[3] > 0]
if solid_pixels:
    print(f"Sample pixel color (R, G, B, A): {solid_pixels[0]}")
    
# Check if it has a solid background or transparent
bg_pixels = [p for p in pixels if p[3] == 0]
print(f"Transparent pixels: {len(bg_pixels)} / {len(pixels)}")
