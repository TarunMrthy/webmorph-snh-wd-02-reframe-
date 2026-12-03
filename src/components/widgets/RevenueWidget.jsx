import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { REVENUE_MINI_BARS, revenueSeries } from '../../data/mockData';
import WidgetHeader from './WidgetHeader';

export default function RevenueWidget({ tier = 'secondary', fullWorkspace = false }) {
  const [metricMode, setMetricMode] = useState('volume');
  const isPrimary = tier === 'primary';

  const q3Total = revenueSeries.reduce((sum, item) => sum + item.q3Revenue, 0);
  const q4Total = revenueSeries.reduce((sum, item) => sum + item.q4Revenue, 0);
  const avgGrowth = (
    revenueSeries.reduce((sum, item) => sum + item.growthPct, 0) / revenueSeries.length
  ).toFixed(1);

  if (!isPrimary) {
    return (
      <div className="flex flex-col h-full justify-between">
        <div>
          <WidgetHeader
            widgetId="revenue"
            title="Revenue — Q3 vs Q4"
            isPrimary={false}
            fullWorkspace={fullWorkspace}
            rightBadge={
              <span className="font-mono-code text-[0.62rem] text-[var(--accent)]">
                +{avgGrowth}% QoQ
              </span>
            }
          />
          <div className="font-display text-[1.5rem] leading-tight tracking-[-0.02em] text-[var(--text-1)]">
            $2.4M
          </div>
          <div className="font-mono-code text-[0.68rem] text-[var(--success)] mt-0.5">
            Q4 up {avgGrowth}% over Q3
          </div>
        </div>

        <div>
          <div className="flex items-end gap-[3px] h-[36px] mt-2.5">
            {REVENUE_MINI_BARS.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-[1px] min-h-[4px] transition-colors duration-300 ${
                  i >= 6 ? 'bg-[var(--accent)]' : 'bg-[var(--surface-3)]'
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="font-mono-code text-[0.62rem] text-[var(--text-3)]">Q3</span>
            <span className="font-mono-code text-[0.62rem] text-[var(--accent)]">Q4</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between">
      <div>
        <WidgetHeader
          widgetId="revenue"
          title="Revenue — Q3 vs Q4"
          isPrimary
          fullWorkspace={fullWorkspace}
          rightBadge={
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMetricMode('volume')}
                className={`font-mono-code text-[0.6rem] px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                  metricMode === 'volume'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-3)] hover:text-[var(--text-2)]'
                }`}
              >
                Dollar Volume
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('growth')}
                className={`font-mono-code text-[0.6rem] px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                  metricMode === 'growth'
                    ? 'border-[var(--accent-border)] bg-[var(--accent-dim)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-3)] hover:text-[var(--text-2)]'
                }`}
              >
                Growth %
              </button>
            </div>
          }
        />

        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <div>
            <div className="font-display text-[1.5rem] leading-tight tracking-[-0.02em] text-[var(--text-1)]">
              $2.4M
            </div>
            <div className="font-mono-code text-[0.68rem] text-[var(--success)] mt-0.5">
              Q4 up {avgGrowth}% over Q3
            </div>
          </div>
          <div className="font-mono-code text-[0.66rem] text-[var(--text-2)]">
            Q3 ${(q3Total / 1000).toFixed(2)}M → Q4 ${(q4Total / 1000).toFixed(2)}M
          </div>
        </div>
      </div>

      <div className="h-[156px] w-full mt-3">
        <ResponsiveContainer width="100%" height="100%">
          {metricMode === 'volume' ? (
            <BarChart
              data={revenueSeries}
              margin={{ top: 6, right: 6, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="#181818" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#8A8A8A', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#8A8A8A', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}k`}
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
                formatter={(val, name) => [`$${val}k`, name]}
              />
              <Bar dataKey="q3Revenue" name="Q3" fill="#282828" radius={[2, 2, 0, 0]} />
              <Bar dataKey="q4Revenue" name="Q4" fill="#E8E0D0" radius={[2, 2, 0, 0]} />
            </BarChart>
          ) : (
            <BarChart
              data={revenueSeries}
              margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
            >
              <CartesianGrid stroke="#181818" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#8A8A8A', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#8A8A8A', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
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
                formatter={(val) => [`+${val}%`, 'QoQ Growth']}
              />
              <Bar dataKey="growthPct" name="Growth %" fill="#E8E0D0" radius={[2, 2, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="mt-2 pt-2 border-t border-[var(--border-2)] flex items-center justify-between font-mono-code text-[0.65rem] text-[var(--text-3)]">
        <span>Peak month: Sep / Dec (+20.7%)</span>
        <span className="text-[var(--accent)]">Net delta: +${q4Total - q3Total}k</span>
      </div>
    </div>
  );
}

