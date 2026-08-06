from PIL import Image

# Use the requested combination@3x.png
im = Image.open("./combination@3x.png").convert("RGBA")

# Create a 1200x630 background. Since the text is black, use a white background.
bg = Image.new('RGBA', (1200, 630), (255, 255, 255, 255))

# Calculate position to center the logo
logo_w, logo_h = im.size
x = (1200 - logo_w) // 2
y = (630 - logo_h) // 2

# Paste the logo onto the background using the logo's alpha channel as mask
bg.paste(im, (x, y), im)

# Save as og-image.png
bg.save("public/og-image.png", format="PNG")
print("Successfully created og-image.png")
