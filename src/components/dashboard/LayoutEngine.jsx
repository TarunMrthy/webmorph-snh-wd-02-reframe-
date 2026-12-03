import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useIntentStore } from '../../store/intentStore';
import EventTimelineWidget from '../widgets/EventTimelineWidget';
import FailedTxWidget from '../widgets/FailedTxWidget';
import KPICards from '../widgets/KPICards';
import RevenueWidget from '../widgets/RevenueWidget';
import RootCauseWidget from '../widgets/RootCauseWidget';
import UserFunnelWidget from '../widgets/UserFunnelWidget';

const WIDGET_REGISTRY = {
  kpi: KPICards,
  failed_tx: FailedTxWidget,
  revenue: RevenueWidget,
  root_cause: RootCauseWidget,
  funnel: UserFunnelWidget,
  events: EventTimelineWidget,
};

export default function LayoutEngine({ fullWorkspace = false, layoutPrefix = 'demo' }) {
  const layout = useIntentStore((s) => s.layout);
  const order = useIntentStore((s) => s.order);
  const focusMode = useIntentStore((s) => s.focusMode);
  const highlightedWidgetId = useIntentStore((s) => s.highlightedWidgetId);
  const newlyPromotedIds = useIntentStore((s) => s.newlyPromotedIds);

  const visibleIds = (order && order.length > 0 ? order : Object.keys(WIDGET_REGISTRY)).filter(
    (id) => {
      const cls = layout[id] || 'secondary';
      return cls !== 'hidden' && WIDGET_REGISTRY[id];
    }
  );

  const gridColsClass =
    fullWorkspace && focusMode
      ? 'grid-cols-1 gap-4'
      : fullWorkspace
        ? 'grid-cols-1 md:grid-cols-2 gap-3.5'
        : 'p-3.5 sm:px-4 grid-cols-1 md:grid-cols-2 gap-2.5';

  return (
    <motion.div layout className={`grid ${gridColsClass}`}>
      <AnimatePresence mode="popLayout">
        {visibleIds.map((id) => {
          const cls = layout[id] || 'secondary';
          const tier = cls.includes('primary') ? 'primary' : 'secondary';
          const isPrimary = tier === 'primary';
          const isSecondary = tier === 'secondary';
          const isSpan = cls.includes('span-2');
          const isHighlighted = highlightedWidgetId === id;
          const isNewlyPromoted = newlyPromotedIds.includes(id);
          const WidgetComponent = WIDGET_REGISTRY[id];

          return (
            <motion.div
              key={id}
              layout
              layoutId={`${layoutPrefix}-${id}`}
              id={fullWorkspace ? `widget-${id}` : `demo-widget-${id}`}
              data-widget-id={id}
              tabIndex={fullWorkspace ? 0 : undefined}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{
                opacity: isSecondary ? 0.62 : 1,
                scale: 1,
              }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{
                layout: { type: 'spring', stiffness: 340, damping: 30 },
                opacity: { duration: 0.2 },
              }}
              className={`min-w-0 overflow-hidden bg-[var(--surface-2)] border border-[var(--border)] rounded-[4px] min-h-[92px] outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] transition-colors ${
                isPrimary ? 'border-l-2 border-l-[var(--accent)]' : ''
              } ${isNewlyPromoted && isPrimary ? 'primary-promote-pulse' : ''} ${
                isHighlighted ? 'ring-2 ring-[var(--accent)] border-[var(--accent)]' : ''
              } ${isSpan && !(fullWorkspace && focusMode) ? 'md:col-span-2' : ''} ${
                fullWorkspace ? (focusMode ? 'p-5' : 'p-4') : 'p-3'
              }`}
            >
              <WidgetComponent
                tier={tier}
                isSpan={isSpan}
                fullWorkspace={fullWorkspace}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
