#!/usr/bin/env python3
"""Generate animated SVG assets for Akash-2615 GitHub profile README (stdlib only)."""

from __future__ import annotations

import html
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

FONT = "'Times New Roman',Times,Georgia,serif"
REDUCED_MOTION_CSS = "@media (prefers-reduced-motion: reduce){ *{animation:none!important} }"

PALETTE = {
    "bg": "#0d1117",
    "card": "#111827",
    "border": "#1f2a3a",
    "cyan": "#4fc3f7",
    "purple": "#7c3aed",
    "green": "#10b981",
    "amber": "#f59e0b",
    "text": "#e6edf3",
    "muted": "#8b949e",
}


CYCLE15_CSS = (
    "@keyframes cycle15{"
    "0%,100%{filter:hue-rotate(0deg)}"
    "6.67%{filter:hue-rotate(24deg)}"
    "13.33%{filter:hue-rotate(48deg)}"
    "20%{filter:hue-rotate(72deg)}"
    "26.67%{filter:hue-rotate(96deg)}"
    "33.33%{filter:hue-rotate(120deg)}"
    "40%{filter:hue-rotate(144deg)}"
    "46.67%{filter:hue-rotate(168deg)}"
    "53.33%{filter:hue-rotate(192deg)}"
    "60%{filter:hue-rotate(216deg)}"
    "66.67%{filter:hue-rotate(240deg)}"
    "73.33%{filter:hue-rotate(264deg)}"
    "80%{filter:hue-rotate(288deg)}"
    "86.67%{filter:hue-rotate(312deg)}"
    "93.33%{filter:hue-rotate(336deg)}}"
    "svg{animation:cycle15 24s linear infinite}"
)


def write_svg(name: str, content: str) -> None:
    if name in {"divider.svg", "status.svg", "stats-strip.svg", "stack-marquee.svg"}:
        return
    if "<style>" in content:
        content = content.replace("<style>", f"<style>\n    {CYCLE15_CSS}", 1)
    path = ASSETS_DIR / name
    path.write_text(content.strip() + "\n", encoding="utf-8")


def build_divider() -> None:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="12" viewBox="0 0 900 12" role="img" aria-label="Section divider">
  <style>
    {REDUCED_MOTION_CSS}
  </style>
  <defs>
    <linearGradient id="divGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="{PALETTE['bg']}" stop-opacity="0"/>
      <stop offset="20%" stop-color="{PALETTE['cyan']}" stop-opacity="0.55">
        <animate attributeName="offset" values="0.05;0.45;0.05" dur="4s" repeatCount="indefinite"/>
      </stop>
      <stop offset="50%" stop-color="{PALETTE['purple']}" stop-opacity="0.9">
        <animate attributeName="offset" values="0.25;0.75;0.25" dur="4s" repeatCount="indefinite"/>
      </stop>
      <stop offset="80%" stop-color="{PALETTE['cyan']}" stop-opacity="0.55">
        <animate attributeName="offset" values="0.55;0.95;0.55" dur="4s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="{PALETTE['bg']}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="20" y="5" width="860" height="2" rx="1" fill="url(#divGrad)"/>
</svg>'''
    write_svg("divider.svg", svg)


def build_status() -> None:
    lines = [
        "Student &amp; Graduate Intern @ Caterpillar Inc. (Bengaluru)",
        "Building Agentic AI · Multi-Agent Debate · RAG &amp; Physics-ML",
        "Open to internships, research opportunities &amp; collaborations",
    ]
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="48" viewBox="0 0 900 48" role="img" aria-label="Current status ticker">
  <style>
    text {{ font-family: {FONT}; font-size: 13.5px; fill: {PALETTE['text']}; }}
    .lbl {{ fill: {PALETTE['cyan']}; font-weight: 700; font-size: 12px; letter-spacing: 0.08em; }}
    .dot {{ animation: pulse 2.4s ease-in-out infinite; transform-origin: 28px 24px; }}
    .l1 {{ animation: tick1 9s ease-in-out infinite; }}
    .l2 {{ animation: tick2 9s ease-in-out infinite; }}
    .l3 {{ animation: tick3 9s ease-in-out infinite; }}
    @keyframes pulse {{ 0%,100% {{ opacity: 1; transform: scale(1); }} 50% {{ opacity: 0.45; transform: scale(0.82); }} }}
    @keyframes tick1 {{ 0%,28% {{ opacity: 1; }} 33%,95% {{ opacity: 0; }} 100% {{ opacity: 1; }} }}
    @keyframes tick2 {{ 0%,30% {{ opacity: 0; }} 35%,61% {{ opacity: 1; }} 66%,100% {{ opacity: 0; }} }}
    @keyframes tick3 {{ 0%,63% {{ opacity: 0; }} 68%,94% {{ opacity: 1; }} 99%,100% {{ opacity: 0; }} }}
    {REDUCED_MOTION_CSS}
  </style>
  <rect x="1" y="1" width="898" height="46" rx="10" fill="{PALETTE['card']}" stroke="{PALETTE['border']}" stroke-width="1.2"/>
  <circle cx="28" cy="24" r="7" fill="{PALETTE['green']}" fill-opacity="0.2"/>
  <circle class="dot" cx="28" cy="24" r="4" fill="{PALETTE['green']}"/>
  <text class="lbl" x="46" y="28">NOW</text>
  <line x1="84" y1="14" x2="84" y2="34" stroke="{PALETTE['border']}" stroke-width="1"/>
  <text class="l1" x="100" y="29">{lines[0]}</text>
  <text class="l2" x="100" y="29" opacity="0">{lines[1]}</text>
  <text class="l3" x="100" y="29" opacity="0">{lines[2]}</text>
</svg>'''
    write_svg("status.svg", svg)


def build_stats_strip() -> None:
    tiles = [
        ("18", "Projects", PALETTE["cyan"]),
        ("4", "Research Papers", PALETTE["purple"]),
        ("21", "Case Studies", PALETTE["green"]),
        ("2", "Lit Reviews", PALETTE["amber"]),
        ("4", "Internship Orgs", PALETTE["cyan"]),
        ("3", "Achievements", PALETTE["purple"]),
    ]
    w, h = 900, 94
    tile_w = 138
    gap = 12
    x0 = (w - (len(tiles) * tile_w + (len(tiles) - 1) * gap)) // 2

    items = []
    for idx, (num, label, accent) in enumerate(tiles):
        x = x0 + idx * (tile_w + gap)
        delay = f"{idx * 0.14:.2f}s"
        items.append(f'''  <g class="tile" style="animation-delay:{delay}">
    <rect x="{x}" y="8" width="{tile_w}" height="78" rx="10" fill="{PALETTE['card']}" stroke="{PALETTE['border']}" stroke-width="1.2"/>
    <rect x="{x + 16}" y="8" width="{tile_w - 32}" height="2.5" rx="1" fill="{accent}"/>
    <text x="{x + tile_w // 2}" y="46" text-anchor="middle" font-size="24" font-weight="700" fill="{PALETTE['text']}">{num}</text>
    <text x="{x + tile_w // 2}" y="69" text-anchor="middle" font-size="11" fill="{PALETTE['muted']}">{html.escape(label)}</text>
  </g>''')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="At a glance metrics: 18 Projects, 4 Research Papers, 21 Case Studies, 2 Lit Reviews, 4 Internship Orgs, 3 Achievements">
  <style>
    text {{ font-family: {FONT}; }}
    .tile {{ opacity: 0; animation: fadeUp 0.7s ease-out forwards; }}
    @keyframes fadeUp {{ from {{ opacity: 0; transform: translateY(8px); }} to {{ opacity: 1; transform: translateY(0); }} }}
    {REDUCED_MOTION_CSS}
    @media (prefers-reduced-motion: reduce) {{ .tile {{ opacity: 1 !important; transform: none !important; }} }}
  </style>
{chr(10).join(items)}
</svg>'''
    write_svg("stats-strip.svg", svg)


def build_stack_marquee() -> None:
    tags = [
        "Python", "PyTorch", "LangGraph", "LangChain", "MCP", "Claude", "OpenAI",
        "Gemini", "FastAPI", "Qdrant", "ChromaDB", "YOLOv8", "SHAP", "Docker",
        "Kubernetes", "AWS Bedrock", "PostgreSQL", "React", "TypeScript", "PySpark",
    ]
    pill_x = 0
    pills = []
    for t in tags:
        tw = max(72, len(t) * 8 + 26)
        pills.append(
            f'<rect x="{pill_x}" y="8" width="{tw}" height="28" rx="6" fill="{PALETTE["card"]}" stroke="{PALETTE["border"]}" stroke-width="1"/>'
            f'<circle cx="{pill_x + 12}" cy="22" r="2.5" fill="{PALETTE["cyan"]}"/>'
            f'<text x="{pill_x + 21}" y="26" font-size="11.5" fill="{PALETTE["text"]}">{html.escape(t)}</text>'
        )
        pill_x += tw + 10
    strip_w = pill_x
    track = "".join(pills)

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="44" viewBox="0 0 900 44" role="img" aria-label="Core technology stack marquee">
  <style>
    text {{ font-family: {FONT}; }}
    .marquee {{ animation: scroll 28s linear infinite; }}
    @keyframes scroll {{ 0% {{ transform: translateX(0); }} 100% {{ transform: translateX(-{strip_w}px); }} }}
    {REDUCED_MOTION_CSS}
  </style>
  <defs>
    <clipPath id="mqClip"><rect x="0" y="0" width="900" height="44" rx="8"/></clipPath>
    <linearGradient id="fadeEdge" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="{PALETTE['bg']}" stop-opacity="1"/>
      <stop offset="6%" stop-color="{PALETTE['bg']}" stop-opacity="0"/>
      <stop offset="94%" stop-color="{PALETTE['bg']}" stop-opacity="0"/>
      <stop offset="100%" stop-color="{PALETTE['bg']}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#mqClip)">
    <g class="marquee">
      <g>{track}</g>
      <g transform="translate({strip_w}, 0)">{track}</g>
    </g>
    <rect x="0" y="0" width="900" height="44" fill="url(#fadeEdge)"/>
  </g>
</svg>'''
    write_svg("stack-marquee.svg", svg)


def build_timeline() -> None:
    entries = [
        ("CATERPILLAR INC.", "Student & Graduate Intern", "Jan 2027 – Present", "Bengaluru, India", PALETTE["green"]),
        ("NETIX.AI", "Machine Learning Engineer Intern", "Jun 2025 – Dec 2025", "Coimbatore, India", PALETTE["cyan"]),
        ("PLASMID INNOVATION LTD.", "Machine Learning Intern", "Mar 2025 – May 2025", "Remote", PALETTE["purple"]),
        ("NOVITECH R&D PRIVATE LIMITED", "ML, AI & Data Analytics Intern", "Dec 2024 – Apr 2025", "Remote", PALETTE["amber"]),
    ]
    w, h = 900, 268
    nodes = []
    for i, (org, role, dates, loc, col) in enumerate(entries):
        y = 40 + i * 62
        delay = f"{i * 0.25:.2f}s"
        nodes.append(f'''  <g class="node" style="animation-delay:{delay}">
    <circle cx="48" cy="{y}" r="10" fill="{col}" fill-opacity="0.18"/>
    <circle cx="48" cy="{y}" r="5" fill="{col}"/>
    <rect x="78" y="{y - 22}" width="798" height="46" rx="8" fill="{PALETTE['card']}" stroke="{PALETTE['border']}" stroke-width="1"/>
    <text x="96" y="{y - 2}" font-size="13" font-weight="700" fill="{PALETTE['text']}">{html.escape(org)}</text>
    <text x="96" y="{y + 15}" font-size="11.5" fill="{PALETTE['muted']}">{html.escape(role)}</text>
    <text x="858" y="{y - 2}" text-anchor="end" font-size="11.5" fill="{col}">{html.escape(dates)}</text>
    <text x="858" y="{y + 15}" text-anchor="end" font-size="11" fill="{PALETTE['muted']}">{html.escape(loc)}</text>
  </g>''')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="Experience timeline: Caterpillar, NETIX.AI, Plasmid, Novitech">
  <style>
    text {{ font-family: {FONT}; }}
    .stem {{ stroke-dasharray: 200; stroke-dashoffset: 200; animation: draw 1.6s ease-out forwards; }}
    .node {{ opacity: 0; animation: pop 0.6s ease-out forwards; }}
    @keyframes draw {{ to {{ stroke-dashoffset: 0; }} }}
    @keyframes pop {{ from {{ opacity: 0; transform: translateX(-6px); }} to {{ opacity: 1; transform: translateX(0); }} }}
    {REDUCED_MOTION_CSS}
    @media (prefers-reduced-motion: reduce) {{ .stem {{ stroke-dashoffset: 0 !important; }} .node {{ opacity: 1 !important; transform: none !important; }} }}
  </style>
  <rect x="1" y="1" width="{w - 2}" height="{h - 2}" rx="12" fill="{PALETTE['bg']}" stroke="{PALETTE['border']}" stroke-width="1.2"/>
  <line class="stem" x1="48" y1="40" x2="48" y2="226" stroke="{PALETTE['cyan']}" stroke-width="2" stroke-opacity="0.6"/>
{chr(10).join(nodes)}
</svg>'''
    write_svg("timeline.svg", svg)


def build_pipeline(slug: str, steps: list[str], accent: str = PALETTE["cyan"]) -> None:
    w, h = 840, 56
    n = len(steps)
    gap = 18
    total_gap = (n - 1) * gap
    pad_x = 12
    avail_w = w - 2 * pad_x - total_gap
    # Proportional widths with a minimum
    raw_lens = [max(len(s), 6) for s in steps]
    sum_lens = sum(raw_lens)
    widths = [max(58, int(avail_w * (l / sum_lens))) for l in raw_lens]
    # Adjust last box to fit exact width
    diff = avail_w - sum(widths)
    widths[-1] += diff

    elems = []
    cx = pad_x
    for idx, (label, bw) in enumerate(zip(steps, widths)):
        elems.append(
            f'  <rect x="{cx}" y="12" width="{bw}" height="32" rx="6" fill="{PALETTE["card"]}" stroke="{PALETTE["border"]}" stroke-width="1.2"/>'
            f'<text x="{cx + bw / 2:.1f}" y="32" text-anchor="middle" font-size="10.5" fill="{PALETTE["text"]}">{html.escape(label)}</text>'
        )
        if idx < n - 1:
            ax1 = cx + bw + 2
            ax2 = cx + bw + gap - 2
            elems.append(
                f'  <line class="flow" x1="{ax1}" y1="28" x2="{ax2}" y2="28" stroke="{accent}" stroke-width="1.8" stroke-dasharray="4 4"/>'
            )
        cx += bw + gap

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="Pipeline: {html.escape(' to '.join(steps))}">
  <style>
    text {{ font-family: {FONT}; }}
    .flow {{ animation: march 2.2s linear infinite; }}
    @keyframes march {{ to {{ stroke-dashoffset: -16; }} }}
    {REDUCED_MOTION_CSS}
  </style>
{chr(10).join(elems)}
</svg>'''
    write_svg(f"pipeline-{slug}.svg", svg)


def build_footer() -> None:
    msg = "Thanks for visiting  ·  Let's build something intelligent"
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="40" viewBox="0 0 900 40" role="img" aria-label="{html.escape(msg)}">
  <style>
    text {{ font-family: {FONT}; font-size: 13.5px; font-weight: 600; }}
    {REDUCED_MOTION_CSS}
  </style>
  <defs>
    <linearGradient id="footShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="{PALETTE['muted']}"/>
      <stop offset="45%" stop-color="{PALETTE['cyan']}">
        <animate attributeName="offset" values="0.1;0.8;0.1" dur="4.5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="55%" stop-color="{PALETTE['text']}">
        <animate attributeName="offset" values="0.2;0.9;0.2" dur="4.5s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="{PALETTE['muted']}"/>
    </linearGradient>
  </defs>
  <text x="450" y="25" text-anchor="middle" fill="url(#footShimmer)">{html.escape(msg)}</text>
</svg>'''
    write_svg("footer.svg", svg)


def main() -> None:
    build_divider()
    build_status()
    build_stats_strip()
    build_stack_marquee()
    build_timeline()
    build_footer()

    pipelines = [
        ("architectai", ["Parallel Proposals", "Devil's Critique", "Cost/Carbon", "Revisions", "Cross-Voting", "Synthesis", "PDF/DOCX"], PALETTE["purple"]),
        ("vyron", ["Video/RTSP", "YOLOv8-face", "ByteTrack-lite", "ArcFace 512-d", "2-Step Re-ID", "Visit Ledger"], PALETTE["cyan"]),
        ("sentinex", ["42-Sensor Stream", "Physics Features", "RF+XGB+NN", "SHAP Score", "Digital Twin"], PALETTE["amber"]),
        ("forensic", ["SEC Filings", "OCR Router", "Dual-Lane Embed", "Qdrant", "Cohere Rerank", "Anomaly Report"], PALETTE["cyan"]),
        ("6g-sagin", ["LEO/HAP/Ground", "CNN-Transformer", "MAML", "SAC + PSO/JPTA", "WebGL Twin"], PALETTE["purple"]),
        ("5g-oran", ["3 BS / 6 Slices", "SAC xApps 10ms", "Attention FedAvg", "SHAP", "Three.js Twin"], PALETTE["cyan"]),
        ("got", ["Prompt", "Thought DAG", "Score & Prune", "Multi-Parent Merge", "SSE", "React Flow"], PALETTE["purple"]),
        ("nebula", ["Gmail + Pub/Sub", "Prisma Sync", "Tool-Calling LLM", "Draft/Search", "Human Confirm", "Send"], PALETTE["cyan"]),
        ("secure-rag", ["Query", "ChromaDB", "XML Escaping", "LLM Proposal", "Policy Guard", "Audit Log"], PALETTE["green"]),
        ("cineguard", ["Camera", "YOLOv8 Pose", "Temporal Rule", "MJPEG + WS", "Dashboard"], PALETTE["cyan"]),
        ("lnn", ["Telemetry", "Liquid ODE", "30-min Predictor", "Simulator"], PALETTE["purple"]),
        ("diffpool", ["Graph (A,X)", "GNN Embed+Pool", "Coarsened Graph", "Stacked Pool", "Readout", "Classify"], PALETTE["cyan"]),
    ]
    for slug, steps, accent in pipelines:
        build_pipeline(slug, steps, accent)

    print(f"Generated {len(list(ASSETS_DIR.glob('*.svg')))} SVG assets in {ASSETS_DIR}")


if __name__ == "__main__":
    main()
