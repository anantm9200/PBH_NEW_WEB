from PIL import Image

im = Image.open("public/combination-white.png").convert("RGBA")
pixels = list(im.getdata())
solid = [p for p in pixels if p[3] > 128]

if solid:
    r = sum(p[0] for p in solid) / len(solid)
    g = sum(p[1] for p in solid) / len(solid)
    b = sum(p[2] for p in solid) / len(solid)
    print(f"Average color of combination-white: ({r}, {g}, {b})")
