import { PlanTier, Workspace, WorkspaceStatus } from '@/types';

const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'ws_101',
    name: 'Acme Cloud Robotics',
    ownerEmail: 'ops@acmerobotics.io',
    plan: 'Enterprise',
    status: 'Active',
    mrr: 4800,
    aiTokensUsed: 1420000,
    seats: 48,
    lastActive: '2026-12-12T10:15:00Z',
  },
  {
    id: 'ws_102',
    name: 'FinPulse Analytics',
    ownerEmail: 'maya@finpulse.co',
    plan: 'Enterprise',
    status: 'Active',
    mrr: 6200,
    aiTokensUsed: 2150000,
    seats: 64,
    lastActive: '2026-12-12T09:40:00Z',
  },
  {
    id: 'ws_103',
    name: 'Veloce Commerce',
    ownerEmail: 'dev@veloce.shop',
    plan: 'Growth',
    status: 'At Risk',
    mrr: 1200,
    aiTokensUsed: 190000,
    seats: 12,
    lastActive: '2026-12-03T16:20:00Z',
  },
  {
    id: 'ws_104',
    name: 'BioSynth Labs',
    ownerEmail: 'k.chen@biosynth.ai',
    plan: 'Enterprise',
    status: 'Active',
    mrr: 5400,
    aiTokensUsed: 1890000,
    seats: 52,
    lastActive: '2026-12-12T11:05:00Z',
  },
  {
    id: 'ws_105',
    name: 'Northstar Logistics',
    ownerEmail: 'it@northstarfreight.com',
    plan: 'Growth',
    status: 'Active',
    mrr: 1450,
    aiTokensUsed: 540000,
    seats: 18,
    lastActive: '2026-12-11T18:50:00Z',
  },
  {
    id: 'ws_106',
    name: 'PixelForge Studio',
    ownerEmail: 'hello@pixelforge.design',
    plan: 'Starter',
    status: 'Trial',
    mrr: 290,
    aiTokensUsed: 95000,
    seats: 5,
    lastActive: '2026-12-12T08:12:00Z',
  },
  {
    id: 'ws_107',
    name: 'Horizon EdTech',
    ownerEmail: 'admin@horizoned.org',
    plan: 'Growth',
    status: 'At Risk',
    mrr: 980,
    aiTokensUsed: 120000,
    seats: 11,
    lastActive: '2026-11-29T14:10:00Z',
  },
  {
    id: 'ws_108',
    name: 'Stratos Cyber Defense',
    ownerEmail: 'soc@stratossec.io',
    plan: 'Enterprise',
    status: 'Active',
    mrr: 7500,
    aiTokensUsed: 2940000,
    seats: 85,
    lastActive: '2026-12-12T12:01:00Z',
  },
  {
    id: 'ws_109',
    name: 'Lumina Health AI',
    ownerEmail: 'product@luminahealth.com',
    plan: 'Growth',
    status: 'Active',
    mrr: 1650,
    aiTokensUsed: 780000,
    seats: 22,
    lastActive: '2026-12-11T21:30:00Z',
  },
  {
    id: 'ws_110',
    name: 'Draftline Legal',
    ownerEmail: 'partners@draftline.law',
    plan: 'Starter',
    status: 'Trial',
    mrr: 350,
    aiTokensUsed: 145000,
    seats: 6,
    lastActive: '2026-12-10T15:45:00Z',
  },
];

// Attached to globalThis to survive Next.js dev hot reloads
const globalForDb = globalThis as unknown as { workspacesStore?: Workspace[] };
if (!globalForDb.workspacesStore) {
  globalForDb.workspacesStore = [...INITIAL_WORKSPACES];
}

export function getWorkspacesStore(): Workspace[] {
  return globalForDb.workspacesStore!;
}

export function addWorkspaceToStore(input: {
  name: string;
  ownerEmail: string;
  plan: PlanTier;
  status: WorkspaceStatus;
  mrr: number;
  seats: number;
}): Workspace {
  const newWorkspace: Workspace = {
    id: `ws_${Math.floor(100 + Math.random() * 900)}`,
    name: input.name.trim(),
    ownerEmail: input.ownerEmail.trim(),
    plan: input.plan,
    status: input.status,
    mrr: Number(input.mrr),
    aiTokensUsed: 50000,
    seats: Number(input.seats),
    lastActive: new Date().toISOString(),
  };
  globalForDb.workspacesStore!.unshift(newWorkspace);
  return newWorkspace;
}

export function deleteWorkspaceFromStore(id: string): boolean {
  const store = globalForDb.workspacesStore!;
  const idx = store.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  store.splice(idx, 1);
  return true;
}