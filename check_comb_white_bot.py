from PIL import Image

im = Image.open("public/combination-white.png").convert("RGBA")
width, height = im.size
bottom_half = im.crop((0, height//2 + 50, width, height))

pixels = list(bottom_half.getdata())
solid = [p for p in pixels if p[3] > 128]

if solid:
    r = sum(p[0] for p in solid) / len(solid)
    g = sum(p[1] for p in solid) / len(solid)
    b = sum(p[2] for p in solid) / len(solid)
    print(f"Average color of bottom half: ({r}, {g}, {b})")
else:
    print("No solid pixels")
