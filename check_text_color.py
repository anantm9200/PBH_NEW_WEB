from PIL import Image

im = Image.open("./combination@3x.png").convert("RGBA")
# Look at the bottom part of the image where text usually is
width, height = im.size
bottom_half = im.crop((0, height//2, width, height))

pixels = list(bottom_half.getdata())
solid_pixels = [p for p in pixels if p[3] > 128]

if solid_pixels:
    # Get average color of the text
    r = sum(p[0] for p in solid_pixels) / len(solid_pixels)
    g = sum(p[1] for p in solid_pixels) / len(solid_pixels)
    b = sum(p[2] for p in solid_pixels) / len(solid_pixels)
    print(f"Average text color: ({r}, {g}, {b})")
else:
    print("No solid pixels found in bottom half.")
