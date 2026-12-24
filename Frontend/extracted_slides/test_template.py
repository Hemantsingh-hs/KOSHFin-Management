import os
from PIL import Image, ImageDraw, ImageFont

# Canvas dimensions
W, H = 2000, 1125
out_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project\Frontend\KoshFin\extracted_slides'
os.makedirs(out_dir, exist_ok=True)

# Fonts
font_cat = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 24)
font_title = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 44)
font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 20)
font_h1 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 24)
font_h2 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 20)
font_body = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 17)
font_body_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 17)
font_badge = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 20)
font_footer = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 18)
font_footer_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)

# Color Palette (Matching KoshFin Presentation 1)
NAVY_DARK = (10, 37, 64)       # #0a2540
NAVY_BLUE = (0, 82, 204)       # #0052cc
MINT_GREEN = (0, 184, 135)     # #00b887
SLATE_DARK = (30, 41, 59)      # #1e293b
SLATE_GRAY = (100, 116, 139)   # #64748b
BORDER_COLOR = (226, 232, 240) # #e2e8f0
BG_WHITE = (255, 255, 255)
BG_LIGHT = (248, 250, 252)     # #f8fafc

# Badges & Accents
PURPLE = (124, 58, 237)
BLUE = (2, 132, 199)
GREEN = (16, 185, 129)
AMBER = (217, 119, 6)
ROSE = (225, 29, 72)
TEAL = (13, 148, 136)

def create_base_slide(cat_text, title_text, sub_text, slide_num):
    im = Image.new('RGB', (W, H), BG_WHITE)
    draw = ImageDraw.Draw(im)

    # Top Brand / Section Header
    draw.text((70, 42), "KOSHFin", font=font_h1, fill=NAVY_BLUE)
    draw.text((180, 44), f"|  {cat_text}", font=font_cat, fill=SLATE_GRAY)
    
    # Title & Subtitle
    draw.text((70, 84), title_text, font=font_title, fill=NAVY_DARK)
    draw.text((70, 145), sub_text, font=font_sub, fill=SLATE_GRAY)

    # Top line divider
    draw.line([(70, 185), (1930, 185)], fill=BORDER_COLOR, width=2)

    # Top Right Logo
    logo_path = os.path.join(out_dir, 'koshfin_logo_small.png')
    if os.path.exists(logo_path):
        logo_img = Image.open(logo_path)
        im.paste(logo_img, (1680, 45), logo_img if logo_img.mode == 'RGBA' else None)

    # Footer
    draw.text((70, 1055), "//", font=font_footer_b, fill=MINT_GREEN)
    draw.text((95, 1055), "KOSHFin", font=font_footer_b, fill=NAVY_DARK)
    draw.text((185, 1055), "|  MCA Project  •  KIET Group of Institutions", font=font_footer, fill=SLATE_GRAY)

    # Slide number badge on right
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), f"{slide_num:02d}", font=font_badge, fill=BG_WHITE)

    return im, draw

print("Base slide template function ready!")

