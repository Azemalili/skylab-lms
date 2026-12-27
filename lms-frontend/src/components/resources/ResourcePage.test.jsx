import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResourcePage from './ResourcePage.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/resourceApi.js', () => ({
  listResource: vi.fn(() => Promise.resolve([{ id: 13, number: 13 }])),
  createResource: vi.fn(),
  updateResource: vi.fn(),
  deleteResource: vi.fn(),
}));

const config = {
  endpoint: '/generation',
  title: 'Generations',
  singular: 'Generation',
  eyebrow: 'Academic periods',
  description: 'Manage generations.',
  searchKeys: ['number'],
  writeRoles: ['admin', 'head_of_education'],
  displayName: (row) => `Generation ${row.number}`,
  columns: [{ key: 'number', label: 'Generation' }],
  fields: [],
};

const renderPage = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><ResourcePage config={config} /></QueryClientProvider>);
};

describe('ResourcePage destructive permissions', () => {
  beforeEach(() => {
    useAuthStore.setState({ activeContext: { role: 'head_of_education', location_id: 1 } });
  });

  it('allows a head of education to edit but not remove', async () => {
    renderPage();
    expect(await screen.findByText('Ndrysho')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Më shumë veprime/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Hiq')).not.toBeInTheDocument();
  });

  it('allows a branch admin to remove', async () => {
    useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: /Më shumë veprime/ }));
    expect(screen.getByText('Hiq')).toBeInTheDocument();
  });
});
