import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import TeachersPage from './TeachersPage.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/teachersApi.js', () => ({
  getTeachers: vi.fn(() => Promise.resolve([{ id: 3, email: 'arta@skylab.test', locations: 'Tetovë', is_active: 1, last_login_at: null }])),
  getTeacher: vi.fn(() => Promise.resolve({ assignments: [] })), assignTeacher: vi.fn(), unassignTeacher: vi.fn(),
}));
vi.mock('../../api/resourceApi.js', () => ({ listResource: vi.fn(() => Promise.resolve([])) }));

const renderAs = async (role) => {
  useAuthStore.setState({ activeContext: { role, location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient()}><TeachersPage /></QueryClientProvider>);
  return (await screen.findByText('arta@skylab.test')).closest('tr');
};

describe('TeachersPage', () => {
  it('opens the assignments from the visible row button', async () => {
    const row = await renderAs('head_of_education');
    const button = within(row).getByRole('button', { name: 'Caktimet' });
    expect(button.closest('.row-actions')).not.toBeNull();
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'arta@skylab.test' })).toBeInTheDocument();
  });

  it('names every value for the phone cards and gives other roles no action', async () => {
    const row = await renderAs('administrator');
    expect([...row.querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label)).toEqual(['Mësimdhënësi', 'Degët', 'Statusi', 'Hyrja e fundit']);
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });
});
