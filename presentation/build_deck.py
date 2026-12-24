from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

NAVY = RGBColor(11, 31, 58)
TEAL = RGBColor(13, 148, 136)
SLATE = RGBColor(51, 65, 85)
WHITE = RGBColor(255, 255, 255)
BG = RGBColor(248, 250, 252)

SLIDES = [
    ("CivicCare AI – Your City. Your Voice. Your Impact.",
     "An AI agent that transforms ordinary citizens from passive observers into active contributors to smarter, safer and cleaner communities.\n\nConfigured for Dubai, UAE · Open-Source (GPL-3.0)", True),
    ("The Civic Problem & Citizen Pain Points",
     "• Language barriers across diverse urban populations (Arabic, English, Hindi, Urdu, Malayalam, Filipino).\n• Unclear authority jurisdictions (Municipality vs. RTA vs. DEWA vs. Police).\n• Duplicate reports without community corroboration or transparent prioritization.", False),
    ("The CivicCare AI Solution",
     "• Multilingual voice & text reporting with instant RTL support for Arabic and Urdu.\n• Explainable computer vision & NLP triage.\n• Transparent referral guidance to verified Dubai official channels.\n• Provenance-aware community impact dashboard.", False),
    ("Five Differentiating Capabilities",
     "1. Multilingual AI & Voice (6 languages, auto-detect, RTL).\n2. Explainable Computer Vision (10 categories, confidence & honest limitations).\n3. Configurable 35/25/20/10/10 Priority Scoring & Duplicate Corroboration.\n4. Smart Service Routing (DM 800900, RTA 8009090, DEWA 991, Dubai Police).\n5. Community Impact Dashboard (Verified vs. Estimated vs. Demo Data).", False),
    ("Live Citizen Reporting Demonstration",
     "• Step 1: Upload photo (<= 8 MB) + type or speak in any of 6 languages.\n• Step 2: Review AI category, severity, confidence, and nearby duplicates (+1 corroborate).\n• Step 3: Pin location on OpenStreetMap, get Report ID & copyable official summary.", False),
    ("AI & Computer Vision Architecture",
     "• Orchestrated 7-agent pipeline returning structured JSON with confidence & reasoning.\n• External Python FastAPI + Hugging Face inference service (services/inference/).\n• Deterministic server-side fallbacks ensure zero crashes if external models are offline.\n• Never claims hidden structural damage or legal violations from photos alone.", False),
    ("Multilingual Accessibility & Inclusion",
     "• English, Arabic (RTL), Hindi, Urdu (RTL), Malayalam, Filipino.\n• Unicode font rendering (Inter, Noto Sans Arabic, Devanagari, Malayalam).\n• Large Text & High Contrast accessibility toggles in the navbar.\n• Review flags prevent silent mistranslation; original citizen text is always preserved.", False),
    ("Smart Routing & Integration Strategy",
     "• Dubai Municipality (800900 · dm.gov.ae): Waste, Drainage, Pollution, Trees.\n• Dubai RTA (8009090 · rta.ae): Road Potholes, Traffic Signs, Roadside Infrastructure.\n• DEWA (991 · dewa.gov.ae): Water Leakage, Streetlights.\n• Clear distinction between CivicCare AI referral guidance and official submission.", False),
    ("Community Impact Dashboard",
     "• Interactive OpenStreetMap + Leaflet map with cluster heatmap toggle.\n• Recharts analytics by category, priority, language, area, and monthly trends.\n• Strict separation of Verified Outcomes, Estimated Benefits, and Demonstration Data.\n• Average resolution time computed solely from valid timestamps.", False),
    ("Open-Source Technology & Scalability",
     "• Next.js App Router, TypeScript, Tailwind CSS, Zod, Recharts, Leaflet.\n• Supabase PostgreSQL (8 tables, Row Level Security, Private Storage).\n• City-agnostic Authority Directory adapts easily from Dubai to any global city.\n• GNU GPL-3.0 Open-Source License.", False),
    ("Business Model, Sustainability & Roadmap",
     "• Open-source core + optional managed municipal SaaS & integration support.\n• Phase 1: 6-language MVP & Dubai directory (Complete).\n• Phase 2: Authorized Open311 / government API integrations.\n• Phase 3: Multi-city deployments & community micro-action recognition.", False),
    ("Vision, Measurable Outcomes & Closing Pitch",
     "\"CivicCare AI doesn't just help citizens report problems. It helps communities understand, prioritize and measure the changes that make their cities better.\"\n\nThank you!", True),
]

blank_layout = prs.slide_layouts[6]
for idx, (title, body, dark) in enumerate(SLIDES, start=1):
    slide = prs.slides.add_slide(blank_layout)
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = NAVY if dark else BG

    tbox = slide.shapes.add_textbox(Inches(0.9), Inches(0.8), Inches(11.5), Inches(1.4))
    tf = tbox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(34 if dark else 28)
    p.font.bold = True
    p.font.color.rgb = WHITE if dark else NAVY

    bbox = slide.shapes.add_textbox(Inches(0.9), Inches(2.3), Inches(11.5), Inches(4.3))
    bf = bbox.text_frame
    bf.word_wrap = True
    bp = bf.paragraphs[0]
    bp.text = body
    bp.font.size = Pt(18)
    bp.font.color.rgb = WHITE if dark else SLATE

    fbox = slide.shapes.add_textbox(Inches(0.9), Inches(6.8), Inches(11.5), Inches(0.4))
    ff = fbox.text_frame
    fp = ff.paragraphs[0]
    fp.text = f"CivicCare AI · Slide {idx} / 12"
    fp.font.size = Pt(11)
    fp.font.color.rgb = TEAL

prs.save("presentation/CivicCare_AI_Pitch.pptx")
print("Generated presentation/CivicCare_AI_Pitch.pptx")
