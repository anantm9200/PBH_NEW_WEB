from PIL import Image

im = Image.open("public/og-image.png").convert("RGB")
im.save("public/og-image.jpg", format="JPEG", quality=90)
print("Saved og-image.jpg")
