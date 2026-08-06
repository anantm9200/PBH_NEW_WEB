from PIL import Image

im = Image.open("public/og-image.png").convert("RGB")
im.save("public/og-image.png", format="PNG")
print("Converted og-image to RGB")
