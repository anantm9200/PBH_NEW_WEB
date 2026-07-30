import PIL
from PIL import Image

bg_color = "#161534" # Deep purple from website hero
width = 1200
height = 630

# Create background
img = Image.new('RGB', (width, height), color=bg_color)

# Open logo
try:
    logo = Image.open('png_Logo_White.png')
    
    # If the logo is not RGBA, convert it
    if logo.mode != 'RGBA':
        logo = logo.convert('RGBA')
        
    # Crop transparent borders to maximize size
    bbox = logo.getbbox()
    if bbox:
        logo = logo.crop(bbox)

    # Let's make it much bigger. We'll scale it so its height is 500px or width is 800px.
    # We will use resize to be absolutely sure.
    
    aspect_ratio = logo.width / logo.height
    target_height = 420
    target_width = int(target_height * aspect_ratio)
    
    # If it's too wide, constrain by width
    if target_width > 800:
        target_width = 800
        target_height = int(target_width / aspect_ratio)

    logo = logo.resize((target_width, target_height), Image.Resampling.LANCZOS)

    # Calculate position to paste
    x = (width - logo.width) // 2
    y = (height - logo.height) // 2

    # Paste logo using itself as mask for transparency
    img.paste(logo, (x, y), logo)
except Exception as e:
    print(f"Error processing logo: {e}")

# Save
img.save('public/og-image.png')
img.save('public/og-image.jpg', quality=95)
print("Done creating very large social share images")
