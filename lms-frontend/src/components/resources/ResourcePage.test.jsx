import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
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
  title: 'Gjeneratat',
  singular: 'Gjenerata',
  addName: 'gjeneratë',
  editName: 'gjeneratën',
  eyebrow: 'Periudhat akademike',
  description: 'Manage generations.',
  searchKeys: ['number'],
  writeRoles: ['admin', 'head_of_education'],
  displayName: (row) => `Generation ${row.number}`,
  columns: [{ key: 'number', label: 'Generation' }],
  fields: [],
};

const renderPage = (settings = config) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><ResourcePage config={settings} /></MemoryRouter></QueryClientProvider>);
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

describe('ResourcePage table layout', () => {
  beforeEach(() => useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } }));

  it('marks only a table with many columns as dense', async () => {
    const columns = (count) => Array.from({ length: count }, (_, index) => ({ key: `field_${index}`, label: `Field ${index}` }));
    const { unmount } = renderPage({ ...config, columns: columns(5) });
    expect(await screen.findByRole('table')).not.toHaveClass('dense');
    unmount();
    renderPage({ ...config, columns: columns(6) });
    expect(await screen.findByRole('table')).toHaveClass('as-cards', 'dense');
  });
});

describe('ResourcePage wording', () => {
  beforeEach(() => useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } }));

  it('names the adding, editing and removing steps in Albanian', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: '+ Shto gjeneratë' }));
    expect(screen.getByRole('dialog', { name: 'Shto gjeneratë' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Anulo' }));
    await userEvent.click(screen.getByText('Ndrysho'));
    expect(screen.getByRole('dialog', { name: 'Ndrysho gjeneratën' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Anulo' }));
    await userEvent.click(screen.getByRole('button', { name: /Më shumë veprime/ }));
    await userEvent.click(screen.getByText('Hiq'));
    expect(screen.getByRole('dialog', { name: 'Të hiqet gjenerata?' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Kërko te gjeneratat')).toBeInTheDocument();
  });

  it('opens the details page from the name, only where there is one', async () => {
    const { unmount } = renderPage({ ...config, detailsPath: '/groups' });
    expect(await screen.findByRole('link', { name: '13' })).toHaveAttribute('href', '/groups/13');
    unmount();
    renderPage();
    await screen.findByText('Ndrysho');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('asks before returning a record from the archive', async () => {
    const { listResource } = await import('../../api/resourceApi.js');
    listResource.mockResolvedValueOnce([{ id: 1, number: 1, archived_at: '2026-12-01' }]);
    renderPage({ ...config, archiveRoles: ['admin'] });
    await userEvent.click(await screen.findByRole('button', { name: 'Arkivo' }));
    await userEvent.click(await screen.findByRole('button', { name: /^Rikthe nga arkivi/ }));
    expect(screen.getByRole('dialog', { name: 'Të rikthehet gjenerata nga arkivi?' })).toBeInTheDocument();
  });

  it('finds a group by the Albanian name of its day', async () => {
    const { listResource } = await import('../../api/resourceApi.js');
    listResource.mockResolvedValueOnce([{ id: 1, number: 1, schedule: 'Monday 17:00–18:00' }, { id: 2, number: 2, schedule: 'Friday 17:00–18:00' }]);
    renderPage({ ...config, searchKeys: ['schedule'] });
    await screen.findByText('2 regjistrime');
    await userEvent.type(screen.getByPlaceholderText('Kërko te gjeneratat'), 'e hënë');
    expect(screen.getByText('1 regjistrime')).toBeInTheDocument();
  });
});
