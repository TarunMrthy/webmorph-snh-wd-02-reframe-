from __future__ import annotations

import logging
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.exceptions import HTTPException

from contact_store import contact_store, forward_contact_message
from feedback_store import feedback_store
from scoring_engine import WIDGET_IDS, interpret_intent, sanitize_text

ROOT_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT_DIR / "dist"
PUBLIC_DIR = ROOT_DIR / "public"

load_dotenv(ROOT_DIR / ".env")
load_dotenv(Path(__file__).resolve().parent / ".env")

logging.basicConfig(
    level=os.environ.get("LOG_LEVEL", "INFO"),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("reframe")

app = Flask(
    __name__,
    static_folder=str(DIST_DIR / "assets") if (DIST_DIR / "assets").exists() else None,
    static_url_path="/assets",
)

raw_origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,https://yourdomain.com")
ALLOWED_ORIGINS = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
CORS(app, resources={r"/api/*": {"origins": ALLOWED_ORIGINS}})

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=["20 per minute"],
    storage_uri=os.environ.get("RATE_LIMIT_STORAGE_URI", "memory://"),
)

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

CSP_HEADER = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com; "
    "img-src 'self' data: https:; "
    "connect-src 'self'; "
    "frame-ancestors 'none'"
)

PAGE_404_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 — Page Not Found | Reframe</title>
  <meta name="description" content="Reframe is an intent-native analytics dashboard that dynamically restructures widgets, charts, and workflows around user goals under 300ms." />
  <link rel="canonical" href="https://yourdomain.com/404" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    body { margin: 0; background: #080808; color: #F5F0E8; font-family: 'IBM Plex Sans', system-ui, sans-serif; min-height: 100vh; display: flex; align-items: center; justify-content: center; text-align: center; padding: 24px; }
    .code { font-family: 'Instrument Serif', Georgia, serif; font-size: clamp(5rem, 15vw, 10rem); line-height: 1; color: #282828; letter-spacing: -0.04em; margin-bottom: 20px; }
    .code span { color: #E8E0D0; }
    h1 { font-family: 'Instrument Serif', Georgia, serif; font-size: 1.5rem; margin: 0 0 12px; font-weight: 400; }
    p { color: #8A8A8A; font-size: 0.9rem; margin: 0 auto 28px; max-width: 36ch; line-height: 1.6; }
    a { display: inline-block; background: #E8E0D0; color: #080808; text-decoration: none; padding: 11px 24px; font-size: 0.875rem; font-weight: 600; border-radius: 4px; }
  </style>
</head>
<body>
  <div>
    <div class="code">4<span>0</span>4</div>
    <h1>Page not found.</h1>
    <p>The page you're looking for doesn't exist or was moved. Head back and try again.</p>
    <a href="/">Back to home</a>
  </div>
</body>
</html>"""


@app.after_request
def apply_security_and_cache_headers(response):
    response.headers["Content-Security-Policy"] = CSP_HEADER
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

    if request.path.startswith("/static/") or request.path.startswith("/assets/"):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"

    return response


@app.get("/healthz")
@limiter.exempt
def healthz():
    return jsonify({"status": "ok"}), 200


@app.get("/api/health")
@limiter.limit("20 per minute")
def health():
    return jsonify({"status": "ok"}), 200


@app.post("/api/interpret-intent")
@limiter.limit("20 per minute")
def api_interpret_intent():
    payload = request.get_json(silent=True) or {}
    raw_query = payload.get("query", "")
    focus_mode = bool(payload.get("focusMode", False))

    result = interpret_intent(query=str(raw_query), focus_mode=focus_mode)
    return jsonify(result), 200


@app.get("/api/feedback")
@limiter.limit("20 per minute")
def api_get_feedback():
    intent = sanitize_text(request.args.get("intent", ""), max_length=60)
    if intent:
        return jsonify({"intent": intent, "biases": feedback_store.get_biases(intent)}), 200
    return jsonify({"feedback": feedback_store.get_all()}), 200


@app.post("/api/feedback")
@limiter.limit("20 per minute")
def api_post_feedback():
    payload = request.get_json(silent=True) or {}
    intent = sanitize_text(payload.get("intent", "overview"), max_length=60) or "overview"
    raw_widget = payload.get("widgetId")
    widget_id = sanitize_text(raw_widget, max_length=40) if raw_widget is not None else None
    action = sanitize_text(payload.get("action", ""), max_length=20).lower()

    if action not in {"pin", "dismiss", "reset"}:
        return jsonify({"ok": False, "error": "Invalid action. Expected pin, dismiss, or reset."}), 400

    if action != "reset" and widget_id not in WIDGET_IDS:
        return jsonify({"ok": False, "error": "Invalid widgetId."}), 400

    updated = feedback_store.apply_feedback(intent=intent, widget_id=widget_id, action=action)
    return jsonify({"ok": True, **updated}), 200


@app.post("/api/contact")
@limiter.limit("20 per minute")
def api_contact():
    payload = request.get_json(silent=True) or {}
    name = sanitize_text(payload.get("name", ""), max_length=120)
    email = sanitize_text(payload.get("email", ""), max_length=160)
    message = sanitize_text(payload.get("message", ""), max_length=1200)

    errors: dict[str, str] = {}
    if not name:
        errors["name"] = "Name is required."
    if not email or not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if len(message) < 10 or len(message) > 1000:
        errors["message"] = "Message must be between 10 and 1000 characters."

    if errors:
        return jsonify({"ok": False, "errors": errors}), 400

    forwarded = forward_contact_message(name=name, email=email, message=message)
    saved = contact_store.save_message(
        name=name,
        email=email,
        message=message,
        forwarded=forwarded,
    )

    logger.info(
        "Contact submission saved | id=%s | name=%s | email=%s | forwarded=%s",
        saved["id"],
        name,
        email,
        forwarded,
    )

    return jsonify({
        "ok": True,
        "id": saved["id"],
        "stored": True,
        "forwarded": forwarded,
        "message": "Message sent. I'll get back to you within 24 hours.",
    }), 200


@app.get("/robots.txt")
def serve_robots():
    robots_dir = DIST_DIR if (DIST_DIR / "robots.txt").exists() else PUBLIC_DIR
    return send_from_directory(robots_dir, "robots.txt", mimetype="text/plain")


@app.get("/sitemap.xml")
def serve_sitemap():
    sitemap_dir = DIST_DIR if (DIST_DIR / "sitemap.xml").exists() else PUBLIC_DIR
    return send_from_directory(sitemap_dir, "sitemap.xml", mimetype="application/xml")


@app.get("/static/<path:filename>")
def serve_static_files(filename: str):
    static_dir = DIST_DIR / "static" if (DIST_DIR / "static").exists() else PUBLIC_DIR / "static"
    return send_from_directory(static_dir, filename)


@app.get("/")
@app.get("/workspace")
@app.get("/privacy")
@app.get("/terms")
def serve_spa():
    if (DIST_DIR / "index.html").exists():
        return send_from_directory(DIST_DIR, "index.html")
    return jsonify({"service": "reframe-api", "status": "ok"}), 200


@app.errorhandler(404)
def handle_404(_error):
    if request.path.startswith("/api/"):
        return jsonify({"error": "Endpoint not found."}), 404
    return PAGE_404_HTML, 404, {"Content-Type": "text/html; charset=utf-8"}


@app.errorhandler(429)
def handle_429(_error):
    return jsonify({"error": "Rate limit exceeded. Maximum 20 requests per minute."}), 429


@app.errorhandler(500)
def handle_500(error):
    logger.exception("Unhandled server error on %s: %s", request.path, error)
    return jsonify({"error": "Something went wrong. Please try again."}), 500


@app.errorhandler(Exception)
def handle_unexpected_exception(error):
    if isinstance(error, HTTPException):
        return error
    logger.exception("Unhandled exception on %s: %s", request.path, error)
    return jsonify({"error": "Something went wrong. Please try again."}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
