'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Building2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCompactNumber, formatCurrency } from '@/lib/utils';
import { PaginatedWorkspacesResponse, PlanTier, UserRole, Workspace, WorkspaceStatus } from '@/types';

interface WorkspacesTableProps {
  userRole: UserRole;
  onDataMutated?: () => void;
}

export function WorkspacesTable({ userRole, onDataMutated }: WorkspacesTableProps) {
  const [items, setItems] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [planFilter, setPlanFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'mrr' | 'aiTokensUsed' | 'seats'>('mrr');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPlan, setNewPlan] = useState<PlanTier>('Growth');
  const [newMrr, setNewMrr] = useState('1500');
  const [newSeats] = useState('15');
  const [submitting, setSubmitting] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchWorkspaces = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        search: debouncedSearch,
        status: statusFilter,
        plan: planFilter,
        sortBy,
        sortOrder,
        page: String(page),
        pageSize: '5',
      });
      const res = await fetch(`/api/workspaces?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to load workspaces');
      }
      const payload: PaginatedWorkspacesResponse = await res.json();
      setItems(payload.data);
      setTotalPages(payload.meta.totalPages);
      setTotalCount(payload.meta.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error loading workspaces.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, planFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleSort = (column: 'name' | 'mrr' | 'aiTokensUsed' | 'seats') => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setActionFeedback(null);

    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          ownerEmail: newEmail,
          plan: newPlan,
          status: 'Active' as WorkspaceStatus,
          mrr: Number(newMrr),
          seats: Number(newSeats),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create workspace.');
      }
      setNewName('');
      setNewEmail('');
      setShowCreateForm(false);
      setPage(1);
      await fetchWorkspaces();
      onDataMutated?.();
    } catch (err) {
      setActionFeedback(err instanceof Error ? err.message : 'Error creating workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteWorkspace = async (id: string, name: string) => {
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/workspaces?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Delete failed.');
      }
      await fetchWorkspaces();
      onDataMutated?.();
    } catch (err) {
      setActionFeedback(
        err instanceof Error ? err.message : `Unable to remove ${name}.`
      );
    }
  };

  const statusBadgeVariant = (status: WorkspaceStatus) => {
    if (status === 'Active') return 'success';
    if (status === 'Trial') return 'warning';
    return 'danger';
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Customer Workspaces ({totalCount})</CardTitle>
          <CardDescription>
            Search, filter, sort, and manage active SaaS tenant subscriptions
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setShowCreateForm((prev) => !prev)}
            disabled={userRole !== 'admin'}
            title={
              userRole !== 'admin'
                ? 'Viewer role is read-only. Sign in as Admin to add workspaces.'
                : 'Add new customer workspace'
            }
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Workspace
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {userRole !== 'admin' && (
          <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
            You are signed in with <strong>Viewer</strong> permissions. Mutating actions (Create / Delete) are restricted by RBAC.
          </div>
        )}

        {actionFeedback && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionFeedback}</span>
          </div>
        )}

        {showCreateForm && (
          <form
            onSubmit={handleCreateWorkspace}
            className="grid gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <label htmlFor="ws-name" className="mb-1 block text-xs font-medium">
                Company Name
              </label>
              <Input
                id="ws-name"
                required
                placeholder="e.g., Nova Dynamics"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="ws-email" className="mb-1 block text-xs font-medium">
                Owner Email
              </label>
              <Input
                id="ws-email"
                type="email"
                required
                placeholder="cto@novadynamics.io"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="ws-plan" className="mb-1 block text-xs font-medium">
                Plan Tier
              </label>
              <select
                id="ws-plan"
                value={newPlan}
                onChange={(e) => setNewPlan(e.target.value as PlanTier)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="Starter">Starter</option>
                <option value="Growth">Growth</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label htmlFor="ws-mrr" className="mb-1 block text-xs font-medium">
                Monthly MRR ($)
              </label>
              <Input
                id="ws-mrr"
                type="number"
                min={0}
                required
                value={newMrr}
                onChange={(e) => setNewMrr(e.target.value)}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Saving...' : 'Create'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search workspaces"
              placeholder="Search by company, owner email, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Trial">Trial</option>
              <option value="At Risk">At Risk</option>
            </select>

            <select
              aria-label="Filter by plan tier"
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="ALL">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center"
          >
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="mt-2 font-medium text-destructive">{error}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={fetchWorkspaces}>
              Retry Request
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-2.5" aria-busy="true" aria-label="Loading workspaces">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border p-10 text-center">
            <Building2 className="h-8 w-8 text-muted-foreground" />
            <p className="mt-2 font-medium">No matching workspaces found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search query or clearing status/plan filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setPlanFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                    >
                      Workspace <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('mrr')}
                      className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                    >
                      MRR <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('aiTokensUsed')}
                      className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                    >
                      AI Tokens <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((ws) => (
                  <tr key={ws.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{ws.name}</div>
                      <div className="text-xs text-muted-foreground">{ws.ownerEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{ws.plan}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusBadgeVariant(ws.status)}>{ws.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {formatCurrency(ws.mrr)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                      {formatCompactNumber(ws.aiTokensUsed)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{ws.seats}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={userRole !== 'admin'}
                        onClick={() => handleDeleteWorkspace(ws.id, ws.name)}
                        aria-label={`Delete ${ws.name}`}
                        title={
                          userRole === 'admin'
                            ? `Delete ${ws.name}`
                            : 'Admin role required to delete'
                        }
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} total
            records)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}