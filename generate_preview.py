from PIL import Image

img = Image.open('test_img.jpg')
# Let's say the panel is 400x400 (aspect 1.0)
panel_w, panel_h = 400, 400

# object-cover
img_cover = img.copy()
# scale to cover
scale_cover = max(panel_w/img.width, panel_h/img.height)
new_w, new_h = int(img.width * scale_cover), int(img.height * scale_cover)
img_cover = img_cover.resize((new_w, new_h), Image.LANCZOS)
# crop center
left = (new_w - panel_w)/2
top = (new_h - panel_h)/2
img_cover = img_cover.crop((left, top, left+panel_w, top+panel_h))
img_cover.save('preview_cover.jpg')

# object-contain
img_contain = img.copy()
# scale to contain
scale_contain = min(panel_w/img.width, panel_h/img.height)
new_w, new_h = int(img.width * scale_contain), int(img.height * scale_contain)
img_contain = img_contain.resize((new_w, new_h), Image.LANCZOS)
img_contain.save('preview_contain.jpg')

print("Generated previews")
