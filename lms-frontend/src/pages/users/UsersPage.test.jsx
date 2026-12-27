import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import UsersPage from './UsersPage.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/usersApi.js', () => ({
  getUsers: vi.fn(() => Promise.resolve([{ id: 3, name: 'Arta Dema', email: 'arta@skylab.test', role: 'teacher', assignment_id: 9, is_active: 1, last_login_at: null }])),
  addUserRole: vi.fn(), removeUserRole: vi.fn(), updateUserRole: vi.fn(),
}));

const renderAs = async (role) => {
  useAuthStore.setState({ activeContext: { role, location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient()}><UsersPage /></QueryClientProvider>);
  return (await screen.findByText('Arta Dema')).closest('tr');
};

describe('UsersPage', () => {
  it('opens the roles panel straight from the row for a branch administrator', async () => {
    const row = await renderAs('admin');
    const button = within(row).getByRole('button', { name: 'Ndrysho arta@skylab.test' });
    expect(button.closest('.row-actions')).not.toBeNull();
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'Rolet për Arta Dema' })).toBeInTheDocument();
  });

  it('names every value for the phone cards and gives other roles no action', async () => {
    const row = await renderAs('administrator');
    expect([...row.querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label)).toEqual(['Përdoruesi', 'Rolet në degë', 'Statusi', 'Hyrja e fundit']);
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });
});
