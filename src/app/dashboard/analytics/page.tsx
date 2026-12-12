import { getWorkspacesStore } from '@/lib/mock-db';
import { KpiGrid } from '@/components/dashboard/kpi-grid';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCompactNumber, formatCurrency } from '@/lib/utils';

export default function AnalyticsPage() {
  const workspaces = getWorkspacesStore();
  const totalMrr = workspaces.reduce((sum, w) => sum + w.mrr, 0);
  const activeCount = workspaces.filter((w) => w.status === 'Active').length;
  const atRiskCount = workspaces.filter((w) => w.status === 'At Risk').length;
  const totalTokens = workspaces.reduce((sum, w) => sum + w.aiTokensUsed, 0);

  const byPlan = ['Enterprise', 'Growth', 'Starter'].map((plan) => {
    const group = workspaces.filter((w) => w.plan === plan);
    return {
      plan,
      count: group.length,
      mrr: group.reduce((s, w) => s + w.mrr, 0),
      tokens: group.reduce((s, w) => s + w.aiTokensUsed, 0),
    };
  });

  return (
    <div className="space-y-6">
      <KpiGrid
        totalMrr={totalMrr}
        activeWorkspaces={activeCount}
        atRiskWorkspaces={atRiskCount}
        totalTokens={totalTokens}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart />
        <Card>
          <CardHeader>
            <CardTitle>Revenue & AI Compute by Plan Tier</CardTitle>
            <CardDescription>Distribution across Starter, Growth, and Enterprise</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {byPlan.map((tier) => {
              const pct = totalMrr > 0 ? Math.round((tier.mrr / totalMrr) * 100) : 0;
              return (
                <div key={tier.plan} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {tier.plan} ({tier.count} accounts)
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(tier.mrr)} ({pct}%) · {formatCompactNumber(tier.tokens)} tokens
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
