import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ApplicationsPage from './ApplicationsPage.jsx';
import { rejectApplication, removeApplication } from '../../api/resourceApi.js';
import { useAuthStore } from '../../store/authStore.js';

const application = (id, name, status, extra = {}) => ({
  id, status, student_first_name: name, student_last_name: 'Krasniqi', parent_first_name: 'Agim', parent_last_name: 'Krasniqi',
  generation_number: 13, pack_id: 1, pack_name: 'Robotikë', group_id: 1, group_name: 'Grupi A', base_price: 4500, notes: null, created_at: '2026-12-10', ...extra,
});
vi.mock('../../api/resourceApi.js', () => ({
  listResource: vi.fn(() => Promise.resolve([application(1, 'Ardit', 'pending'), application(2, 'Bleon', 'approved', { generation_number: 5 }), application(5, 'Sara', 'accepted'),
    application(3, 'Elira', 'pending', { generation_number: 9, pack_id: 2, pack_name: 'Kimi', group_id: 2, group_name: 'Grupi B' }),
    application(4, 'Nora', 'rejected', { pack_id: null, pack_name: null, group_id: null, group_name: null }),
  ])),
  acceptApplication: vi.fn(), rejectApplication: vi.fn(() => Promise.resolve()), removeApplication: vi.fn(), updateApplication: vi.fn(),
}));

const row = async (name) => (await screen.findByText(`${name} Krasniqi`)).closest('tr');
const openMenu = (line) => userEvent.click(within(line).getByRole('button', { name: /Më shumë veprime/ }));
const menuItems = () => screen.getAllByRole('menuitem').map((item) => item.textContent);

describe('ApplicationsPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ activeContext: { role: 'administrator', location_id: 1 } });
    render(<QueryClientProvider client={new QueryClient()}><ApplicationsPage /></QueryClientProvider>);
  });

  it('shows accept on a pending application and keeps edit, reject and remove in the menu', async () => {
    const line = await row('Ardit');
    await openMenu(line);
    expect(menuItems()).toEqual(['Ndrysho', 'Refuzo', 'Hiq']);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Hiq' }));
    expect(screen.getByRole('dialog', { name: 'Të hiqet aplikimi?' })).toBeInTheDocument();
  });

  it('asks before rejecting an application, then says it was rejected', async () => {
    await openMenu(await row('Ardit'));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Refuzo' }));
    const dialog = screen.getByRole('dialog', { name: 'Të refuzohet aplikimi?' });
    expect(dialog).toHaveTextContent('Ardit Krasniqi');
    expect(rejectApplication).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Refuzo' }));
    expect(rejectApplication).toHaveBeenCalledWith(1);
    expect(await screen.findByText('Aplikimi u refuzua.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the accept form from the visible button', async () => {
    await userEvent.click(within(await row('Ardit')).getByRole('button', { name: 'Prano' }));
    expect(screen.getByRole('dialog', { name: 'Prano aplikimin' })).toBeInTheDocument();
  });

  it('shows remove directly on a rejected application and asks before removing it', async () => {
    const line = await row('Nora');
    expect(within(line).queryByText('Prano')).not.toBeInTheDocument();
    expect(within(line).queryByRole('button', { name: /Më shumë veprime/ })).not.toBeInTheDocument();
    await userEvent.click(within(line).getByRole('button', { name: 'Hiq' }));
    expect(removeApplication).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Të hiqet aplikimi?' })).getByRole('button', { name: /^Hiq/ }));
    expect(removeApplication).toHaveBeenCalledWith(4);
  });

  it('leaves approved applications out of the table, the filters and the search', async () => {
    await row('Ardit');
    expect(names()).toEqual(['Ardit', 'Elira', 'Nora']);
    expect(screen.getByText('3 regjistrime')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pranuar' })).not.toBeInTheDocument();
    expect(options('Gjenerata')).not.toContain('Gjenerata 5');
    await userEvent.type(screen.getByPlaceholderText('Kërko aplikimet'), 'bleon');
    expect(screen.getByText('Nuk u gjetën aplikime')).toBeInTheDocument();
  });

  const names = () => [...document.querySelectorAll('td[data-label="Nxënësi"]')].map((cell) => cell.textContent.split(' ')[0]);
  const options = (label) => [...screen.getByLabelText(label).options].map((option) => option.textContent);
  const choose = (label, option) => userEvent.selectOptions(screen.getByLabelText(label), option);
  const status = (name) => screen.getByRole('button', { name, pressed: false });

  it('filters by status', async () => {
    await row('Ardit');
    expect(screen.getByRole('button', { name: 'Të gjitha' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(status('Në pritje'));
    expect(names()).toEqual(['Ardit', 'Elira']);
    await userEvent.click(status('Refuzuar'));
    expect(names()).toEqual(['Nora']);
    expect(screen.getByText('1 regjistrim')).toBeInTheDocument();
  });

  it('offers the generations, programs and groups found in the applications', async () => {
    await row('Ardit');
    expect(options('Gjenerata')).toEqual(['Çdo gjeneratë', 'Gjenerata 13', 'Gjenerata 9']);
    expect(options('Programi')).toEqual(['Çdo program', 'Kimi', 'Robotikë', 'Pa program']);
    expect(options('Grupi')).toEqual(['Çdo grup', 'Grupi A', 'Grupi B', 'Pa grup']);
  });

  it('combines the filters with each other and with the search', async () => {
    await row('Ardit');
    await choose('Gjenerata', 'Gjenerata 13');
    expect(names()).toEqual(['Ardit', 'Nora']);
    await choose('Programi', 'Robotikë');
    expect(names()).toEqual(['Ardit']);
    await userEvent.type(screen.getByPlaceholderText('Kërko aplikimet'), 'nora');
    expect(names()).toEqual([]);
  });

  it('finds applications without a program or group', async () => {
    await row('Ardit');
    await choose('Programi', 'Pa program');
    expect(names()).toEqual(['Nora']);
  });

  it('offers only the groups of the chosen program and drops one that no longer fits', async () => {
    await row('Ardit');
    await choose('Grupi', 'Grupi A');
    await choose('Programi', 'Kimi');
    expect(options('Grupi')).toEqual(['Çdo grup', 'Grupi B']);
    expect(names()).toEqual(['Elira']);
  });

  it('clears every filter at once, and offers that only when something is filtered', async () => {
    await row('Ardit');
    expect(screen.queryByRole('button', { name: 'Pastro filtrat' })).not.toBeInTheDocument();
    await userEvent.click(status('Refuzuar'));
    await choose('Programi', 'Kimi');
    expect(screen.getByText('Nuk u gjetën aplikime')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pastro filtrat' }));
    expect(names()).toEqual(['Ardit', 'Elira', 'Nora']);
    expect(screen.getByLabelText('Programi')).toHaveValue('');
  });

  it('names every value for the phone cards', async () => {
    const labels = [...(await row('Ardit')).querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label);
    expect(labels).toEqual(['Nxënësi', 'Prindi', 'Gjenerata', 'Programi', 'Grupi', 'Statusi', 'Shënime', 'Dorëzuar']);
  });
});
