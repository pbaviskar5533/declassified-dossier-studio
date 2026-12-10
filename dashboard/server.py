#!/usr/bin/env python3
"""Local HTTP Control Center backend for Documentary Videos Studio + ASVPDE v1.0."""
from __future__ import annotations

import json
import mimetypes
import os
import re
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import uuid
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

PORT = int(os.environ.get("STUDIO_DASHBOARD_PORT", "8765"))
HOST = "127.0.0.1"

DASHBOARD_DIR = Path(__file__).resolve().parent
ROOT = DASHBOARD_DIR.parent
ASVPDE_DIR = ROOT / "asvpde"
RUNS_DIR = ASVPDE_DIR / "runs"
EXPORTS_DIR = ROOT / "99-exports"
DRIVE_CACHE_FILE = DASHBOARD_DIR / ".drive_cache.json"

QUEUE_FOLDER_ID = "1iy36WvoY1vnjDcK9Cgy3lO0MpbqUpue1"
PUBLISHED_FOLDER_ID = "1E5kK5MJwT3KYQMTdYXbE_ALT9jSMWRPz"

LINKS = {
    "zapier_workflow": "https://zapier.com/workflow/01a25ade-9b74-79b2-a329-928daebc2b63",
    "drive_queue": f"https://drive.google.com/drive/folders/{QUEUE_FOLDER_ID}",
    "drive_published": f"https://drive.google.com/drive/folders/{PUBLISHED_FOLDER_ID}",
    "youtube_channel": "https://www.youtube.com/channel/UCTxm-6A3ZRoqwMddZSru5OQ",
    "youtube_handle": "@piyushbaviskar6287",
    "youtube_test_video": "https://www.youtube.com/watch?v=KEPgv3ozCE4",
    "schedule_summary": "Every day at 10:00 AM IST (Asia/Kolkata)",
}

JOBS_LOCK = threading.Lock()
JOBS: dict[str, dict[str, Any]] = {}


def read_json_safe(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def write_json_safe(path: Path, data: Any) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def run_gdrive_with_retry(args: list[str], timeout: int = 120) -> tuple[int, str]:
    cmd = ["gdrive", *args]
    proc = subprocess.run(
        cmd,
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
    )
    out = "\n".join(part for part in [proc.stdout.strip(), proc.stderr.strip()] if part)
    return proc.returncode, out


def load_episodes() -> list[dict[str, Any]]:
    drive_cache = read_json_safe(DRIVE_CACHE_FILE, {}) or {}
    queue_names = {f.get("name"): f for f in drive_cache.get("queue", []) if f.get("name")}
    published_names = {f.get("name"): f for f in drive_cache.get("published", []) if f.get("name")}

    runs = sorted(RUNS_DIR.glob("*.json")) if RUNS_DIR.exists() else []
    telemetry = read_json_safe(ASVPDE_DIR / "TELEMETRY_LOG.json", {"runs": []}) or {"runs": []}
    telemetry_by_slug = {r.get("slug"): r for r in telemetry.get("runs", []) if r.get("slug")}

    episodes: list[dict[str, Any]] = []
    for run_path in runs:
        data = read_json_safe(run_path, {})
        if not isinstance(data, dict):
            continue
        yt = data.get("distribution_packages", {}).get("youtube_long_or_short", {})
        ig = data.get("distribution_packages", {}).get("instagram_reels", {})
        files_meta = yt.get("files", {})
        mp4_9 = Path(files_meta.get("mp4_9x16", "")) if files_meta.get("mp4_9x16") else None
        mp4_16 = Path(files_meta.get("mp4_16x9", "")) if files_meta.get("mp4_16x9") else None

        # Derive slug cleanly from run filename or path
        slug = run_path.stem
        m = re.match(r"^\d{4}-\d{2}-\d{2}_v\d+_(.+)$", slug)
        if m:
            slug = m.group(1)

        if (not mp4_9 or not mp4_9.exists()) and (EXPORTS_DIR / slug / f"{slug}_9x16.mp4").exists():
            mp4_9 = EXPORTS_DIR / slug / f"{slug}_9x16.mp4"
        if (not mp4_16 or not mp4_16.exists()) and (EXPORTS_DIR / slug / f"{slug}_16x9.mp4").exists():
            mp4_16 = EXPORTS_DIR / slug / f"{slug}_16x9.mp4"

        name_9 = mp4_9.name if mp4_9 and mp4_9.exists() else f"{slug}_9x16.mp4"
        name_16 = mp4_16.name if mp4_16 and mp4_16.exists() else f"{slug}_16x9.mp4"

        def drive_status_for(fname: str) -> dict[str, Any]:
            if fname in queue_names:
                return {"status": "queued", "id": queue_names[fname].get("id")}
            if fname in published_names:
                return {"status": "published", "id": published_names[fname].get("id")}
            return {"status": "local_only", "id": None}

        t_entry = telemetry_by_slug.get(slug, {})
        episodes.append({
            "run_id": data.get("run_id", run_path.stem),
            "slug": slug,
            "title": yt.get("title", slug),
            "ab_test_titles": yt.get("ab_test_titles", []),
            "description": yt.get("description", ""),
            "tags": yt.get("tags", []),
            "hook_0_to_3s": data.get("script", {}).get("hook_0_to_3s", ""),
            "hypothesis": data.get("hypothesis_tested", ""),
            "qa_audit": data.get("qa_audit", {}),
            "instagram": ig,
            "telemetry": t_entry,
            "exports": {
                "9x16": {
                    "exists": bool(mp4_9 and mp4_9.exists()),
                    "name": name_9,
                    "size_mb": round(mp4_9.stat().st_size / (1024 * 1024), 1) if mp4_9 and mp4_9.exists() else 0,
                    "stream_url": f"/api/video/{urllib.parse.quote(slug)}/9x16",
                    "drive": drive_status_for(name_9),
                },
                "16x9": {
                    "exists": bool(mp4_16 and mp4_16.exists()),
                    "name": name_16,
                    "size_mb": round(mp4_16.stat().st_size / (1024 * 1024), 1) if mp4_16 and mp4_16.exists() else 0,
                    "stream_url": f"/api/video/{urllib.parse.quote(slug)}/16x9",
                    "drive": drive_status_for(name_16),
                },
            },
        })

    return episodes


def build_state() -> dict[str, Any]:
    drive_cache = read_json_safe(DRIVE_CACHE_FILE, {}) or {}
    gem_prompt_path = ASVPDE_DIR / "GEMINI_PRO_GEM_PROMPT.md"
    gem_prompt = gem_prompt_path.read_text(encoding="utf-8") if gem_prompt_path.exists() else ""
    with JOBS_LOCK:
        jobs_list = sorted(JOBS.values(), key=lambda j: j["created_at"], reverse=True)[:15]
    return {
        "root": str(ROOT),
        "exports_dir": str(EXPORTS_DIR),
        "links": LINKS,
        "episodes": load_episodes(),
        "channel_dna": read_json_safe(ASVPDE_DIR / "CHANNEL_DNA.json", {}),
        "strategy_memory": read_json_safe(ASVPDE_DIR / "STRATEGY_MEMORY.json", {}),
        "quota_governor": read_json_safe(ASVPDE_DIR / "QUOTA_GOVERNOR.json", {}),
        "telemetry_log": read_json_safe(ASVPDE_DIR / "TELEMETRY_LOG.json", {"runs": []}),
        "gemini_gem_prompt": gem_prompt,
        "drive": drive_cache,
        "jobs": jobs_list,
    }


def start_background_job(title: str, cmd: list[str], on_done: Any = None) -> dict[str, Any]:
    job_id = uuid.uuid4().hex[:10]
    job = {
        "id": job_id,
        "title": title,
        "command": " ".join(cmd),
        "status": "running",
        "exit_code": None,
        "output": "",
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "finished_at": None,
    }
    with JOBS_LOCK:
        JOBS[job_id] = job

    def worker() -> None:
        lines: list[str] = []
        try:
            proc = subprocess.Popen(
                cmd,
                cwd=str(ROOT),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
            )
            assert proc.stdout is not None
            for line in proc.stdout:
                lines.append(line.rstrip("\r\n"))
                with JOBS_LOCK:
                    JOBS[job_id]["output"] = "\n".join(lines[-200:])
            code = proc.wait()
            with JOBS_LOCK:
                JOBS[job_id]["exit_code"] = code
                JOBS[job_id]["status"] = "completed" if code == 0 else "failed"
                JOBS[job_id]["finished_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
            if code == 0 and callable(on_done):
                try:
                    on_done()
                except Exception:
                    pass
        except Exception as exc:
            lines.append(f"ERROR: {exc}")
            with JOBS_LOCK:
                JOBS[job_id]["output"] = "\n".join(lines[-200:])
                JOBS[job_id]["exit_code"] = 1
                JOBS[job_id]["status"] = "failed"
                JOBS[job_id]["finished_at"] = time.strftime("%Y-%m-%d %H:%M:%S")

    threading.Thread(target=worker, daemon=True).start()
    return job


def refresh_drive_cache_sync() -> dict[str, Any]:
    q_code, q_out = run_gdrive_with_retry(["readonly", "ls", QUEUE_FOLDER_ID, "--json"])
    p_code, p_out = run_gdrive_with_retry(["readonly", "ls", PUBLISHED_FOLDER_ID, "--json"])
    quota_code, quota_out = run_gdrive_with_retry(["readonly", "quota"])

    if q_code != 0 or p_code != 0:
        err_msg = q_out if q_code != 0 else p_out
        cached = read_json_safe(DRIVE_CACHE_FILE, {}) or {}
        cached["last_error"] = err_msg
        cached["last_attempt"] = time.strftime("%Y-%m-%d %H:%M:%S")
        write_json_safe(DRIVE_CACHE_FILE, cached)
        return {"ok": False, "error": err_msg, "drive": cached}

    queue_items = json.loads(q_out) if q_out.strip() else []
    pub_items = json.loads(p_out) if p_out.strip() else []
    queue_items = sorted(queue_items or [], key=lambda x: (x.get("name") or "").lower())
    pub_items = sorted(pub_items or [], key=lambda x: (x.get("name") or "").lower())

    payload = {
        "queue_folder_id": QUEUE_FOLDER_ID,
        "published_folder_id": PUBLISHED_FOLDER_ID,
        "queue": queue_items,
        "published": pub_items,
        "quota_text": quota_out if quota_code == 0 else "",
        "refreshed_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "last_error": None,
    }
    write_json_safe(DRIVE_CACHE_FILE, payload)
    return {"ok": True, "drive": payload}


class StudioHandler(BaseHTTPRequestHandler):
    server_version = "DocumentaryStudioControl/1.0"

    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, code: int, payload: Any) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else {}
        except Exception:
            return {}

    def _serve_video(self, slug: str, fmt: str) -> None:
        if not re.fullmatch(r"[a-zA-Z0-9_-]+", slug) or fmt not in ("9x16", "16x9"):
            self.send_error(HTTPStatus.BAD_REQUEST, "Invalid video specifier")
            return
        file_path = (EXPORTS_DIR / slug / f"{slug}_{fmt}.mp4").resolve()
        try:
            file_path.relative_to(EXPORTS_DIR.resolve())
        except ValueError:
            self.send_error(HTTPStatus.FORBIDDEN, "Access denied")
            return
        if not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "Video file not found")
            return

        total_size = file_path.stat().st_size
        range_hdr = self.headers.get("Range")
        ctype = mimetypes.guess_type(str(file_path))[0] or "video/mp4"

        if range_hdr and range_hdr.startswith("bytes="):
            spec = range_hdr.replace("bytes=", "").split(",")[0].strip()
            parts = spec.split("-", 1)
            start = int(parts[0]) if parts[0] else 0
            end = int(parts[1]) if len(parts) > 1 and parts[1] else total_size - 1
            start = max(0, min(start, total_size - 1))
            end = max(start, min(end, total_size - 1))
            chunk_len = end - start + 1

            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{total_size}")
            self.send_header("Content-Length", str(chunk_len))
            self.end_headers()
            with file_path.open("rb") as fh:
                fh.seek(start)
                remaining = chunk_len
                while remaining > 0:
                    buf = fh.read(min(262144, remaining))
                    if not buf:
                        break
                    try:
                        self.wfile.write(buf)
                    except (BrokenPipeError, ConnectionResetError):
                        break
                    remaining -= len(buf)
            return

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(total_size))
        self.end_headers()
        with file_path.open("rb") as fh:
            while True:
                buf = fh.read(262144)
                if not buf:
                    break
                try:
                    self.wfile.write(buf)
                except (BrokenPipeError, ConnectionResetError):
                    break

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/" or path == "/index.html":
            html_file = DASHBOARD_DIR / "index.html"
            data = html_file.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api/health":
            self._send_json(HTTPStatus.OK, {"ok": True, "port": PORT})
            return

        if path == "/api/state":
            self._send_json(HTTPStatus.OK, build_state())
            return

        if path.startswith("/api/jobs/"):
            job_id = path.split("/api/jobs/", 1)[1]
            with JOBS_LOCK:
                job = JOBS.get(job_id)
            if not job:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Job not found"})
                return
            self._send_json(HTTPStatus.OK, job)
            return

        if path.startswith("/api/video/"):
            segs = [s for s in path.split("/") if s]
            if len(segs) == 4:
                self._serve_video(urllib.parse.unquote(segs[2]), urllib.parse.unquote(segs[3]))
                return

        self.send_error(HTTPStatus.NOT_FOUND, "Not found")

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        if path == "/api/drive/refresh":
            res = refresh_drive_cache_sync()
            status = HTTPStatus.OK if res.get("ok") else HTTPStatus.BAD_GATEWAY
            self._send_json(status, res)
            return

        if path == "/api/actions/sync-drive":
            fmt = body.get("format", "9x16")
            if fmt not in ("9x16", "16x9"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid format"})
                return
            job = start_background_job(
                f"Sync {fmt} exports -> YouTube Daily Queue",
                [
                    "powershell",
                    "-NoProfile",
                    "-ExecutionPolicy",
                    "Bypass",
                    "-File",
                    str(ROOT / "sync_to_youtube_queue.ps1"),
                    "-Format",
                    fmt,
                ],
                on_done=refresh_drive_cache_sync,
            )
            self._send_json(HTTPStatus.ACCEPTED, {"job": job})
            return

        if path == "/api/drive/upload":
            slug = str(body.get("slug", "")).strip()
            fmt = str(body.get("format", "9x16")).strip()
            if not re.fullmatch(r"[a-zA-Z0-9_-]+", slug) or fmt not in ("9x16", "16x9"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid slug or format"})
                return
            target_file = (EXPORTS_DIR / slug / f"{slug}_{fmt}.mp4").resolve()
            if not target_file.is_file():
                self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Export file missing: {target_file.name}"})
                return
            ps_cmd = (
                f'$f="{target_file}"; '
                f'for($i=1;$i -le 5;$i++){{ '
                f'$p=$ErrorActionPreference; $ErrorActionPreference="Continue"; '
                f'$o=& gdrive mutate upload $f --parent {QUEUE_FOLDER_ID} --mime-type video/mp4 --json 2>&1; '
                f'$c=$LASTEXITCODE; $ErrorActionPreference=$p; $t=($o|ForEach-Object{{$_.ToString()}}) -join "`n"; '
                f'Write-Host $t; if($c -eq 0){{ exit 0 }}; '
                f'if($t -match "RATE_LIMIT_EXCEEDED|403" -and $i -lt 5){{ Write-Host "Rate limit hit ($i/5), sleeping 65s..."; Start-Sleep -Seconds 65; continue }}; '
                f'exit $c }}'
            )
            job = start_background_job(
                f"Upload {target_file.name} -> Drive Queue",
                ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_cmd],
                on_done=refresh_drive_cache_sync,
            )
            self._send_json(HTTPStatus.ACCEPTED, {"job": job})
            return

        if path == "/api/drive/move":
            file_id = str(body.get("file_id", "")).strip()
            target = str(body.get("target", "")).strip()
            if not re.fullmatch(r"[a-zA-Z0-9_-]+", file_id) or target not in ("queue", "published"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid file_id or target folder"})
                return
            dest_folder = QUEUE_FOLDER_ID if target == "queue" else PUBLISHED_FOLDER_ID
            job = start_background_job(
                f"Move file {file_id} -> {target}",
                ["gdrive", "mutate", "mv", file_id, dest_folder],
                on_done=refresh_drive_cache_sync,
            )
            self._send_json(HTTPStatus.ACCEPTED, {"job": job})
            return

        if path == "/api/actions/asvpde":
            action = str(body.get("action", "emit")).strip()
            if action not in ("emit", "optimize"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid ASVPDE action"})
                return
            job = start_background_job(
                f"Run ASVPDE Engine ({action})",
                [sys.executable, str(ASVPDE_DIR / "asvpde_engine.py"), action],
            )
            self._send_json(HTTPStatus.ACCEPTED, {"job": job})
            return

        if path == "/api/actions/build-json":
            raw_json = str(body.get("json_text", "")).strip()
            sync_flag = bool(body.get("sync", True))
            if not raw_json:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Paste valid Gemini JSON first."})
                return
            try:
                parsed_ep = json.loads(raw_json)
            except Exception as exc:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"Invalid JSON: {exc}"})
                return
            inbox_dir = ROOT / "episode_inbox"
            inbox_dir.mkdir(parents=True, exist_ok=True)
            batch_file = inbox_dir / f"gemini_batch_{int(time.time())}.json"
            write_json_safe(batch_file, parsed_ep)
            cmd = [sys.executable, str(ROOT / "00-setup" / "tools" / "build_from_json.py"), str(batch_file)]
            if sync_flag:
                cmd.append("--sync")
            job = start_background_job(
                f"Static Build from Gemini JSON ({batch_file.name})",
                cmd,
                on_done=refresh_drive_cache_sync if sync_flag else None,
            )
            self._send_json(HTTPStatus.ACCEPTED, {"job": job})
            return

        if path == "/api/telemetry/update":
            slug = str(body.get("slug", "")).strip()
            window = str(body.get("window", "metrics_t24h")).strip()
            if window not in ("metrics_t6h", "metrics_t24h", "metrics_t72h", "metrics_t7d"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid metrics window"})
                return
            tpath = ASVPDE_DIR / "TELEMETRY_LOG.json"
            tlog = read_json_safe(tpath, {"runs": []}) or {"runs": []}
            matched = False
            for row in tlog.get("runs", []):
                if row.get("slug") == slug:
                    row["status"] = "published"
                    row[window] = {
                        "views": int(body.get("views", 0) or 0),
                        "ctr": float(body.get("ctr", 0) or 0),
                        "retention_30s": float(body.get("retention_30s", 0) or 0),
                        "apv": float(body.get("apv", 0) or 0),
                        "share_rate": float(body.get("share_rate", 0) or 0),
                        "recorded_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                    }
                    matched = True
                    break
            if not matched:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": f"Slug not found in TELEMETRY_LOG: {slug}"})
                return
            write_json_safe(tpath, tlog)
            job = start_background_job(
                f"Run ASVPDE Stage-6 Optimizer ({slug})",
                [sys.executable, str(ASVPDE_DIR / "asvpde_engine.py"), "optimize"],
            )
            self._send_json(HTTPStatus.OK, {"ok": True, "job": job})
            return

        if path == "/api/open-explorer":
            target = body.get("folder", "exports")
            folder = EXPORTS_DIR if target == "exports" else ROOT
            if sys.platform == "win32":
                os.startfile(str(folder))  # type: ignore[attr-defined]
            self._send_json(HTTPStatus.OK, {"ok": True, "opened": str(folder)})
            return

        if path == "/api/shutdown":
            self._send_json(HTTPStatus.OK, {"ok": True, "message": "Shutting down Control Center server"})
            threading.Thread(target=lambda: (time.sleep(0.25), os._exit(0)), daemon=True).start()
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Not found")


def is_port_open(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.5)
        return sock.connect_ex((host, port)) == 0


def seed_initial_drive_cache_if_missing() -> None:
    if DRIVE_CACHE_FILE.exists():
        return
    threading.Thread(target=refresh_drive_cache_sync, daemon=True).start()


def main() -> None:
    if is_port_open(HOST, PORT):
        print(f"Documentary Studio Control Center is already running at http://{HOST}:{PORT}")
        return
    seed_initial_drive_cache_if_missing()
    server = ThreadingHTTPServer((HOST, PORT), StudioHandler)
    print(f"Documentary Studio Control Center running at http://{HOST}:{PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()


if __name__ == "__main__":
    main()
