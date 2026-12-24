import os
import shutil
import fitz # PyMuPDF
import pptx
from pptx.util import Inches

base_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project\Frontend\KoshFin'
slides_dir = os.path.join(base_dir, 'extracted_slides')
parent_dir = r'c:\Users\singh\OneDrive\Documents\Kiet_MCA\SEM_03\Major Project'

slide_images = [
    os.path.join(slides_dir, f'deck_slide_{i:02d}.png') for i in range(1, 13)
]

slide_titles = [
    "Slide 1: Title Slide & Team Identification",
    "Slide 2: Project Overview, Problem Statement & Core Value",
    "Slide 3: Literature Survey & Comparative Analysis",
    "Slide 4: Project Objectives & Measurable Success Metrics",
    "Slide 5: Functional Scope & Role-Based Access Control (RBAC)",
    "Slide 6: Core System Modules & Live Feature Showcase",
    "Slide 7: KOSHFin AI Financial Advisor & Portfolio Intelligence",
    "Slide 8: 3-Tier System Architecture & Data Flow Pipeline",
    "Slide 9: Database Schema & Entity Relationship Model",
    "Slide 10: Technical Specifications & Requirements",
    "Slide 11: Project Timeline & Team Contribution Matrix",
    "Slide 12: Project Outcomes, Future Roadmap & Conclusion",
]

slide_notes = [
    """Slide 1: Title Slide & Team Identification
Project: KOSHFin — Unified Property & Financial Management Platform
Session: 2026–2027 (III Semester), MCA Department of Computer Applications, KIET Group of Institutions.
Team Members: Hemant Singh (Team Leader), Gaurav Gupta, Faisal Khan (Roll No. 202510116100093), Faisal Khan (Roll No. 202510116100094).
Under the supervision of: Mr. Vijay Kumar.""",

    """Slide 2: Project Overview, Problem Statement & Core Value
Addresses the acute problem of fragmented property and financial management.
Landlords struggle with disconnected manual registers, unverified tenants, and delayed rent collections. Students struggle to find verified PGs and messes.
KOSHFin provides a single unified digital platform linking property discovery, tenant onboarding, rent tracking, mess operations, and AI financial advisory.""",

    """Slide 3: Literature Survey & Comparative Analysis
Benchmarking existing commercial platforms (MagicBricks/99acres, Khatabook/Vyapar, NoBrokerHood/MyGate, Manual Excel) against KOSHFin.
Identifies a significant research and market gap: real estate portals only provide classifieds, and accounting apps only track retail cash. Neither unifies tenant lifecycle, bed occupancy, mess meals, and financial reporting. KOSHFin bridges this gap.""",

    """Slide 4: Project Objectives & Measurable Success Metrics
6 Core Objectives: Simplify Property Discovery, Digitize Tenant & Room Lifecycle, Automate Rent & Payment Tracking, Centralize Financial Records, Deliver AI Financial Insights, and Automate WhatsApp Communication.
Key Metrics: >90% on-time rent payment, 100% paperless record accuracy, sub-second load times, and high user satisfaction.""",

    """Slide 5: Functional Scope & Role-Based Workflows
Detailed breakdown of 3 user personas: Seeker / Tenant Portal, Property Owner Portal, and Mess & Food Operations.
Defines in-scope boundaries (Responsive web SPA, WhatsApp integration, live MongoDB analytics, role guards) and out-of-scope boundaries (Native app stores, core banking aggregators, judicial stamp duty).""",

    """Slide 6: Core System Modules & Live Feature Showcase
Comprehensive architectural breakdown of the 6 production modules built in KOSHFin:
1. Property Discovery Engine with Geolocation & Filters.
2. Room & Bed-Level Inventory Matrix.
3. Tenant Lifecycle Management with digital KYC.
4. Rent Tracking & Double-Entry Financial Ledgers.
5. Mess & Meal Management with weekly menus & 4-slot attendance.
6. Automated WhatsApp Notification Service & AI Advisor.""",

    """Slide 7: KOSHFin AI Financial Advisor & Portfolio Intelligence
Live spotlight on the innovative AI component querying MongoDB.
Provides real-time cash flow breakdown, room-level vacancy yield analysis, automated WhatsApp reminder generation with dynamic UPI links, and actionable utility cost-saving recommendations.""",

    """Slide 8: 3-Tier System Architecture & Data Flow Pipeline
Layered technical architecture:
Tier 1: Client Presentation Layer (React 18, Vite, Tailwind CSS, Lucide Icons).
Tier 2: Business Logic & API Layer (Node.js, Express.js REST APIs, JWT Auth, AI Engine).
Tier 3: Database & Cloud Persistence Layer (MongoDB Atlas NoSQL, Mongoose ODM).
External Integration: WhatsApp Business API, Geolocation API, Cloud Storage.
Complete 6-step DFD pipeline from client request to database persistence and instant UI update.""",

    """Slide 9: Database Schema & Entity Relationship Model
Detailed MongoDB document schemas with relational references (Mongoose ODM):
Users Collection (Auth, Roles), Properties Collection (Location, Amenities), Rooms & Beds Collection (Sharing, Rent, Occupancy), Tenants Collection (KYC, Lease, Deposit), Transactions & Invoices (Ledger), Mess Menus & Attendance (Weekly Meals).""",

    """Slide 10: Technical Specifications & Requirements
Hardware Specifications for Development/Server (Intel i5/Ryzen 5, 8GB-16GB RAM, SSD) and Client devices.
Software Stack: Full MERN Stack + Vite + Tailwind CSS + Lucide React + WhatsApp Business API + Git/GitHub + Postman + Vercel/Render Cloud. Security: JWT & Bcrypt.""",

    """Slide 11: Project Timeline & Team Contribution Matrix
Agile Scrum schedule from September 2026 to December 2026 across 4 Sprints.
Task allocation matrix clearly defining the specific architectural contributions of Hemant Singh (Lead), Gaurav Gupta, Faisal Khan (093), and Faisal Khan (094).""",

    """Slide 12: Project Outcomes, Future Scope & Conclusion
Summary of delivered outcomes: Functional web application, centralized property & finance engine, digital tenant onboarding, automated WhatsApp reminders, location discovery, AI analytics.
Academic Research Scope: Targeting paper publication in peer-reviewed journals & evaluating patent filing.
Future Roadmap: React Native mobile app, OCR receipt scanner, direct UPI payment gateway.
Thank you & Q&A session."""
]

# 1. CREATE 12-SLIDE POWERPOINT PRESENTATION (.PPTX)
prs = pptx.Presentation()
prs.slide_width = Inches(13.333) # 16:9 Widescreen
prs.slide_height = Inches(7.5)
blank_layout = prs.slide_layouts[6]

for i, (img_path, title, note) in enumerate(zip(slide_images, slide_titles, slide_notes)):
    slide = prs.slides.add_slide(blank_layout)
    slide.shapes.add_picture(img_path, Inches(0), Inches(0), width=Inches(13.333), height=Inches(7.5))
    
    # Speaker notes
    notes_slide = slide.notes_slide
    text_frame = notes_slide.notes_text_frame
    text_frame.text = f"{title}\n\n{note}"

pptx_dest1 = os.path.join(base_dir, 'KOSHFin_Synopsis_Presentation.pptx')
pptx_dest2 = os.path.join(parent_dir, 'KOSHFin_Synopsis_Presentation.pptx')
pptx_dest3 = os.path.join(parent_dir, 'Presentation1.pptx')

prs.save(pptx_dest1)
shutil.copy2(pptx_dest1, pptx_dest2)
shutil.copy2(pptx_dest1, pptx_dest3)
print(f"Saved 12-Slide PPTX to:\n  {pptx_dest1}\n  {pptx_dest2}\n  {pptx_dest3}")

# 2. CREATE 12-PAGE UNIFORM PDF (.PDF)
TARGET_W, TARGET_H = 1920, 1080
pdf_doc = fitz.open()
target_rect = fitz.Rect(0, 0, TARGET_W, TARGET_H)

for img_path in slide_images:
    page = pdf_doc.new_page(width=TARGET_W, height=TARGET_H)
    page.insert_image(target_rect, filename=img_path)

pdf_dest1 = os.path.join(base_dir, 'KOSHFin_Synopsis_Presentation.pdf')
pdf_dest2 = os.path.join(parent_dir, 'KOSHFin_Synopsis_Presentation.pdf')

pdf_doc.save(pdf_dest1, deflate=True, garbage=4)
shutil.copy2(pdf_dest1, pdf_dest2)
print(f"Saved 12-Page PDF to:\n  {pdf_dest1}\n  {pdf_dest2}")
print("12-Slide Presentation generation complete!")

