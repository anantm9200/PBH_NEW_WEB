import os
import subprocess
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

    # 3. Vector elements (Butterfly glyph with gradient)
    glyphPath = "M100,107.82c1.29,0,2.5.5,3.41,1.41,1.88,1.88,1.88,4.94,0,6.82-.91.91-2.12,1.41-3.41,1.41s-2.5-.5-3.41-1.41c-1.88-1.88-1.88-4.94,0-6.82.91-.91,2.12-1.41,3.41-1.41M100,103.54c-2.33,0-4.66.89-6.44,2.67-3.56,3.56-3.56,9.32,0,12.88,1.78,1.78,4.11,2.67,6.44,2.67s4.66-.89,6.44-2.67c3.56-3.56,3.56-9.32,0-12.88-1.78-1.78-4.11-2.67-6.44-2.67h0ZM100,56.21c1.57,0,3.05.61,4.17,1.73,1.11,1.11,1.72,2.59,1.72,4.17s-.61,3.05-1.73,4.17c-1.11,1.11-2.59,1.73-4.17,1.73s-3.05-.61-4.17-1.73c-1.11-1.11-1.73-2.59-1.73-4.17s.61-3.05,1.73-4.17c1.11-1.11,2.59-1.73,4.17-1.73M100,52.99c-2.33,0-4.66.89-6.44,2.67-3.56,3.56-3.56,9.32,0,12.88,1.78,1.78,4.11,2.67,6.44,2.67s4.66-.89,6.44-2.67c3.56-3.56,3.56-9.32,0-12.88-1.78-1.78-4.11-2.67-6.44-2.67h0ZM100.02,44.83l22.16,22.16-.02.02.34.34-6.53,3.27c-4.91,2.46-10.43,3.76-15.95,3.76s-11.08-1.31-16.01-3.79l-6.49-3.26,22.49-22.49M73.22,71.62l5.83,5.83,16.15,16.15c-6.25,4.91-13.96,7.58-21.98,7.58s-15.73-2.67-21.98-7.58l21.98-21.98M126.78,71.62l21.98,21.98c-6.25,4.91-13.91,7.58-21.98,7.58s-15.73-2.68-21.98-7.58l16.12-16.12,5.86-5.86M100.02,38.76l-28.22,28.22-26.8,26.8c7.79,7.79,18.01,11.69,28.22,11.69,9.6,0,19.19-3.44,26.78-10.32,7.59,6.88,17.18,10.32,26.78,10.32,10.21,0,20.43-3.9,28.22-11.69l-26.78-26.78s.01-.01.02-.02l-28.22-28.22h0ZM100,92.33l-17.92-17.92c5.63,2.83,11.78,4.25,17.94,4.25s12.26-1.4,17.87-4.21l-17.89,17.89h0Z"

    svg_code = f"""
    <svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="glyphGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00c8f8"/>
          <stop offset="45%" stop-color="#5452f6"/>
          <stop offset="100%" stop-color="#a84bf5"/>
        </linearGradient>
      </defs>

      <g transform="translate(250, 2370) scale(4.75)">
        <path d="{glyphPath}" fill="url(#glyphGrad)"/>
      </g>
    </svg>
    """

    svg_path = '/tmp/glyph.svg'
    png_path = '/tmp/glyph.png'
    with open(svg_path, 'w') as f:
        f.write(svg_code)

    node_cmd = f"""
    const sharp = require('sharp');
    const fs = require('fs');
    sharp(fs.readFileSync('{svg_path}'))
      .png()
      .toFile('{png_path}')
      .then(() => console.log('glyph rendered'));
    """
    subprocess.run(['node', '-e', node_cmd], check=True)

    glyph_img = Image.open(png_path).convert('RGBA')
    canvas.paste(glyph_img, (0, 0), glyph_img)

    # 4. Draw Typography in exact Karla-700 font
    font_path = '/tmp/fonts/Karla-700.ttf'
    font_title = ImageFont.truetype(font_path, 126)
    font_sub = ImageFont.truetype(font_path, 47)
    font_voice = ImageFont.truetype(font_path, 86)

    draw = ImageDraw.Draw(canvas)

    # CREATORS centered at CX = 725
    bbox_c = draw.textbbox((0, 0), 'CREATORS', font=font_title)
    w_c = bbox_c[2] - bbox_c[0]
    y_creators = 3010
    draw.text((CX - w_c // 2, y_creators), 'CREATORS', font=font_title, fill='#081347')
    h_creators = bbox_c[3] - bbox_c[1]

    # CONNECT below CREATORS, letter-spaced to match CREATORS width 630px
    y_connect = y_creators + h_creators + 24
    bbox_conn = draw.textbbox((0, 0), 'CONNECT', font=font_title)
    w_conn = bbox_conn[2] - bbox_conn[0]
    extra_space = (w_c - w_conn) / 6.0
    x_cur = CX - w_c // 2
    for ch in 'CONNECT':
        draw.text((x_cur, y_connect), ch, font=font_title, fill='#081347')
        ch_w = draw.textbbox((0, 0), ch, font=font_title)[2]
        x_cur += ch_w + extra_space
    h_conn = bbox_conn[3] - bbox_conn[1]

    # Dividing line below CONNECT
    y_line = y_connect + h_conn + 36
    line_w = w_c + 20
    draw.line([(CX - line_w // 2, y_line), (CX + line_w // 2, y_line)], fill='#081347', width=7)

    # By PurpleBlue House below line
    y_sub = y_line + 32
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

    y_v1 = 3690
    draw.text((CX - w_v1 // 2, y_v1), 'You are the Voice Behind', font=font_voice, fill='#1a1e24')

    y_v2 = y_v1 + h_v1 + 24
    draw.text((CX - w_v2 // 2, y_v2), 'the Next Breakthrough!', font=font_voice, fill='#1a1e24')

    # Yellow Accent Pill Bar
    y_bar = y_v2 + h_v2 + 90
    bar_w = 160
    bar_h = 24
    draw.rounded_rectangle([CX - bar_w // 2, y_bar, CX + bar_w // 2, y_bar + bar_h], radius=12, fill='#ffcd00')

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
