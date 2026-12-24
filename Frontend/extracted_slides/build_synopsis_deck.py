import os
import fitz # PyMuPDF
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor as PptxRGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image, ImageDraw, ImageFont

# Canvas dimensions
W, H = 2000, 1125
base_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project\Frontend\KoshFin'
slides_dir = os.path.join(base_dir, 'extracted_slides')
os.makedirs(slides_dir, exist_ok=True)

# Fonts
font_cat = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 24)
font_title = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 44)
font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 20)
font_h1 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 26)
font_h2 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 21)
font_h3 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)
font_body = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 17)
font_body_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 17)
font_small = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 15)
font_small_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 15)
font_badge = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 20)
font_badge_large = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 26)
font_footer = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 18)
font_footer_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)

# Color Palette
NAVY_DARK = (10, 37, 64)       # #0a2540
NAVY_BLUE = (0, 82, 204)       # #0052cc
MINT_GREEN = (0, 184, 135)     # #00b887
SLATE_DARK = (30, 41, 59)      # #1e293b
SLATE_GRAY = (100, 116, 139)   # #64748b
BORDER_COLOR = (226, 232, 240) # #e2e8f0
BG_WHITE = (255, 255, 255)
BG_LIGHT = (248, 250, 252)     # #f8fafc

# Pastel Cards
CARD_BLUE_BG = (240, 247, 255)
CARD_BLUE_BORDER = (186, 224, 255)
CARD_GREEN_BG = (240, 253, 244)
CARD_GREEN_BORDER = (187, 247, 208)
CARD_PURPLE_BG = (245, 243, 255)
CARD_PURPLE_BORDER = (221, 214, 254)
CARD_AMBER_BG = (254, 252, 232)
CARD_AMBER_BORDER = (254, 240, 138)
CARD_ROSE_BG = (255, 241, 242)
CARD_ROSE_BORDER = (254, 205, 211)
CARD_CYAN_BG = (236, 254, 255)
CARD_CYAN_BORDER = (165, 243, 252)

# Accents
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
    draw.text((195, 44), f"|  {cat_text}", font=font_cat, fill=SLATE_GRAY)
    
    # Title & Subtitle
    draw.text((70, 84), title_text, font=font_title, fill=NAVY_DARK)
    draw.text((70, 145), sub_text, font=font_sub, fill=SLATE_GRAY)

    # Top line divider
    draw.line([(70, 185), (1930, 185)], fill=BORDER_COLOR, width=2)

    # Top Right Logo
    logo_path = os.path.join(slides_dir, 'koshfin_logo_small.png')
    if os.path.exists(logo_path):
        logo_img = Image.open(logo_path)
        im.paste(logo_img, (1650, 45), logo_img if logo_img.mode == 'RGBA' else None)

    # Footer
    draw.text((70, 1055), "//", font=font_footer_b, fill=MINT_GREEN)
    draw.text((95, 1055), "KOSHFin", font=font_footer_b, fill=NAVY_DARK)
    draw.text((185, 1055), "|  MCA Project  •  KIET Group of Institutions", font=font_footer, fill=SLATE_GRAY)

    # Slide number badge on right
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), f"{slide_num:02d}", font=font_badge, fill=BG_WHITE)

    return im, draw


# ==========================================================
# SLIDE 4: UPDATED PROJECT SCOPE (WITH MESS & AI ASSISTANT)
# ==========================================================
def render_slide_4():
    im, draw = create_base_slide(
        "Project Scope",
        "Project Scope & System Boundaries",
        "Defining what we build  |  Comprehensive. Modular. Impactful.",
        4
    )

    # Scope Banner on top right
    draw.rounded_rectangle([1250, 100, 1930, 165], radius=12, fill=CARD_GREEN_BG, outline=CARD_GREEN_BORDER, width=2)
    draw.ellipse([1270, 115, 1305, 150], fill=GREEN)
    draw.text([1283, 118], "✓", font=font_h3, fill=BG_WHITE)
    draw.text((1325, 112), "Our Scope", font=font_h3, fill=NAVY_DARK)
    draw.text((1325, 137), "A unified property & financial management ecosystem for Semester III.", font=font_small, fill=SLATE_GRAY)

    # Card 1: What's Included (Top Left Container)
    # Width: 1200, Height: 480
    x1, y1, x2, y2 = 70, 210, 1300, 690
    draw.rounded_rectangle([x1, y1, x2, y2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    # Subtitle for boundaries
    draw.ellipse([x1+25, y1+20, x1+60, y1+55], fill=GREEN)
    draw.text((x1+36, y1+23), "✓", font=font_h3, fill=BG_WHITE)
    draw.text((x1+75, y1+24), "What's Included (Project Boundaries)", font=font_h1, fill=NAVY_DARK)

    # 4 Inner Columns inside Container
    col_w = 280
    cols_data = [
        {
            "title": "Seeker / User Side",
            "badge_color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "items": [
                "Nearby property discovery",
                "PG, Room, Mess & Hostel search",
                "Budget, radius & gender filters",
                "Mess & dietary preferences",
                "Property photos, rules & ratings",
                "Direct owner inquiry"
            ]
        },
        {
            "title": "Owner Side",
            "badge_color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "items": [
                "Multi-property & building hub",
                "Floor & room-level management",
                "Tenant digital onboarding",
                "Room occupancy & vacancies",
                "Rent tracking & receipt logs",
                "Operational expense records"
            ]
        },
        {
            "title": "Mess Management",
            "badge_color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "items": [
                "Weekly mess menu planner",
                "4-slot daily meal attendance",
                "(Breakfast, Lunch, Snacks, Dinner)",
                "Dietary preference logging",
                "Mess expense reconciliation",
                "Monthly mess reports"
            ]
        },
        {
            "title": "Automation & AI",
            "badge_color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "items": [
                "Automated rent due calculation",
                "WhatsApp reminder integration",
                "KOSHFin AI Financial Advisor",
                "Live cash flow breakdown",
                "Vacancy yield recommendations",
                "Utility cost-saving tips"
            ]
        }
    ]

    for i, col in enumerate(cols_data):
        cx1 = x1 + 25 + i * (col_w + 20)
        cy1 = y1 + 75
        cx2 = cx1 + col_w
        cy2 = y2 - 25

        draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=12, fill=col["bg"], outline=col["border"], width=1)
        
        # Pill header
        draw.ellipse([cx1+15, cy1+15, cx1+37, cy1+37], fill=col["badge_color"])
        draw.text((cx1+48, cy1+16), col["title"], font=font_h3, fill=NAVY_DARK)

        # Bullets
        for bi, item in enumerate(col["items"]):
            by = cy1 + 55 + bi * 44
            draw.ellipse([cx1+18, by+7, cx1+24, by+13], fill=col["badge_color"])
            draw.text((cx1+32, by), item, font=font_small, fill=SLATE_DARK)

    # Card 2: What's Excluded (Top Right Container)
    ex1, ey1, ex2, ey2 = 1330, 210, 1930, 690
    draw.rounded_rectangle([ex1, ey1, ex2, ey2], radius=16, fill=CARD_ROSE_BG, outline=CARD_ROSE_BORDER, width=2)
    
    draw.ellipse([ex1+25, ey1+20, ex1+60, ey1+55], fill=ROSE)
    draw.text((ex1+36, ey1+23), "✕", font=font_h3, fill=BG_WHITE)
    draw.text((ex1+75, ey1+24), "What's Excluded (Out of Scope)", font=font_h1, fill=NAVY_DARK)

    excluded_items = [
        ("Native Mobile App Development", "Platform built as fully mobile-responsive web app (PWA ready), avoiding dual iOS/Android app store overhead."),
        ("Direct Bank Account Aggregator", "Core banking API / Open Banking aggregator integration (UPI and manual payment verification supported)."),
        ("Legal Court Lease Execution", "Judicial stamp paper processing or digital court e-stamping (PDF rent agreement templates provided)."),
        ("Deep Learning Underwriting", "Complex neural network credit scoring; focus remains on deterministic rules and AI portfolio assistance."),
        ("Direct Multi-Channel Chat", "In-app peer-to-peer chat beyond WhatsApp notifications and direct owner phone/email contact.")
    ]

    for ei, (ex_title, ex_desc) in enumerate(excluded_items):
        eby = ey1 + 75 + ei * 74
        draw.ellipse([ex1+25, eby+6, ex1+35, eby+16], fill=ROSE)
        draw.text((ex1+45, eby), ex_title, font=font_body_b, fill=NAVY_DARK)
        # Description text
        draw.text((ex1+45, eby+24), ex_desc[:70] + "...", font=font_small, fill=SLATE_GRAY)

    # Bottom Container: Key Features & Functionalities
    fx1, fy1, fx2, fy2 = 70, 715, 1930, 1020
    draw.rounded_rectangle([fx1, fy1, fx2, fy2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    draw.ellipse([fx1+25, fy1+20, fx1+60, fy1+55], fill=NAVY_BLUE)
    draw.text((fx1+35, fy1+23), "★", font=font_h3, fill=BG_WHITE)
    draw.text((fx1+75, fy1+24), "Key Features & Implemented Functionalities", font=font_h1, fill=NAVY_DARK)

    features = [
        ("01", "Property Discovery", "Search PGs, rooms, hostels & messes with distance & food filters.", BLUE, CARD_BLUE_BG),
        ("02", "Tenant Management", "Onboard tenants, track leases, room allocation & deposit logs.", GREEN, CARD_GREEN_BG),
        ("03", "Rent Tracking", "Monitor dues, pending amounts, collection rates & payment audit.", TEAL, CARD_CYAN_BG),
        ("04", "Mess & Meal Planner", "Weekly meal menus, dietary logging & 4-slot attendance tracking.", AMBER, CARD_AMBER_BG),
        ("05", "Financial Analytics", "Consolidate income, operating expenses, cash flow & CSV exports.", PURPLE, CARD_PURPLE_BG),
        ("06", "AI Advisor & WhatsApp", "Live portfolio advice, vacancy insights & automated WhatsApp alerts.", ROSE, CARD_ROSE_BG),
    ]

    feat_w = 285
    for fi, (f_num, f_name, f_desc, f_color, f_bg) in enumerate(features):
        fcx1 = fx1 + 25 + fi * (feat_w + 22)
        fcy1 = fy1 + 75
        fcx2 = fcx1 + feat_w
        fcy2 = fy2 - 25

        draw.rounded_rectangle([fcx1, fcy1, fcx2, fcy2], radius=12, fill=f_bg, outline=BORDER_COLOR, width=1)
        draw.rounded_rectangle([fcx1+15, fcy1+15, fcx1+48, fcy1+45], radius=6, fill=f_color)
        draw.text((fcx1+21, fcy1+18), f_num, font=font_badge, fill=BG_WHITE)

        draw.text((fcx1+60, fcy1+20), f_name, font=font_body_b, fill=NAVY_DARK)
        draw.text((fcx1+15, fcy1+60), f_desc, font=font_small, fill=SLATE_DARK)

    im.save(os.path.join(slides_dir, 'slide_4_updated.png'))
    print("Slide 4 generated successfully!")


# ==========================================================
# SLIDE 5: SYSTEM METHODOLOGY & ARCHITECTURE (SECTION 5)
# ==========================================================
def render_slide_5():
    im, draw = create_base_slide(
        "Development Methodology & Architecture",
        "System Methodology & 3-Tier Architecture",
        "Agile Iterative Framework  |  Scalable Full-Stack Engineering  |  Modular Component Design",
        5
    )

    # Left Container: Agile Scrum Lifecycle
    lx1, ly1, lx2, ly2 = 70, 210, 970, 1020
    draw.rounded_rectangle([lx1, ly1, lx2, ly2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    # Left Header
    draw.ellipse([lx1+25, ly1+20, lx1+60, ly1+55], fill=NAVY_BLUE)
    draw.text((lx1+36, ly1+24), "⚡", font=font_h3, fill=BG_WHITE)
    draw.text((lx1+75, ly1+24), "Agile Scrum Methodology", font=font_h1, fill=NAVY_DARK)

    # Agile Description Box
    draw.rounded_rectangle([lx1+25, ly1+75, lx2-25, ly1+145], radius=10, fill=CARD_BLUE_BG, outline=CARD_BLUE_BORDER, width=1)
    draw.text((lx1+40, ly1+85), "Iterative 2-Week Sprint Framework", font=font_body_b, fill=NAVY_DARK)
    draw.text((lx1+40, ly1+112), "Continuous integration, sprint reviews, and user feedback drive rapid delivery of features.", font=font_small, fill=SLATE_GRAY)

    sprints = [
        ("Sprint 1", "Planning & Analysis", "Sep Weeks 1-4", [
            "Requirement gathering from students & owners",
            "SRS documentation & user personas",
            "Database schema modeling in MongoDB",
            "High-fidelity UI/UX wireframes & design system"
        ], PURPLE, CARD_PURPLE_BG),
        ("Sprint 2", "Core Frontend & Discovery", "Oct Weeks 1-4", [
            "React 18 single page application setup with Vite",
            "Tailwind CSS responsive design layout",
            "Property discovery module with multi-filter search",
            "Owner & Seeker role-based routing"
        ], BLUE, CARD_BLUE_BG),
        ("Sprint 3", "Backend APIs & Management", "Nov Weeks 1-4", [
            "Node.js & Express RESTful API micro-endpoints",
            "Tenant registration & room allocation workflow",
            "Double-entry rent & operational expense ledgers",
            "Mess management: weekly menu & attendance tracker"
        ], GREEN, CARD_GREEN_BG),
        ("Sprint 4", "Automation, AI & Launch", "Dec Weeks 1-4", [
            "KOSHFin AI Financial Advisor query engine",
            "WhatsApp Business API rent reminder service",
            "Cross-browser testing & performance optimization",
            "Cloud deployment (Vercel + MongoDB Atlas) & Demo"
        ], AMBER, CARD_AMBER_BG),
    ]

    sp_h = 135
    for si, (sp_name, sp_title, sp_time, sp_tasks, sp_color, sp_bg) in enumerate(sprints):
        sy1 = ly1 + 165 + si * (sp_h + 15)
        sy2 = sy1 + sp_h
        draw.rounded_rectangle([lx1+25, sy1, lx2-25, sy2], radius=12, fill=sp_bg, outline=BORDER_COLOR, width=1)

        # Sprint badge
        draw.rounded_rectangle([lx1+40, sy1+12, lx1+140, sy1+40], radius=6, fill=sp_color)
        draw.text((lx1+50, sy1+15), sp_name, font=font_small_b, fill=BG_WHITE)

        draw.text((lx1+155, sy1+15), sp_title, font=font_body_b, fill=NAVY_DARK)
        draw.text((lx2-180, sy1+16), sp_time, font=font_small_b, fill=sp_color)

        # Tasks
        for ti, task in enumerate(sp_tasks):
            col_x = lx1 + 45 if ti % 2 == 0 else lx1 + 460
            row_y = sy1 + 52 + (ti // 2) * 36
            draw.ellipse([col_x, row_y+6, col_x+6, row_y+12], fill=sp_color)
            draw.text((col_x+16, row_y), task[:46], font=font_small, fill=SLATE_DARK)

    # Right Container: 3-Tier Layered Architecture
    rx1, ry1, rx2, ry2 = 1000, 210, 1930, 1020
    draw.rounded_rectangle([rx1, ry1, rx2, ry2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)

    # Right Header
    draw.ellipse([rx1+25, ry1+20, rx1+60, ry1+55], fill=MINT_GREEN)
    draw.text((rx1+36, ry1+24), "⛁", font=font_h3, fill=BG_WHITE)
    draw.text((rx1+75, ry1+24), "3-Tier System Architecture", font=font_h1, fill=NAVY_DARK)

    layers = [
        {
            "tier": "Tier 1: Client Presentation Layer",
            "tech": "React.js 18  •  Vite  •  Tailwind CSS  •  Lucide Icons",
            "desc": "Responsive web client delivering single-page application (SPA) experiences for Property Seekers and Property Owners. Includes real-time financial dashboards, filterable search catalogs, and interactive modals.",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "badge": "FRONTEND"
        },
        {
            "tier": "Tier 2: Application & Business Logic Layer",
            "tech": "Node.js  •  Express.js REST APIs  •  JWT Authentication  •  AI Engine",
            "desc": "Modular controller services processing business rules: rent calculation, room occupancy states, mess attendance aggregation, AI cashflow heuristics, and automated WhatsApp alert triggers.",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "badge": "BACKEND API"
        },
        {
            "tier": "Tier 3: Database & Cloud Persistence Layer",
            "tech": "MongoDB Atlas  •  Mongoose ODM  •  Cloud Document Store",
            "desc": "High-availability cloud database storing JSON schemas for Properties, Floors, Rooms, Tenants, Payment Transactions, Expense Invoices, Mess Menus, and System Audit Logs.",
            "color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "badge": "DATABASE"
        },
        {
            "tier": "External Integration Layer",
            "tech": "WhatsApp Cloud API  •  Geolocation / Maps API  •  Cloud Assets",
            "desc": "Direct integration with WhatsApp Business API for dispatching payment reminders, OpenStreetMap for radius discovery, and cloud asset storage for high-res property images.",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "badge": "THIRD-PARTY"
        }
    ]

    lay_h = 160
    for li, lay in enumerate(layers):
        ly1_sub = ry1 + 80 + li * (lay_h + 20)
        ly2_sub = ly1_sub + lay_h
        draw.rounded_rectangle([rx1+25, ly1_sub, rx2-25, ly2_sub], radius=12, fill=lay["bg"], outline=lay["border"], width=1)

        # Badge
        draw.rounded_rectangle([rx1+40, ly1_sub+15, rx1+160, ly1_sub+42], radius=6, fill=lay["color"])
        draw.text((rx1+50, ly1_sub+18), lay["badge"], font=font_small_b, fill=BG_WHITE)

        draw.text((rx1+175, ly1_sub+17), lay["tier"], font=font_h2, fill=NAVY_DARK)
        draw.text((rx1+40, ly1_sub+55), f"Tech: {lay['tech']}", font=font_body_b, fill=lay["color"])

        # Multiline description
        desc_lines = [
            lay["desc"][:85],
            lay["desc"][85:170],
            lay["desc"][170:255]
        ]
        for di, dline in enumerate(desc_lines):
            if dline.strip():
                draw.text((rx1+40, ly1_sub+88 + di*22), dline.strip(), font=font_small, fill=SLATE_DARK)

    im.save(os.path.join(slides_dir, 'slide_5_methodology.png'))
    print("Slide 5 generated successfully!")


# ==========================================================
# SLIDE 6: HARDWARE & SOFTWARE REQUIREMENTS (SECTION 6)
# ==========================================================
def render_slide_6():
    im, draw = create_base_slide(
        "Technical Specifications",
        "Hardware and Software Requirements",
        "System Specifications  |  Modern Production Technology Stack  |  Cloud Infrastructure",
        6
    )

    # Left Container: Hardware Requirements
    hx1, hy1, hx2, hy2 = 70, 210, 850, 1020
    draw.rounded_rectangle([hx1, hy1, hx2, hy2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    # Left Header
    draw.ellipse([hx1+25, hy1+20, hx1+60, hy1+55], fill=NAVY_BLUE)
    draw.text((hx1+36, hy1+24), "💻", font=font_h3, fill=BG_WHITE)
    draw.text((hx1+75, hy1+24), "Hardware Requirements", font=font_h1, fill=NAVY_DARK)

    # Server / Dev Environment Card
    draw.rounded_rectangle([hx1+25, hy1+75, hx2-25, hy1+510], radius=12, fill=CARD_BLUE_BG, outline=CARD_BLUE_BORDER, width=1)
    draw.rounded_rectangle([hx1+40, hy1+90, hx1+260, hy1+120], radius=6, fill=BLUE)
    draw.text((hx1+50, hy1+94), "DEVELOPMENT / SERVER", font=font_small_b, fill=BG_WHITE)
    draw.text((hx1+40, hy1+135), "Recommended Server Specifications", font=font_h2, fill=NAVY_DARK)

    server_specs = [
        ("Processor", "Intel Core i5 / AMD Ryzen 5 or higher (Server: 2+ vCPUs)"),
        ("RAM", "8 GB minimum (16 GB recommended for concurrent local development)"),
        ("Storage", "256 GB SSD (50+ GB cloud storage on MongoDB Atlas for data & assets)"),
        ("Network", "Broadband internet connection with minimum 10 Mbps speed"),
        ("Display", "1920 × 1080 resolution monitor for responsive UI designing")
    ]

    for si, (label, val) in enumerate(server_specs):
        sy = hy1 + 175 + si * 65
        draw.text((hx1+40, sy), label, font=font_body_b, fill=NAVY_DARK)
        draw.text((hx1+40, sy+25), val, font=font_small, fill=SLATE_DARK)

    # Client / End-User Card
    draw.rounded_rectangle([hx1+25, hy1+530, hx2-25, hy1+780], radius=12, fill=CARD_GREEN_BG, outline=CARD_GREEN_BORDER, width=1)
    draw.rounded_rectangle([hx1+40, hy1+545, hx1+230, hy1+575], radius=6, fill=GREEN)
    draw.text((hx1+50, hy1+549), "CLIENT / END-USER", font=font_small_b, fill=BG_WHITE)
    draw.text((hx1+40, hy1+590), "End-User Device Compatibility", font=font_h2, fill=NAVY_DARK)

    client_specs = [
        ("Supported Devices", "Desktop PC, Laptop, Tablet, or Smartphone (Responsive)"),
        ("Compatible Browsers", "Chrome (v100+), Edge, Firefox, Safari, Mobile Chrome"),
        ("Minimum Client RAM", "2 GB RAM with standard mobile/broadband 4G/5G connection")
    ]

    for ci, (label, val) in enumerate(client_specs):
        cy = hy1 + 625 + ci * 50
        draw.text((hx1+40, cy), f"•  {label}:", font=font_body_b, fill=NAVY_DARK)
        draw.text((hx1+200, cy), val, font=font_small, fill=SLATE_DARK)

    # Right Container: Software Requirements & Tech Stack
    sx1, sy1, sx2, sy2 = 880, 210, 1930, 1020
    draw.rounded_rectangle([sx1, sy1, sx2, sy2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)

    # Right Header
    draw.ellipse([sx1+25, sy1+20, sx1+60, sy1+55], fill=GREEN)
    draw.text((sx1+36, sy1+24), "⚙", font=font_h3, fill=BG_WHITE)
    draw.text((sx1+75, sy1+24), "Software Requirements & Technology Stack", font=font_h1, fill=NAVY_DARK)

    tech_categories = [
        {
            "category": "Frontend Technologies",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "stack": [
                ("React.js (v18.3)", "Component-driven reactive user interface architecture"),
                ("Vite (v6.0)", "Next-generation frontend tooling & lightning-fast HMR"),
                ("Tailwind CSS", "Utility-first responsive design framework for clean styling"),
                ("Lucide React", "Comprehensive SVG icon suite with unified design language"),
                ("React Router DOM", "Declarative client-side routing for seamless navigation")
            ]
        },
        {
            "category": "Backend & Database",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "stack": [
                ("Node.js (v20+ LTS)", "Asynchronous event-driven server runtime environment"),
                ("Express.js (v4.x)", "Fast, robust RESTful API routing and middleware framework"),
                ("MongoDB Atlas", "Scalable cloud NoSQL document database with high reliability"),
                ("Mongoose ODM", "Schema validation, relations, and data modeling library"),
                ("JWT & Bcrypt", "Secure authentication tokens and password cryptographic hashing")
            ]
        },
        {
            "category": "External APIs & Services",
            "color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "stack": [
                ("WhatsApp Business API", "Automated rent due notifications & payment receipts"),
                ("OpenStreetMap / Maps API", "Geolocation-based radius search & distance calculations"),
                ("KOSHFin AI Engine", "Financial heuristics for cashflow breakdown & vacancy yields"),
                ("Multer & Cloud Storage", "Optimized image and invoice document file handling"),
                ("Vercel & Render", "Production continuous deployment with SSL encryption")
            ]
        },
        {
            "category": "Development & Tooling",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "stack": [
                ("Visual Studio Code", "Primary Integrated Development Environment (IDE)"),
                ("Git & GitHub", "Distributed version control system and team repository"),
                ("Postman", "Comprehensive REST API endpoint testing and payload validation"),
                ("ESLint & Prettier", "Code quality governance and standardized code formatting"),
                ("PowerShell & Bash", "Build scripts and automation pipeline execution")
            ]
        }
    ]

    card_w = 500
    card_h = 345
    coords = [
        (sx1+25, sy1+75),
        (sx1+545, sy1+75),
        (sx1+25, sy1+435),
        (sx1+545, sy1+435),
    ]

    for ti, tc in enumerate(tech_categories):
        tcx1, tcy1 = coords[ti]
        tcx2 = tcx1 + card_w
        tcy2 = tcy1 + card_h

        draw.rounded_rectangle([tcx1, tcy1, tcx2, tcy2], radius=12, fill=tc["bg"], outline=tc["border"], width=1)
        
        # Category Title Badge
        draw.rounded_rectangle([tcx1+15, tcy1+15, tcx1+240, tcy1+45], radius=6, fill=tc["color"])
        draw.text((tcx1+25, tcy1+18), tc["category"], font=font_small_b, fill=BG_WHITE)

        for si, (tech_name, tech_desc) in enumerate(tc["stack"]):
            ty = tcy1 + 60 + si * 55
            draw.ellipse([tcx1+20, ty+6, tcx1+26, ty+12], fill=tc["color"])
            draw.text((tcx1+35, ty), tech_name, font=font_body_b, fill=NAVY_DARK)
            draw.text((tcx1+35, ty+24), tech_desc[:52], font=font_small, fill=SLATE_DARK)

    im.save(os.path.join(slides_dir, 'slide_6_requirements.png'))
    print("Slide 6 generated successfully!")


# ==========================================================
# SLIDE 7: PROJECT TIMELINE & GANTT CHART (SECTION 7)
# ==========================================================
def render_slide_7():
    # Use existing slide_5.png (which was the timeline) and update header/footer to reflect Slide 07!
    orig_path = os.path.join(slides_dir, 'slide_5.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    # Cover old bottom right slide badge
    draw.rectangle([1840, 1020, 1980, 1100], fill=BG_WHITE)
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "07", font=font_badge, fill=BG_WHITE)

    # Update top category
    draw.rectangle([70, 20, 600, 65], fill=BG_WHITE)
    draw.text((70, 42), "KOSHFin", font=font_h1, fill=NAVY_BLUE)
    draw.text((195, 44), "|  Project Timeline & Gantt Chart", font=font_cat, fill=SLATE_GRAY)

    im.save(os.path.join(slides_dir, 'slide_7_timeline.png'))
    print("Slide 7 generated successfully!")


# ==========================================================
# SLIDE 8: PROJECT OUTCOME (SECTION 8 - 08 PROJECT OUTCOME)
# ==========================================================
def render_slide_8():
    # Use existing slide_6.png (which was labeled 08 Project Outcome)
    orig_path = os.path.join(slides_dir, 'slide_6.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    # Ensure footer and badge 08 are crisp
    draw.rectangle([1840, 1020, 1980, 1100], fill=BG_WHITE)
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "08", font=font_badge, fill=BG_WHITE)

    im.save(os.path.join(slides_dir, 'slide_8_outcome.png'))
    print("Slide 8 generated successfully!")


if __name__ == '__main__':
    render_slide_4()
    render_slide_5()
    render_slide_6()
    render_slide_7()
    render_slide_8()
    print("All slides rendered successfully!")

