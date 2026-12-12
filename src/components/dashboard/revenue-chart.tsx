'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

const MONTHLY_SERIES = [
  { month: 'Jul', mrr: 18400, aiCost: 2100 },
  { month: 'Aug', mrr: 21200, aiCost: 2450 },
  { month: 'Sep', mrr: 23900, aiCost: 2780 },
  { month: 'Oct', mrr: 25600, aiCost: 3020 },
  { month: 'Nov', mrr: 27900, aiCost: 3340 },
  { month: 'Dec', mrr: 29820, aiCost: 3610 },
];

export function RevenueChart() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(MONTHLY_SERIES.length - 1);
  const maxVal = 32000;

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>MRR Growth & AI Inference Margin</CardTitle>
          <CardDescription>6-month recurring revenue vs. LLM compute spend</CardDescription>
        </div>
        {hoveredIdx !== null && (
          <div className="text-right">
            <p className="text-xs font-medium text-muted-foreground">
              {MONTHLY_SERIES[hoveredIdx].month} 2026
            </p>
            <p className="text-sm font-bold tabular-nums text-primary">
              {formatCurrency(MONTHLY_SERIES[hoveredIdx].mrr)} MRR
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div
          className="mt-2 grid h-52 grid-cols-6 items-end gap-3 border-b border-border pb-3 pt-6"
          role="img"
          aria-label="Bar chart showing MRR growth from July to December 2026"
        >
          {MONTHLY_SERIES.map((item, idx) => {
            const heightPct = Math.round((item.mrr / maxVal) * 100);
            const costPct = Math.round((item.aiCost / maxVal) * 100);
            const isSelected = hoveredIdx === idx;

            return (
              <button
                key={item.month}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                className="group flex h-full flex-col items-center justify-end gap-1.5 focus:outline-none"
                aria-label={`${item.month}: ${formatCurrency(item.mrr)} MRR`}
              >
                <div className="relative flex w-full max-w-[44px] flex-col justify-end overflow-hidden rounded-t-md bg-primary/15 transition-all group-hover:bg-primary/25" style={{ height: `${heightPct}%` }}>
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      isSelected ? 'bg-primary' : 'bg-primary/80'
                    }`}
                    style={{ height: '100%' }}
                  />
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-emerald-400/80"
                    style={{ height: `${Math.max(12, costPct)}%` }}
                    title={`AI Compute: ${formatCurrency(item.aiCost)}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-6 gap-3 text-center text-xs font-medium text-muted-foreground">
          {MONTHLY_SERIES.map((item) => (
            <span key={item.month}>{item.month}</span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Gross MRR
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> AI Inference Cost
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
