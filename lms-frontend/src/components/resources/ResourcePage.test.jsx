import { listResource } from '../../api/resourceApi.js';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ResourcePage from './ResourcePage.jsx';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/resourceApi.js', () => ({
  listResource: vi.fn(() => Promise.resolve([{ id: 13, number: 13 }])),
  createResource: vi.fn(),
  updateResource: vi.fn(),
  deleteResource: vi.fn(),
}));

afterEach(() => { cleanup(); listResource.mockReset(); });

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
  it('switches generations above the navigation', async () => {
    const user = userEvent.setup();
    listResource.mockImplementation(async endpoint => endpoint === '/generation'
      ? [{ id: 13, number: 13, name: 'Pranvera' }, { id: 12, number: 12, name: 'Dimri' }] : []);
    renderPage();
    const picker = await screen.findByRole('button', { name: /^Gjenerata:/ });
    expect(screen.getByRole('searchbox', { name: 'Kërko' })).toBeVisible();
    expect(picker.closest('nav')).toBeNull();
    expect(picker.nextElementSibling).toHaveTextContent('Ndrysho gjeneratën');
    await user.click(picker);
    expect(screen.getByRole('menuitemradio', { checked: true })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(picker).toHaveFocus();
    await user.click(picker);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByText('Dimri')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Filtrat' }));
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it.each(['admin', 'head_of_education'])('preserves generation actions for %s', async role => {
    useAuthStore.setState({ activeContext: { role, location_id: 1 } });
    renderPage();
    const edit = await screen.findByRole('button', { name: 'Ndrysho gjeneratën' });
    const create = screen.getByRole('button', { name: '+ Krijo gjeneratë' });
    expect(create.closest('header')).toContainElement(screen.getByRole('heading', { name: 'Gjeneratat' }));
    const remove = screen.queryByRole('button', { name: 'Fshi gjeneratën' });
    if (role === 'admin') {
      expect(edit.nextElementSibling).toBe(remove);
      expect(remove).toBeEnabled();
    } else {
      expect(remove).toBeNull();
    }
  });

  beforeEach(() => {
    useAuthStore.setState({ activeContext: { role: 'head_of_education', location_id: 1 } });
  });

  it('allows a head of education to edit but not remove', async () => {
    renderPage({ ...config, endpoint: '/packs' });
    expect(await screen.findByText('Ndrysho')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Më shumë veprime/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Hiq')).not.toBeInTheDocument();
  });

  it('allows a branch admin to remove', async () => {
    useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
    renderPage({ ...config, endpoint: '/packs' });
    await userEvent.click(await screen.findByRole('button', { name: /Më shumë veprime/ }));
    expect(screen.getByText('Hiq')).toBeInTheDocument();
  });
});

describe('ResourcePage table layout', () => {
  beforeEach(() => useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } }));

  it('marks only a table with many columns as dense', async () => {
    const columns = (count) => Array.from({ length: count }, (_, index) => ({ key: `field_${index}`, label: `Field ${index}` }));
    const { unmount } = renderPage({ ...config, endpoint: '/packs', columns: columns(5) });
    expect(await screen.findByRole('table')).not.toHaveClass('dense');
    unmount();
    renderPage({ ...config, endpoint: '/packs', columns: columns(6) });
    expect(await screen.findByRole('table')).toHaveClass('as-cards', 'dense');
  });
});

it('opens the newest creation even when its number is lower and allows older generations', async () => {
  useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
  listResource.mockImplementation(endpoint => Promise.resolve({
    '/groups': [
      { id: 3, gjenerata_id: 8, name: 'Grupi i ri', max_students: 12, schedule: 'Wednesday 16:00–17:30, Monday 09:00–10:30' },
      { id: 4, gjenerata_id: 7, name: 'Grupi i vjetër' },
    ],
    '/enrollments': [
      { id: 9, student_id: 10, group_id: 3, gjenerata_id: 8, first_name: 'Ana', last_name: 'Test', status: 'active', scholarship: 1, current_level: 2 },
    ],
    '/generation': [
    { id: 7, number: 90, created_at: '2025-01-01', is_active: 1 },
    { id: 8, number: 20, created_at: '2026-01-01', is_active: 0 },
  ],
  }[endpoint]));
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'Filtrat' }));
  const filter = await screen.findByRole('button', { name: /^Gjenerata:/ });
  expect(filter).toHaveTextContent('Gjenerata 20');
  expect(screen.getByText('Ana Test', { selector: 'strong' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pa bursë 0' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Joaktivë 0' })).toBeDisabled();
  for (const name of ['Me bursë 1', 'Pa bursë 0', 'Niveli 2 1', 'Aktivë 1', 'Grupi i ri 1']) {
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  }
  expect(screen.getByRole('button', { name: 'Joaktivë 0' })).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(screen.getByRole('button', { name: 'Orari' }));
  expect(screen.getByRole('heading', { name: 'E hënë' })).toBeVisible();
  expect(screen.getByRole('heading', { name: 'E mërkurë' })).toBeVisible();
  expect(screen.getByText('09:00–10:30')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Nxënësit 1' }));
  expect(screen.getByRole('cell', { name: 'Ana Test' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Grupet 1' }));
  expect(screen.queryByText('Grupi i vjetër')).toBeNull();
  fireEvent.click(filter);
  fireEvent.click(screen.getByRole('menuitemradio', { name: /Gjenerata 90/ }));
  expect(screen.queryByText('Ana Test')).toBeNull();
  expect(screen.getByRole('heading', { name: 'Grupi i vjetër' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Orari' })).toBeDisabled();
  expect(screen.getByText('Ende nuk ka nxënës të regjistruar.')).toBeInTheDocument();
  fireEvent.click(filter);
  fireEvent.click(screen.getByRole('menuitemradio', { name: /Të gjitha gjeneratat/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Filtrat' }));
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.getByRole('button', { name: /Grupi i vjetër .*0$/ })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: /Grupi i ri .*1$/ }));
  expect(screen.queryAllByRole('article')).toHaveLength(0);
  fireEvent.click(screen.getByText('Pastro filtrat'));
  expect(screen.getAllByRole('article')).toHaveLength(2);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'xyz' } });
  expect(screen.getByText('Nuk u gjet asnjë rezultat.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Nxënësit 0' })).toBeDisabled();
});

it('counts a student once across groups and updates related filter counts', async () => {
  useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
  const shared = { student_id: 12, first_name: 'Eva', last_name: 'Test', gjenerata_id: 2 };
  listResource.mockImplementation(async endpoint => ({
    '/generation': [{ id: 2, number: 2 }],
    '/groups': [1, 2].map(id => ({ id, name: 'Grupi ' + id, gjenerata_id: 2 })),
    '/enrollments': [
      { ...shared, id: 1, group_id: 1, status: 'active', has_scholarship: 1 },
      { ...shared, id: 2, group_id: 2, status: 'inactive', has_scholarship: 0 },
    ],
  }[endpoint]));
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'Nxënësit 1' }));
  expect(screen.getAllByRole('cell', { name: 'Eva Test' })).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Filtrat' }));
  fireEvent.click(screen.getByRole('button', { name: 'Joaktivë 1' }));
  expect(screen.getByRole('button', { name: 'Me bursë 0' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Pa bursë 1' })).toBeEnabled();
  fireEvent.click(screen.getByText('Pastro filtrat'));
  expect(screen.getByRole('button', { name: 'Aktivë 1' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByRole('cell', { name: 'Joaktiv' })).toBeNull();
});

it('selects all template groups and saves only checked groups with their assigned tutors', async () => {
  const { createResource } = await import('../../api/resourceApi.js');
  createResource.mockResolvedValueOnce({ id: 100 });
  useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
  const original = { id: 4, pack_id: 3, name: 'Grupi A', schedule: 'Monday', max_students: 12,
    schedule_days: [{ day: 'Monday', start_time: '16:00:00', end_time: '17:30:00' }],
    subjects: [{ subject_id: 7, tutor_user_id: 9 }] };
  listResource.mockImplementation(async endpoint => ({
    '/generation': [], '/packs': [{ id: 3, name: 'Robotika', is_active: 1 }],
    '/group-templates': [original, { ...original, id: 5, name: 'Grupi B', schedule_days: [], schedule: '' }],
    '/subjects': [{ id: 7, name: 'Kodim', tutors: [{ id: 9, name: 'Ana' }, { id: 10, name: 'Beni' }] }],
  }[endpoint] || []));
  renderPage();
  fireEvent.click(screen.getByText('+ Krijo gjeneratë'));
  const fill = (label,value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const next = () => fireEvent.click(screen.getByText('Vazhdo'));
  fill('Emri i gjeneratës','Pranverë');
  expect(screen.getByLabelText('Numri i gjeneratës')).toHaveAttribute('readonly');
  fill('Data e fillimit','2027-01-01');
  fill('Data e përfundimit','2027-06-01');
  await vi.waitFor(() => expect(screen.getByText('Vazhdo')).toBeEnabled());
  next();
  fireEvent.click(screen.getByText('Robotika'));
  fireEvent.click(screen.getByText(/Grupet e programit Robotika/));
  expect(screen.getByLabelText('Grupi A')).toBeChecked();
  const second = screen.getByLabelText('Grupi B');
  expect(screen.getByLabelText('Grupi A')).toHaveAccessibleDescription('Hën 16:00–17:30');
  expect(second).toHaveAccessibleDescription('Pa orar');
  expect(second).toBeChecked();
  fireEvent.click(second);
  fireEvent.click(screen.getByLabelText('Grupi A'));
  expect(screen.getByText('Vazhdo')).toBeDisabled();
  fireEvent.click(screen.getByLabelText('Grupi A'));
  next();
  expect(screen.getByText('Kodim · Ana')).toBeInTheDocument();
  expect(screen.queryByLabelText('Mësimdhënësi')).toBeNull();
  fireEvent.click(screen.getByText('Prapa'));
  expect(screen.getByLabelText('Grupi B')).not.toBeChecked();
  next();
  fireEvent.click(screen.getByText('Krijo gjeneratën'));
  await vi.waitFor(() => expect(createResource).toHaveBeenCalledWith('/generation', expect.objectContaining({
    program_ids: [3], groups: [expect.objectContaining({name: 'Grupi A', subjects: [{subject_id: 7, tutor_user_id: 9}]})],
  })));
  expect(original.name).toBe('Grupi A');
  expect(original.subjects[0].tutor_user_id).toBe(9);
});

describe('ResourcePage wording', () => {
  beforeEach(() => useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } }));

  const packs = { ...config, endpoint: '/packs' };

  it('names the adding, editing and removing steps in Albanian', async () => {
    renderPage(packs);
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
    const { unmount } = renderPage({ ...packs, detailsPath: '/groups' });
    expect(await screen.findByRole('link', { name: '13' })).toHaveAttribute('href', '/groups/13');
    unmount();
    renderPage(packs);
    await screen.findByText('Ndrysho');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('asks before returning a record from the archive', async () => {
    listResource.mockResolvedValueOnce([{ id: 1, number: 1, archived_at: '2026-12-01' }]);
    renderPage({ ...packs, archiveRoles: ['admin'] });
    await userEvent.click(await screen.findByRole('button', { name: 'Arkivo' }));
    await userEvent.click(await screen.findByRole('button', { name: /^Rikthe nga arkivi/ }));
    expect(screen.getByRole('dialog', { name: 'Të rikthehet gjenerata nga arkivi?' })).toBeInTheDocument();
  });

  it('finds a group by the Albanian name of its day', async () => {
    listResource.mockResolvedValueOnce([{ id: 1, number: 1, schedule: 'Monday 17:00–18:00' }, { id: 2, number: 2, schedule: 'Friday 17:00–18:00' }]);
    renderPage({ ...packs, searchKeys: ['schedule'] });
    await screen.findByText('2 regjistrime');
    await userEvent.type(screen.getByPlaceholderText('Kërko te gjeneratat'), 'e hënë');
    expect(screen.getByText('1 regjistrim')).toBeInTheDocument();
  });
});

it('allows review of a stale tutor but requires a valid replacement before creation', async () => {
  useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
  const tutors = [];
  listResource.mockImplementation(async endpoint => ({
    '/packs': [{ id: 3, name: 'Science', is_active: 1 }],
    '/group-templates': [{ id: 1, pack_id: 3, name: 'S1', max_students: 10,
      subjects: [{ subject_id: 7, tutor_user_id: 9 }] }],
    '/subjects': [{ id: 7, name: 'Fizike', tutors: [...tutors] }],
  }[endpoint] || []));
  renderPage();
  fireEvent.click(screen.getByText('+ Krijo gjeneratë'));
  for (const [label, value] of [['Emri i gjeneratës','Test'], ['Data e fillimit','2027-01-01'], ['Data e përfundimit','2027-06-01']]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  await vi.waitFor(() => expect(screen.getByText('Vazhdo')).toBeEnabled());
  fireEvent.click(screen.getByText('Vazhdo'));
  fireEvent.click(screen.getByText('Science'));
  fireEvent.click(screen.getByText('Vazhdo'));
  expect(screen.getByRole('alert')).toHaveTextContent('Fizike (S1)');
  expect(screen.getByText('Krijo gjeneratën')).toBeDisabled();
  tutors.push({ id: 10, name: 'Ana' });
  fireEvent.click(screen.getByText('Rifresko mësimdhënësit'));
  expect(await screen.findByText('Fizike · Ana')).toBeVisible();
  expect(screen.getByText('Krijo gjeneratën')).toBeEnabled();
});
