from __future__ import annotations

import json
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def forward_contact_message(name: str, email: str, message: str) -> bool:
    formspree_url = os.environ.get("FORMSPREE_ENDPOINT", "").strip()
    web3forms_key = os.environ.get("WEB3FORMS_ACCESS_KEY", "").strip()

    if formspree_url and formspree_url.startswith("https://"):
        return _post_json(
            formspree_url,
            {
                "name": name,
                "email": email,
                "message": message,
                "_subject": f"Reframe Contact from {name}",
            },
        )

    if web3forms_key and "your_" not in web3forms_key:
        return _post_json(
            "https://api.web3forms.com/submit",
            {
                "access_key": web3forms_key,
                "name": name,
                "email": email,
                "message": message,
                "subject": f"Reframe Contact from {name}",
            },
        )

    return False


def _post_json(url: str, payload: dict[str, Any]) -> bool:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            return 200 <= resp.status < 300
    except Exception:
        return False


class ContactStore:
    def __init__(self, file_path: Path) -> None:
        self.file_path = file_path
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.file_path.exists():
            self.file_path.write_text("[]", encoding="utf-8")

    def _read_all(self) -> list[dict[str, Any]]:
        try:
            raw = self.file_path.read_text(encoding="utf-8")
            data = json.loads(raw)
            if isinstance(data, list):
                return data
        except Exception:
            pass
        return []

    def _write_all(self, data: list[dict[str, Any]]) -> None:
        self.file_path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def save_message(
        self,
        name: str,
        email: str,
        message: str,
        forwarded: bool = False,
    ) -> dict[str, Any]:
        entries = self._read_all()
        now = datetime.now(timezone.utc)
        entry = {
            "id": f"msg-{int(now.timestamp() * 1000)}",
            "name": name,
            "email": email,
            "message": message,
            "createdAt": now.isoformat(),
            "forwarded": forwarded,
        }
        entries.append(entry)
        self._write_all(entries)
        return entry


DEFAULT_CONTACT_PATH = Path(__file__).resolve().parent / "data" / "messages.json"
contact_store = ContactStore(DEFAULT_CONTACT_PATH)
