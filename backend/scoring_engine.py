from __future__ import annotations

import html
import json
import os
import re
import time
import urllib.request
from typing import Any

from feedback_store import feedback_store

WIDGET_IDS = ("kpi", "failed_tx", "revenue", "root_cause", "funnel", "events")
HTML_TAG_RE = re.compile(r"<[^>]*>")

INTENT_METADATA: dict[str, dict[str, Any]] = {
    "overview": {
        "label": "overview — showing all panels",
        "workflowSteps": [
            {"id": "step-kpi", "label": "KPI Summary", "widgetId": "kpi"},
            {"id": "step-tx", "label": "Failed Transactions", "widgetId": "failed_tx"},
            {"id": "step-rev", "label": "Revenue Trend", "widgetId": "revenue"},
            {"id": "step-funnel", "label": "User Funnel", "widgetId": "funnel"},
        ],
    },
    "investigate_failures": {
        "label": "intent: investigate failures — focusing critical panels",
        "workflowSteps": [
            {"id": "step-tx", "label": "Failed Transactions", "widgetId": "failed_tx"},
            {"id": "step-root", "label": "Root Cause", "widgetId": "root_cause"},
            {"id": "step-events", "label": "Event Timeline", "widgetId": "events"},
            {"id": "step-resolve", "label": "Resolve", "widgetId": "failed_tx"},
        ],
    },
    "compare_revenue": {
        "label": "intent: revenue comparison — Q3 vs Q4",
        "workflowSteps": [
            {"id": "step-rev", "label": "Q3 vs Q4 Revenue", "widgetId": "revenue"},
            {"id": "step-kpi", "label": "KPI Summary", "widgetId": "kpi"},
            {"id": "step-events", "label": "Event Timeline", "widgetId": "events"},
            {"id": "step-review", "label": "Export Brief", "widgetId": "revenue"},
        ],
    },
    "user_funnel": {
        "label": "intent: user analysis — funnel + retention",
        "workflowSteps": [
            {"id": "step-funnel", "label": "User Funnel", "widgetId": "funnel"},
            {"id": "step-kpi", "label": "Active KPIs", "widgetId": "kpi"},
            {"id": "step-events", "label": "Event Timeline", "widgetId": "events"},
            {"id": "step-optimize", "label": "Optimize Drop-off", "widgetId": "funnel"},
        ],
    },
}

INTENT_RELEVANCE: dict[str, dict[str, int]] = {
    "overview": {
        "kpi": 84,
        "revenue": 70,
        "failed_tx": 66,
        "funnel": 46,
        "root_cause": 44,
        "events": 42,
    },
    "investigate_failures": {
        "failed_tx": 84,
        "root_cause": 74,
        "events": 62,
        "kpi": 42,
        "revenue": 14,
        "funnel": 12,
    },
    "compare_revenue": {
        "revenue": 88,
        "kpi": 72,
        "events": 40,
        "funnel": 22,
        "failed_tx": 16,
        "root_cause": 10,
    },
    "user_funnel": {
        "funnel": 88,
        "kpi": 70,
        "events": 42,
        "revenue": 22,
        "failed_tx": 14,
        "root_cause": 10,
    },
}

URGENCY_BOOSTS: dict[str, int] = {
    "kpi": 8,
    "failed_tx": 14,
    "revenue": 4,
    "root_cause": 10,
    "funnel": 4,
    "events": 12,
}

KEYWORD_WEIGHTS: dict[str, dict[str, float]] = {
    "investigate_failures": {
        "fail": 2.0,
        "failed": 2.5,
        "failure": 2.5,
        "failures": 2.5,
        "error": 2.0,
        "decline": 2.0,
        "declined": 2.0,
        "broken": 1.8,
        "issue": 1.5,
        "bug": 1.5,
        "payment": 1.6,
        "transaction": 1.8,
        "transactions": 2.0,
        "crash": 1.8,
        "reject": 1.8,
        "timeout": 2.0,
        "gateway": 1.6,
        "degraded": 1.8,
        "incident": 1.6,
        "root cause": 2.4,
    },
    "compare_revenue": {
        "compare": 2.2,
        "q3": 2.5,
        "q4": 2.5,
        "revenue": 2.5,
        "growth": 1.8,
        "vs": 1.8,
        "versus": 1.8,
        "quarter": 2.0,
        "sales": 2.0,
        "mrr": 2.0,
        "arr": 2.0,
        "mtd": 1.6,
    },
    "user_funnel": {
        "user": 1.6,
        "users": 1.8,
        "churn": 2.4,
        "funnel": 2.6,
        "retention": 2.4,
        "signup": 2.2,
        "signups": 2.2,
        "drop": 2.0,
        "drop-off": 2.5,
        "dropoff": 2.5,
        "conversion": 2.2,
        "activate": 1.8,
        "activated": 1.8,
        "paid": 1.6,
        "behaviour": 1.8,
        "behavior": 1.8,
    },
    "overview": {
        "overview": 2.8,
        "summary": 2.4,
        "dashboard": 2.2,
        "all": 1.8,
        "home": 1.8,
        "reset": 2.4,
        "everything": 2.0,
        "kpi": 1.8,
    },
}


def sanitize_text(raw: Any, max_length: int = 200) -> str:
    text = str(raw or "")
    unescaped = html.unescape(text)
    stripped = HTML_TAG_RE.sub("", unescaped)
    normalized = " ".join(stripped.split())
    return normalized[:max_length]


def clamp(low: int, high: int, value: int) -> int:
    return max(low, min(high, value))


def classify_query(query: str) -> tuple[str, float]:
    lower = (query or "").lower().strip()
    if not lower:
        return "overview", 1.0

    tokens = set(re.findall(r"[a-z0-9-]+", lower))
    scores: dict[str, float] = {}

    for intent, weights in KEYWORD_WEIGHTS.items():
        score = 0.0
        for phrase, weight in weights.items():
            if " " in phrase or "-" in phrase:
                if phrase in lower:
                    score += weight
            elif phrase in tokens or (len(phrase) >= 4 and phrase in lower):
                score += weight
        scores[intent] = score

    best_intent = "overview"
    best_score = 0.0
    for intent, score in scores.items():
        if score > best_score:
            best_score = score
            best_intent = intent

    if best_score <= 0:
        return "overview", 0.42

    confidence = min(0.98, round(0.55 + best_score * 0.09, 2))
    return best_intent, confidence


def call_claude_classifier(query: str) -> tuple[str, float] | None:
    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not api_key:
        return None

    model = os.environ.get("ANTHROPIC_MODEL", "claude-3-5-haiku-latest")
    allowed = ", ".join(INTENT_METADATA.keys())
    body = json.dumps({
        "model": model,
        "max_tokens": 100,
        "temperature": 0,
        "system": (
            "Classify the analytics query into one intent from: "
            f"{allowed}. Reply strictly with JSON: {{\"intent\":\"...\",\"confidence\":0.0}}"
        ),
        "messages": [{"role": "user", "content": query}],
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=body,
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=3) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            text = payload["content"][0]["text"].strip()
            parsed = json.loads(text)
            intent = parsed.get("intent", "overview")
            confidence = float(parsed.get("confidence", 0.82))
            if intent in INTENT_METADATA:
                return intent, max(0.0, min(1.0, round(confidence, 2)))
    except Exception:
        return None

    return None


def score_and_rank_widgets(
    intent: str,
    focus_mode: bool = False,
    biases: dict[str, int] | None = None,
) -> dict[str, Any]:
    relevance_map = INTENT_RELEVANCE.get(intent, INTENT_RELEVANCE["overview"])
    feedback_biases = biases if biases is not None else feedback_store.get_biases(intent)

    score_details: dict[str, dict[str, int]] = {}
    ranked_ids: list[str] = []

    for widget_id in WIDGET_IDS:
        relevance = relevance_map[widget_id]
        urgency = URGENCY_BOOSTS[widget_id]
        bias = int(feedback_biases.get(widget_id, 0))
        clutter_penalty = 18 if (focus_mode and relevance < 65) else 0
        final_score = clamp(0, 100, relevance + urgency + bias - clutter_penalty)

        score_details[widget_id] = {
            "score": final_score,
            "intent_relevance": relevance,
            "urgency_boost": urgency,
            "user_feedback_bias": bias,
            "a11y_clutter_penalty": clutter_penalty,
        }
        ranked_ids.append(widget_id)

    ranked_ids.sort(key=lambda wid: score_details[wid]["score"], reverse=True)

    layout: dict[str, str] = {}

    if focus_mode:
        for idx, wid in enumerate(ranked_ids):
            if idx == 0:
                layout[wid] = "primary span-2"
            elif idx == 1:
                layout[wid] = "primary"
            else:
                layout[wid] = "hidden"
    elif intent == "overview":
        for idx, wid in enumerate(ranked_ids):
            if idx == 0:
                layout[wid] = "primary span-2"
            elif idx <= 2:
                layout[wid] = "primary"
            else:
                layout[wid] = "secondary"
    else:
        primary_count = 0
        secondary_count = 0
        for idx, wid in enumerate(ranked_ids):
            score = score_details[wid]["score"]
            bias = score_details[wid]["user_feedback_bias"]

            if idx == 0:
                layout[wid] = "primary span-2"
                primary_count += 1
            elif idx == 1:
                layout[wid] = "primary"
                primary_count += 1
            elif bias < 0:
                layout[wid] = "hidden"
            elif bias > 0:
                layout[wid] = "primary"
                primary_count += 1
            elif primary_count < 3 and score >= 62:
                layout[wid] = "primary"
                primary_count += 1
            elif secondary_count < 2 and score >= 34:
                layout[wid] = "secondary"
                secondary_count += 1
            else:
                layout[wid] = "hidden"

    visible_ids = [wid for wid in ranked_ids if layout[wid] != "hidden"]
    reasoning = (
        f"Focus mode capped visible surface to top 2 widgets ({visible_ids[0]}, {visible_ids[1]})."
        if focus_mode
        else f"Ranked {ranked_ids[0]} highest ({score_details[ranked_ids[0]]['score']}/100) for {intent}; showing {len(visible_ids)} of 6 widgets."
    )

    return {
        "order": ranked_ids,
        "layout": layout,
        "scores": score_details,
        "reasoning": reasoning,
    }


def interpret_intent(query: str, focus_mode: bool = False) -> dict[str, Any]:
    started = time.perf_counter()
    cleaned = sanitize_text(query, max_length=200)
    intent, confidence = classify_query(cleaned)
    engine = "flask-scorer"

    if cleaned and confidence < 0.6:
        claude_match = call_claude_classifier(cleaned)
        if claude_match is not None:
            intent, confidence = claude_match
            engine = "claude-api"

    meta = INTENT_METADATA[intent]
    biases = feedback_store.get_biases(intent)
    ranked = score_and_rank_widgets(intent=intent, focus_mode=focus_mode, biases=biases)
    latency_ms = round((time.perf_counter() - started) * 1000, 2)

    return {
        "intent": intent,
        "label": meta["label"],
        "confidence": confidence,
        "engine": engine,
        "latencyMs": latency_ms,
        "workflowSteps": meta["workflowSteps"],
        "layout": ranked["layout"],
        "order": ranked["order"],
        "scores": ranked["scores"],
        "feedbackBiases": biases,
        "reasoning": ranked["reasoning"],
    }
