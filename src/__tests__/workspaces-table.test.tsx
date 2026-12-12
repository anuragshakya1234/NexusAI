import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WorkspacesTable } from '@/components/dashboard/workspaces-table';

describe('WorkspacesTable Component', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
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
        ],
        meta: {
          total: 1,
          page: 1,
          pageSize: 5,
          totalPages: 1,
          summary: { totalMrr: 4800, activeCount: 1, atRiskCount: 0, totalTokens: 1420000 },
        },
      }),
    }) as unknown as typeof fetch;
  });

  it('renders fetched workspace rows and disables create button for viewer role', async () => {
    render(<WorkspacesTable userRole="viewer" />);

    await waitFor(() => {
      expect(screen.getByText('Acme Cloud Robotics')).toBeInTheDocument();
    });

    const createBtn = screen.getByRole('button', { name: /New Workspace/i });
    expect(createBtn).toBeDisabled();
  });
});
