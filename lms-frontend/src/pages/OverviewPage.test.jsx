import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';
import OverviewPage from './OverviewPage.jsx';
import { useAuthStore } from '../store/authStore.js';

const rows = {
  '/students': [{ is_active: 1 }, { is_active: 1 }, { is_active: 0 }],
  '/groups': [{ is_active: 1 }, { is_active: 0 }],
  '/enrollments': [{ status: 'active' }, { status: 'active' }, { status: 'active' }, { status: 'completed' }],
  '/payments': [{ amount: '500' }, { amount: '250' }, { amount: 0 }, { amount: null }],
};
vi.mock('../api/resourceApi.js', () => ({ listResource: vi.fn((endpoint) => Promise.resolve(rows[endpoint])) }));

it('shows the same four numbers and welcome text', async () => {
  useAuthStore.setState({ activeContext: { role: 'administrator', location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient()}><OverviewPage /></QueryClientProvider>);
  await screen.findByText('750 MKD të pranuara');
  const cell = (label) => screen.getByText(label).closest('article').textContent;
  expect(cell('Nxënës aktivë')).toBe('2Nxënës aktivëRegjistrimet aktuale të nxënësve');
  expect(cell('Grupe aktive')).toBe('1Grupe aktiveAktive në këtë degë');
  expect(cell('Regjistrime aktive')).toBe('3Regjistrime aktiveNxënës të regjistruar aktualisht');
  expect(cell('Regjistrimet e pagesave')).toBe('4Regjistrimet e pagesave750 MKD të pranuara');
  expect(screen.getByRole('heading', { name: 'Mirëdita' })).toBeInTheDocument();
  expect(screen.getByText('Administrator')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Hapësira juaj SkyLab është e lidhur.' })).toBeInTheDocument();
});
