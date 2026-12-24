import os
import shutil
import fitz # PyMuPDF
import pptx
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

base_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project\Frontend\KoshFin'
slides_dir = os.path.join(base_dir, 'extracted_slides')
parent_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project'

slide_images = [
    os.path.join(slides_dir, 'slide_1.png'),
    os.path.join(slides_dir, 'slide_2.png'),
    os.path.join(slides_dir, 'slide_3.png'),
    os.path.join(slides_dir, 'slide_4_updated.png'),
    os.path.join(slides_dir, 'slide_5_methodology.png'),
    os.path.join(slides_dir, 'slide_6_requirements.png'),
    os.path.join(slides_dir, 'slide_7_timeline.png'),
    os.path.join(slides_dir, 'slide_8_outcome.png'),
]

slide_titles = [
    "Slide 1: Title Slide & Team Information",
    "Slide 2: Project Overview & Innovation",
    "Slide 3: Project Objectives & Success Metrics",
    "Slide 4: Project Scope & System Boundaries",
    "Slide 5: System Methodology & 3-Tier Architecture",
    "Slide 6: Hardware and Software Requirements",
    "Slide 7: Project Timeline & Gantt Chart",
    "Slide 8: Project Outcome & Deliverables",
]

slide_notes = [
    """KOSHFin — Unified Property & Financial Management Platform.
Session: 2026–2027 (III Semester), MCA Department of Computer Applications, KIET Group of Institutions.
Team Members: Hemant Singh (Leader), Gaurav Gupta, Faisal Khan (093), Faisal Khan (094).
Under the supervision of: Mr. Vijay Kumar.""",

    """Project Overview & Problem Statement:
Addresses fragmented management of rental properties and disconnected personal/portfolio finances.
Combines Property, Tenant, Rent, Mess, Expense, and AI Financial Analytics in one unified platform.""",

    """Project Objectives:
1. Simplify Property Discovery (PGs, rooms, messes, hostels with location filters).
2. Digitize Tenant & Room Management.
3. Automate Rent & Payment Tracking.
4. Centralize Financial Records (Income & Expenses).
5. Provide AI Financial Insights.
6. Enable Automated WhatsApp Reminders.
Success measured by >90% on-time collection, 100% paperless workflow, and sub-second dashboard performance.""",

    """Project Scope & System Boundaries:
Includes: Seeker Discovery, Owner Property/Room Management, Mess & Meal Attendance, AI Assistant & WhatsApp Automation.
Excluded: Native iOS/Android apps (responsive PWA instead), Core banking API aggregator, Legal court agreements, Deep-learning underwriting.""",

    """Development Methodology & Architecture:
Agile Scrum framework with 2-week iterative sprints (Sprint 1: Planning, Sprint 2: Frontend, Sprint 3: Backend APIs & Mess, Sprint 4: AI, WhatsApp & Deployment).
3-Tier Architecture: React 18 / Tailwind CSS (Presentation), Node.js / Express.js (Application Logic), MongoDB Atlas (Data Layer), WhatsApp & Geolocation external services.""",

    """Hardware and Software Requirements:
Hardware: Dev/Server (Intel i5/Ryzen 5, 8GB+ RAM, 256GB SSD), Client (Any device with modern browser & 2GB RAM).
Software Stack: React 18, Vite, Tailwind CSS, Lucide Icons, Node.js, Express.js, MongoDB Atlas, Mongoose, WhatsApp Business API, Git/GitHub, Vercel/Render.""",

    """Project Timeline & Gantt Chart:
Structured 4-month lifecycle from September 2026 to December 2026.
Phases: Planning (Sep), Design & Frontend (Oct), Development (Nov), Integration & Testing (Dec W1), Documentation & Final Presentation (Dec W2-W4).""",

    """Project Outcome & Deliverables:
1. Functional Web-Based KOSHFin Application.
2. Centralized Property & Financial Management Hub.
3. Digital Tenant & Rent Management.
4. Automated WhatsApp Rent Reminders.
5. Location-Based Property & Mess Discovery.
6. AI-Powered Financial Dashboards & Reports.
7. Future Scope: Research paper publication in peer-reviewed journals and patent filing."""
]

# 1. CREATE POWERPOINT PRESENTATION (.PPTX)
prs = pptx.Presentation()
prs.slide_width = Inches(13.333) # 16:9 Widescreen
prs.slide_height = Inches(7.5)
blank_layout = prs.slide_layouts[6] # Blank slide layout

for i, (img_path, title, note) in enumerate(zip(slide_images, slide_titles, slide_notes)):
    slide = prs.slides.add_slide(blank_layout)
    
    # Add slide background image (full bleed 13.333" x 7.5")
    slide.shapes.add_picture(img_path, Inches(0), Inches(0), width=Inches(13.333), height=Inches(7.5))
    
    # Add speaker notes
    notes_slide = slide.notes_slide
    text_frame = notes_slide.notes_text_frame
    text_frame.text = f"{title}\n\n{note}"

pptx_dest1 = os.path.join(base_dir, 'KOSHFin_Synopsis_Presentation.pptx')
pptx_dest2 = os.path.join(parent_dir, 'KOSHFin_Synopsis_Presentation.pptx')
pptx_dest3 = os.path.join(parent_dir, 'Presentation1.pptx')

prs.save(pptx_dest1)
shutil.copy2(pptx_dest1, pptx_dest2)
shutil.copy2(pptx_dest1, pptx_dest3)
print(f"Saved PPTX to:\n  {pptx_dest1}\n  {pptx_dest2}\n  {pptx_dest3}")

# 2. CREATE PDF PRESENTATION (.PDF) USING PYMUPDF
pdf_doc = fitz.open()

for img_path in slide_images:
    # 13.333 x 7.5 inches at 72 DPI is 960 x 540 points; at 150 DPI is 2000 x 1125 points
    img = fitz.open(img_path)
    rect = img[0].rect
    pdf_bytes = img.convert_to_pdf()
    img_pdf = fitz.open("pdf", pdf_bytes)
    page = pdf_doc.new_page(width=rect.width, height=rect.height)
    page.show_pdf_page(rect, img_pdf, 0)

pdf_dest1 = os.path.join(base_dir, 'KOSHFin_Synopsis_Presentation.pdf')
pdf_dest2 = os.path.join(parent_dir, 'KOSHFin_Synopsis_Presentation.pdf')

pdf_doc.save(pdf_dest1)
shutil.copy2(pdf_dest1, pdf_dest2)
print(f"Saved PDF to:\n  {pdf_dest1}\n  {pdf_dest2}")
print("Presentation compilation complete!")

