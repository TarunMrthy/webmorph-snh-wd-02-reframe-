export const WIDGET_IDS = ['kpi', 'failed_tx', 'revenue', 'root_cause', 'funnel', 'events'];

export const INTENT_METADATA = {
  overview: {
    label: 'overview — showing all panels',
    workflowSteps: [
      { id: 'step-kpi', label: 'KPI Summary', widgetId: 'kpi' },
      { id: 'step-tx', label: 'Failed Transactions', widgetId: 'failed_tx' },
      { id: 'step-rev', label: 'Revenue Trend', widgetId: 'revenue' },
      { id: 'step-funnel', label: 'User Funnel', widgetId: 'funnel' },
    ],
  },
  investigate_failures: {
    label: 'intent: investigate failures — focusing critical panels',
    workflowSteps: [
      { id: 'step-tx', label: 'Failed Transactions', widgetId: 'failed_tx' },
      { id: 'step-root', label: 'Root Cause', widgetId: 'root_cause' },
      { id: 'step-events', label: 'Event Timeline', widgetId: 'events' },
      { id: 'step-resolve', label: 'Resolve', widgetId: 'failed_tx' },
    ],
  },
  compare_revenue: {
    label: 'intent: revenue comparison — Q3 vs Q4',
    workflowSteps: [
      { id: 'step-rev', label: 'Q3 vs Q4 Revenue', widgetId: 'revenue' },
      { id: 'step-kpi', label: 'KPI Summary', widgetId: 'kpi' },
      { id: 'step-events', label: 'Event Timeline', widgetId: 'events' },
      { id: 'step-review', label: 'Export Brief', widgetId: 'revenue' },
    ],
  },
  user_funnel: {
    label: 'intent: user analysis — funnel + retention',
    workflowSteps: [
      { id: 'step-funnel', label: 'User Funnel', widgetId: 'funnel' },
      { id: 'step-kpi', label: 'Active KPIs', widgetId: 'kpi' },
      { id: 'step-events', label: 'Event Timeline', widgetId: 'events' },
      { id: 'step-optimize', label: 'Optimize Drop-off', widgetId: 'funnel' },
    ],
  },
};

export const QUICK_INTENT_CHIPS = [
  {
    id: 'investigate_failures',
    chipLabel: 'failed transactions',
    query: "Investigate today's failed transactions",
  },
  {
    id: 'compare_revenue',
    chipLabel: 'Q3 vs Q4',
    query: 'Compare Q3 vs Q4 revenue',
  },
  {
    id: 'user_funnel',
    chipLabel: 'user funnel',
    query: 'Analyze user funnel drop-off',
  },
  {
    id: 'overview',
    chipLabel: 'overview',
    query: 'Show dashboard overview',
  },
];

const INTENT_RELEVANCE = {
  overview: {
    kpi: 84,
    revenue: 70,
    failed_tx: 66,
    funnel: 46,
    root_cause: 44,
    events: 42,
  },
  investigate_failures: {
    failed_tx: 84,
    root_cause: 74,
    events: 62,
    kpi: 42,
    revenue: 14,
    funnel: 12,
  },
  compare_revenue: {
    revenue: 88,
    kpi: 72,
    events: 40,
    funnel: 22,
    failed_tx: 16,
    root_cause: 10,
  },
  user_funnel: {
    funnel: 88,
    kpi: 70,
    events: 42,
    revenue: 22,
    failed_tx: 14,
    root_cause: 10,
  },
};

const URGENCY_BOOSTS = {
  kpi: 8,
  failed_tx: 14,
  revenue: 4,
  root_cause: 10,
  funnel: 4,
  events: 12,
};

const KEYWORD_WEIGHTS = {
  investigate_failures: {
    fail: 2.0,
    failed: 2.5,
    failure: 2.5,
    failures: 2.5,
    error: 2.0,
    decline: 2.0,
    declined: 2.0,
    broken: 1.8,
    issue: 1.5,
    bug: 1.5,
    payment: 1.6,
    transaction: 1.8,
    transactions: 2.0,
    crash: 1.8,
    reject: 1.8,
    timeout: 2.0,
    gateway: 1.6,
    degraded: 1.8,
    incident: 1.6,
    'root cause': 2.4,
  },
  compare_revenue: {
    compare: 2.2,
    q3: 2.5,
    q4: 2.5,
    revenue: 2.5,
    growth: 1.8,
    vs: 1.8,
    versus: 1.8,
    quarter: 2.0,
    sales: 2.0,
    mrr: 2.0,
    arr: 2.0,
    mtd: 1.6,
  },
  user_funnel: {
    user: 1.6,
    users: 1.8,
    churn: 2.4,
    funnel: 2.6,
    retention: 2.4,
    signup: 2.2,
    signups: 2.2,
    drop: 2.0,
    'drop-off': 2.5,
    dropoff: 2.5,
    conversion: 2.2,
    activate: 1.8,
    activated: 1.8,
    paid: 1.6,
    behaviour: 1.8,
    behavior: 1.8,
  },
  overview: {
    overview: 2.8,
    summary: 2.4,
    dashboard: 2.2,
    all: 1.8,
    home: 1.8,
    reset: 2.4,
    everything: 2.0,
    kpi: 1.8,
  },
};

function clamp(low, high, value) {
  return Math.max(low, Math.min(high, value));
}

function classifyKeywords(query) {
  const lower = (query || '').toLowerCase().trim();
  if (!lower) return { intent: 'overview', confidence: 1.0 };

  const tokens = new Set(lower.match(/[a-z0-9-]+/g) || []);
  const scores = {};

  for (const [intent, weights] of Object.entries(KEYWORD_WEIGHTS)) {
    let score = 0;
    for (const [phrase, weight] of Object.entries(weights)) {
      if (phrase.includes(' ') || phrase.includes('-')) {
        if (lower.includes(phrase)) score += weight;
      } else if (tokens.has(phrase) || (phrase.length >= 4 && lower.includes(phrase))) {
        score += weight;
      }
    }
    scores[intent] = score;
  }

  let bestIntent = 'overview';
  let bestScore = 0;
  for (const [intent, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  if (bestScore <= 0) {
    return { intent: 'overview', confidence: 0.42 };
  }

  const confidence = Math.min(0.98, Number((0.55 + bestScore * 0.09).toFixed(2)));
  return { intent: bestIntent, confidence };
}

export function scoreAndRankWidgets(intent, focusMode = false, biases = {}) {
  const relevanceMap = INTENT_RELEVANCE[intent] || INTENT_RELEVANCE.overview;
  const scores = {};
  const rankedIds = [...WIDGET_IDS];

  for (const widgetId of WIDGET_IDS) {
    const relevance = relevanceMap[widgetId];
    const urgency = URGENCY_BOOSTS[widgetId];
    const bias = Number(biases[widgetId] || 0);
    const clutterPenalty = focusMode && relevance < 65 ? 18 : 0;
    const finalScore = clamp(0, 100, relevance + urgency + bias - clutterPenalty);

    scores[widgetId] = {
      score: finalScore,
      intent_relevance: relevance,
      urgency_boost: urgency,
      user_feedback_bias: bias,
      a11y_clutter_penalty: clutterPenalty,
    };
  }

  rankedIds.sort((a, b) => scores[b].score - scores[a].score);

  const layout = {};

  if (focusMode) {
    rankedIds.forEach((wid, idx) => {
      if (idx === 0) layout[wid] = 'primary span-2';
      else if (idx === 1) layout[wid] = 'primary';
      else layout[wid] = 'hidden';
    });
  } else if (intent === 'overview') {
    rankedIds.forEach((wid, idx) => {
      if (idx === 0) layout[wid] = 'primary span-2';
      else if (idx <= 2) layout[wid] = 'primary';
      else layout[wid] = 'secondary';
    });
  } else {
    let primaryCount = 0;
    let secondaryCount = 0;
    rankedIds.forEach((wid, idx) => {
      const score = scores[wid].score;
      const bias = scores[wid].user_feedback_bias;

      if (idx === 0) {
        layout[wid] = 'primary span-2';
        primaryCount += 1;
      } else if (idx === 1) {
        layout[wid] = 'primary';
        primaryCount += 1;
      } else if (bias < 0) {
        layout[wid] = 'hidden';
      } else if (bias > 0) {
        layout[wid] = 'primary';
        primaryCount += 1;
      } else if (primaryCount < 3 && score >= 62) {
        layout[wid] = 'primary';
        primaryCount += 1;
      } else if (secondaryCount < 2 && score >= 34) {
        layout[wid] = 'secondary';
        secondaryCount += 1;
      } else {
        layout[wid] = 'hidden';
      }
    });
  }

  const visibleIds = rankedIds.filter((wid) => layout[wid] !== 'hidden');
  const reasoning = focusMode
    ? `Focus mode capped visible surface to top 2 widgets (${visibleIds[0]}, ${visibleIds[1]}).`
    : `Ranked ${rankedIds[0]} highest (${scores[rankedIds[0]].score}/100) for ${intent}; showing ${visibleIds.length} of 6 widgets.`;

  return { order: rankedIds, layout, scores, reasoning };
}

export const AUTOCOMPLETE_EXAMPLES = [
  "Investigate today's failed transactions",
  'Compare Q3 vs Q4 revenue',
  'Analyze user funnel drop-off',
  'Show dashboard overview',
  'What caused the payment spike?',
  "Show me today's anomalies",
  'Compare failed transactions vs revenue',
  'What was the highest revenue day?',
];

export const DATE_RANGE_PRESETS = {
  today: { preset: 'today', label: 'today', days: 1, factor: 0.14 },
  '7d': { preset: '7d', label: 'last 7 days', days: 7, factor: 0.45 },
  '30d': { preset: '30d', label: 'last 30 days', days: 30, factor: 1.0 },
};

const QUERY_PREFIXES = ['what', 'how', 'why', 'when', 'which', 'who', 'is', 'are', 'show me the', 'tell me'];

export function isQueryIntent(text) {
  const lower = String(text || '').trim().toLowerCase();
  return QUERY_PREFIXES.some((prefix) => lower === prefix || lower.startsWith(`${prefix} `));
}

export function answerNaturalQuery(text, { failedCount = 143, uptime = '98.1%' } = {}) {
  const lower = String(text || '').toLowerCase();
  if (lower.includes('highest revenue') || lower.includes('revenue')) {
    return 'Highest revenue day this period was Thursday at $340K, 18% above weekly average, led by Q4 enterprise renewals.';
  }
  if (lower.includes('fail') || lower.includes('payment') || lower.includes('spike') || lower.includes('error')) {
    return `${failedCount} transactions failed across gateway routes. Leading causes: insufficient funds (47%), expired cards (28%), and gateway timeouts (16%).`;
  }
  if (lower.includes('uptime') || lower.includes('gateway')) {
    return `Gateway uptime is ${uptime} over the active window. One degradation event on Stripe US-East lasted 23 minutes.`;
  }
  if (lower.includes('user') || lower.includes('signup') || lower.includes('funnel') || lower.includes('drop')) {
    return '14,200 active users this month. Biggest drop-off is at Sign-up (42% from Visited); activation stands at 31%.';
  }
  return "Try asking about 'failed transactions', 'highest revenue', 'gateway uptime', or 'user drop-off'.";
}

export function detectComparison(text) {
  const lower = String(text || '').toLowerCase();
  const separators = [' compared to ', ' versus ', ' vs '];
  for (const sep of separators) {
    const idx = lower.indexOf(sep);
    if (idx !== -1) {
      const leftText = text.slice(0, idx).trim();
      const rightText = text.slice(idx + sep.length).trim();
      const leftRes = classifyKeywords(leftText);
      const rightRes = classifyKeywords(rightText);
      if (leftRes.confidence > 0.5 && rightRes.confidence > 0.5 && leftRes.intent !== rightRes.intent) {
        return { a: leftRes.intent, b: rightRes.intent };
      }
    }
  }
  return null;
}

export function interpretIntentLocally(query, focusMode = false, biases = {}) {
  const started = performance.now();
  const cleaned = (query || '').trim().slice(0, 200);
  const { intent, confidence } = classifyKeywords(cleaned);
  const meta = INTENT_METADATA[intent] || INTENT_METADATA.overview;
  const ranked = scoreAndRankWidgets(intent, focusMode, biases);
  const latencyMs = Math.max(0.8, Number((performance.now() - started).toFixed(2)));
  const candidates = Object.keys(INTENT_METADATA).filter((k) => k !== intent);

  return {
    intent,
    label: meta.label,
    confidence,
    alt1: candidates[0] || 'investigate_failures',
    alt2: candidates[1] || 'compare_revenue',
    engine: 'local-fallback',
    latencyMs,
    workflowSteps: meta.workflowSteps,
    layout: ranked.layout,
    order: ranked.order,
    scores: ranked.scores,
    feedbackBiases: biases,
    reasoning: ranked.reasoning,
  };
}

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

function deriveOrderFromScores(scores, layout) {
  if (scores && typeof scores === 'object') {
    return Object.keys(scores).sort((a, b) => (scores[b]?.score || 0) - (scores[a]?.score || 0));
  }
  return Object.keys(layout || {});
}

export async function interpretIntentApi({
  query,
  focusMode = false,
  localBiases = {},
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  try {
    const res = await fetch(`${API_BASE}/api/interpret-intent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: String(query || '').slice(0, 200), focusMode }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.intent && data.layout && data.scores) {
        return {
          ...data,
          order: data.order || deriveOrderFromScores(data.scores, data.layout),
          networkError: false,
        };
      }
    }

    if (res.status === 429) {
      const fallback = interpretIntentLocally(query, focusMode, localBiases);
      return {
        ...fallback,
        networkError: false,
        rateLimited: true,
        errorMessage: 'Rate limit exceeded. Please wait before trying again.',
      };
    }

    const fallback = interpretIntentLocally(query, focusMode, localBiases);
    return { ...fallback, networkError: true };
  } catch {
    clearTimeout(timeoutId);
    const fallback = interpretIntentLocally(query, focusMode, localBiases);
    return { ...fallback, networkError: true };
  }
}

export async function postFeedbackApi({ intent, widgetId, action }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1200);

  try {
    const res = await fetch(`${API_BASE}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intent, widgetId, action }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return { ok: true, ...data, networkError: false };
    }
    return { ok: false, networkError: res.status >= 500 };
  } catch {
    clearTimeout(timeoutId);
    return { ok: false, networkError: true };
  }
}

async function submitStaticFormFallback(payload) {
  const formspreeUrl = import.meta.env.VITE_FORMSPREE_ENDPOINT?.trim();
  const web3formsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();

  if (formspreeUrl) {
    const res = await fetch(formspreeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        message: payload.message,
        _subject: `Reframe Contact from ${payload.name}`,
      }),
    });
    if (res.ok) {
      return { ok: true, forwarded: true, stored: false, networkError: false };
    }
  }

  if (web3formsKey) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3formsKey,
        name: payload.name,
        email: payload.email,
        message: payload.message,
        subject: `Reframe Contact from ${payload.name}`,
      }),
    });
    if (res.ok) {
      return { ok: true, forwarded: true, stored: false, networkError: false };
    }
  }

  return null;
}

export async function submitContactApi(payload) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      return {
        ok: true,
        stored: Boolean(data.stored),
        forwarded: Boolean(data.forwarded),
        message: data.message || 'Message sent successfully.',
        networkError: false,
      };
    }
    if (res.status === 400 && data.errors) {
      return { ok: false, errors: data.errors, networkError: false };
    }
    if (res.status === 429) {
      return {
        ok: false,
        error: data.error || 'Rate limit exceeded. Please try again shortly.',
        networkError: false,
      };
    }

    const staticFallback = await submitStaticFormFallback(payload).catch(() => null);
    if (staticFallback) return staticFallback;

    return {
      ok: false,
      networkError: true,
      error: 'Could not reach the server. Check your connection.',
    };
  } catch {
    clearTimeout(timeoutId);
    const staticFallback = await submitStaticFormFallback(payload).catch(() => null);
    if (staticFallback) return staticFallback;

    return {
      ok: false,
      networkError: true,
      error: 'Could not reach the server. Check your connection.',
    };
  }
}
