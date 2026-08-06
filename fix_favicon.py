from PIL import Image

def fix_favicon():
    im = Image.open("./symbol white on colour@3x.png").convert("RGBA")
    # Resize directly without padding
    favicon_im = im.resize((426, 426), Image.Resampling.LANCZOS)
    favicon_im.save("public/favicon.png", format="PNG")
    print("Restored unpadded favicon.")

fix_favicon()
