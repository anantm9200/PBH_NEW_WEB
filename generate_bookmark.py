import os
from PIL import Image, ImageDraw, ImageFont

def build_bookmark():
    W = 1450
    H = 4330
    CX = W // 2

    # 1. Base canvas
    canvas = Image.new('RGBA', (W, H), (255, 255, 255, 255))

    base_dir = os.path.dirname(os.path.abspath(__file__))
    assets_dir = os.path.join(base_dir, 'src', 'assets', 'creators-connect')

    # 2. Top Artwork (1450 x 2350)
    top_art_path = os.path.join(assets_dir, 'top_art.png')
    top_art = Image.open(top_art_path).convert('RGBA')
    canvas.paste(top_art, (0, 0), top_art if top_art.mode == 'RGBA' else None)

    # 3. Official PBH Logo Glyph
    glyph_path = os.path.join(assets_dir, 'pbh_glyph.png')
    glyph = Image.open(glyph_path).convert('RGBA')

    # Target width for logo: 515px
    target_logo_w = 515
    target_logo_h = int(glyph.height * (target_logo_w / glyph.width))
    scaled_glyph = glyph.resize((target_logo_w, target_logo_h), Image.Resampling.LANCZOS)

    y_logo = 2570
    canvas.paste(scaled_glyph, (CX - target_logo_w // 2, y_logo), scaled_glyph)

    # 4. Typography with official Karla font (weight 700 - Bold)
    font_title = ImageFont.truetype(os.path.join(assets_dir, 'Karla-Bold.ttf'), 122)
    font_sub = ImageFont.truetype(os.path.join(assets_dir, 'Karla-Bold.ttf'), 44)
    font_voice = ImageFont.truetype(os.path.join(assets_dir, 'Karla-Bold.ttf'), 88)

    draw = ImageDraw.Draw(canvas)

    # CREATORS centered at CX = 725
    bbox_c = draw.textbbox((0, 0), 'CREATORS', font=font_title)
    w_c = bbox_c[2] - bbox_c[0]
    y_creators = 3045
    draw.text((CX - w_c // 2, y_creators), 'CREATORS', font=font_title, fill='#081347')

    # CONNECT tracked across exact CREATORS width (matching original bookmark)
    bbox_conn = draw.textbbox((0, 0), 'CONNECT', font=font_title)
    w_conn = bbox_conn[2] - bbox_conn[0]
    h_conn = bbox_conn[3] - bbox_conn[1]
    y_connect = 3165

    extra_space = (w_c - w_conn) / 6.0
    x_cur = CX - w_c // 2
    for ch in 'CONNECT':
        draw.text((x_cur, y_connect), ch, font=font_title, fill='#081347')
        ch_w = draw.textbbox((0, 0), ch, font=font_title)[2]
        x_cur += ch_w + extra_space

    # Dividing line centered beneath CONNECT
    y_line = 3280
    line_w = w_c + 32
    draw.line([(CX - line_w // 2, y_line), (CX + line_w // 2, y_line)], fill='#081347', width=6)

    # By PurpleBlue House centered below line
    y_sub = 3306
    bbox_sub = draw.textbbox((0, 0), 'By PurpleBlue House', font=font_sub)
    w_sub = bbox_sub[2] - bbox_sub[0]
    draw.text((CX - w_sub // 2, y_sub), 'By PurpleBlue House', font=font_sub, fill='#081347')

    # Voice text in Karla-Bold
    bbox_v1 = draw.textbbox((0, 0), 'You are the Voice Behind', font=font_voice)
    w_v1 = bbox_v1[2] - bbox_v1[0]

    bbox_v2 = draw.textbbox((0, 0), 'the Next Breakthrough!', font=font_voice)
    w_v2 = bbox_v2[2] - bbox_v2[0]

    y_v1 = 3715
    draw.text((CX - w_v1 // 2, y_v1), 'You are the Voice Behind', font=font_voice, fill='#111827')

    y_v2 = 3808
    draw.text((CX - w_v2 // 2, y_v2), 'the Next Breakthrough!', font=font_voice, fill='#111827')

    # Yellow Accent Pill Bar
    y_bar = 3955
    bar_w = 160
    bar_h = 24
    draw.rounded_rectangle([CX - bar_w // 2, y_bar, CX + bar_w // 2, y_bar + bar_h], radius=12, fill='#f7c72e')

    # 5. Output to public
    out_dir = os.path.join(base_dir, 'public')
    files = [
        ('creators-connect-bookmark-1450x4330.png', 'PNG', {'quality': 100}),
        ('creators-connect-bookmark-1450x4330.webp', 'WEBP', {'quality': 95, 'method': 6}),
        ('creators-connect-bookmark.png', 'PNG', {'quality': 100}),
        ('creators-connect-bookmark.webp', 'WEBP', {'quality': 95, 'method': 6}),
    ]
    for filename, fmt, kwargs in files:
        target = os.path.join(out_dir, filename)
        canvas.save(target, format=fmt, **kwargs)
        print(f'Wrote {target} ({os.path.getsize(target)} bytes)')

if __name__ == '__main__':
    build_bookmark()
