import { create } from 'zustand';
import {
  initialEvents,
  initialTransactions,
  WIDGET_LABELS,
} from '../data/mockData.js';
import {
  INTENT_METADATA,
  interpretIntentApi,
  interpretIntentLocally,
  postFeedbackApi,
} from '../engine/intentClassifier.js';

const FEEDBACK_STORAGE_KEY = 'reframe_feedback_biases_v1';
let toastTimeoutId = null;
let highlightTimeoutId = null;

function loadStoredBiases() {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredBiases(biases) {
  try {
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(biases));
  } catch {
    return;
  }
}

function extractPrimaryIds(layout) {
  return Object.entries(layout)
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

const storedInitialBiases = loadStoredBiases();
const initialOverviewBiases = storedInitialBiases.overview || {};
const initialResult = interpretIntentLocally('Show dashboard overview', false, initialOverviewBiases);
const initialFeedbackLists = deriveFeedbackLists(initialOverviewBiases);

export const useIntentStore = create((set, get) => ({
  currentIntent: initialResult.intent,
  queryInput: '',
  intentLabel: initialResult.label,
  confidence: initialResult.confidence,
  engine: initialResult.engine,
  latencyMs: initialResult.latencyMs,
  workflowSteps: initialResult.workflowSteps,
  layout: initialResult.layout,
  order: initialResult.order,
  scores: initialResult.scores,
  reasoning: initialResult.reasoning,

  focusMode: false,
  isInterpreting: false,
  showTelemetry: false,
  workspaceOpen: false,
  notFound: false,

  feedbackBiases: storedInitialBiases,
  pinnedWidgets: initialFeedbackLists.pinnedWidgets,
  dismissedWidgets: initialFeedbackLists.dismissedWidgets,
  undoStack: [],

  transactions: initialTransactions,
  events: initialEvents,
  selectedTxId: null,
  selectedCauseKey: null,
  highlightedWidgetId: null,
  newlyPromotedIds: [],
  a11yAnnouncement: 'Dashboard initialized in overview mode showing 6 panels.',

  history: [
    {
      id: 'init-overview',
      intent: 'overview',
      query: 'Show dashboard overview',
      label: INTENT_METADATA.overview.label,
      timestamp: 'init',
    },
  ],

  toast: {
    visible: false,
    message: '',
    type: 'success',
  },

  setQueryInput: (queryInput) => set({ queryInput }),

  setWorkspaceOpen: (workspaceOpen) => {
    set({ workspaceOpen, notFound: false });
    if (typeof window !== 'undefined' && window.history?.pushState) {
      const targetPath = workspaceOpen ? '/workspace' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  },

  setNotFound: (notFound) => set({ notFound }),
  toggleTelemetry: () => set((state) => ({ showTelemetry: !state.showTelemetry })),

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

  submitIntent: async (explicitQuery, options = {}) => {
    const { skipToast = false, pushHistory = true, recordUndo = true } = options;
    const state = get();
    const raw = typeof explicitQuery === 'string' ? explicitQuery : state.queryInput;
    const trimmed = raw.trim();

    if (!trimmed) {
      get().showToast('Type a goal first — e.g. "failed transactions today"', 'error');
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

    set({ queryInput: trimmed, isInterpreting: true });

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

    const visibleCount = Object.values(result.layout).filter((v) => v !== 'hidden').length;
    const timeStr = new Date().toTimeString().slice(0, 5);
    const nextEntry = {
      id: `${result.intent}-${Date.now()}`,
      intent: result.intent,
      query: trimmed,
      label: result.label || INTENT_METADATA[result.intent]?.label || result.intent,
      timestamp: timeStr,
    };

    set((prev) => {
      let nextHistory = prev.history;
      if (pushHistory) {
        const last = prev.history[prev.history.length - 1];
        if (last && last.intent === result.intent) {
          nextHistory = [
            ...prev.history.slice(0, -1),
            { ...last, query: trimmed, timestamp: timeStr },
          ];
        } else {
          nextHistory = [...prev.history, nextEntry].slice(-5);
        }
      }

      const nextBiasesMap = { ...prev.feedbackBiases };
      if (Object.keys(resolvedBiases).length > 0) {
        nextBiasesMap[result.intent] = resolvedBiases;
      } else {
        delete nextBiasesMap[result.intent];
      }

      return {
        currentIntent: result.intent,
        intentLabel: result.label || INTENT_METADATA[result.intent]?.label || result.intent,
        confidence: result.confidence ?? 0.9,
        engine: result.engine ?? 'local-fallback',
        latencyMs: result.latencyMs ?? 2.0,
        workflowSteps: result.workflowSteps || INTENT_METADATA[result.intent]?.workflowSteps || [],
        layout: result.layout,
        order: result.order || Object.keys(result.layout),
        scores: result.scores || {},
        reasoning: result.reasoning || '',
        feedbackBiases: nextBiasesMap,
        pinnedWidgets: lists.pinnedWidgets,
        dismissedWidgets: lists.dismissedWidgets,
        undoStack: snapshot ? [...prev.undoStack, snapshot].slice(-10) : prev.undoStack,
        newlyPromotedIds,
        isInterpreting: false,
        history: nextHistory,
        a11yAnnouncement: `Layout morphed to ${result.intent.replace('_', ' ')} with ${visibleCount} visible widgets.`,
      };
    });

    if (result.networkError) {
      get().showToast('Could not reach the server. Check your connection.', 'error');
    } else if (result.rateLimited) {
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

    saveStoredBiases(snapshot.feedbackBiases);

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
      undoStack: nextStack,
      newlyPromotedIds,
      a11yAnnouncement: `Reverted layout to ${snapshot.currentIntent.replace('_', ' ')}.`,
    });

    get().showToast(`Reverted layout to ${snapshot.currentIntent.replace('_', ' ')}`, 'success');
  },

  restoreFromHistory: async (item) => {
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
    saveStoredBiases(nextBiases);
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

    if (feedbackRes?.networkError) {
      get().showToast('Could not reach the server. Check your connection.', 'error');
      return;
    }

    const label = widgetId ? WIDGET_LABELS[widgetId] || widgetId : 'all widgets';
    const actionMsg =
      action === 'pin'
        ? `Pinned ${label} for ${intent} (+25 score)`
        : action === 'dismiss'
          ? `Dismissed ${label} for ${intent} (-25 score)`
          : widgetId
            ? `Reset feedback for ${label}`
            : `Reset feedback biases for ${intent}`;
    get().showToast(actionMsg, 'success');
  },

  submitFeedback: async (widgetId, action) => {
    return get().sendFeedback(widgetId, action);
  },
}));
