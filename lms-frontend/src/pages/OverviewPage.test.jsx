import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import OverviewPage from './OverviewPage.jsx';
import { getOverview } from '../api/overviewApi.js';
import { useAuthStore } from '../store/authStore.js';

vi.mock('../api/overviewApi.js', () => ({ getOverview: vi.fn() }));

const lesson = (group_id, start_time, group_name, state, teachers) => ({ group_id, start_time, end_time: '19:00', group_name, pack_id: 1, pack_name: 'Robotikë', state, teachers });
const full = {
  date: '2026-12-14',
  stats: { students: 39, groups: 6, free_places: 19, groups_with_places: 1, month_enrollments: 0 },
  lessons: [lesson(1, '10:00', 'A', 'saved', 'Dafina Krasniqi'), lesson(2, '15:00', 'B', 'missing', 'Besa Hoxha'), lesson(3, '18:00', 'C', 'open', null)],
};
const nothing = { date: '2026-12-13', stats: { students: 0, groups: 0, free_places: 0, groups_with_places: 0, month_enrollments: 0 }, lessons: [] };

const open = (data, context = {}) => {
  getOverview.mockImplementation(() => (data instanceof Error ? Promise.reject(data) : Promise.resolve(data)));
  useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1, ...context } });
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><OverviewPage /></MemoryRouter></QueryClientProvider>);
};
const section = (name) => screen.getByRole('region', { name });

describe('OverviewPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the three numbers with what they are based on', async () => {
    open(full);
    const cell = (label) => screen.getByText(label).closest('article').textContent;
    await screen.findByText('39');
    expect(cell('Nxënës aktivë')).toBe('Nxënës aktivë396 grupe');
    expect(cell('Vende të lira në grupe')).toBe('Vende të lira në grupe191 grup me vende');
    expect(cell('Regjistrimet e muajit')).toBe('Regjistrimet e muajit0');
    expect(getOverview).toHaveBeenCalledWith(1, 'admin');
  });

  it('lists the lessons of today with teacher and attendance', async () => {
    open(full);
    await screen.findByText('10:00 · Robotikë · A');
    const rows = within(section('Mësimet e sotme')).getAllByRole('listitem').map((row) => row.textContent);
    expect(rows).toEqual([
      '10:00 · Robotikë · ADafina KrasniqiVijueshmëria u ruajt',
      '15:00 · Robotikë · BBesa HoxhaPa vijueshmëri',
      '18:00 · Robotikë · CPa mësimdhënësMësimi nuk ka përfunduar',
    ]);
    expect(within(section('Mësimet e sotme')).getByText('14 dhjetor')).toBeInTheDocument();
  });

  it('says there is no data in a section without any', async () => {
    open(nothing);
    await screen.findByText('13 dhjetor');
    expect(within(section('Mësimet e sotme')).getByText('Nuk ka të dhëna')).toBeInTheDocument();
    expect(within(section('Detyrat e mia')).getByText('Nuk ka të dhëna')).toBeInTheDocument();
  });

  it('shows no data instead of numbers when no branch is chosen', () => {
    open(full, { role: 'administrator', location_id: null });
    expect(getOverview).not.toHaveBeenCalled();
    expect(screen.getAllByText('–')).toHaveLength(3);
    expect(within(section('Mësimet e sotme')).getByText('Nuk ka të dhëna')).toBeInTheDocument();
  });

  it('reports a failed load instead of showing no data', async () => {
    open(Object.assign(new Error('failed'), { response: { data: { message: 'Serveri nuk përgjigjet.' } } }));
    expect(await screen.findByText('Serveri nuk përgjigjet.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Mësimet e sotme' })).not.toBeInTheDocument();
  });

  it('leads staff to the applications, where students are registered, but not teachers', async () => {
    open(full);
    expect(screen.getByRole('link', { name: 'Regjistrim i ri' })).toHaveAttribute('href', '/applications');
  });

  it('hides the registration button from teachers', () => {
    open(full, { role: 'teacher' });
    expect(screen.queryByRole('link', { name: 'Regjistrim i ri' })).not.toBeInTheDocument();
  });

  it('opens and closes the notifications', async () => {
    open(full);
    const bell = screen.getByRole('button', { name: 'Njoftimet' });
    await userEvent.click(bell);
    expect(screen.getByText('Nuk ka njoftime')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Nuk ka njoftime')).not.toBeInTheDocument();
    expect(bell).toHaveFocus();
  });
});
