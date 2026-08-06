from PIL import Image

img = Image.open('test_img.jpg')
width, height = img.size

# Check the color of the top row (y=0) at several x coordinates
points = [0, width//4, width//2, 3*width//4, width-1]
colors = [img.getpixel((x, 0)) for x in points]
print(f"Top row colors: {colors}")

# Check the color of the left edge (x=0)
colors_left = [img.getpixel((0, y)) for y in [0, height//4, height//2, 3*height//4, height-1]]
print(f"Left edge colors: {colors_left}")
