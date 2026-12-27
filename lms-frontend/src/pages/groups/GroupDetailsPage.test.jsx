import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GroupDetailsPage from './GroupDetailsPage.jsx';
import { getResource } from '../../api/resourceApi.js';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/resourceApi.js', () => ({ getResource: vi.fn() }));

const group = {
  id: 4, name: 'Robotikë A', pack_name: 'Robotikë', max_students: 12, is_active: 1, archived_at: null,
  active_from_month: '2026-09', active_to_month: '2027-01', schedule: 'Monday 17:00–18:30',
  schedule_days: [{ day: 'Monday', start_time: '17:00', end_time: '18:30' }],
  subjects: [{ subject_id: 1, subject_name: 'Programim', tutor_user_id: 3, tutor_name: 'Ilir Shala', tutor_email: 'ilir@skylab.test' }],
  generations: [{
    group_id: 9, name: 'Vjeshta 2026', number: 13, start_date: '2026-09-07', end_date: '2027-01-22', is_active: 1, max_students: 10,
    students: [
      { id: 1, first_name: 'Ardit', last_name: 'Krasniqi', status: 'active', enrolled_at: '2026-09-07' },
      { id: 2, first_name: 'Elira', last_name: 'Hoxha', status: 'dropped', enrolled_at: '2026-09-08' },
    ],
  }],
};

const renderPage = async (data) => {
  getResource.mockResolvedValue(data);
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={['/groups/4']}><Routes><Route path="/groups/:id" element={<GroupDetailsPage />} /></Routes></MemoryRouter></QueryClientProvider>);
  await screen.findByRole('heading', { level: 1, name: data.name });
};
const section = (name) => within(screen.getByRole('region', { name }));

describe('GroupDetailsPage', () => {
  beforeEach(() => useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } }));

  it('shows the facts, schedule, subjects and tutors of the group', async () => {
    await renderPage(group);
    expect(getResource).toHaveBeenCalledWith('/group-templates', '4');
    for (const text of ['Robotikë', '12 nxënës', 'Aktiv', 'shtator 2026 – janar 2027']) expect(section('Të dhënat e grupit').getByText(text)).toBeInTheDocument();
    expect(section('Orari').getByText('E hënë')).toBeInTheDocument();
    expect(section('Orari').getByText('17:00 – 18:30')).toBeInTheDocument();
    expect(section('Lëndët dhe mësimdhënësit').getByText('Programim')).toBeInTheDocument();
    expect(section('Lëndët dhe mësimdhënësit').getByText('Ilir Shala')).toBeInTheDocument();
  });

  it('lists the registered students of every generation together', async () => {
    const older = { ...group.generations[0], group_id: 8, name: 'Pranvera 2026', number: 12, students: [{ id: 3, first_name: 'Nora', last_name: 'Jashari', status: 'completed', enrolled_at: '2026-02-02' }] };
    await renderPage({ ...group, generations: [group.generations[0], older] });
    const students = section('Nxënësit e regjistruar');
    expect(students.getByText('3 regjistrime')).toBeInTheDocument();
    expect(students.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'Ardit KrasniqiVjeshta 2026 · Regjistruar më 7 shtator 2026Aktiv',
      'Elira HoxhaVjeshta 2026 · Regjistruar më 8 shtator 2026Ndërprerë',
      'Nora JashariPranvera 2026 · Regjistruar më 2 shkurt 2026Përfunduar',
    ]);
  });

  it('counts a single enrolment in the singular', async () => {
    await renderPage({ ...group, generations: [{ ...group.generations[0], students: group.generations[0].students.slice(0, 1) }] });
    expect(section('Nxënësit e regjistruar').getByText('1 regjistrim')).toBeInTheDocument();
  });

  it('shows each generation with only its active students as places taken', async () => {
    await renderPage(group);
    expect(section('Gjeneratat').getByText('Vjeshta 2026')).toBeInTheDocument();
    expect(section('Gjeneratat').getByText('1 nga 10 vende të zëna')).toBeInTheDocument();
  });

  it('goes straight from the name to the details', async () => {
    await renderPage(group);
    expect(screen.queryByText('Detajet e grupit')).not.toBeInTheDocument();
    expect(screen.queryByText('Të gjitha të dhënat e grupit në një vend.')).not.toBeInTheDocument();
    expect(document.querySelector('.page-intro')).toBeNull();
  });

  it('explains what is missing instead of leaving gaps', async () => {
    await renderPage({ ...group, pack_name: null, active_from_month: null, active_to_month: null, schedule: null, schedule_days: [], subjects: [], generations: [] });
    expect(screen.getAllByText('Nuk është caktuar')).toHaveLength(2);
    for (const text of ['Orari nuk është caktuar.', 'Ende nuk ka lëndë në këtë grup.', 'Ende nuk ka nxënës të regjistruar.', 'Ky grup nuk përdoret ende në asnjë gjeneratë.']) expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('marks an archived group and leads back to the groups', async () => {
    await renderPage({ ...group, is_active: 0, archived_at: '2026-12-01' });
    expect(screen.getByText('Arkivuar më 1 dhjetor 2026')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kthehu te grupet' })).toHaveAttribute('href', '/groups');
  });

  it('leaves the generations out when an older server does not send them', async () => {
    await renderPage({ ...group, generations: undefined });
    for (const name of ['Nxënësit e regjistruar', 'Gjeneratat']) expect(screen.queryByRole('region', { name })).not.toBeInTheDocument();
  });

  it('shows the reason when the group cannot be opened', async () => {
    getResource.mockRejectedValue({ response: { data: { message: 'Grupi nuk u gjet.' } } });
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><GroupDetailsPage /></MemoryRouter></QueryClientProvider>);
    expect(await screen.findByText('Grupi nuk u gjet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kthehu te grupet' })).toBeInTheDocument();
  });
});
