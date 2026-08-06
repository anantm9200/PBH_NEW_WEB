from PIL import Image

def add_padding(im_path, out_path_logo, out_path_favicon):
    # Open original 600x600 image
    im = Image.open(im_path).convert("RGBA")
    
    # Create an 800x800 transparent background
    canvas_size = 800
    new_im = Image.new('RGBA', (canvas_size, canvas_size), (0, 0, 0, 0))
    
    # Paste the 600x600 image in the center
    offset = (canvas_size - im.size[0]) // 2
    new_im.paste(im, (offset, offset))
    
    # Resize the padded image down to required sizes
    logo_im = new_im.resize((600, 600), Image.Resampling.LANCZOS)
    favicon_im = new_im.resize((426, 426), Image.Resampling.LANCZOS)
    
    # Save files
    logo_im.save(out_path_logo, format="PNG")
    favicon_im.save(out_path_favicon, format="PNG")
    print("Done padding and resizing the original file.")

add_padding("./symbol white on colour@3x.png", "public/pbh-logo.png", "public/favicon.png")
