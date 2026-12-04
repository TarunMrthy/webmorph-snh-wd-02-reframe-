import React from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DATE_RANGE_PRESETS } from '../../engine/intentClassifier';
import { funnelStages } from '../../data/mockData';
import { useIntentStore } from '../../store/intentStore';
import WidgetHeader from './WidgetHeader';

export default function UserFunnelWidget({ tier = 'secondary', fullWorkspace = false }) {
  const dateRangePreset = useIntentStore((s) => s.dateRangePreset);
  const isPrimary = tier === 'primary';
  const factor = Math.max(0.14, (DATE_RANGE_PRESETS[dateRangePreset] || DATE_RANGE_PRESETS['30d']).factor);
  const scaledStages = funnelStages.map((s) => ({
    ...s,
    count: Math.max(10, Math.round(s.count * factor)),
  }));

  const biggestDrop = scaledStages.reduce(
    (worst, stage) => (stage.dropOffPct < worst.dropOffPct ? stage : worst),
    scaledStages[0]
  );

  return (
    <div className="flex flex-col h-full justify-between">
      <WidgetHeader
        widgetId="funnel"
        title="User Funnel — This Month"
        isPrimary={isPrimary}
        fullWorkspace={fullWorkspace}
        rightBadge={
          <span className="font-mono-code text-[0.62rem] text-[var(--accent)]">18% paid</span>
        }
      />

      {isPrimary && (
        <>
          <div className="h-[118px] w-full mt-1 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={scaledStages}
                layout="vertical"
                margin={{ top: 2, right: 16, left: 6, bottom: 2 }}
              >
                <XAxis type="number" hide domain={[0, scaledStages[0].count * 1.05]} />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={68}
                  tick={{ fill: '#8A8A8A', fontSize: 11, fontFamily: 'IBM Plex Sans' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(232, 224, 208, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#111111',
                    border: '1px solid #2A2A2A',
                    borderRadius: '4px',
                    fontFamily: 'IBM Plex Mono',
                    fontSize: '11px',
                    color: '#F5F0E8',
                  }}
                  formatter={(val) => [val.toLocaleString(), 'Users']}
                />
                <Bar dataKey="count" radius={[0, 3, 3, 0]} barSize={14}>
                  {scaledStages.map((entry, idx) => (
                    <Cell key={entry.stage} fill="var(--accent)" fillOpacity={1 - idx * 0.18} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mb-2 px-2.5 py-1.5 rounded-[3px] bg-[var(--danger)]/10 border border-[var(--danger)]/30 flex items-center justify-between font-mono-code text-[0.65rem]">
            <span className="text-[var(--text-2)]">
              Biggest drop-off: <strong className="text-[var(--text-1)]">{biggestDrop.stage}</strong>
            </span>
            <span className="text-[var(--danger)]">{biggestDrop.dropOffPct}%</span>
          </div>
        </>
      )}

      <div className="flex flex-col gap-[6px] mt-1">
        {scaledStages.map((row) => (
          <div key={row.stage} className="flex items-center gap-2.5">
            <span className="text-[0.72rem] text-[var(--text-2)] w-[68px] shrink-0">
              {row.stage}
            </span>
            <div className="flex-1 bg-[var(--surface-3)] h-[3px] rounded-[1px] overflow-hidden">
              <div
                className="bg-[var(--accent)] opacity-60 h-full rounded-[1px] transition-all duration-500"
                style={{ width: `${row.width}%` }}
              />
            </div>
            <span className="font-mono-code text-[0.68rem] text-[var(--text-3)] w-[46px] text-right">
              {row.count.toLocaleString()}
            </span>
            {isPrimary && (
              <span className="font-mono-code text-[0.62rem] text-[var(--text-2)] w-[40px] text-right">
                {row.conversionFromPrev}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
