import { NextRequest, NextResponse } from 'next/server';
import { decodeSession, hasWritePermission, SESSION_COOKIE_NAME } from '@/lib/auth';
import {
  addWorkspaceToStore,
  deleteWorkspaceFromStore,
  getWorkspacesStore,
} from '@/lib/mock-db';
import { PlanTier, Workspace, WorkspaceStatus } from '@/types';

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = decodeSession(cookie);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get('search') || '').trim().toLowerCase();
  const status = searchParams.get('status') || 'ALL';
  const plan = searchParams.get('plan') || 'ALL';
  const sortBy = (searchParams.get('sortBy') || 'mrr') as keyof Workspace;
  const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get('pageSize') || 5)));

  const allItems = getWorkspacesStore();

  const summary = {
    totalMrr: allItems.reduce((acc, w) => acc + w.mrr, 0),
    activeCount: allItems.filter((w) => w.status === 'Active').length,
    atRiskCount: allItems.filter((w) => w.status === 'At Risk').length,
    totalTokens: allItems.reduce((acc, w) => acc + w.aiTokensUsed, 0),
  };

  const filtered = allItems.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      item.ownerEmail.toLowerCase().includes(search) ||
      item.id.toLowerCase().includes(search);
    const matchesStatus = status === 'ALL' || item.status === status;
    const matchesPlan = plan === 'ALL' || item.plan === plan;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  filtered.sort((a, b) => {
    const valA = a[sortBy];
    const valB = b[sortBy];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    }
    return sortOrder === 'asc'
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return NextResponse.json({
    data: paginated,
    meta: {
      total,
      page: safePage,
      pageSize,
      totalPages,
      summary,
    },
  });
}

export async function POST(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = decodeSession(cookie);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!hasWritePermission(user.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Viewer role cannot create workspaces. Sign in as Admin.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const name = String(body?.name || '').trim();
    const ownerEmail = String(body?.ownerEmail || '').trim();
    const plan = (body?.plan || 'Growth') as PlanTier;
    const status = (body?.status || 'Active') as WorkspaceStatus;
    const mrr = Number(body?.mrr || 0);
    const seats = Number(body?.seats || 1);

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Workspace name must be at least 2 characters.' },
        { status: 400 }
      );
    }
    if (!ownerEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Please provide a valid owner email address.' },
        { status: 400 }
      );
    }
    if (mrr < 0 || seats < 1) {
      return NextResponse.json(
        { error: 'MRR cannot be negative and seats must be at least 1.' },
        { status: 400 }
      );
    }

    const created = addWorkspaceToStore({
      name,
      ownerEmail,
      plan,
      status,
      mrr,
      seats,
    });

    return NextResponse.json({ workspace: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = decodeSession(cookie);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!hasWritePermission(user.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Viewer role cannot delete workspaces.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Workspace ID is required.' }, { status: 400 });
  }

  const deleted = deleteWorkspaceFromStore(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
