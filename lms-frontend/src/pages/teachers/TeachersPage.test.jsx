import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { listResource, changeSubjectTutor } from '../../api/resourceApi.js';
import TeachersPage from './TeachersPage.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/teachersApi.js', () => ({
  getTeachers: vi.fn(() => Promise.resolve([{ id: 3, email: 'arta@skylab.test', locations: 'Tetovë', is_active: 1, last_login_at: null }])),
  getTeacher: vi.fn(() => Promise.resolve({ assignments: [] })), assignTeacher: vi.fn(), unassignTeacher: vi.fn(),
}));
vi.mock('../../api/resourceApi.js', () => ({ listResource: vi.fn(async () => [{ id: 8, name: 'Art', tutors: [{ id: 3 }] }, { id: 9, name: 'Fizikë', tutors: [{ id: 5 }] }]),
  getSubjectTutors: vi.fn(async id => id === 8 ? [{ id: 3 }, { id: 5 }] : [{ id: 5 }]),
  changeSubjectTutor: vi.fn() }));

const renderAs = async (role) => {
  useAuthStore.setState({ activeContext: { role, location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient()}><TeachersPage /></QueryClientProvider>);
  return (await screen.findByText('arta@skylab.test')).closest('tr');
};

describe('TeachersPage', () => {
  it('opens the assignments from the visible row button', async () => {
    const row = await renderAs('head_of_education');
    const button = within(row).getByRole('button', { name: 'Lëndët' });
    expect(button.closest('.row-actions')).not.toBeNull();
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'arta@skylab.test' })).toBeInTheDocument();
  });

  it('assigns only subjects and keeps the other tutors', async () => {
    const row = await renderAs('admin');
    await userEvent.click(within(row).getByRole('button', { name: 'Lëndët' }));
    const select = await screen.findByRole('combobox', { name: 'Lënda' });
    expect(screen.getAllByRole('combobox')).toHaveLength(1);
    expect(listResource).not.toHaveBeenCalledWith('/groups', 1);
    expect(screen.queryByRole('option', { name: 'Art' })).toBeNull();
    await userEvent.selectOptions(select, '9');
    await userEvent.click(screen.getByRole('button', { name: 'Cakto' }));
    expect(changeSubjectTutor).toHaveBeenCalledWith(9, 3, true, 1);
    await userEvent.click(screen.getByRole('button', { name: 'Hiq Art' }));
    expect(changeSubjectTutor).toHaveBeenCalledWith(8, 3, false, 1);
  });

  it('names every value for the phone cards and gives other roles no action', async () => {
    const row = await renderAs('administrator');
    expect([...row.querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label)).toEqual(['Mësimdhënësi', 'Degët', 'Statusi', 'Hyrja e fundit']);
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });
});
