import PIL
from PIL import Image

bg_color = "#0A103D" # Dark purple/navy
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

    max_logo_width = 800
    max_logo_height = 450

    logo.thumbnail((max_logo_width, max_logo_height), Image.Resampling.LANCZOS)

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
print("Done creating social share images")
