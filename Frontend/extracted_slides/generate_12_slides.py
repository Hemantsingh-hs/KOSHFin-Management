import os
import shutil
import fitz # PyMuPDF
import pptx
from pptx.util import Inches, Pt
from PIL import Image, ImageDraw, ImageFont

# Canvas dimensions
W, H = 2000, 1125
base_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project\Frontend\KoshFin'
slides_dir = os.path.join(base_dir, 'extracted_slides')
parent_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project'
os.makedirs(slides_dir, exist_ok=True)

# Fonts
font_cat = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 24)
font_title = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 42)
font_sub = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 20)
font_h1 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 25)
font_h2 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 21)
font_h3 = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 18)
font_body = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 17)
font_body_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 17)
font_small = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 15)
font_small_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 15)
font_tiny = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 13)
font_tiny_b = ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', 13)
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
CARD_DARK_BG = (15, 23, 42)    # #0f172a
TEXT_MUTED_LIGHT = (148, 163, 184)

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
    draw.text((185, 1055), "|  MCA Major Project  •  Department of Computer Applications  •  KIET Group of Institutions", font=font_footer, fill=SLATE_GRAY)

    # Slide number badge on right
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), f"{slide_num:02d}", font=font_badge, fill=BG_WHITE)

    return im, draw


# -------------------------------------------------------------
# SLIDE 1: Title Slide (Cover)
# -------------------------------------------------------------
def render_slide_1():
    orig_path = os.path.join(slides_dir, 'slide_1.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    # Clean crisp footer badge
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "01", font=font_badge, fill=BG_WHITE)

    out_p = os.path.join(slides_dir, 'deck_slide_01.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 2: Project Overview & Innovation
# -------------------------------------------------------------
def render_slide_2():
    orig_path = os.path.join(slides_dir, 'slide_2.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    draw.rectangle([1840, 1020, 1980, 1100], fill=BG_WHITE)
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "02", font=font_badge, fill=BG_WHITE)

    out_p = os.path.join(slides_dir, 'deck_slide_02.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 3: Literature Survey & Comparative Analysis (Feature Matrix)
# -------------------------------------------------------------
def render_slide_3():
    im, draw = create_base_slide(
        "Literature Survey",
        "Comparative Analysis & Existing System Gap",
        "Benchmarking Existing Market Platforms vs KOSHFin Proposed Solution  |  Clear Competitive Advantage",
        3
    )

    # Table Container
    tx1, ty1, tx2, ty2 = 70, 210, 1930, 870
    draw.rounded_rectangle([tx1, ty1, tx2, ty2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)

    # Columns
    col_x = [70, 520, 780, 1050, 1330, 1610, 1930]
    headers = [
        "Core Capabilities & Features",
        "MagicBricks / 99acres",
        "Khatabook / Vyapar",
        "NoBrokerHood / MyGate",
        "Manual Registers / Excel",
        "KOSHFin (Proposed)"
    ]

    # Header Row
    draw.rounded_rectangle([tx1, ty1, tx2, ty1+65], radius=14, fill=NAVY_DARK)
    draw.rectangle([tx1, ty1+30, tx2, ty1+65], fill=NAVY_DARK) # Flat bottom for header

    for ci, h in enumerate(headers):
        hx = col_x[ci] + 20
        if ci == 5:
            # Highlight KOSHFin header
            draw.rounded_rectangle([col_x[ci], ty1, tx2, ty1+65], radius=14, fill=MINT_GREEN)
            draw.rectangle([col_x[ci], ty1+30, tx2, ty1+65], fill=MINT_GREEN)
            draw.text((hx+15, ty1+20), h, font=font_h3, fill=NAVY_DARK)
        else:
            draw.text((hx, ty1+20), h, font=font_h3, fill=BG_WHITE)

    # Comparison Rows
    rows = [
        ("Location-Based PG, Room & Mess Discovery", "Partial (Listings only)", "No", "No", "No (Local word of mouth)", "YES (Real-time Filters & Map)", GREEN),
        ("Room & Bed-Level Occupancy Tracking", "No", "No", "Partial (Flat level)", "Manual (Prone to errors)", "YES (Room, Bed, Floor Yield)", GREEN),
        ("Tenant Digital Onboarding & KYC Records", "No", "No", "Yes (Gate visitor only)", "Paper registers (Disorganized)", "YES (Structured Tenant Profiles)", GREEN),
        ("Automated Rent Due Alerts via WhatsApp", "No", "Partial (SMS only)", "Partial (Push alerts)", "No (Manual awkward calls)", "YES (WhatsApp Business API)", GREEN),
        ("Mess Management (Weekly Menus & Attendance)", "No", "No", "No", "Paper tokens / Notebooks", "YES (4-Slot Daily Attendance)", GREEN),
        ("Double-Entry Property Income & Expenses", "No", "Yes (Generic retail)", "Partial (Society dues)", "Spreadsheets (Unlinked)", "YES (Property Linked Cashflow)", GREEN),
        ("AI-Powered Financial Insights & Recommendations", "No", "No", "No", "No", "YES (KOSHFin AI Advisor)", GREEN),
        ("Designed Specifically for PGs, Hostels & Students", "No (Commercial/Flats)", "No (Retail/Kirana)", "No (Gated Societies)", "Yes (High Friction)", "YES (100% Tailored Workflow)", GREEN),
    ]

    row_h = 70
    for ri, rdata in enumerate(rows):
        ry1 = ty1 + 65 + ri * row_h
        ry2 = ry1 + row_h
        row_bg = CARD_GREEN_BG if ri % 2 == 1 else BG_WHITE
        draw.rectangle([tx1+1, ry1, tx2-1, ry2], fill=row_bg)

        # Highlight KOSHFin column
        draw.rectangle([col_x[5], ry1, tx2-1, ry2], fill=(236, 253, 245) if ri % 2 == 1 else (240, 253, 244))

        # Vertical column dividers
        for cx in col_x[1:6]:
            draw.line([(cx, ry1), (cx, ry2)], fill=BORDER_COLOR, width=1)
        draw.line([(col_x[5], ry1), (col_x[5], ry2)], fill=CARD_GREEN_BORDER, width=2)

        # Horizontal divider
        draw.line([(tx1, ry2), (tx2, ry2)], fill=BORDER_COLOR, width=1)

        # Text
        draw.text((col_x[0]+25, ry1+24), rdata[0], font=font_body_b, fill=NAVY_DARK)
        draw.text((col_x[1]+20, ry1+25), rdata[1], font=font_small, fill=SLATE_GRAY)
        draw.text((col_x[2]+20, ry1+25), rdata[2], font=font_small, fill=SLATE_GRAY)
        draw.text((col_x[3]+20, ry1+25), rdata[3], font=font_small, fill=SLATE_GRAY)
        draw.text((col_x[4]+20, ry1+25), rdata[4], font=font_small, fill=SLATE_GRAY)

        # KOSHFin text with badge
        draw.ellipse([col_x[5]+20, ry1+22, col_x[5]+40, ry1+42], fill=GREEN)
        draw.text((col_x[5]+26, ry1+23), "✓", font=font_tiny_b, fill=BG_WHITE)
        draw.text((col_x[5]+50, ry1+24), rdata[5], font=font_body_b, fill=NAVY_DARK)

    # Bottom Gap Takeaway Card
    bx1, by1, bx2, by2 = 70, 895, 1930, 1020
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=14, fill=CARD_BLUE_BG, outline=CARD_BLUE_BORDER, width=2)
    draw.ellipse([bx1+25, by1+25, bx1+70, by1+70], fill=BLUE)
    draw.text((bx1+41, by1+31), "💡", font=font_h2, fill=BG_WHITE)

    draw.text((bx1+90, by1+22), "Critical Research Gap Identified:", font=font_h2, fill=NAVY_DARK)
    draw.text((bx1+90, by1+55), "Existing tools create silos: real estate portals only list properties, and accounting apps only track retail cash. Neither connects tenant occupancy, rent cycles, mess meals, and financial reporting. KOSHFin solves this by bridging PropTech and FinTech into one unified, low-overhead system.", font=font_body, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_03.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 4: Project Objectives & Success Metrics
# -------------------------------------------------------------
def render_slide_4():
    orig_path = os.path.join(slides_dir, 'slide_3.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    draw.rectangle([1840, 1020, 1980, 1100], fill=BG_WHITE)
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "04", font=font_badge, fill=BG_WHITE)

    out_p = os.path.join(slides_dir, 'deck_slide_04.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 5: Functional Scope & Role-Based Workflows
# -------------------------------------------------------------
def render_slide_5():
    im, draw = create_base_slide(
        "Project Scope",
        "System Boundaries & Role-Based Workflows",
        "Defined User Roles  |  Operational Capabilities  |  Clear Semester Boundaries",
        5
    )

    # 3 Persona Columns (Top)
    col_w = 590
    col_h = 510
    roles = [
        {
            "role": "Seeker / Tenant Portal",
            "tag": "PROPERTY DISCOVERY & TENANT ACCESS",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "icon": "🔍",
            "features": [
                ("Location Search", "Discover nearby PGs, shared rooms, messes, and hostels with map radius."),
                ("Advanced Filters", "Filter precisely by budget range, distance, gender, and mess/food choice."),
                ("Property Profiles", "Inspect photos, amenities, rules, room sharing options, and verified ratings."),
                ("Mess Menus", "View active weekly menus and meal timings for integrated mess facilities."),
                ("Payment Receipts", "Access transparent rent receipts and outstanding balance status."),
                ("Direct Inquiry", "Connect with verified owners instantly without middleman brokerage fees.")
            ]
        },
        {
            "role": "Property Owner Portal",
            "tag": "PORTFOLIO & FINANCIAL OPERATIONS",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "icon": "🏢",
            "features": [
                ("Multi-Property Hub", "Manage multiple buildings, hostels, and PGs from a single dashboard."),
                ("Floor & Room Matrix", "Configure rooms, bed occupancy, Single/Double/Triple sharing & AC status."),
                ("Tenant Onboarding", "Register tenants with digital KYC, room allotment, and lease start dates."),
                ("Rent Due Tracker", "Automated due date tracking with overdue flags and collection statistics."),
                ("Expense Ledgers", "Categorize and log maintenance, staff salaries, electricity, and taxes."),
                ("Financial Reports", "Interactive monthly income, expense, and net savings analytics with CSV export.")
            ]
        },
        {
            "role": "Mess & Food Operations",
            "tag": "KITCHEN ATTENDANCE & MEAL LOGS",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "icon": "🍽️",
            "features": [
                ("Weekly Menu Planner", "Schedule 7-day nutritional meal plans across Breakfast, Lunch, Snacks, Dinner."),
                ("4-Slot Daily Attendance", "Record live meal attendance headcount to prevent food wastage and optimize prep."),
                ("Dietary Preferences", "Log vegetarian, non-vegetarian, and special dietary flags per tenant."),
                ("Mess Expense Audits", "Track recurring grocery, gas cylinder, vegetable, and dairy procurement costs."),
                ("Mess Revenue Reports", "Calculate meal costs per tenant and evaluate mess operational margins."),
                ("Meal Timing Alerts", "Broadcast meal timing changes and special weekend menu notices.")
            ]
        }
    ]

    for ri, r in enumerate(roles):
        rx1 = 70 + ri * (col_w + 35)
        ry1 = 210
        rx2 = rx1 + col_w
        ry2 = ry1 + col_h

        draw.rounded_rectangle([rx1, ry1, rx2, ry2], radius=16, fill=r["bg"], outline=r["border"], width=2)
        
        # Header Badge
        draw.ellipse([rx1+25, ry1+20, rx1+65, ry1+60], fill=r["color"])
        draw.text((rx1+36, ry1+26), r["icon"], font=font_h3, fill=BG_WHITE)

        draw.text((rx1+80, ry1+20), r["role"], font=font_h1, fill=NAVY_DARK)
        draw.text((rx1+80, ry1+48), r["tag"], font=font_tiny_b, fill=r["color"])

        draw.line([(rx1+25, ry1+75), (rx2-25, ry1+75)], fill=r["border"], width=1)

        for fi, (ftitle, fdesc) in enumerate(r["features"]):
            fy = ry1 + 90 + fi * 67
            draw.ellipse([rx1+25, fy+6, rx1+33, fy+14], fill=r["color"])
            draw.text((rx1+45, fy), ftitle, font=font_body_b, fill=NAVY_DARK)
            draw.text((rx1+45, fy+22), fdesc[:65], font=font_small, fill=SLATE_DARK)

    # Bottom Split: In-Scope vs Out-of-Scope (Height: 250)
    # Left: In-Scope
    ix1, iy1, ix2, iy2 = 70, 750, 1000, 1020
    draw.rounded_rectangle([ix1, iy1, ix2, iy2], radius=16, fill=CARD_GREEN_BG, outline=CARD_GREEN_BORDER, width=2)
    draw.ellipse([ix1+25, iy1+20, ix1+60, iy1+55], fill=GREEN)
    draw.text((ix1+36, iy1+23), "✓", font=font_h3, fill=BG_WHITE)
    draw.text((ix1+75, iy1+22), "In-Scope Boundaries (Semester III)", font=font_h2, fill=NAVY_DARK)

    in_items = [
        "Responsive Web SPA (PWA compatible across Desktop, Tablet & Mobile)",
        "Automated WhatsApp rent reminder dispatcher with UPI link triggers",
        "KOSHFin AI Assistant for live MongoDB cashflow & vacancy advisory",
        "Role-based authentication & JWT route protection for Seeker & Owner"
    ]
    for ii, itxt in enumerate(in_items):
        iy = iy1 + 75 + ii * 44
        draw.ellipse([ix1+30, iy+6, ix1+38, iy+14], fill=GREEN)
        draw.text((ix1+50, iy), itxt, font=font_body, fill=SLATE_DARK)

    # Right: Out-of-Scope
    ox1, oy1, ox2, oy2 = 1040, 750, 1930, 1020
    draw.rounded_rectangle([ox1, oy1, ox2, oy2], radius=16, fill=CARD_ROSE_BG, outline=CARD_ROSE_BORDER, width=2)
    draw.ellipse([ox1+25, oy1+20, ox1+60, oy1+55], fill=ROSE)
    draw.text((ox1+36, oy1+23), "✕", font=font_h3, fill=BG_WHITE)
    draw.text((ox1+75, oy1+22), "Out-of-Scope Boundaries (Future Phases)", font=font_h2, fill=NAVY_DARK)

    out_items = [
        "Native Android/iOS app store publishing (Mobile web PWA fulfills demand)",
        "Direct core banking API aggregator integration (Manual/UPI tracking supported)",
        "Judicial court e-stamp agreement execution (Digital PDF templates provided)",
        "Deep-learning predictive tenant credit underwriting algorithms"
    ]
    for oi, otxt in enumerate(out_items):
        oy = oy1 + 75 + oi * 44
        draw.ellipse([ox1+30, oy+6, ox1+38, oy+14], fill=ROSE)
        draw.text((ox1+50, oy), otxt, font=font_body, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_05.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 6: Core System Modules & Live Feature Showcase
# -------------------------------------------------------------
def render_slide_6():
    im, draw = create_base_slide(
        "Core Modules",
        "System Modules & Implemented Functionalities",
        "Six Production-Ready Pillars Built Inside KOSHFin  |  Full Feature Showcase",
        6
    )

    # 6 Feature Cards (2 rows of 3 columns)
    card_w = 590
    card_h = 380

    modules = [
        {
            "num": "01",
            "title": "Property Discovery Engine",
            "tag": "GEOLOCATION & SMART FILTERS",
            "icon": "📍",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "bullets": [
                "Nearby PG, room, hostel & mess search via geolocation radius",
                "Dynamic budget slider, gender segregation, and sharing filters",
                "Rich property cards with verified badges, photos & rules",
                "Transparent pricing breakdown: rent, deposit, maintenance & mess",
                "Instant WhatsApp & phone connect with verified owners"
            ]
        },
        {
            "num": "02",
            "title": "Room & Bed-Level Inventory",
            "tag": "FLOOR & OCCUPANCY MATRIX",
            "icon": "🛏️",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "bullets": [
                "Hierarchical building, floor, room, and individual bed tracking",
                "Single, Double, Triple sharing and AC / Non-AC configurations",
                "Real-time visual room occupancy status (Vacant / Occupied / Maintenance)",
                "Instant tenant-to-room mapping and vacancy yield optimization",
                "Eliminates double-booking and room allocation conflicts"
            ]
        },
        {
            "num": "03",
            "title": "Tenant Lifecycle Management",
            "tag": "DIGITAL ONBOARDING & RECORDS",
            "icon": "👥",
            "color": TEAL,
            "bg": CARD_CYAN_BG,
            "border": CARD_CYAN_BORDER,
            "bullets": [
                "Digital tenant onboarding with emergency contact & Aadhaar verification",
                "Check-in / Check-out tracking with automated lease expiry alerts",
                "Security deposit recording and refund deduction ledgers",
                "Complete tenant stay history and past payment behavior audit",
                "One-click tenant contact and lease agreement generator"
            ]
        },
        {
            "num": "04",
            "title": "Rent Tracking & Financials",
            "tag": "INCOME, EXPENSES & CSV EXPORT",
            "icon": "💳",
            "color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "bullets": [
                "Automated rent due date calculation and overdue penalty flags",
                "Payment status ledger (Paid, Pending, Overdue) with receipt IDs",
                "Operating expense tracking: electricity, Wi-Fi, water, repairs, taxes",
                "Live net savings calculation (Monthly Revenue - Total Expenses)",
                "Comprehensive financial audit log with one-click CSV export"
            ]
        },
        {
            "num": "05",
            "title": "Mess & Meal Management",
            "tag": "WEEKLY MENUS & 4-SLOT ATTENDANCE",
            "icon": "🍽️",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "bullets": [
                "Interactive weekly meal menu planner across Monday to Sunday",
                "4-slot daily attendance logging: Breakfast, Lunch, Snacks, Dinner",
                "Real-time kitchen headcount to prevent food wastage & control costs",
                "Dietary preference flags (Veg, Non-Veg, Special diet) per resident",
                "Monthly mess expenditure reports vs meal subscription revenues"
            ]
        },
        {
            "num": "06",
            "title": "Automated WhatsApp & AI",
            "tag": "SMART NUDGES & LIVE ADVISOR",
            "icon": "🤖",
            "color": ROSE,
            "bg": CARD_ROSE_BG,
            "border": CARD_ROSE_BORDER,
            "bullets": [
                "One-click automated WhatsApp rent reminder dispatch with UPI details",
                "Pre-filled personalized reminder templates avoiding awkward calls",
                "KOSHFin AI Financial Advisor querying live MongoDB cashflow",
                "Automated vacancy insights and recommendations to maximize income",
                "Actionable utility cost-saving tips tailored to occupancy rates"
            ]
        }
    ]

    for mi, m in enumerate(modules):
        col_idx = mi % 3
        row_idx = mi // 3
        cx1 = 70 + col_idx * (card_w + 35)
        cy1 = 210 + row_idx * (card_h + 30)
        cx2 = cx1 + card_w
        cy2 = cy1 + card_h

        draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=16, fill=m["bg"], outline=m["border"], width=2)
        
        # Number badge
        draw.rounded_rectangle([cx1+20, cy1+18, cx1+65, cy1+54], radius=8, fill=m["color"])
        draw.text((cx1+28, cy1+24), m["num"], font=font_badge, fill=BG_WHITE)

        draw.text((cx1+80, cy1+18), m["title"], font=font_h2, fill=NAVY_DARK)
        draw.text((cx1+80, cy1+46), m["tag"], font=font_tiny_b, fill=m["color"])

        draw.line([(cx1+20, cy1+74), (cx2-20, cy1+74)], fill=m["border"], width=1)

        for bi, bullet in enumerate(m["bullets"]):
            by = cy1 + 90 + bi * 54
            draw.ellipse([cx1+25, by+6, cx1+33, by+14], fill=m["color"])
            draw.text((cx1+45, by), bullet[:65], font=font_small, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_06.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 7: KOSHFin AI Assistant & Intelligent Financial Insights
# -------------------------------------------------------------
def render_slide_7():
    im, draw = create_base_slide(
        "AI Innovation",
        "KOSHFin AI Financial Advisor & Portfolio Intelligence",
        "AI-Powered Decision Support  |  Real-Time MongoDB Analytics  |  Automated WhatsApp Integration",
        7
    )

    # Left Container: Dark Terminal / AI Chat Simulator
    lx1, ly1, lx2, ly2 = 70, 210, 950, 1020
    draw.rounded_rectangle([lx1, ly1, lx2, ly2], radius=16, fill=CARD_DARK_BG, outline=NAVY_DARK, width=2)

    # Simulator Header
    draw.ellipse([lx1+25, ly1+22, lx1+37, ly1+34], fill=(239, 68, 68))
    draw.ellipse([lx1+45, ly1+22, lx1+57, ly1+34], fill=(245, 158, 11))
    draw.ellipse([lx1+65, ly1+22, lx1+77, ly1+34], fill=(34, 197, 94))
    draw.text((lx1+95, ly1+18), "KOSHFin AI Portfolio Advisor — Live Terminal", font=font_small_b, fill=TEXT_MUTED_LIGHT)

    draw.line([(lx1, ly1+50), (lx2, ly1+50)], fill=(51, 65, 85), width=1)

    # Chat Bubbles
    # 1. AI Greeting
    draw.rounded_rectangle([lx1+25, ly1+70, lx2-25, ly1+160], radius=10, fill=(30, 41, 59))
    draw.text((lx1+40, ly1+80), "🤖 KOSHFin AI Advisor:", font=font_small_b, fill=MINT_GREEN)
    draw.text((lx1+40, ly1+105), "Hello Owner! Connected to live MongoDB: 4 properties active, 28 rooms,", font=font_small, fill=BG_WHITE)
    draw.text((lx1+40, ly1+130), "24 occupied (86% occupancy). Monthly inflow: ₹1,45,000. How can I help?", font=font_small, fill=BG_WHITE)

    # 2. User Query
    draw.rounded_rectangle([lx1+100, ly1+180, lx2-25, ly1+240], radius=10, fill=NAVY_BLUE)
    draw.text((lx1+115, ly1+190), "👤 Owner Query:", font=font_small_b, fill=CARD_BLUE_BORDER)
    draw.text((lx1+115, ly1+212), "Analyze my cash flow and draft a WhatsApp reminder for overdue rent.", font=font_small, fill=BG_WHITE)

    # 3. AI Live Response
    draw.rounded_rectangle([lx1+25, ly1+260, lx2-25, ly1+520], radius=10, fill=(30, 41, 59))
    draw.text((lx1+40, ly1+275), "📊 Live Financial Breakdown from Database:", font=font_body_b, fill=MINT_GREEN)
    
    stats = [
        ("• Total Inflow (Rent Collected):", "₹1,45,000  (Collection Rate: 92%)"),
        ("• Operating Expenses (Utilities/Mess):", "₹42,500  (Electricity, Wi-Fi, Groceries)"),
        ("• Net Available Savings:", "₹1,02,500  (Healthy 70.6% Margin)"),
        ("• Pending Rent (Overdue):", "₹12,000  (2 tenants overdue > 3 days)"),
    ]
    for si, (s_label, s_val) in enumerate(stats):
        sy = ly1 + 310 + si * 36
        draw.text((lx1+40, sy), s_label, font=font_small, fill=TEXT_MUTED_LIGHT)
        draw.text((lx1+360, sy), s_val, font=font_small_b, fill=BG_WHITE)

    draw.line([(lx1+40, ly1+465), (lx2-40, ly1+465)], fill=(51, 65, 85), width=1)
    draw.text((lx1+40, ly1+480), "💡 Recommendation: 4 vacant beds available. Allocate to incoming student inquiries.", font=font_small, fill=(253, 224, 71))

    # 4. WhatsApp Draft Card
    draw.rounded_rectangle([lx1+25, ly1+545, lx2-25, ly1+765], radius=10, fill=(6, 78, 59)) # Deep green
    draw.text((lx1+40, ly1+560), "📱 Auto-Generated WhatsApp Reminder (Ready to Dispatch):", font=font_small_b, fill=(167, 243, 208))
    wa_msg = [
        '"Hi [Tenant Name], gentle reminder from KOSHFin that your room rent',
        'of ₹6,000 for Room 204 is due. You can pay conveniently via UPI to',
        'koshfin@okhdfcbank or scan the QR code on your portal.',
        'Please share the confirmation screenshot once paid. Have a great day!"'
    ]
    for wi, wtxt in enumerate(wa_msg):
        draw.text((lx1+40, ly1+595 + wi*28), wtxt, font=font_small, fill=BG_WHITE)

    draw.rounded_rectangle([lx1+40, ly1+715, lx1+260, ly1+750], radius=6, fill=GREEN)
    draw.text((lx1+55, ly1+723), "✓ Dispatch via WhatsApp", font=font_small_b, fill=BG_WHITE)

    # Right Container: 4 Core AI Pillars
    rx1, ry1, rx2, ry2 = 990, 210, 1930, 1020
    draw.rounded_rectangle([rx1, ry1, rx2, ry2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    draw.ellipse([rx1+25, ry1+20, rx1+60, ry1+55], fill=PURPLE)
    draw.text((rx1+36, ry1+24), "🧠", font=font_h3, fill=BG_WHITE)
    draw.text((rx1+75, ry1+22), "KOSHFin AI Capabilities & Value Delivered", font=font_h1, fill=NAVY_DARK)

    ai_pillars = [
        {
            "title": "Real-Time Cash Flow Breakdown",
            "desc": "Calculates real-time rental inflows, operating expenditures (utilities, maintenance, staff salaries), and net profit margins across single or multiple properties without manual spreadsheets.",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "badge": "FINANCIAL VISIBILITY"
        },
        {
            "title": "Vacancy & Yield Optimization",
            "desc": "Monitors vacant rooms and unallocated beds, forecasting revenue loss and recommending optimal price adjustments based on seasonal student intake and local competitor benchmarks.",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "badge": "YIELD MAXIMIZATION"
        },
        {
            "title": "Automated WhatsApp Reminder Generator",
            "desc": "Drafts personalized, professional rent due reminders with dynamic tenant name, room number, amount, and direct UPI payment links — removing social awkwardness and cutting delays by 80%.",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "badge": "COMMUNICATION AUTOMATION"
        },
        {
            "title": "Utility & Operational Cost-Saving Tips",
            "desc": "Analyzes historical electricity and mess grocery patterns to recommend sub-metering, AC timer scheduling, and bulk raw-material procurement schedules to reduce monthly overhead by 15-20%.",
            "color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "badge": "OVERHEAD REDUCTION"
        }
    ]

    p_h = 160
    for pi, pil in enumerate(ai_pillars):
        py1 = ry1 + 75 + pi * (p_h + 20)
        py2 = py1 + p_h
        draw.rounded_rectangle([rx1+25, py1, rx2-25, py2], radius=12, fill=pil["bg"], outline=pil["border"], width=1)

        draw.rounded_rectangle([rx1+40, py1+15, rx1+240, py1+42], radius=6, fill=pil["color"])
        draw.text((rx1+50, py1+18), pil["badge"], font=font_small_b, fill=BG_WHITE)

        draw.text((rx1+255, py1+18), pil["title"], font=font_h2, fill=NAVY_DARK)

        lines = [
            pil["desc"][:88],
            pil["desc"][88:176],
            pil["desc"][176:264]
        ]
        for li, ltxt in enumerate(lines):
            if ltxt.strip():
                draw.text((rx1+40, py1+58 + li*26), ltxt.strip(), font=font_body, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_07.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 8: System Architecture & Data Flow Diagram (DFD)
# -------------------------------------------------------------
def render_slide_8():
    im, draw = create_base_slide(
        "System Architecture",
        "3-Tier Architecture & System Data Flow",
        "Layered Component Architecture  |  RESTful Micro-Endpoints  |  End-to-End Data Pipeline",
        8
    )

    # Top: 3-Tier Layered Architecture (Height: 460)
    ax1, ay1, ax2, ay2 = 70, 210, 1930, 680
    draw.rounded_rectangle([ax1, ay1, ax2, ay2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    draw.ellipse([ax1+25, ay1+20, ax1+60, ay1+55], fill=NAVY_BLUE)
    draw.text((ax1+36, ay1+24), "⛁", font=font_h3, fill=BG_WHITE)
    draw.text((ax1+75, ay1+22), "3-Tier Scalable System Architecture", font=font_h1, fill=NAVY_DARK)

    tiers = [
        ("Tier 1: Client Presentation Layer", "React.js 18  •  Vite  •  Tailwind CSS  •  Lucide Icons", [
            "Single Page Application (SPA) responsive across Desktop, Tablet & Smartphone",
            "Seeker discovery catalog with multi-filter radius search & property detail modals",
            "Owner management portal with real-time financial charts & inventory tables",
            "Mess attendance checklist & weekly meal scheduler interface"
        ], BLUE, CARD_BLUE_BG, CARD_BLUE_BORDER),
        ("Tier 2: Application & Business Logic", "Node.js  •  Express.js REST APIs  •  JWT Auth Middleware", [
            "Modular controllers: Properties, Rooms, Tenants, Transactions, Mess Menus",
            "JWT token authentication and role-based route guards (Seeker / Owner / Admin)",
            "Automated rent due calculation algorithms and overdue alert trigger hooks",
            "KOSHFin AI heuristics engine evaluating live cashflow and vacancy yields"
        ], GREEN, CARD_GREEN_BG, CARD_GREEN_BORDER),
        ("Tier 3: Database & Cloud Persistence", "MongoDB Atlas (NoSQL)  •  Mongoose ODM  •  Cloud Assets", [
            "High-availability cloud document store with replica sets and automatic indexing",
            "Normalized Mongoose schemas maintaining relations across properties, rooms & tenants",
            "Double-entry ledger collections for audit trails, invoices, and expense categorization",
            "Cloud image storage for property galleries and tenant KYC identification documents"
        ], PURPLE, CARD_PURPLE_BG, CARD_PURPLE_BORDER)
    ]

    tw = 580
    for ti, (t_name, t_tech, t_points, t_color, t_bg, t_border) in enumerate(tiers):
        tcx1 = ax1 + 25 + ti * (tw + 35)
        tcy1 = ay1 + 75
        tcx2 = tcx1 + tw
        tcy2 = ay2 - 25

        draw.rounded_rectangle([tcx1, tcy1, tcx2, tcy2], radius=12, fill=t_bg, outline=t_border, width=1)
        
        draw.rounded_rectangle([tcx1+15, tcy1+15, tcx2-15, tcy1+50], radius=8, fill=t_color)
        draw.text((tcx1+25, tcy1+20), t_name, font=font_h3, fill=BG_WHITE)

        draw.text((tcx1+20, tcy1+65), f"Tech: {t_tech}", font=font_small_b, fill=t_color)

        for pi, pt in enumerate(t_points):
            py = tcy1 + 105 + pi * 56
            draw.ellipse([tcx1+20, py+6, tcx1+28, py+14], fill=t_color)
            draw.text((tcx1+38, py), pt[:58], font=font_small, fill=SLATE_DARK)

    # Bottom: Data Flow Process (DFD / Pipeline) (Height: 310)
    dx1, dy1, dx2, dy2 = 70, 710, 1930, 1020
    draw.rounded_rectangle([dx1, dy1, dx2, dy2], radius=16, fill=CARD_GREEN_BG, outline=CARD_GREEN_BORDER, width=2)
    
    draw.ellipse([dx1+25, dy1+20, dx1+60, dy1+55], fill=GREEN)
    draw.text((dx1+36, dy1+24), "➔", font=font_h3, fill=BG_WHITE)
    draw.text((dx1+75, dy1+22), "End-to-End System Data Flow Pipeline", font=font_h1, fill=NAVY_DARK)

    flow_steps = [
        ("Step 1", "Client Request", "User searches PG or owner adds tenant / logs expense.", BLUE),
        ("Step 2", "JWT Auth Guard", "Express middleware verifies authorization & roles.", GREEN),
        ("Step 3", "API Controller", "Processes business logic, rent calculation & room status.", TEAL),
        ("Step 4", "MongoDB ODM", "Mongoose executes ACID query & updates database.", PURPLE),
        ("Step 5", "WhatsApp / Alerts", "Auto-triggers WhatsApp rent reminder & updates cache.", AMBER),
        ("Step 6", "Real-Time UI", "React state updates instantly with live analytics.", ROSE),
    ]

    step_w = 280
    for si, (s_num, s_title, s_desc, s_color) in enumerate(flow_steps):
        scx1 = dx1 + 25 + si * (step_w + 24)
        scy1 = dy1 + 75
        scx2 = scx1 + step_w
        scy2 = dy2 - 25

        draw.rounded_rectangle([scx1, scy1, scx2, scy2], radius=12, fill=BG_WHITE, outline=BORDER_COLOR, width=1)
        
        draw.rounded_rectangle([scx1+15, scy1+15, scx1+85, scy1+42], radius=6, fill=s_color)
        draw.text((scx1+23, scy1+18), s_num, font=font_small_b, fill=BG_WHITE)

        draw.text((scx1+95, scy1+18), s_title, font=font_body_b, fill=NAVY_DARK)
        draw.text((scx1+15, scy1+60), s_desc, font=font_small, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_08.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 9: Database Schema & Entity Relationship Model
# -------------------------------------------------------------
def render_slide_9():
    im, draw = create_base_slide(
        "Database Design",
        "Database Schema & Entity Relationship Model",
        "MongoDB Document Schemas  |  Mongoose ODM Modeling  |  Relational Integrity & Audit Trails",
        9
    )

    # 6 Schema Cards (2 rows of 3 columns)
    cw = 590
    ch = 380

    schemas = [
        {
            "name": "Users Collection",
            "icon": "👤",
            "color": BLUE,
            "bg": CARD_BLUE_BG,
            "border": CARD_BLUE_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Unique User ID)"),
                ("name", "String", "Full user name"),
                ("email / phone", "String", "Unique credentials (Indexed)"),
                ("passwordHash", "String", "Bcrypt hashed password"),
                ("role", "Enum", "'Seeker' | 'Owner' | 'Admin'"),
                ("createdAt", "Date", "Auto-generated timestamp")
            ]
        },
        {
            "name": "Properties Collection",
            "icon": "🏠",
            "color": GREEN,
            "bg": CARD_GREEN_BG,
            "border": CARD_GREEN_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Unique Property ID)"),
                ("ownerId", "ObjectId", "Ref -> Users._id (Owner reference)"),
                ("name & type", "String/Enum", "PG, Shared Room, Mess, Hostel"),
                ("address & location", "Object", "GeoJSON {lat, lng, city, pincode}"),
                ("amenities & rules", "Array[String]", "Wi-Fi, AC, Power Backup, Mess"),
                ("images & status", "Array[String]", "Cloud image URLs & Active status")
            ]
        },
        {
            "name": "Rooms & Beds Collection",
            "icon": "🚪",
            "color": TEAL,
            "bg": CARD_CYAN_BG,
            "border": CARD_CYAN_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Unique Room ID)"),
                ("propertyId", "ObjectId", "Ref -> Properties._id"),
                ("roomNumber & floor", "String/Number", "e.g., 'Room 204', Floor 2"),
                ("sharingType", "Enum", "'Single' | 'Double' | 'Triple'"),
                ("acStatus", "Boolean", "AC / Non-AC flag"),
                ("rentPerBed & status", "Number/Enum", "Base rent & 'Occupied' | 'Vacant'")
            ]
        },
        {
            "name": "Tenants Collection",
            "icon": "📋",
            "color": PURPLE,
            "bg": CARD_PURPLE_BG,
            "border": CARD_PURPLE_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Unique Tenant ID)"),
                ("propertyId & roomId", "ObjectId", "Refs -> Properties._id, Rooms._id"),
                ("name, phone & email", "String", "Tenant contact & emergency info"),
                ("idProofNumber", "String", "Encrypted Aadhaar / College ID"),
                ("checkInDate & dueDay", "Date/Number", "Joining date & monthly rent due day"),
                ("depositAmount & status", "Number/Enum", "Security deposit & 'Active' | 'Left'")
            ]
        },
        {
            "name": "Transactions & Invoices",
            "icon": "💵",
            "color": AMBER,
            "bg": CARD_AMBER_BG,
            "border": CARD_AMBER_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Transaction ID)"),
                ("propertyId & tenantId", "ObjectId", "Refs to Property & Tenant"),
                ("type & category", "Enum", "'Income' (Rent) | 'Expense' (Bills)"),
                ("amount & date", "Number/Date", "Transaction value & timestamp"),
                ("paymentMethod", "Enum", "'UPI' | 'Cash' | 'Bank Transfer'"),
                ("status & receiptUrl", "Enum/String", "'Paid' | 'Pending' & Digital Receipt")
            ]
        },
        {
            "name": "Mess Menus & Attendance",
            "icon": "🍲",
            "color": ROSE,
            "bg": CARD_ROSE_BG,
            "border": CARD_ROSE_BORDER,
            "fields": [
                ("_id", "ObjectId", "Primary Key (Menu/Log ID)"),
                ("propertyId", "ObjectId", "Ref -> Properties._id"),
                ("dayOfWeek", "Enum", "'Monday' through 'Sunday'"),
                ("mealSlots", "Object", "{breakfast, lunch, snacks, dinner}"),
                ("attendanceLog", "Array", "Tenant check-ins per meal slot"),
                ("messMonthlyBudget", "Number", "Procurement expenses vs revenue")
            ]
        }
    ]

    for si, s in enumerate(schemas):
        col_idx = si % 3
        row_idx = si // 3
        cx1 = 70 + col_idx * (cw + 35)
        cy1 = 210 + row_idx * (ch + 30)
        cx2 = cx1 + cw
        cy2 = cy1 + ch

        draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=16, fill=s["bg"], outline=s["border"], width=2)
        
        # Header Badge
        draw.ellipse([cx1+20, cy1+16, cx1+55, cy1+51], fill=s["color"])
        draw.text((cx1+28, cy1+20), s["icon"], font=font_h3, fill=BG_WHITE)

        draw.text((cx1+68, cy1+18), s["name"], font=font_h2, fill=NAVY_DARK)
        draw.text((cx1+68, cy1+44), "SCHEMA DEFINITION", font=font_tiny_b, fill=s["color"])

        draw.line([(cx1+20, cy1+70), (cx2-20, cy1+70)], fill=s["border"], width=1)

        # Fields Table
        for fi, (f_name, f_type, f_desc) in enumerate(s["fields"]):
            fy = cy1 + 82 + fi * 46
            draw.text((cx1+25, fy), f_name, font=font_small_b, fill=NAVY_DARK)
            draw.text((cx1+200, fy), f_type, font=font_tiny_b, fill=s["color"])
            draw.text((cx1+300, fy), f_desc[:38], font=font_tiny, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_09.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 10: Technical Specifications & Requirements
# -------------------------------------------------------------
def render_slide_10():
    orig_path = os.path.join(slides_dir, 'slide_6_requirements.png')
    im = Image.open(orig_path).convert('RGB')
    draw = ImageDraw.Draw(im)

    draw.rectangle([1840, 1020, 1980, 1100], fill=BG_WHITE)
    draw.rounded_rectangle([1860, 1045, 1930, 1085], radius=8, fill=NAVY_DARK)
    draw.text((1882, 1052), "10", font=font_badge, fill=BG_WHITE)

    out_p = os.path.join(slides_dir, 'deck_slide_10.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 11: Project Timeline & Team Contributions
# -------------------------------------------------------------
def render_slide_11():
    im, draw = create_base_slide(
        "Project Management",
        "Project Timeline & Team Responsibility Matrix",
        "Semester III (Sep 2026 – Dec 2026)  |  Agile Sprints  |  Collaborative Task Breakdown",
        11
    )

    # Top: Gantt Chart Summary (Height: 460)
    tx1, ty1, tx2, ty2 = 70, 210, 1930, 680
    draw.rounded_rectangle([tx1, ty1, tx2, ty2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    draw.ellipse([tx1+25, ty1+20, tx1+60, ty1+55], fill=NAVY_BLUE)
    draw.text((tx1+36, ty1+24), "📅", font=font_h3, fill=BG_WHITE)
    draw.text((tx1+75, ty1+22), "Agile Project Schedule & Milestone Progression", font=font_h1, fill=NAVY_DARK)

    # Timeline Columns
    t_cols = [
        ("Phase 1: Planning", "Sep 2026 (Weeks 1-4)", [
            "Problem identification & student survey",
            "Literature review & market gap analysis",
            "SRS documentation & user personas",
            "High-fidelity UI/UX wireframing"
        ], PURPLE, CARD_PURPLE_BG),
        ("Phase 2: Frontend & Discovery", "Oct 2026 (Weeks 1-4)", [
            "React 18 SPA scaffolding with Vite",
            "Tailwind CSS responsive design layout",
            "Property discovery catalog & filters",
            "Interactive property detail modals"
        ], BLUE, CARD_BLUE_BG),
        ("Phase 3: Backend & Modules", "Nov 2026 (Weeks 1-4)", [
            "Node.js & Express RESTful micro-endpoints",
            "Tenant registration & room allocation",
            "Rent & expense double-entry ledgers",
            "Mess management: menus & attendance"
        ], GREEN, CARD_GREEN_BG),
        ("Phase 4: Launch & Final QA", "Dec 2026 (Weeks 1-4)", [
            "KOSHFin AI Assistant query engine",
            "WhatsApp Business API rent triggers",
            "Cloud deployment (Vercel + Atlas)",
            "Synopsis presentation & viva demo"
        ], AMBER, CARD_AMBER_BG),
    ]

    t_w = 430
    for pi, (p_title, p_time, p_items, p_color, p_bg) in enumerate(t_cols):
        pcx1 = tx1 + 25 + pi * (t_w + 25)
        pcy1 = ty1 + 75
        pcx2 = pcx1 + t_w
        pcy2 = ty2 - 25

        draw.rounded_rectangle([pcx1, pcy1, pcx2, pcy2], radius=12, fill=p_bg, outline=BORDER_COLOR, width=1)
        
        draw.rounded_rectangle([pcx1+15, pcy1+15, pcx2-15, pcy1+50], radius=8, fill=p_color)
        draw.text((pcx1+25, pcy1+20), p_title, font=font_h3, fill=BG_WHITE)

        draw.text((pcx1+20, pcy1+65), p_time, font=font_small_b, fill=p_color)

        for ii, itm in enumerate(p_items):
            iy = pcy1 + 105 + ii * 55
            draw.ellipse([pcx1+20, iy+6, pcx1+28, iy+14], fill=p_color)
            draw.text((pcx1+38, iy), itm[:42], font=font_small, fill=SLATE_DARK)

    # Bottom: Team Contributions (Height: 310)
    mx1, my1, mx2, my2 = 70, 710, 1930, 1020
    draw.rounded_rectangle([mx1, my1, mx2, my2], radius=16, fill=BG_WHITE, outline=BORDER_COLOR, width=2)
    
    draw.ellipse([mx1+25, my1+20, mx1+60, my1+55], fill=GREEN)
    draw.text((mx1+36, my1+24), "👥", font=font_h3, fill=BG_WHITE)
    draw.text((mx1+75, my1+22), "Team Member Responsibility Matrix", font=font_h1, fill=NAVY_DARK)

    team = [
        ("Hemant Singh", "Team Leader", "202510116100106", "System Architecture, React Frontend Engineering, KOSHFin AI Advisor Engine, MongoDB Database Design & Cloud Hosting.", GREEN, CARD_GREEN_BG),
        ("Gaurav Gupta", "Team Member", "202510116100096", "Node.js & Express REST APIs, Room & Bed Inventory Logic, Tenant Onboarding Workflow, Authentication & Security.", BLUE, CARD_BLUE_BG),
        ("Faisal Khan", "Team Member", "202510116100093", "Property Discovery Module, Geolocation Radius Filtering, Mess & Meal Weekly Menu Planner, Daily Meal Attendance.", TEAL, CARD_CYAN_BG),
        ("Faisal Khan", "Team Member", "202510116100094", "Rent Tracking & Invoices, WhatsApp API Reminder Hooks, Expense Categorization, System QA Testing & Documentation.", PURPLE, CARD_PURPLE_BG),
    ]

    tm_w = 430
    for ti, (t_name, t_role, t_roll, t_work, t_color, t_bg) in enumerate(team):
        tcx1 = mx1 + 25 + ti * (tm_w + 25)
        tcy1 = my1 + 75
        tcx2 = tcx1 + tm_w
        tcy2 = my2 - 25

        draw.rounded_rectangle([tcx1, tcy1, tcx2, tcy2], radius=12, fill=t_bg, outline=BORDER_COLOR, width=1)
        
        # Name and badge
        draw.rounded_rectangle([tcx1+15, tcy1+15, tcx1+130, tcy1+42], radius=6, fill=t_color)
        draw.text((tcx1+25, tcy1+18), t_role, font=font_tiny_b, fill=BG_WHITE)

        draw.text((tcx1+145, tcy1+17), t_name, font=font_body_b, fill=NAVY_DARK)
        draw.text((tcx1+20, tcy1+55), f"Roll No: {t_roll}", font=font_small_b, fill=t_color)

        # Work text
        lines = [
            t_work[:45],
            t_work[45:90],
            t_work[90:135]
        ]
        for li, ltxt in enumerate(lines):
            if ltxt.strip():
                draw.text((tcx1+20, tcy1+85 + li*24), ltxt.strip(), font=font_tiny, fill=SLATE_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_11.png')
    im.save(out_p)
    return out_p


# -------------------------------------------------------------
# SLIDE 12: Project Outcomes, Future Roadmap & Conclusion
# -------------------------------------------------------------
def render_slide_12():
    im, draw = create_base_slide(
        "Project Deliverables",
        "Project Outcomes, Future Scope & Conclusion",
        "Demonstrated Deliverables  |  Academic Research Scope  |  Future Product Roadmap",
        12
    )

    # 3 Column Layout (Height: 630)
    col_w = 590
    col_h = 630

    # Column 1: Functional Deliverables
    cx1, cy1, cx2, cy2 = 70, 210, 70+col_w, 210+col_h
    draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=16, fill=CARD_GREEN_BG, outline=CARD_GREEN_BORDER, width=2)
    
    draw.ellipse([cx1+25, cy1+20, cx1+65, cy1+60], fill=GREEN)
    draw.text((cx1+36, cy1+26), "✓", font=font_h3, fill=BG_WHITE)
    draw.text((cx1+80, cy1+20), "Delivered Outcomes", font=font_h1, fill=NAVY_DARK)
    draw.text((cx1+80, cy1+50), "COMPLETED SEMESTER III CAPABILITIES", font=font_tiny_b, fill=GREEN)

    draw.line([(cx1+25, cy1+75), (cx2-25, cy1+75)], fill=CARD_GREEN_BORDER, width=1)

    outcomes = [
        ("Functional Web Application", "Production-grade, responsive single page application deployed on cloud."),
        ("Centralized Property Hub", "Unified management of multiple properties, floors, rooms & bed occupancy."),
        ("Digital Tenant Records", "Paperless onboarding, emergency contacts, Aadhaar proof & lease tracking."),
        ("Automated WhatsApp Nudges", "Timely rent due notices with direct UPI links cutting collection delays."),
        ("Location-Based Discovery", "Nearby PG, room, hostel & mess search with distance & budget filters."),
        ("KOSHFin AI Advisor", "Live portfolio cashflow analytics, vacancy yields & utility cost-saving tips.")
    ]
    for oi, (otitle, odesc) in enumerate(outcomes):
        oy = cy1 + 95 + oi * 85
        draw.ellipse([cx1+25, oy+6, cx1+33, oy+14], fill=GREEN)
        draw.text((cx1+45, oy), otitle, font=font_body_b, fill=NAVY_DARK)
        draw.text((cx1+45, oy+26), odesc[:62], font=font_small, fill=SLATE_DARK)

    # Column 2: Academic & Research Contributions
    ax1, ay1, ax2, ay2 = 70+col_w+35, 210, 70+2*col_w+35, 210+col_h
    draw.rounded_rectangle([ax1, ay1, ax2, ay2], radius=16, fill=CARD_BLUE_BG, outline=CARD_BLUE_BORDER, width=2)
    
    draw.ellipse([ax1+25, ay1+20, ax1+65, ay1+60], fill=BLUE)
    draw.text((ax1+36, ay1+26), "📜", font=font_h3, fill=BG_WHITE)
    draw.text((ax1+80, ay1+20), "Research Scope & IP", font=font_h1, fill=NAVY_DARK)
    draw.text((ax1+80, ay1+50), "ACADEMIC & PUBLICATION VALUE", font=font_tiny_b, fill=BLUE)

    draw.line([(ax1+25, ay1+75), (ax2-25, ay1+75)], fill=CARD_BLUE_BORDER, width=1)

    research_points = [
        ("Research Paper Publication", "Targeting publication in peer-reviewed Scopus / UGC-CARE indexed journals on: 'Bridging PropTech and FinTech for Decentralized Student Housing Management'."),
        ("Novelty & Market Contribution", "First-of-its-kind integrated framework unifying accommodation discovery, tenant lifecycle, mess meal tracking, and double-entry rental accounting under one low-latency platform."),
        ("Intellectual Property / Patent Scope", "Evaluating patent filing for: 'Automated Multi-Tenant Rent Due Orchestration and Real-Time Yield Optimization Engine using WhatsApp Integration'."),
        ("Academic Rigor & Compliance", "Complete adherence to MCA Major Project software engineering principles: SRS, DFDs, ER Modeling, Unit Testing, and CI/CD Cloud Deployment.")
    ]
    for rpi, (rptitle, rpdesc) in enumerate(research_points):
        rpy = ay1 + 95 + rpi * 125
        draw.ellipse([ax1+25, rpy+6, ax1+33, rpy+14], fill=BLUE)
        draw.text((ax1+45, rpy), rptitle, font=font_body_b, fill=NAVY_DARK)
        lines = [rpdesc[:60], rpdesc[60:120], rpdesc[120:180]]
        for li, ltxt in enumerate(lines):
            if ltxt.strip():
                draw.text((ax1+45, rpy+26 + li*22), ltxt.strip(), font=font_small, fill=SLATE_DARK)

    # Column 3: Future Roadmap
    fx1, fy1, fx2, fy2 = 70+2*(col_w+35), 210, 1930, 210+col_h
    draw.rounded_rectangle([fx1, fy1, fx2, fy2], radius=16, fill=CARD_PURPLE_BG, outline=CARD_PURPLE_BORDER, width=2)
    
    draw.ellipse([fx1+25, fy1+20, fx1+65, fy1+60], fill=PURPLE)
    draw.text((fx1+36, fy1+26), "🚀", font=font_h3, fill=BG_WHITE)
    draw.text((fx1+80, fy1+20), "Future Product Roadmap", font=font_h1, fill=NAVY_DARK)
    draw.text((fx1+80, fy1+50), "UPCOMING ENHANCEMENTS & SCALE", font=font_tiny_b, fill=PURPLE)

    draw.line([(fx1+25, fy1+75), (fx2-25, fy1+75)], fill=CARD_PURPLE_BORDER, width=1)

    future_items = [
        ("Native Mobile App (React Native)", "Cross-platform mobile applications for iOS & Android with push notifications & biometric lock."),
        ("OCR Receipt Scanner", "Auto-capture utility invoices & grocery bills using optical character recognition to auto-populate expenses."),
        ("Direct UPI Payment Gateway", "Integrated in-app payment gateway with auto-settlement, webhooks & instant digital receipts."),
        ("Predictive Rent Default Scoring", "Machine learning classification models analyzing payment history to predict collection risks."),
        ("Smart IoT Sub-Metering", "IoT hardware sensors measuring individual room electricity consumption for precise automated billing.")
    ]
    for fi, (ftitle, fdesc) in enumerate(future_items):
        fy = fy1 + 95 + fi * 102
        draw.ellipse([fx1+25, fy+6, fx1+33, fy+14], fill=PURPLE)
        draw.text((fx1+45, fy), ftitle, font=font_body_b, fill=NAVY_DARK)
        draw.text((fx1+45, fy+26), fdesc[:60], font=font_small, fill=SLATE_DARK)

    # Bottom Banner: Conclusion & Thank You
    bx1, by1, bx2, by2 = 70, 870, 1930, 1020
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=16, fill=NAVY_DARK)
    
    draw.text((bx1+45, by1+25), "KOSHFin — Smarter Property Search. Better Financial Control. Better Living.", font=font_h1, fill=MINT_GREEN)
    draw.text((bx1+45, by1+65), "Thank you for your valuable time and guidance. Open for Questions & Suggestions.", font=font_body, fill=BG_WHITE)

    draw.rounded_rectangle([bx2-280, by1+35, bx2-45, by1+85], radius=10, fill=MINT_GREEN)
    draw.text((bx2-255, by1+45), "Q & A SESSION", font=font_h2, fill=NAVY_DARK)

    out_p = os.path.join(slides_dir, 'deck_slide_12.png')
    im.save(out_p)
    return out_p


if __name__ == '__main__':
    p1 = render_slide_1()
    p2 = render_slide_2()
    p3 = render_slide_3()
    p4 = render_slide_4()
    p5 = render_slide_5()
    p6 = render_slide_6()
    p7 = render_slide_7()
    p8 = render_slide_8()
    p9 = render_slide_9()
    p10 = render_slide_10()
    p11 = render_slide_11()
    p12 = render_slide_12()
    print("All 12 slides successfully generated!")
