import React from 'react';
import { ArrowUpRight, ArrowDownRight, DollarSign, Users, Cpu, Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCompactNumber, formatCurrency } from '@/lib/utils';

interface KpiGridProps {
  totalMrr: number;
  activeWorkspaces: number;
  atRiskWorkspaces: number;
  totalTokens: number;
}

export function KpiGrid({
  totalMrr,
  activeWorkspaces,
  atRiskWorkspaces,
  totalTokens,
}: KpiGridProps) {
  const kpis = [
    {
      label: 'Monthly Recurring Revenue',
      value: formatCurrency(totalMrr),
      delta: '+14.2%',
      positive: true,
      subtext: 'vs. prior 30 days',
      icon: DollarSign,
    },
    {
      label: 'Active Workspaces',
      value: String(activeWorkspaces),
      delta: '+3 new',
      positive: true,
      subtext: '98.4% platform uptime',
      icon: Users,
    },
    {
      label: 'AI Tokens Processed',
      value: formatCompactNumber(totalTokens),
      delta: '+28.6%',
      positive: true,
      subtext: 'GPT-4o & streaming pipelines',
      icon: Cpu,
    },
    {
      label: 'At-Risk Accounts',
      value: String(atRiskWorkspaces),
      delta: atRiskWorkspaces > 1 ? 'Needs review' : 'Healthy',
      positive: atRiskWorkspaces <= 1,
      subtext: 'Automated churn watch',
      icon: Activity,
    },
  ];

  return (
    <section aria-label="Key Performance Metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <p className="text-2xl font-bold tabular-nums tracking-tight">{item.value}</p>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                    item.positive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {item.positive ? (
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {item.delta}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{item.subtext}</p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
