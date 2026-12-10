#!/usr/bin/env python3
"""Generate crisp 1280x720 high-CTR YouTube thumbnails from best QA stills."""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
EXPORTS = ROOT / "99-exports"
STILLS = EXPORTS / "qa_stills"
PUB = ROOT / "00-setup" / "engine" / "public"

EPISODE_THUMBS = [
    ("1962-arkhipov-b59", STILLS / "ArkhipovB59_16x9_f250.jpg", "VETOED WW3"),
    ("1971-nagarwala-heist", STILLS / "NagarwalaHeist_16x9_f650.jpg", "ONE PHONE CALL"),
    ("1941-agent-silver", STILLS / "AgentSilver_16x9_f500.jpg", "PAID BY 5"),
    ("1978-markov-umbrella", STILLS / "MarkovUmbrella_16x9_f600.jpg", "4 DAYS LEFT"),
    ("1943-operation-mincemeat", STILLS / "OperationMincemeat_16x9_f240.jpg", "FOOLED HITLER"),
    ("1995-purulia-arms-drop", STILLS / "PuruliaArmsDrop_16x9_f380.jpg", "RAINED AK-47s"),
    ("1971-operation-trident", PUB / "1971-operation-trident" / "04_burning_oil.jpg", "BURNED 7 DAYS"),
    ("1971-db-cooper", PUB / "1971-db-cooper" / "02_cooper_sketch.jpg", "$200K JUMP"),
    ("1911-mona-lisa-heist", PUB / "1911-mona-lisa-heist" / "01_mona_lisa.jpg", "STOLEN IN 2 MINS"),
    ("1983-petrov-doomsday", PUB / "1983-petrov-doomsday" / "03_icbm_launch.jpg", "5 FAKE NUKES"),
]


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "C:/Windows/Fonts/impact.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def make_thumb(slug: str, src: Path, stamp_text: str) -> Path:
    if not src.exists():
        raise FileNotFoundError(f"Missing still: {src}")

    img = Image.open(src).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(1.18)
    img = ImageEnhance.Color(img).enhance(1.12)

    # Dark vignette overlay for dramatic figure-ground contrast
    overlay = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    odraw = ImageDraw.Draw(overlay)
    for y in range(440, 720):
        alpha = int(195 * ((y - 440) / 280.0))
        odraw.line([(0, y), (1280, y)], fill=(12, 10, 8, alpha))
    odraw.rectangle([16, 16, 1264, 704], outline=(184, 38, 43, 210), width=6)

    composed = Image.alpha_composite(img.convert("RGBA"), overlay)
    draw = ImageDraw.Draw(composed)

    font = load_font(94)
    bbox = draw.textbbox((0, 0), stamp_text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    pad_x, pad_y = 34, 20
    box_w = tw + pad_x * 2
    box_h = th + pad_y * 2
    bx = (1280 - box_w) // 2
    by = 720 - box_h - 48

    # Crimson stamp badge + crisp cream text
    badge_layer = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(badge_layer)
    bdraw.rounded_rectangle([bx - 4, by - 4, bx + box_w + 4, by + box_h + 4], radius=12, fill=(10, 8, 6, 235))
    bdraw.rounded_rectangle([bx, by, bx + box_w, by + box_h], radius=10, fill=(195, 32, 38, 248), outline=(241, 233, 214, 240), width=4)
    bdraw.text((bx + pad_x, by + pad_y - 6), stamp_text, font=font, fill=(248, 243, 232, 255))

    final_img = Image.alpha_composite(composed, badge_layer).convert("RGB")
    out_dir = EXPORTS / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{slug}_thumb.jpg"
    final_img.save(out_path, format="JPEG", quality=92, optimize=True)
    return out_path


def main() -> None:
    for slug, src_path, stamp in EPISODE_THUMBS:
        out = make_thumb(slug, src_path, stamp)
        print(f"THUMB_OK: {out.name} ({round(out.stat().st_size / 1024, 1)} KB)")


if __name__ == "__main__":
    main()
