import base64
import io
import json
import math
import os
import sys
import urllib.request
from PIL import Image, ImageDraw, ImageFont


def fetch_contributions(username: str, token: str | None) -> tuple[int, list[list[int]]]:
    query = """
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
              }
            }
          }
        }
      }
    }
    """
    payload = json.dumps({"query": query, "variables": {"login": username}}).encode("utf-8")
    headers = {"Content-Type": "application/json", "User-Agent": "skyline-generator"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request("https://api.github.com/graphql", data=payload, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    cal = data["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    total = cal["totalContributions"]
    grid = []
    for week in cal["weeks"]:
        col = [d["contributionCount"] for d in week["contributionDays"]]
        while len(col) < 7:
            col.append(0)
        grid.append(col[:7])
    return total, grid


def project(x: float, y: float, z: float, angle: float, pitch: float, cx: float, cy: float, scale: float) -> tuple[float, float, float]:
    ca, sa = math.cos(angle), math.sin(angle)
    cp, sp = math.cos(pitch), math.sin(pitch)
    # Rotate around Y axis
    rx = x * ca - z * sa
    rz = x * sa + z * ca
    # Tilt by pitch around X axis
    ry = y * cp - rz * sp
    depth = y * sp + rz * cp + 38.0
    factor = scale / max(depth, 5.0)
    return cx + rx * factor, cy - ry * factor, depth


def draw_quad(draw: ImageDraw.ImageDraw, pts: list[tuple[float, float, float]], fill: tuple[int, int, int], outline=None):
    poly = [(p[0], p[1]) for p in pts]
    draw.polygon(poly, fill=fill, outline=outline)


def render_skyline_gif(username: str, total: int, grid: list[list[int]], out_svg: str):
    W, H = 720, 340
    cx, cy = W / 2, H * 0.60
    scale = 480.0
    pitch = 0.42

    weeks = len(grid)
    max_c = max((max(col) for col in grid), default=1)
    max_c = max(max_c, 1)

    try:
        font_title = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 16)
        font_sub = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 13)
    except Exception:
        font_title = ImageFont.load_default()
        font_sub = ImageFont.load_default()

    frames = []
    n_frames = 36
    for f_idx in range(n_frames):
        # Smooth back-and-forth gentle rotation (-0.45 rad to +0.45 rad)
        t = f_idx / n_frames
        angle = 0.48 * math.sin(2 * math.pi * t) - 0.12

        im = Image.new("RGB", (W, H), (3, 13, 33))
        draw = ImageDraw.Draw(im)

        # Subtle horizon gradient
        for y in range(H):
            if y < H * 0.45:
                r, g, b = 3, 13, int(33 + 18 * (y / (H * 0.45)))
            else:
                u = (y - H * 0.45) / (H * 0.55)
                r = int(3 + 18 * u)
                g = int(13 + 8 * u)
                b = int(51 + 28 * u)
            draw.line([(0, y), (W, y)], fill=(r, g, b))

        # Perspective floor grid
        grid_y = -0.6
        for gx in range(-36, 37, 4):
            p1 = project(gx, grid_y, -24, angle, pitch, cx, cy, scale)
            p2 = project(gx, grid_y, 24, angle, pitch, cx, cy, scale)
            draw.line([(p1[0], p1[1]), (p2[0], p2[1])], fill=(28, 58, 120))
        for gz in range(-24, 25, 4):
            p1 = project(-36, grid_y, gz, angle, pitch, cx, cy, scale)
            p2 = project(36, grid_y, gz, angle, pitch, cx, cy, scale)
            draw.line([(p1[0], p1[1]), (p2[0], p2[1])], fill=(28, 58, 120))

        # Base plinth
        bx0, bx1 = -weeks * 0.28 - 0.8, weeks * 0.28 + 0.8
        bz0, bz1 = -7 * 0.28 - 0.8, 7 * 0.28 + 0.8
        by0, by1 = -0.6, 0.0
        plinth_faces = [
            ([(bx0, by1, bz0), (bx1, by1, bz0), (bx1, by1, bz1), (bx0, by1, bz1)], (45, 65, 105)),
            ([(bx0, by0, bz1), (bx1, by0, bz1), (bx1, by1, bz1), (bx0, by1, bz1)], (30, 48, 82)),
            ([(bx0, by0, bz0), (bx0, by0, bz1), (bx0, by1, bz1), (bx0, by1, bz0)], (22, 36, 65)),
            ([(bx1, by0, bz0), (bx1, by0, bz1), (bx1, by1, bz1), (bx1, by1, bz0)], (25, 40, 70)),
        ]
        for corners, col in plinth_faces:
            pts = [project(x, y, z, angle, pitch, cx, cy, scale) for x, y, z in corners]
            draw_quad(draw, pts, col, outline=(56, 189, 248))

        # Build 3D bars and painter-sort by depth
        bars = []
        cell = 0.54
        bw = 0.40
        for wi in range(weeks):
            for di in range(7):
                cnt = grid[wi][di]
                h = 0.12 + (cnt / max_c) * 6.5 if cnt > 0 else 0.05
                x_center = (wi - weeks / 2.0 + 0.5) * cell
                z_center = (di - 3.0) * cell
                p_center = project(x_center, h * 0.5, z_center, angle, pitch, cx, cy, scale)
                bars.append((p_center[2], x_center, z_center, h, cnt))

        bars.sort(key=lambda item: item[0], reverse=True)

        for _, xc, zc, h, cnt in bars:
            x0, x1 = xc - bw / 2, xc + bw / 2
            z0, z1 = zc - bw / 2, zc + bw / 2
            y0, y1 = 0.0, h

            if cnt == 0:
                c_top = (30, 45, 75)
                c_front = (20, 32, 56)
                c_side = (15, 24, 44)
            else:
                ratio = min(1.0, cnt / max_c)
                c_top = (int(56 + 140 * ratio), int(189 + 55 * ratio), 255)
                c_front = (int(30 + 70 * ratio), int(120 + 60 * ratio), int(220 + 35 * ratio))
                c_side = (int(20 + 50 * ratio), int(80 + 50 * ratio), int(175 + 40 * ratio))

            # Draw visible faces (top, front, and whichever side faces camera)
            top_pts = [project(x, y1, z, angle, pitch, cx, cy, scale) for x, z in [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]]
            front_pts = [project(x, y, z1, angle, pitch, cx, cy, scale) for x, y in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]]
            draw_quad(draw, front_pts, c_front)
            if angle >= 0:
                side_pts = [project(x0, y, z, angle, pitch, cx, cy, scale) for z, y in [(z0, y0), (z1, y0), (z1, y1), (z0, y1)]]
            else:
                side_pts = [project(x1, y, z, angle, pitch, cx, cy, scale) for z, y in [(z0, y0), (z1, y0), (z1, y1), (z0, y1)]]
            draw_quad(draw, side_pts, c_side)
            draw_quad(draw, top_pts, c_top)

        # Overlay header text
        draw.text((22, 16), f"@{username} · 3D Contribution Skyline", fill=(186, 230, 253), font=font_title)
        draw.text((22, 38), f"{total} contributions in the last year", fill=(125, 211, 252), font=font_sub)

        frames.append(im.convert("P", palette=Image.Palette.ADAPTIVE, colors=96))

    buf = io.BytesIO()
    frames[0].save(buf, format="GIF", save_all=True, append_images=frames[1:], duration=90, loop=0, optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="3D GitHub Skyline">
  <title>@{username} — 3D GitHub Skyline</title>
  <defs>
    <clipPath id="skyClip">
      <rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="14"/>
    </clipPath>
  </defs>
  <image href="data:image/gif;base64,{b64}" x="1" y="1" width="{W - 2}" height="{H - 2}" clip-path="url(#skyClip)"/>
  <rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="14" fill="none" stroke="#1E293B" stroke-width="1.5"/>
</svg>
'''
    with open(out_svg, "w") as f:
        f.write(svg)
    print(f"Generated {out_svg}: {len(svg) / 1024:.1f} KB (GIF {len(buf.getvalue()) / 1024:.1f} KB)")


if __name__ == "__main__":
    username = os.environ.get("GH_USER", "Akash-2615")
    token = os.environ.get("GITHUB_TOKEN")
    json_path = sys.argv[1] if len(sys.argv) > 1 else None
    if json_path and os.path.exists(json_path):
        with open(json_path) as f:
            data = json.load(f)
        cal = data["data"]["user"]["contributionsCollection"]["contributionCalendar"]
        total = cal["totalContributions"]
        grid = [[d["contributionCount"] for d in w["contributionDays"]][:7] for w in cal["weeks"]]
    else:
        total, grid = fetch_contributions(username, token)
    render_skyline_gif(username, total, grid, "github-skyline.svg")
