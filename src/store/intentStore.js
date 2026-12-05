import { create } from 'zustand';
import {
  baseKpis,
  funnelStages,
  initialEvents,
  initialTransactions,
  WIDGET_LABELS,
} from '../data/mockData.js';
import {
  answerNaturalQuery,
  DATE_RANGE_PRESETS,
  detectComparison,
  INTENT_METADATA,
  interpretIntentApi,
  interpretIntentLocally,
  isQueryIntent,
  postFeedbackApi,
  scoreAndRankWidgets,
} from '../engine/intentClassifier.js';

const FEEDBACK_STORAGE_KEY = 'reframe_feedback_biases_v1';
const THEME_STORAGE_KEY = 'reframe_theme';
const NOTES_STORAGE_KEY = 'reframe_notes';
const DATERANGE_STORAGE_KEY = 'reframe_daterange';
const ONBOARDED_STORAGE_KEY = 'reframe_onboarded';

const tabId = Math.random().toString(36).slice(2, 8);
const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('reframe_sync') : null;

let toastTimeoutId = null;
let highlightTimeoutId = null;
let autoDemoTimers = [];

export const AUTO_DEMO_SEQUENCE = [
  { text: "Investigate today's failed transactions", status: 'investigating payment failures' },
  { text: 'Compare Q3 vs Q4 revenue', status: 'comparing quarterly revenue' },
  { text: 'Analyze user funnel drop-off', status: 'analyzing user funnel' },
  { text: 'Show dashboard overview', status: 'returning to overview' },
];

function clearAutoDemoTimers() {
  autoDemoTimers.forEach((id) => clearTimeout(id));
  autoDemoTimers = [];
}

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    return;
  }
}

function loadInitialTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadInitialDateRange() {
  const saved = readJsonStorage(DATERANGE_STORAGE_KEY, null);
  if (saved && DATE_RANGE_PRESETS[saved.preset]) return saved.preset;
  return '30d';
}

function extractPrimaryIds(layout) {
  return Object.entries(layout || {})
    .filter(([, tier]) => typeof tier === 'string' && tier.includes('primary'))
    .map(([id]) => id);
}

function deriveFeedbackLists(intentBiases = {}) {
  const pinnedWidgets = [];
  const dismissedWidgets = [];
  for (const [wid, bias] of Object.entries(intentBiases)) {
    if (bias > 0) pinnedWidgets.push(wid);
    else if (bias < 0) dismissedWidgets.push(wid);
  }
  return { pinnedWidgets, dismissedWidgets };
}

function freshTimestamps() {
  const now = Date.now();
  return { kpi: now, failed_tx: now, revenue: now, root_cause: now, funnel: now, events: now };
}

export function evaluateNextSuggestion(state) {
  if (state.comparisonState || state.queryAnswer) return null;
  const unresolvedCount = (state.transactions || []).filter((t) => t.status === 'failed').length;
  const rangeFactor = (DATE_RANGE_PRESETS[state.dateRangePreset] || DATE_RANGE_PRESETS['30d']).factor;
  const failures = Math.max(unresolvedCount, Math.round((baseKpis.baselineDailyFailures + unresolvedCount) * Math.max(0.4, rangeFactor)));
  const activationRate = Math.round((funnelStages[2]?.count / funnelStages[0]?.count) * 100) || 31;

  if (state.currentIntent === 'investigate_failures' && failures > 100) {
    return {
      text: 'Revenue may be impacted — compare Q3 vs Q4 revenue',
      query: 'Compare Q3 vs Q4 revenue',
    };
  }
  if (state.currentIntent === 'compare_revenue') {
    return {
      text: 'Inspect revenue blockers — investigate failed transactions',
      query: "Investigate today's failed transactions",
    };
  }
  if (state.currentIntent === 'user_funnel' && activationRate < 35) {
    return {
      text: 'Low activation may affect growth — compare Q3 vs Q4',
      query: 'Compare Q3 vs Q4 revenue',
    };
  }
  return {
    text: 'Explore user drop-off — analyze user funnel',
    query: 'Analyze user funnel drop-off',
  };
}

const storedInitialBiases = readJsonStorage(FEEDBACK_STORAGE_KEY, {});
const initialOverviewBiases = storedInitialBiases.overview || {};
const initialResult = interpretIntentLocally('Show dashboard overview', false, initialOverviewBiases);
const initialFeedbackLists = deriveFeedbackLists(initialOverviewBiases);
const initialNotes = readJsonStorage(NOTES_STORAGE_KEY, {});

export const useIntentStore = create((set, get) => ({
  theme: loadInitialTheme(),
  dateRangePreset: loadInitialDateRange(),
  peerLive: false,
  lastPeerSeen: 0,

  currentIntent: initialResult.intent,
  queryInput: '',
  intentLabel: initialResult.label,
  confidence: initialResult.confidence,
  altSuggestions: [],
  engine: initialResult.engine,
  latencyMs: initialResult.latencyMs,
  workflowSteps: initialResult.workflowSteps,
  layout: initialResult.layout,
  order: initialResult.order,
  scores: initialResult.scores,
  reasoning: initialResult.reasoning,

  comparisonState: null,
  queryAnswer: null,
  focusMode: false,
  isInterpreting: false,
  showTelemetry: false,
  workspaceOpen: false,
  notFound: false,

  feedbackBiases: storedInitialBiases,
  pinnedWidgets: initialFeedbackLists.pinnedWidgets,
  dismissedWidgets: initialFeedbackLists.dismissedWidgets,
  undoStack: [],

  widgetNotes: initialNotes && typeof initialNotes === 'object' ? initialNotes : {},
  openNoteIds: {},
  widgetLastUpdated: freshTimestamps(),

  onboardingStep: null,

  autoDemoRunning: false,
  autoDemoProgress: 0,
  autoDemoStepIndex: null,
  autoDemoStatus: '',

  transactions: initialTransactions,
  events: initialEvents,
  selectedTxId: null,
  selectedCauseKey: null,
  highlightedWidgetId: null,
  newlyPromotedIds: [],
  a11yAnnouncement: 'Dashboard initialized in overview mode showing 6 panels.',

  sessionStats: {
    totalIntents: 0,
    counts: {},
    intentTimes: [],
    startedAt: Date.now(),
  },

  history: [
    {
      id: 'init-overview',
      intent: 'overview',
      query: 'Show dashboard overview',
      label: INTENT_METADATA.overview.label,
      timestamp: 'init',
      snapshot: {
        currentIntent: 'overview',
        queryInput: 'Show dashboard overview',
        intentLabel: INTENT_METADATA.overview.label,
        confidence: initialResult.confidence,
        engine: initialResult.engine,
        latencyMs: initialResult.latencyMs,
        workflowSteps: initialResult.workflowSteps,
        layout: initialResult.layout,
        order: initialResult.order,
        scores: initialResult.scores,
        reasoning: initialResult.reasoning,
      },
    },
  ],

  toast: {
    visible: false,
    message: '',
    type: 'success',
  },

  setQueryInput: (queryInput) => set({ queryInput }),
  setNotFound: (notFound) => set({ notFound }),
  toggleTelemetry: () => set((state) => ({ showTelemetry: !state.showTelemetry })),

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    if (next === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
    set({ theme: next });
  },

  setDateRangePreset: (preset) => {
    const resolved = DATE_RANGE_PRESETS[preset] ? preset : '30d';
    writeJsonStorage(DATERANGE_STORAGE_KEY, {
      preset: resolved,
      label: DATE_RANGE_PRESETS[resolved].label,
      days: DATE_RANGE_PRESETS[resolved].days,
    });
    set({ dateRangePreset: resolved, widgetLastUpdated: freshTimestamps() });
  },

  toggleWidgetNote: (id) => {
    set((state) => ({
      openNoteIds: { ...state.openNoteIds, [id]: !state.openNoteIds[id] },
    }));
  },

  setWidgetNote: (id, value) => {
    set((state) => {
      const nextNotes = { ...state.widgetNotes, [id]: value };
      const cleaned = {};
      for (const [k, v] of Object.entries(nextNotes)) {
        if (String(v || '').length > 0) cleaned[k] = v;
      }
      writeJsonStorage(NOTES_STORAGE_KEY, cleaned);
      return { widgetNotes: cleaned };
    });
  },

  setWorkspaceOpen: (workspaceOpen) => {
    if (!workspaceOpen && get().autoDemoRunning) {
      get().stopAutoDemo({ silent: true });
    }
    set({ workspaceOpen, notFound: false });
    if (typeof window !== 'undefined' && window.history?.pushState) {
      const targetPath = workspaceOpen ? '/workspace' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  },

  stopAutoDemo: ({ silent = false } = {}) => {
    clearAutoDemoTimers();
    const wasRunning = get().autoDemoRunning;
    set({
      autoDemoRunning: false,
      autoDemoProgress: 0,
      autoDemoStepIndex: null,
      autoDemoStatus: '',
    });
    if (!silent && wasRunning) {
      set({ queryInput: '' });
      get().showToast('Demo stopped — try it yourself.', 'success');
    }
  },

  startAutoDemo: () => {
    clearAutoDemoTimers();
    get().setWorkspaceOpen(true);
    set({
      autoDemoRunning: true,
      autoDemoProgress: 0,
      autoDemoStepIndex: null,
      autoDemoStatus: 'starting demo...',
      queryInput: '',
      comparisonState: null,
      queryAnswer: null,
    });
    get().showToast('Auto demo starting in full workspace...', 'success');

    const runStep = (index) => {
      if (!get().autoDemoRunning) return;
      if (index >= AUTO_DEMO_SEQUENCE.length) {
        clearAutoDemoTimers();
        set({
          autoDemoRunning: false,
          autoDemoStepIndex: null,
          autoDemoProgress: 100,
          autoDemoStatus: 'demo complete — try it yourself',
          queryInput: '',
        });
        get().showToast('Demo complete. Now you try it.', 'success');
        const resetId = setTimeout(() => {
          if (!get().autoDemoRunning) {
            set({ autoDemoProgress: 0, autoDemoStatus: '' });
          }
        }, 1600);
        autoDemoTimers.push(resetId);
        return;
      }

      const step = AUTO_DEMO_SEQUENCE[index];
      set({
        autoDemoStepIndex: index + 1,
        autoDemoProgress: (index / AUTO_DEMO_SEQUENCE.length) * 100,
        autoDemoStatus: step.status,
        queryInput: '',
      });

      let charIdx = 0;
      const typeNext = () => {
        if (!get().autoDemoRunning) return;
        if (charIdx < step.text.length) {
          charIdx += 1;
          set({ queryInput: step.text.slice(0, charIdx) });
          autoDemoTimers.push(setTimeout(typeNext, 42));
        } else {
          const fireId = setTimeout(() => {
            if (!get().autoDemoRunning) return;
            get().submitIntent(step.text, { pushHistory: false, fromAutoDemo: true });
            const nextId = setTimeout(() => {
              if (get().autoDemoRunning) runStep(index + 1);
            }, 2800);
            autoDemoTimers.push(nextId);
          }, 480);
          autoDemoTimers.push(fireId);
        }
      };
      typeNext();
    };

    autoDemoTimers.push(
      setTimeout(() => {
        if (get().autoDemoRunning) runStep(0);
      }, 650)
    );
  },

  toggleAutoDemo: () => {
    if (get().autoDemoRunning) {
      get().stopAutoDemo();
    } else {
      get().startAutoDemo();
    }
  },

  showToast: (message, type = 'success') => {
    if (toastTimeoutId) clearTimeout(toastTimeoutId);
    set({ toast: { visible: true, message, type } });
    toastTimeoutId = setTimeout(() => {
      set((state) => ({ toast: { ...state.toast, visible: false } }));
    }, 3200);
  },

  focusWidgetById: (widgetId) => {
    if (highlightTimeoutId) clearTimeout(highlightTimeoutId);
    set({ highlightedWidgetId: widgetId });
    const el =
      document.getElementById(`widget-${widgetId}`) ||
      document.getElementById(`demo-widget-${widgetId}`) ||
      document.querySelector(`[data-widget-id="${widgetId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      el.focus?.({ preventScroll: true });
    }
    highlightTimeoutId = setTimeout(() => {
      set({ highlightedWidgetId: null });
    }, 1800);
  },

  selectTransaction: (txId) => {
    set((state) => {
      if (state.selectedTxId === txId) {
        return { selectedTxId: null, selectedCauseKey: null };
      }
      const match = state.transactions.find((t) => t.id === txId);
      return {
        selectedTxId: txId,
        selectedCauseKey: match ? match.causeKey : null,
      };
    });
  },

  selectCause: (causeKey) => {
    set((state) => ({
      selectedCauseKey: state.selectedCauseKey === causeKey ? null : causeKey,
      selectedTxId: null,
    }));
  },

  clearSelection: () => set({ selectedTxId: null, selectedCauseKey: null }),

  resolveTransaction: (txId, resolutionType) => {
    if (resolutionType !== 'retried' && resolutionType !== 'refunded') return;
    const state = get();
    const target = state.transactions.find((t) => t.id === txId);
    if (!target || target.status !== 'failed') return;

    const eventMsg =
      resolutionType === 'retried'
        ? `Manual retry queued for ${txId}`
        : `Refund issued for ${txId} ($${target.amount})`;

    const liveEvent = {
      id: `ev-${Date.now()}-${txId}`,
      time: 'Just now',
      message: eventMsg,
      severity: 'ok',
      txId,
      causeKey: target.causeKey,
    };

    set((prev) => ({
      transactions: prev.transactions.map((tx) =>
        tx.id === txId ? { ...tx, status: resolutionType } : tx
      ),
      events: [liveEvent, ...prev.events],
      a11yAnnouncement: eventMsg,
    }));

    get().showToast(eventMsg, 'success');
  },

  closeQueryAnswer: () => set({ queryAnswer: null }),

  exitComparisonMode: () => {
    set({ comparisonState: null });
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#intent=${get().currentIntent}`);
    }
    get().showToast('Exited comparison mode.', 'success');
  },

  renderComparison: (keyA, keyB, { skipHash = false, skipToast = false } = {}) => {
    const intentA = INTENT_METADATA[keyA] ? keyA : 'investigate_failures';
    const intentB = INTENT_METADATA[keyB] ? keyB : 'compare_revenue';
    set({
      comparisonState: { a: intentA, b: intentB },
      queryAnswer: null,
      confidence: 0.9,
      altSuggestions: [],
      intentLabel: `comparison: ${intentA.replace('_', ' ')} vs ${intentB.replace('_', ' ')}`,
      widgetLastUpdated: freshTimestamps(),
    });
    if (!skipHash && typeof window !== 'undefined') {
      window.history.replaceState(
        null,
        '',
        `#intent=compare&a=${encodeURIComponent(intentA)}&b=${encodeURIComponent(intentB)}`
      );
    }
    if (!skipToast) {
      get().showToast(
        `Comparing ${intentA.replace('_', ' ')} vs ${intentB.replace('_', ' ')}`,
        'success'
      );
    }
  },

  copyShareLink: async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      get().showToast('Shareable layout link copied.', 'success');
    } catch {
      get().showToast('Shareable URL updated in address bar.', 'success');
    }
  },

  exportPdfReport: () => {
    get().showToast('Preparing PDF report...', 'success');
    setTimeout(() => {
      window.print();
    }, 350);
  },

  startOnboardingIfNew: () => {
    try {
      if (!window.localStorage.getItem(ONBOARDED_STORAGE_KEY)) {
        set({ onboardingStep: 0 });
      }
    } catch {
      return;
    }
  },

  nextOnboardingStep: () => {
    const step = get().onboardingStep;
    if (step === null) return;
    if (step >= 3) {
      get().endOnboarding();
    } else {
      set({ onboardingStep: step + 1 });
    }
  },

  endOnboarding: () => {
    try {
      window.localStorage.setItem(ONBOARDED_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    set({ onboardingStep: null });
  },

  replayOnboardingTour: () => {
    try {
      window.localStorage.removeItem(ONBOARDED_STORAGE_KEY);
    } catch {
      // ignore
    }
    set({ onboardingStep: 0, workspaceOpen: false });
  },

  resetSessionAnalytics: () => {
    set({
      sessionStats: {
        totalIntents: 0,
        counts: {},
        intentTimes: [],
        startedAt: Date.now(),
      },
    });
    get().showToast('Session analytics reset.', 'success');
  },

  initSyncChannel: () => {
    if (!syncChannel) return () => {};
    const onMessage = (event) => {
      const msg = event.data;
      if (!msg || msg.from === tabId) return;
      const now = Date.now();
      if (msg.type === 'heartbeat') {
        set({ lastPeerSeen: now, peerLive: true });
        syncChannel.postMessage({ type: 'heartbeat_ack', from: tabId });
      } else if (msg.type === 'heartbeat_ack') {
        set({ lastPeerSeen: now, peerLive: true });
      } else if (msg.type === 'intent' && msg.query) {
        set({ lastPeerSeen: now, peerLive: true });
        get().submitIntent(msg.query, {
          skipToast: true,
          skipHash: true,
          fromSync: true,
        });
        get().showToast('Layout synced from another tab.', 'success');
      }
    };
    syncChannel.onmessage = onMessage;
    syncChannel.postMessage({ type: 'heartbeat', from: tabId });

    const intervalId = setInterval(() => {
      syncChannel.postMessage({ type: 'heartbeat', from: tabId });
      const elapsed = Date.now() - get().lastPeerSeen;
      if (get().peerLive && elapsed >= 6500) {
        set({ peerLive: false });
      }
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  },

  applyHashIntent: () => {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash;
    if (!hash.startsWith('#intent=')) return false;
    const raw = hash.slice('#intent='.length);
    if (raw.startsWith('compare&')) {
      const params = new URLSearchParams(raw.slice('compare&'.length));
      const a = params.get('a');
      const b = params.get('b');
      if (INTENT_METADATA[a] && INTENT_METADATA[b]) {
        get().renderComparison(a, b, { skipHash: true, skipToast: true });
        return true;
      }
    }
    if (INTENT_METADATA[raw]) {
      const queryMap = {
        overview: 'Show dashboard overview',
        investigate_failures: "Investigate today's failed transactions",
        compare_revenue: 'Compare Q3 vs Q4 revenue',
        user_funnel: 'Analyze user funnel drop-off',
      };
      get().submitIntent(queryMap[raw] || raw, {
        skipToast: true,
        skipHash: true,
        pushHistory: false,
        recordUndo: false,
      });
      return true;
    }
    return false;
  },

  submitIntent: async (explicitQuery, options = {}) => {
    const {
      skipToast = false,
      pushHistory = true,
      recordUndo = true,
      skipHash = false,
      fromSync = false,
      fromAutoDemo = false,
    } = options;
    if (!fromAutoDemo && get().autoDemoRunning) {
      get().stopAutoDemo({ silent: true });
    }
    const state = get();
    const raw = typeof explicitQuery === 'string' ? explicitQuery : state.queryInput;
    const trimmed = raw.trim();

    if (!trimmed) {
      get().showToast('Type a goal first — e.g. "failed transactions today"', 'error');
      return;
    }

    if (isQueryIntent(trimmed)) {
      const unresolved = state.transactions.filter((t) => t.status === 'failed').length;
      const failedCount = baseKpis.baselineDailyFailures + unresolved;
      set({
        queryInput: trimmed,
        queryAnswer: {
          query: trimmed,
          answer: answerNaturalQuery(trimmed, { failedCount, uptime: baseKpis.uptimeLabel }),
        },
      });
      return;
    }

    const cmp = detectComparison(trimmed);
    if (cmp) {
      set({ queryInput: trimmed });
      get().renderComparison(cmp.a, cmp.b, { skipHash, skipToast });
      return;
    }

    const snapshot = recordUndo
      ? {
          currentIntent: state.currentIntent,
          queryInput: state.queryInput,
          intentLabel: state.intentLabel,
          confidence: state.confidence,
          engine: state.engine,
          latencyMs: state.latencyMs,
          workflowSteps: state.workflowSteps,
          layout: state.layout,
          order: state.order,
          scores: state.scores,
          reasoning: state.reasoning,
          feedbackBiases: state.feedbackBiases,
          pinnedWidgets: state.pinnedWidgets,
          dismissedWidgets: state.dismissedWidgets,
        }
      : null;

    set({ queryInput: trimmed, isInterpreting: true, comparisonState: null, queryAnswer: null });

    const predicted = interpretIntentLocally(trimmed, state.focusMode);
    const localBiases = state.feedbackBiases[predicted.intent] || {};

    const result = await interpretIntentApi({
      query: trimmed,
      focusMode: state.focusMode,
      localBiases,
    });

    const prevPrimary = extractPrimaryIds(state.layout);
    const nextPrimary = extractPrimaryIds(result.layout);
    const newlyPromotedIds = nextPrimary.filter((id) => !prevPrimary.includes(id));

    const resolvedBiases =
      result.feedbackBiases !== undefined
        ? result.feedbackBiases
        : state.feedbackBiases[result.intent] || {};
    const lists = deriveFeedbackLists(resolvedBiases);
    const conf = result.confidence ?? 0.9;
    const candidates = Object.keys(INTENT_METADATA).filter((k) => k !== result.intent);

    const visibleCount = Object.values(result.layout).filter((v) => v !== 'hidden').length;
    const timeStr = new Date().toTimeString().slice(0, 5);
    const entrySnapshot = {
      currentIntent: result.intent,
      queryInput: trimmed,
      intentLabel: result.label || INTENT_METADATA[result.intent]?.label || result.intent,
      confidence: conf,
      engine: result.engine ?? 'local-fallback',
      latencyMs: result.latencyMs ?? 2.0,
      workflowSteps: result.workflowSteps || INTENT_METADATA[result.intent]?.workflowSteps || [],
      layout: result.layout,
      order: result.order || Object.keys(result.layout),
      scores: result.scores || {},
      reasoning: result.reasoning || '',
    };

    const nextEntry = {
      id: `${result.intent}-${Date.now()}`,
      intent: result.intent,
      query: trimmed,
      label: entrySnapshot.intentLabel,
      timestamp: timeStr,
      snapshot: entrySnapshot,
    };

    set((prev) => {
      let nextHistory = prev.history;
      if (pushHistory) {
        const last = prev.history[prev.history.length - 1];
        if (last && last.intent === result.intent && last.query === trimmed) {
          nextHistory = [...prev.history.slice(0, -1), { ...last, timestamp: timeStr, snapshot: entrySnapshot }];
        } else {
          nextHistory = [...prev.history, nextEntry].slice(-8);
        }
      }

      const nextBiasesMap = { ...prev.feedbackBiases };
      if (Object.keys(resolvedBiases).length > 0) {
        nextBiasesMap[result.intent] = resolvedBiases;
      } else {
        delete nextBiasesMap[result.intent];
      }

      const now = Date.now();
      const prevStats = prev.sessionStats;
      const nextCounts = {
        ...prevStats.counts,
        [result.intent]: (prevStats.counts[result.intent] || 0) + (pushHistory ? 1 : 0),
      };

      return {
        ...entrySnapshot,
        altSuggestions: conf < 0.6 ? candidates.slice(0, 2) : [],
        feedbackBiases: nextBiasesMap,
        pinnedWidgets: lists.pinnedWidgets,
        dismissedWidgets: lists.dismissedWidgets,
        undoStack: snapshot ? [...prev.undoStack, snapshot].slice(-10) : prev.undoStack,
        newlyPromotedIds,
        widgetLastUpdated: freshTimestamps(),
        isInterpreting: false,
        history: nextHistory,
        sessionStats: pushHistory
          ? {
              ...prevStats,
              totalIntents: prevStats.totalIntents + 1,
              counts: nextCounts,
              intentTimes: [...prevStats.intentTimes, now],
            }
          : prevStats,
        a11yAnnouncement: `Layout morphed to ${result.intent.replace('_', ' ')} with ${visibleCount} visible widgets.`,
      };
    });

    if (!skipHash && typeof window !== 'undefined' && !state.notFound) {
      window.history.replaceState(null, '', `#intent=${result.intent}`);
    }

    if (!fromSync && syncChannel) {
      syncChannel.postMessage({ type: 'intent', key: result.intent, query: trimmed, from: tabId });
    }

    if (result.rateLimited) {
      get().showToast(result.errorMessage, 'error');
    } else if (!skipToast) {
      get().showToast(`Interface restructured for: ${trimmed.slice(0, 40)}`, 'success');
    }
  },

  undoMorph: () => {
    const state = get();
    if (state.undoStack.length === 0) return;

    const snapshot = state.undoStack[state.undoStack.length - 1];
    const nextStack = state.undoStack.slice(0, -1);
    const prevPrimary = extractPrimaryIds(state.layout);
    const nextPrimary = extractPrimaryIds(snapshot.layout);
    const newlyPromotedIds = nextPrimary.filter((id) => !prevPrimary.includes(id));

    writeJsonStorage(FEEDBACK_STORAGE_KEY, snapshot.feedbackBiases);

    set({
      currentIntent: snapshot.currentIntent,
      queryInput: snapshot.queryInput,
      intentLabel: snapshot.intentLabel,
      confidence: snapshot.confidence,
      engine: snapshot.engine,
      latencyMs: snapshot.latencyMs,
      workflowSteps: snapshot.workflowSteps,
      layout: snapshot.layout,
      order: snapshot.order,
      scores: snapshot.scores,
      reasoning: snapshot.reasoning,
      feedbackBiases: snapshot.feedbackBiases,
      pinnedWidgets: snapshot.pinnedWidgets,
      dismissedWidgets: snapshot.dismissedWidgets,
      comparisonState: null,
      queryAnswer: null,
      undoStack: nextStack,
      newlyPromotedIds,
      widgetLastUpdated: freshTimestamps(),
      a11yAnnouncement: `Reverted layout to ${snapshot.currentIntent.replace('_', ' ')}.`,
    });

    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#intent=${snapshot.currentIntent}`);
    }

    get().showToast(`Reverted layout to ${snapshot.currentIntent.replace('_', ' ')}`, 'success');
  },

  restoreFromHistory: async (item) => {
    const state = get();
    if (item?.snapshot) {
      const snap = item.snapshot;
      const biases = state.feedbackBiases[snap.currentIntent] || {};
      const ranked = scoreAndRankWidgets(snap.currentIntent, state.focusMode, biases);
      set((prev) => ({
        undoStack: [
          ...prev.undoStack,
          {
            currentIntent: prev.currentIntent,
            queryInput: prev.queryInput,
            intentLabel: prev.intentLabel,
            confidence: prev.confidence,
            engine: prev.engine,
            latencyMs: prev.latencyMs,
            workflowSteps: prev.workflowSteps,
            layout: prev.layout,
            order: prev.order,
            scores: prev.scores,
            reasoning: prev.reasoning,
            feedbackBiases: prev.feedbackBiases,
            pinnedWidgets: prev.pinnedWidgets,
            dismissedWidgets: prev.dismissedWidgets,
          },
        ].slice(-10),
        ...snap,
        layout: ranked.layout,
        order: ranked.order,
        scores: ranked.scores,
        comparisonState: null,
        queryAnswer: null,
        widgetLastUpdated: freshTimestamps(),
      }));
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#intent=${snap.currentIntent}`);
      }
      get().showToast(`Layout restored to: ${snap.currentIntent.replace('_', ' ')}`, 'success');
      return;
    }
    set({ queryInput: item.query });
    await get().submitIntent(item.query, { skipToast: true, pushHistory: false });
    get().showToast(`Restored intent: ${item.intent.replace('_', ' ')}`, 'success');
  },

  toggleFocusMode: async () => {
    const nextFocus = !get().focusMode;
    set({ focusMode: nextFocus });
    const activeQuery = get().queryInput.trim() || `Show ${get().currentIntent.replace('_', ' ')}`;
    await get().submitIntent(activeQuery, { skipToast: true, pushHistory: false });
    get().showToast(
      nextFocus ? 'Focus A11y mode enabled (top 2 widgets)' : 'Standard grid layout restored',
      'success'
    );
  },

  sendFeedback: async (widgetId, action) => {
    const state = get();
    const intent = state.currentIntent;
    const prevSnapshot = {
      currentIntent: state.currentIntent,
      queryInput: state.queryInput,
      intentLabel: state.intentLabel,
      confidence: state.confidence,
      engine: state.engine,
      latencyMs: state.latencyMs,
      workflowSteps: state.workflowSteps,
      layout: state.layout,
      order: state.order,
      scores: state.scores,
      reasoning: state.reasoning,
      feedbackBiases: state.feedbackBiases,
      pinnedWidgets: state.pinnedWidgets,
      dismissedWidgets: state.dismissedWidgets,
    };

    const currentBiases = { ...(state.feedbackBiases[intent] || {}) };

    if (action === 'reset') {
      if (widgetId) delete currentBiases[widgetId];
      else Object.keys(currentBiases).forEach((k) => delete currentBiases[k]);
    } else if (action === 'pin') {
      currentBiases[widgetId] = 25;
    } else if (action === 'dismiss') {
      currentBiases[widgetId] = -25;
    }

    const nextBiases = { ...state.feedbackBiases, [intent]: currentBiases };
    if (Object.keys(currentBiases).length === 0) delete nextBiases[intent];

    const lists = deriveFeedbackLists(currentBiases);
    writeJsonStorage(FEEDBACK_STORAGE_KEY, nextBiases);
    set((prev) => ({
      feedbackBiases: nextBiases,
      pinnedWidgets: lists.pinnedWidgets,
      dismissedWidgets: lists.dismissedWidgets,
      undoStack: [...prev.undoStack, prevSnapshot].slice(-10),
    }));

    const feedbackRes = await postFeedbackApi({ intent, widgetId, action });
    const activeQuery = state.queryInput.trim() || `Show ${intent.replace('_', ' ')}`;
    await get().submitIntent(activeQuery, {
      skipToast: true,
      pushHistory: false,
      recordUndo: false,
    });

    const label = widgetId ? WIDGET_LABELS[widgetId] || widgetId : 'all widgets';
    const actionMsg =
      action === 'pin'
        ? `Pinned ${label} for ${intent} (+25 score)`
        : action === 'dismiss'
          ? `Dismissed ${label} for ${intent} (-25 score)`
          : widgetId
            ? `Reset feedback for ${label}`
            : `Reset feedback biases for ${intent}`;
    get().showToast(
      feedbackRes?.networkError ? `${actionMsg} (saved locally)` : actionMsg,
      'success'
    );
  },

  submitFeedback: async (widgetId, action) => {
    return get().sendFeedback(widgetId, action);
  },
}));
