import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { KpiGrid } from '@/components/dashboard/kpi-grid';

describe('KpiGrid Component', () => {
  it('renders formatted MRR, active workspaces, token count, and risk badge', () => {
    render(
      <KpiGrid
        totalMrr={29820}
        activeWorkspaces={6}
        atRiskWorkspaces={2}
        totalTokens={10270000}
      />
    );

    expect(screen.getByText('$29,820')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('10.3M')).toBeInTheDocument();
    expect(screen.getByText('Needs review')).toBeInTheDocument();
  });
});
