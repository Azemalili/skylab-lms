import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResourceModulePage from '../resources/ResourceModulePage.jsx';
import { listResource } from '../../api/resourceApi.js';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/resourceApi.js', () => ({ listResource: vi.fn() }));

const group = (id, name, program, day, subject, tutor, extra = {}) => ({
  id, name, pack_name: program, max_students: 10, is_active: 1, archived_at: null, schedule: `${day} 16:00–17:00`,
  schedule_days: [{ day, start_time: '16:00', end_time: '17:00' }],
  subjects: [{ subject_id: id, subject_name: subject, tutor_user_id: id, tutor_name: tutor, tutor_email: `${id}@skylab.test` }],
  places_taken: id, places_total: 10, ...extra,
});
const groups = [
  group(1, 'K1', 'Kids', 'Monday', 'Art', 'Arta'),
  group(2, 'T1', 'Technology', 'Monday', 'Fizikë', 'Ilir'),
  group(3, 'T2', 'Technology', 'Friday', 'Kimi', null, { is_active: 0 }),
  group(4, 'Old', null, 'Sunday', 'Art', 'Arta', { is_active: 0, archived_at: '2026-01-01' }),
];

describe('groups page', () => {
  let page;
  let view;
  beforeEach(async () => {
    useAuthStore.setState({ activeContext: { role: 'administrator', location_id: 1 } });
    listResource.mockImplementation((endpoint) => Promise.resolve(endpoint === '/group-templates' ? groups : []));
    page = (module) => <QueryClientProvider client={client}><MemoryRouter><ResourceModulePage module={module} /></MemoryRouter></QueryClientProvider>;
    const client = new QueryClient();
    view = render(page('groups'));
    await screen.findByRole('cell', { name: 'K1' });
  });

  const names = () => [...document.querySelectorAll('td[data-label="Grupi"]')].map((cell) => cell.textContent);
  const options = (label) => [...screen.getByLabelText(label).options].map((option) => option.textContent);
  const choose = (label, option) => userEvent.selectOptions(screen.getByLabelText(label), option);
  const chart = (name) => within(screen.getByRole('region', { name }));

  it('offers filters for program, day, subject, teacher and status', () => {
    expect(options('Programi')).toEqual(['Çdo program', 'Kids', 'Technology']);
    expect(options('Dita')).toEqual(['Çdo ditë', 'E hënë', 'E premte']);
    expect(options('Lënda')).toEqual(['Çdo lëndë', 'Art', 'Fizikë', 'Kimi']);
    expect(options('Mësimdhënësi')).toEqual(['Çdo mësimdhënës', '3@skylab.test', 'Arta', 'Ilir']);
    expect(options('Statusi')).toEqual(['Çdo status', 'Aktiv', 'Joaktiv']);
  });

  it('filters the table and the chart together, and clears everything at once', async () => {
    await choose('Dita', 'E hënë');
    expect(names()).toEqual(['K1', 'T1']);
    await choose('Mësimdhënësi', 'Ilir');
    expect(names()).toEqual(['T1']);
    expect(chart('Sa të mbushura janë grupet').getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/groups/2']);
    await userEvent.click(screen.getByRole('button', { name: 'Pastro filtrat' }));
    expect(names()).toEqual(['K1', 'T1', 'T2']);
  });

  it('says that nothing matches instead of that there are no groups', async () => {
    await choose('Programi', 'Kids');
    await choose('Dita', 'E premte');
    expect(screen.getByText('Nuk u gjet asgjë')).toBeInTheDocument();
    expect(screen.queryByText(/Ende nuk ka/)).not.toBeInTheDocument();
    expect(chart('Sa të mbushura janë grupet').getByText('Asnjë grup në këtë përzgjedhje.')).toBeInTheDocument();
  });

  it('puts the chart above the filter bar, outside the box of the table', () => {
    const table = screen.getByRole('cell', { name: 'K1' }).closest('.panel');
    const region = screen.getByRole('region', { name: 'Sa të mbushura janë grupet' });
    expect(table).toContainElement(screen.getByLabelText('Programi'));
    expect(table).not.toContainElement(region);
    expect(region.compareDocumentPosition(table)).toBe(document.DOCUMENT_POSITION_FOLLOWING);
  });

  it('names the places of each group in words', () => {
    const rings = chart('Sa të mbushura janë grupet').getAllByRole('link');
    expect(rings.map((ring) => ring.getAttribute('aria-label'))).toEqual(['T2: 3 nga 10 vende të zëna', 'T1: 2 nga 10 vende të zëna', 'K1: 1 nga 10 vende të zëna']);
  });

  it('starts without filters on another page', async () => {
    await userEvent.type(screen.getByPlaceholderText('Kërko te grupet'), 'K1');
    await choose('Dita', 'E hënë');
    view.rerender(page('subjects'));
    expect(screen.getByPlaceholderText('Kërko te lëndët')).toHaveValue('');
    expect(screen.queryByLabelText('Dita')).not.toBeInTheDocument();
  });

  it('keeps the chart out of the archive', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Arkivo' }));
    expect(names()).toEqual(['Old']);
    expect(options('Programi')).toEqual(['Çdo program', 'Pa program']);
    expect(screen.queryByRole('region', { name: 'Sa të mbushura janë grupet' })).not.toBeInTheDocument();
  });
});
