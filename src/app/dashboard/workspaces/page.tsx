import { cookies } from 'next/headers';
import { decodeSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { WorkspacesTable } from '@/components/dashboard/workspaces-table';

export default function WorkspacesPage() {
  const cookieStore = cookies();
  const user = decodeSession(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  return (
    <div className="space-y-6">
      <WorkspacesTable userRole={user?.role ?? 'viewer'} />
    </div>
  );
}
