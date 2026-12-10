#!/usr/bin/env python3
"""Batch builder for 4 monetization-safe, Kokoro-voiced 9:16 viral documentary Shorts."""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TOOLS = ROOT / "00-setup" / "tools"
ENGINE = ROOT / "00-setup" / "engine"
PUB = ENGINE / "public"
VIDEOS = ROOT / "02-videos"
EXPORTS = ROOT / "99-exports"

sys.path.insert(0, str(TOOLS))
import win_pipeline  # noqa: E402

EPISODES = [
    {
        "slug": "1971-operation-trident",
        "comp": "OperationTrident",
        "voice": "dossier_thriller",
        "map_geo": "world_1960.geojson",
        "map_cfg": {"lon": 67.0, "lat": 24.8, "w_deg": 28.0, "highlights": ["IND", "PAK"]},
        "images": [
            ("01_karachi_port.jpg", ["Port of Karachi", "Karachi harbor"]),
            ("02_missile_boat.jpg", ["Osa class missile boat", "Soviet missile boat"]),
            ("03_vikrant_carrier.jpg", ["INS Vikrant", "aircraft carrier sea"]),
            ("04_burning_oil.jpg", ["oil tank fire smoke", "refinery fire"]),
            ("05_indian_navy.jpg", ["Indian Navy warship", "naval destroyer sea"]),
        ],
        "script": (
            "Three tiny missile boats sailed toward one of the heaviest guarded harbors in Asia, speaking only Russian on the radio. "
            "[VOICE:dossier_uk] December fourth, nineteen seventy one. Operation Trident. "
            "While massive warships waited far offshore, three fast attack boats slipped past enemy radar into Karachi harbor. "
            "[VOICE:dossier_thriller] At ten forty PM, their Styx missiles locked onto the coastal oil tanks. "
            "Within minutes, the fuel depot erupted into a fireball visible sixty kilometers out at sea, burning for seven straight days. "
            "Every single Indian boat returned home with zero casualties. "
            "Was this the boldest naval raid of the twentieth century? Subscribe and follow for tomorrow's file."
        ),
        "spoken_overrides": {"Trident": "trident", "Karachi": "karachi", "Styx": "sticks"},
        "stamps": [("OPERATION", "TRIDENT"), ("BURNED", "7 DAYS")],
    },
    {
        "slug": "1971-db-cooper",
        "comp": "DbCooper",
        "voice": "dossier_adam",
        "map_geo": "world_1960.geojson",
        "map_cfg": {"lon": -122.5, "lat": 46.2, "w_deg": 22.0, "highlights": ["USA"]},
        "images": [
            ("01_boeing_727.jpg", ["Northwest Orient Boeing 727", "Boeing 727 airliner"]),
            ("02_cooper_sketch.jpg", ["D. B. Cooper FBI", "FBI suspect sketch"]),
            ("03_cash_bills.jpg", ["20 dollar bill", "US currency stack"]),
            ("04_pacific_nw.jpg", ["Cascade Range forest aerial", "Pacific Northwest pine forest"]),
            ("05_parachute.jpg", ["military parachute", "parachutist sky"]),
        ],
        "script": (
            "A quiet man in a black suit handed a flight attendant a note, asked for two hundred thousand dollars, and vanished into a freezing storm at ten thousand feet. "
            "[VOICE:dossier_uk] November twenty fourth, nineteen seventy one. Flight three zero five. "
            "He waited until the Boeing seven twenty seven took off into darkness between Seattle and Reno. "
            "[VOICE:dossier_adam] Then he lowered the rear airstair and stepped out into subzero wind carrying twenty one pounds of cash. "
            "Nine years later, a young boy digging along the Columbia River found five thousand eight hundred dollars of his rotting ransom buried in mud. "
            "Did he survive the jump, or did the forest keep his secret forever? Follow and subscribe for more unsolved files."
        ),
        "spoken_overrides": {"Boeing": "boeing", "Reno": "reno", "airstair": "air stair", "subzero": "sub zero"},
        "stamps": [("FLIGHT", "305"), ("VANISHED", "$200K")],
    },
    {
        "slug": "1911-mona-lisa-heist",
        "comp": "MonaLisaHeist",
        "voice": "dossier_uk",
        "map_geo": "world_1914.geojson",
        "map_cfg": {"lon": 5.5, "lat": 46.0, "w_deg": 24.0, "highlights": ["FRA", "ITA"]},
        "images": [
            ("01_mona_lisa.jpg", ["Mona Lisa Leonardo da Vinci", "La Joconde Louvre"]),
            ("02_louvre_1911.jpg", ["Palais du Louvre Paris", "Louvre museum facade"]),
            ("03_peruggia.jpg", ["Vincenzo Peruggia", "mugshot 1911 Paris"]),
            ("04_empty_wall.jpg", ["Salon Carre Louvre", "museum gallery interior"]),
            ("05_newspaper.jpg", ["Le Petit Parisien", "vintage French newspaper"]),
        ],
        "script": (
            "Before nineteen eleven, almost nobody outside the art world cared about the Mona Lisa. Then one handyman hid in a museum closet overnight and walked out with it under his white coat. "
            "[VOICE:dossier_adam] August twenty first, nineteen eleven. The Louvre, Paris. "
            "Guards noticed the empty hooks on the wall, yet thought the painting was simply being photographed. "
            "[VOICE:dossier_uk] For twenty eight hours, nobody even sounded the alarm. "
            "Front pages across the globe turned the missing portrait into the most famous painting on Earth while it sat inside a wooden trunk in a Paris apartment for two years. "
            "Did theft accidentally create a priceless icon? Subscribe and follow for daily true stories."
        ),
        "spoken_overrides": {"Mona": "moan ah", "Louvre": "lou"},
        "stamps": [("STOLEN", "IN 2 MINS"), ("MISSING", "28 HOURS")],
    },
    {
        "slug": "1983-petrov-doomsday",
        "comp": "PetrovDoomsday",
        "voice": "dossier_thriller",
        "map_geo": "world_1960.geojson",
        "map_cfg": {"lon": 37.6, "lat": 55.7, "w_deg": 32.0, "highlights": ["SUN", "USA"]},
        "images": [
            ("01_petrov.jpg", ["Stanislav Petrov", "Soviet officer portrait"]),
            ("02_radar_bunker.jpg", ["NORAD Cheyenne Mountain", "radar control room"]),
            ("03_icbm_launch.jpg", ["Minuteman missile launch", "ICBM rocket launch"]),
            ("04_moscow_1983.jpg", ["Moscow Kremlin", "Red Square Moscow"]),
            ("05_satellite.jpg", ["military satellite earth", "early warning satellite"]),
        ],
        "script": (
            "At midnight inside a secret Moscow bunker, sirens screamed that five American nuclear missiles were flying straight toward Soviet cities. "
            "[VOICE:dossier_uk] September twenty sixth, nineteen eighty three. Lieutenant Colonel Stanislav Petrov. "
            "Protocol ordered him to report an immediate attack, which would have triggered a full nuclear retaliation within minutes. "
            "[VOICE:dossier_thriller] Yet ground radar showed zero incoming warheads, and Petrov trusted his gut over the computer screen. "
            "He logged the alert as a false alarm caused by sunlight bouncing off high altitude clouds above Montana. "
            "Would you have bet every human life on a hunch? Subscribe and follow for more declassified files."
        ),
        "spoken_overrides": {"Stanislav": "stan is love", "Petrov": "pet off"},
        "stamps": [("5 NUKES", "DETECTED"), ("FALSE", "ALARM")],
    },
]


def setup_assets() -> None:
    for ep in EPISODES:
        slug = ep["slug"]
        pub = PUB / slug
        vid = VIDEOS / slug
        vo_dir = vid / "vo"
        in_dir = vid / "in"
        for d in (pub, vid, vo_dir, in_dir):
            d.mkdir(parents=True, exist_ok=True)

        credits = [f"=== {slug} — Verified Wikimedia Commons Attribution ==="]
        for fname, queries in ep["images"]:
            dst = pub / fname
            if dst.exists() and dst.stat().st_size > 10000:
                credits.append(f"{fname} | cached")
                continue
            ok = False
            for q in queries:
                try:
                    meta = win_pipeline.fetch_wikimedia(q, dst, min_width=600)
                    credits.append(f"{fname} | {meta['license']} | {meta['author']} | {meta['url']}")
                    print(f"[MEDIA OK] {slug}/{fname} ({meta['license']})", flush=True)
                    ok = True
                    break
                except Exception as exc:
                    print(f"[MEDIA RETRY] {slug}/{fname} query='{q}': {exc}", flush=True)
            if not ok:
                raise RuntimeError(f"Could not fetch verified image for {slug}/{fname}")

        (vid / f"{slug}-credits.txt").write_text("\n".join(credits) + "\n", encoding="utf-8")
        (EXPORTS / slug).mkdir(parents=True, exist_ok=True)
        shutil.copy2(vid / f"{slug}-credits.txt", EXPORTS / slug / f"{slug}-credits.txt")

        # Textures + print aspect ratios
        if not (pub / "desk.jpg").exists():
            subprocess.run([sys.executable, str(TOOLS / "make_textures.py"), str(pub)], check=True)
        eng_vid = ENGINE / "src" / "videos" / slug
        eng_vid.mkdir(parents=True, exist_ok=True)
        from PIL import Image
        aspects = {}
        for fname, _ in ep["images"]:
            with Image.open(pub / fname) as pim:
                aspects[fname] = round(pim.width / max(1, pim.height), 4)
        (eng_vid / "aspects.json").write_text(json.dumps(aspects, indent=2), encoding="utf-8")

        # Map
        geo = ROOT / "01-assets" / "maps" / ep["map_geo"]
        mc = ep["map_cfg"]
        if not (pub / "map.json").exists():
            lon0 = round(mc["lon"] - mc["w_deg"] / 2, 2)
            lon1 = round(mc["lon"] + mc["w_deg"] / 2, 2)
            lat_top = round(mc["lat"] + mc["w_deg"] * 0.35, 2)
            subprocess.run(
                [
                    sys.executable,
                    str(TOOLS / "make_map.py"),
                    str(geo),
                    str(pub / "map.json"),
                    "--lon0", str(lon0),
                    "--lon1", str(lon1),
                    "--lat-top", str(lat_top),
                    "--lat-c", str(mc["lat"]),
                ],
                check=True,
            )

        # Spoken script + dictionary overrides + clean Kokoro synthesis + trim + align + SFX mix
        spoken_path = vid / "script_spoken.txt"
        spoken_path.write_text(ep["script"], encoding="utf-8")
        (vo_dir / "spoken.json").write_text(json.dumps(ep["spoken_overrides"], indent=2), encoding="utf-8")

        # Note: pocketsphinx check strips [VOICE:...] tags cleanly for script.txt
        clean_for_align = __import__("re").sub(r"\[VOICE:[^\]]+\]\s*", "", ep["script"])
        script_txt = vo_dir / "script.txt"
        script_txt.write_text(clean_for_align, encoding="utf-8")

        sys.path.insert(0, str(TOOLS / "voice"))
        import kokoro_tts  # type: ignore

        raw_mp3 = in_dir / "vo_raw.mp3"
        kokoro_tts.synthesize(ep["script"], raw_mp3, voice=ep["voice"])
        subprocess.run([sys.executable, str(TOOLS / "voice" / "trim.py"), str(raw_mp3), str(vo_dir)], check=True)
        trimmed_wav = vo_dir / "voiceover-trimmed.wav"
        words_json = vo_dir / "words.json"
        subprocess.run([sys.executable, str(TOOLS / "voice" / "align.py"), str(trimmed_wav), str(script_txt), str(words_json)], check=True)

        dur = float(
            subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(trimmed_wav)]
            )
            .decode()
            .strip()
        )
        # Copy words.json & generate timeline + sfx + mix into pub
        shutil.copy2(words_json, eng_vid / "words.json")
        shutil.copy2(trimmed_wav, pub / "voice.wav")

        ev_dict = {
            "hook_label": {"kind": "type", "t": 0.4, "text": ep["stamps"][0][0], "cps": 18, "ding": True},
            "sub_label": {"kind": "type", "t": 4.8, "text": ep["stamps"][0][1], "cps": 18},
            "mid_label": {"kind": "type", "t": round(dur * 0.35, 2), "text": ep["stamps"][1][0], "cps": 18},
            "end_label": {"kind": "type", "t": round(dur * 0.65, 2), "text": ep["stamps"][1][1], "cps": 18, "ding": True},
            "stamp1": {"kind": "stamp", "t": round(dur * 0.55, 2)},
            "stamp2": {"kind": "stamp", "t": round(dur * 0.85, 2)},
        }
        sfx_list = [
            {"name": "projector", "t": 0.0, "gain": -26, "loop": True},
            {"name": "whip", "t": 0.4, "gain": -12},
            {"name": "paper", "t": round(dur * 0.22, 2), "gain": -14},
            {"name": "whip", "t": round(dur * 0.42, 2), "gain": -12},
            {"name": "stamp", "t": round(dur * 0.55, 2), "gain": -8},
            {"name": "whip", "t": round(dur * 0.72, 2), "gain": -12},
            {"name": "boom", "t": round(dur * 0.85, 2), "gain": -10},
        ]
        tl = {"duration": round(dur, 3), "ev": ev_dict, "sfx": sfx_list}
        (eng_vid / "timeline.json").write_text(json.dumps(tl, indent=2), encoding="utf-8")

        sfx_dir = ROOT / "01-assets" / "sfx" / "dossier"
        if not (sfx_dir / "room.wav").exists():
            sfx_dir.mkdir(parents=True, exist_ok=True)
            subprocess.run([sys.executable, str(TOOLS / "make_sfx_dossier.py"), str(sfx_dir)], check=True)
        subprocess.run([sys.executable, str(TOOLS / "mix.py"), str(eng_vid / "timeline.json"), str(trimmed_wav), str(sfx_dir), str(pub / "mix.wav")], check=True)
        print(f"[AUDIO + MEDIA READY] {slug} dur={dur:.2f}s", flush=True)


if __name__ == "__main__":
    setup_assets()
