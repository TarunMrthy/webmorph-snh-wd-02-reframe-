from __future__ import annotations

import json
from pathlib import Path
from typing import Any


class FeedbackStore:
    def __init__(self, file_path: Path) -> None:
        self.file_path = file_path
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        if not self.file_path.exists():
            self.file_path.write_text("{}", encoding="utf-8")

    def _read_all(self) -> dict[str, dict[str, int]]:
        try:
            raw = self.file_path.read_text(encoding="utf-8")
            data = json.loads(raw)
            if isinstance(data, dict):
                return data
        except Exception:
            pass
        return {}

    def _write_all(self, data: dict[str, dict[str, int]]) -> None:
        self.file_path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def get_biases(self, intent: str) -> dict[str, int]:
        data = self._read_all()
        intent_map = data.get(intent, {})
        if not isinstance(intent_map, dict):
            return {}
        return {str(k): int(v) for k, v in intent_map.items()}

    def get_all(self) -> dict[str, dict[str, int]]:
        return self._read_all()

    def apply_feedback(self, intent: str, widget_id: str | None, action: str) -> dict[str, Any]:
        data = self._read_all()
        intent_map = dict(data.get(intent, {}))

        if action == "reset":
            if widget_id:
                intent_map.pop(widget_id, None)
            else:
                intent_map = {}
        elif widget_id:
            if action == "pin":
                intent_map[widget_id] = 25
            elif action == "dismiss":
                intent_map[widget_id] = -25

        if intent_map:
            data[intent] = intent_map
        else:
            data.pop(intent, None)

        self._write_all(data)
        return {
            "intent": intent,
            "widgetId": widget_id,
            "action": action,
            "biases": intent_map,
        }


DEFAULT_DATA_PATH = Path(__file__).resolve().parent / "data" / "feedback.json"
feedback_store = FeedbackStore(DEFAULT_DATA_PATH)

