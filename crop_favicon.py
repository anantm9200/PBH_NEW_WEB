from PIL import Image

def crop_to_content(img_path):
    img = Image.open(img_path).convert("RGBA")
    # Get the bounding box of the non-transparent alpha channel
    alpha = img.split()[-1]
    bbox = alpha.getbbox()
    if bbox:
        # Crop the image to the bounding box
        img_cropped = img.crop(bbox)
        # Resize it back to a standard square (e.g., 512x512) for best favicon compatibility, keeping aspect ratio
        size = max(img_cropped.size)
        # Create a new square image with transparent background
        new_img = Image.new("RGBA", (size, size), (255, 255, 255, 0))
        # Paste the cropped image into the center
        new_img.paste(img_cropped, ((size - img_cropped.width) // 2, (size - img_cropped.height) // 2))
        
        # Resize to standard favicon size to be safe (let's do 192x192)
        new_img = new_img.resize((192, 192), Image.Resampling.LANCZOS)
        new_img.save(img_path)
        print(f"Cropped {img_path} to remove padding. New size: 192x192")
    else:
        print("Image is entirely transparent!")

crop_to_content("public/favicon.png")
