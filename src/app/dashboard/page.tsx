import { cookies } from 'next/headers';
import { decodeSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { getWorkspacesStore } from '@/lib/mock-db';
import { KpiGrid } from '@/components/dashboard/kpi-grid';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { AiCopilotPanel } from '@/components/ai/ai-copilot-panel';
import { WorkspacesTable } from '@/components/dashboard/workspaces-table';

export default function DashboardOverviewPage() {
  const cookieStore = cookies();
  const user = decodeSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const workspaces = getWorkspacesStore();

  const totalMrr = workspaces.reduce((sum, w) => sum + w.mrr, 0);
  const activeCount = workspaces.filter((w) => w.status === 'Active').length;
  const atRiskCount = workspaces.filter((w) => w.status === 'At Risk').length;
  const totalTokens = workspaces.reduce((sum, w) => sum + w.aiTokensUsed, 0);

  return (
    <div className="space-y-6">
      <KpiGrid
        totalMrr={totalMrr}
        activeWorkspaces={activeCount}
        atRiskWorkspaces={atRiskCount}
        totalTokens={totalTokens}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <RevenueChart />
        <AiCopilotPanel compact />
      </div>

      <WorkspacesTable userRole={user?.role ?? 'viewer'} />
    </div>
  );
}
