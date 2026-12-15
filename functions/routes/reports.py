import io
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response

from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

from auth import get_current_user
from database import db

router = APIRouter(prefix="/api", tags=["reports"])

# Theme Colors
BLACK = RGBColor(0, 0, 0)
DARK_RED = RGBColor(139, 0, 0)
RED = RGBColor(185, 28, 28)
WHITE = RGBColor(255, 255, 255)
LIGHT_GRAY = RGBColor(230, 230, 230)


def shade_cell(cell, hex_color):
    """Apply background color to a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), hex_color)
    tcPr.append(shd)


def set_heading_style(paragraph, text, size=16, color=DARK_RED):
    run = paragraph.add_run(text)
    run.bold = True
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.name = 'Calibri'


@router.get("/reports/{campaign_id}/word")
def campaign_report_word(campaign_id: str, user: dict = Depends(get_current_user)):
    camp = db.find_one("campaigns", {"id": campaign_id, "user_id": user["id"]})
    res = db.find_one("results", {"campaign_id": campaign_id})
    if not camp or not res:
        raise HTTPException(status_code=404, detail="Campaign not found.")

    r, cfg = res["result"], res["config"]

    doc = Document()

    # Page background / margins
    for section in doc.sections:
        section.top_margin = Inches(0.7)
        section.bottom_margin = Inches(0.7)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)

    # MAIN TITLE (Black & Red)
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_heading_style(title, "AI Sales & Marketing Budget Optimizer", size=22, color=BLACK)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = sub.add_run("Campaign Optimization Report")
    run.bold = True
    run.font.size = Pt(14)
    run.font.color.rgb = DARK_RED

    doc.add_paragraph()

    # 1. CAMPAIGN INFORMATION
    p = doc.add_paragraph()
    set_heading_style(p, "1. Campaign Information", size=14, color=DARK_RED)

    info_table = doc.add_table(rows=7, cols=2)
    info_table.style = 'Table Grid'
    info_table.alignment = WD_TABLE_ALIGNMENT.CENTER

    s = r.get("settings", {})
    info_rows = [
        ("Campaign Name", camp.get("name", "")),
        ("Campaign Type", camp.get("campaign_type", "")),
        ("Created At", camp.get("created_at", "")),
        ("Total Budget (PKR)", f"{camp.get('budget', 0):,.0f}"),
        ("Population Size", str(s.get("population_size", cfg.get("population_size", "")))),
        ("Generations", str(s.get("generations", cfg.get("generations", "")))),
        ("Mutation Rate", str(s.get("mutation_rate", cfg.get("mutation_rate", "")))),
    ]

    for i, (k, v) in enumerate(info_rows):
        c0, c1 = info_table.rows[i].cells
        shade_cell(c0, "8B0000")
        c0.text = ""
        run_k = c0.paragraphs[0].add_run(k)
        run_k.bold = True
        run_k.font.color.rgb = WHITE
        run_k.font.size = Pt(10)

        c1.text = ""
        run_v = c1.paragraphs[0].add_run(str(v))
        run_v.font.color.rgb = BLACK
        run_v.font.size = Pt(10)

    doc.add_paragraph()

    # 2. CHANNEL ALLOCATION TABLE
    p = doc.add_paragraph()
    set_heading_style(p, "2. Channel Allocation (AI vs Equal Split)", size=14, color=DARK_RED)

    headers = [
        "Channel", "ROI", "Min", "Max", "Saturation",
        "AI Spend", "Share %", "AI Sales",
        "Equal Spend", "Equal Sales", "Status"
    ]
    channels = r.get("channels", [])

    ch_table = doc.add_table(rows=1 + len(channels), cols=len(headers))
    ch_table.style = 'Table Grid'
    ch_table.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Header row
    for j, h in enumerate(headers):
        cell = ch_table.rows[0].cells[j]
        shade_cell(cell, "8B0000")
        cell.text = ""
        run = cell.paragraphs[0].add_run(h)
        run.bold = True
        run.font.color.rgb = WHITE
        run.font.size = Pt(8)

    # Channel rows
    for i, c in enumerate(channels):
        row_cells = ch_table.rows[i + 1].cells
        values = [
            c.get("label", ""),
            str(c.get("roi", "")),
            f"{c.get('minimum', 0):,.0f}",
            f"{c.get('maximum', 0):,.0f}",
            f"{c.get('saturation', 0):,.0f}",
            f"{c.get('spend', 0):,.0f}",
            f"{c.get('share_pct', 0):.1f}%",
            f"{c.get('sales', 0):,.0f}",
            f"{c.get('equal_spend', 0):,.0f}",
            f"{c.get('equal_sales', 0):,.0f}",
            c.get("status", "")
        ]
        for j, val in enumerate(values):
            cell = row_cells[j]
            if i % 2 == 1:
                shade_cell(cell, "F2F2F2")
            cell.text = ""
            run = cell.paragraphs[0].add_run(val)
            run.font.size = Pt(8)
            run.font.color.rgb = BLACK
            if j == 0:
                run.bold = True

    doc.add_paragraph()

    # 3. SUMMARY TABLE
    p = doc.add_paragraph()
    set_heading_style(p, "3. Summary Metrics", size=14, color=DARK_RED)

    imp = r.get("improvement", {})
    summary_rows = [
        ("Projected Sales - AI (PKR)", f"{r.get('projected_sales', 0):,.0f}"),
        ("Projected Sales - Equal Split (PKR)", f"{r.get('equal_allocation', {}).get('projected_sales', 0):,.0f}"),
        ("Overall ROI (AI)", f"{r.get('overall_roi', 0):.3f}"),
        ("Additional Sales from AI (PKR)", f"{imp.get('amount', 0):,.0f}"),
        ("Improvement %", f"{imp.get('percent', 0):.2f}%"),
    ]

    sum_table = doc.add_table(rows=len(summary_rows), cols=2)
    sum_table.style = 'Table Grid'
    sum_table.alignment = WD_TABLE_ALIGNMENT.CENTER

    for i, (k, v) in enumerate(summary_rows):
        c0, c1 = sum_table.rows[i].cells
        shade_cell(c0, "8B0000")
        c0.text = ""
        run_k = c0.paragraphs[0].add_run(k)
        run_k.bold = True
        run_k.font.color.rgb = WHITE
        run_k.font.size = Pt(10)

        c1.text = ""
        run_v = c1.paragraphs[0].add_run(str(v))
        run_v.font.color.rgb = BLACK
        run_v.font.size = Pt(10)

    doc.add_paragraph()

    # 4. AI INSIGHTS / THEORY
    p = doc.add_paragraph()
    set_heading_style(p, "4. AI Insights & Theory", size=14, color=DARK_RED)

    for ins in r.get("insights", []):
        ip = doc.add_paragraph()
        run_t = ip.add_run(f"{ins.get('title', '')}: ")
        run_t.bold = True
        run_t.font.color.rgb = RED
        run_t.font.size = Pt(10)

        run_x = ip.add_run(ins.get("text", ""))
        run_x.font.color.rgb = BLACK
        run_x.font.size = Pt(10)

    doc.add_paragraph()

    # 5. HOW THE GENETIC ALGORITHM WORKS (THEORY)
    p = doc.add_paragraph()
    set_heading_style(p, "5. How the Genetic Algorithm Works", size=14, color=DARK_RED)

    theory_points = [
        "Initial Population: The algorithm creates 50 random budget splits within the Min/Max limits.",
        "Fitness Function: Each split is scored using Sales = Spend x ROI / (1 + Spend / Saturation), modeling diminishing returns.",
        "Selection: Tournament selection picks the strongest budgets as parents.",
        "Crossover (BLX-alpha): Parent budgets are blended to produce new candidate splits.",
        "Mutation: Random tweaks (20% rate) keep the search diverse and prevent local optima.",
        "Elitism: The top 2 budgets are copied unchanged to the next generation.",
        "Feasibility Repair: Every candidate is rescaled so it adds up exactly to the total budget.",
        "Repeat for 100 generations, then return the highest-scoring budget split.",
    ]
    for t in theory_points:
        bp = doc.add_paragraph(style='List Bullet')
        run = bp.add_run(t)
        run.font.size = Pt(10)
        run.font.color.rgb = BLACK

    doc.add_paragraph()

    # 6. FITNESS CONVERGENCE TABLE
    p = doc.add_paragraph()
    set_heading_style(p, "6. Fitness Convergence (First & Last 5 Generations)", size=14, color=DARK_RED)

    history = r.get("fitness_history", [])
    if len(history) > 10:
        shown = history[:5] + history[-5:]
    else:
        shown = history

    fit_table = doc.add_table(rows=1 + len(shown), cols=3)
    fit_table.style = 'Table Grid'
    fit_table.alignment = WD_TABLE_ALIGNMENT.CENTER

    fit_headers = ["Generation", "Best Projected Sales", "Average Projected Sales"]
    for j, h in enumerate(fit_headers):
        cell = fit_table.rows[0].cells[j]
        shade_cell(cell, "8B0000")
        cell.text = ""
        run = cell.paragraphs[0].add_run(h)
        run.bold = True
        run.font.color.rgb = WHITE
        run.font.size = Pt(9)

    for i, h in enumerate(shown):
        row_cells = fit_table.rows[i + 1].cells
        vals = [
            str(h.get("generation", "")),
            f"{h.get('best', 0):,.0f}",
            f"{h.get('average', 0):,.0f}",
        ]
        for j, val in enumerate(vals):
            cell = row_cells[j]
            cell.text = ""
            run = cell.paragraphs[0].add_run(val)
            run.font.size = Pt(9)
            run.font.color.rgb = BLACK

    doc.add_paragraph()

    # DISCLAIMER FOOTER
    disc = doc.add_paragraph()
    run = disc.add_run(
        "Note: ROI and saturation values are calibrated demonstration parameters. "
        "Projected sales are model estimates, not guaranteed outcomes."
    )
    run.italic = True
    run.font.size = Pt(8)
    run.font.color.rgb = DARK_RED

    # Save to buffer
    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)

    safe = "".join(ch if ch.isalnum() else "_" for ch in camp.get("name", "campaign"))[:40] or "campaign"
    return Response(
        content=buf.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="report_{safe}.docx"'},
    )