from PIL import Image

def get_bbox(path):
    img = Image.open(path).convert("RGBA")
    bbox = img.getbbox()
    print(f"{path}: size={img.size}, bbox={bbox}")

get_bbox("public/favicon.png")
get_bbox("public/pbh-logo.png")
