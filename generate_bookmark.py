import os
from PIL import Image, ImageDraw, ImageFont

def build_bookmark():
    W = 1450
    H = 4330
    CX = W // 2

    # 1. Base canvas
    canvas = Image.new('RGBA', (W, H), (255, 255, 255, 255))

    # 2. Top Artwork (1450 x 2350)
    top_art_path = '/Users/Shravani/.gemini/antigravity-ide/brain/2ebcdb58-b1bd-448c-8306-85185a843097/scratch/test_bilateral_top.png'
    top_art = Image.open(top_art_path).convert('RGBA')
    canvas.paste(top_art, (0, 0), top_art if top_art.mode == 'RGBA' else None)

    # 3. Official PBH Logo Glyph (from user upload media_1788861220507.png)
    glyph_path = '/Users/Shravani/.gemini/antigravity-ide/brain/2ebcdb58-b1bd-448c-8306-85185a843097/scratch/orig_user_glyph_transparent.png'
    glyph = Image.open(glyph_path).convert('RGBA')

    # Target width for logo: 520px
    target_logo_w = 520
    target_logo_h = int(glyph.height * (target_logo_w / glyph.width))
    scaled_glyph = glyph.resize((target_logo_w, target_logo_h), Image.Resampling.LANCZOS)

    y_logo = 2500
    canvas.paste(scaled_glyph, (CX - target_logo_w // 2, y_logo), scaled_glyph)
    y_logo_bottom = y_logo + target_logo_h

    # 4. Typography with Karla font
    font_title = ImageFont.truetype('/tmp/fonts/Karla-800.ttf', 128)
    font_sub = ImageFont.truetype('/tmp/fonts/Karla-700.ttf', 48)
    font_voice = ImageFont.truetype('/tmp/fonts/Karla-700.ttf', 88)

    draw = ImageDraw.Draw(canvas)

    # CREATORS centered at CX = 725
    bbox_c = draw.textbbox((0, 0), 'CREATORS', font=font_title)
    w_c = bbox_c[2] - bbox_c[0]
    h_c = bbox_c[3] - bbox_c[1]
    y_creators = y_logo_bottom + 120
    draw.text((CX - w_c // 2, y_creators), 'CREATORS', font=font_title, fill='#081347')

    # CONNECT centered naturally beneath CREATORS (normal spacing, tight gap)
    bbox_conn = draw.textbbox((0, 0), 'CONNECT', font=font_title)
    w_conn = bbox_conn[2] - bbox_conn[0]
    h_conn = bbox_conn[3] - bbox_conn[1]
    y_connect = y_creators + h_c + 10
    draw.text((CX - w_conn // 2, y_connect), 'CONNECT', font=font_title, fill='#081347')

    # Dividing line centered beneath CONNECT
    y_line = y_connect + h_conn + 22
    line_w = w_c + 30
    draw.line([(CX - line_w // 2, y_line), (CX + line_w // 2, y_line)], fill='#081347', width=7)

    # By PurpleBlue House centered below line
    y_sub = y_line + 22
    bbox_sub = draw.textbbox((0, 0), 'By PurpleBlue House', font=font_sub)
    w_sub = bbox_sub[2] - bbox_sub[0]
    draw.text((CX - w_sub // 2, y_sub), 'By PurpleBlue House', font=font_sub, fill='#081347')

    # Voice text
    bbox_v1 = draw.textbbox((0, 0), 'You are the Voice Behind', font=font_voice)
    w_v1 = bbox_v1[2] - bbox_v1[0]
    h_v1 = bbox_v1[3] - bbox_v1[1]

    bbox_v2 = draw.textbbox((0, 0), 'the Next Breakthrough!', font=font_voice)
    w_v2 = bbox_v2[2] - bbox_v2[0]
    h_v2 = bbox_v2[3] - bbox_v2[1]

    y_v1 = 3660
    draw.text((CX - w_v1 // 2, y_v1), 'You are the Voice Behind', font=font_voice, fill='#111827')

    y_v2 = y_v1 + h_v1 + 16
    draw.text((CX - w_v2 // 2, y_v2), 'the Next Breakthrough!', font=font_voice, fill='#111827')

    # Yellow Accent Pill Bar
    y_bar = y_v2 + h_v2 + 80
    bar_w = 200
    bar_h = 30
    draw.rounded_rectangle([CX - bar_w // 2, y_bar, CX + bar_w // 2, y_bar + bar_h], radius=15, fill='#f5bc18')

    # 5. Output to public
    out_dir = '/Users/Shravani/Downloads/PBH-WEB-main/public'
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
