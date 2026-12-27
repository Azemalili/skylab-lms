import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApplicationsPage from './ApplicationsPage.jsx';
import { useAuthStore } from '../../store/authStore.js';

const application = (id, name, status) => ({
  id, status, student_first_name: name, student_last_name: 'Krasniqi', parent_first_name: 'Agim', parent_last_name: 'Krasniqi',
  generation_number: 13, pack_id: 1, pack_name: 'Robotikë', group_id: 1, group_name: 'Grupi A', base_price: 4500, notes: null, created_at: '2026-12-10',
});
vi.mock('../../api/resourceApi.js', () => ({
  listResource: vi.fn(() => Promise.resolve([application(1, 'Ardit', 'pending'), application(2, 'Bleon', 'approved')])),
  acceptApplication: vi.fn(), removeApplication: vi.fn(), updateApplication: vi.fn(),
}));

const row = async (name) => (await screen.findByText(`${name} Krasniqi`)).closest('tr');
const openMenu = (line) => userEvent.click(within(line).getByRole('button', { name: /Më shumë veprime/ }));
const menuItems = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

describe('ApplicationsPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ activeContext: { role: 'administrator', location_id: 1 } });
    render(<QueryClientProvider client={new QueryClient()}><ApplicationsPage /></QueryClientProvider>);
  });

  it('shows accept on a pending application and keeps edit and remove in the menu', async () => {
    const line = await row('Ardit');
    await openMenu(line);
    expect(menuItems()).toEqual(['Ndrysho', 'Hiq']);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Hiq' }));
    expect(screen.getByRole('dialog', { name: 'Të hiqet aplikimi?' })).toBeInTheDocument();
  });

  it('opens the accept form from the visible button', async () => {
    await userEvent.click(within(await row('Ardit')).getByRole('button', { name: 'Prano' }));
    expect(screen.getByRole('dialog', { name: 'Prano aplikimin' })).toBeInTheDocument();
  });

  it('offers only remove once an application is decided', async () => {
    const line = await row('Bleon');
    expect(within(line).queryByText('Prano')).not.toBeInTheDocument();
    await openMenu(line);
    expect(menuItems()).toEqual(['Hiq']);
  });

  it('names every value for the phone cards', async () => {
    const labels = [...(await row('Ardit')).querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label);
    expect(labels).toEqual(['Nxënësi', 'Prindi', 'Gjenerata', 'Programi', 'Grupi', 'Statusi', 'Shënime', 'Dorëzuar']);
  });
});
