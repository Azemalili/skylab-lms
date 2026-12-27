import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PaymentsPage from './PaymentsPage.jsx';
import { deletePayment } from '../../api/paymentsApi.js';
import { useAuthStore } from '../../store/authStore.js';

vi.mock('../../api/paymentsApi.js', () => ({
  getPayments: vi.fn(() => Promise.resolve([{ id: 7, first_name: 'Ardit', last_name: 'Krasniqi', amount: '4500.00', payment_date: '2026-12-03', method: 'bank_transfer', created_by_email: 'dega@skylab.test' }])),
  createPayment: vi.fn(), deletePayment: vi.fn(() => Promise.resolve()),
}));
vi.mock('../../api/resourceApi.js', () => ({ listResource: vi.fn(() => Promise.resolve([])) }));

const renderAs = async (role) => {
  useAuthStore.setState({ activeContext: { role, location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient()}><PaymentsPage /></QueryClientProvider>);
  return (await screen.findByText('Ardit Krasniqi')).closest('tr');
};

describe('PaymentsPage', () => {
  beforeEach(() => deletePayment.mockClear());

  it('keeps remove in the row menu for a branch administrator', async () => {
    const row = await renderAs('admin');
    expect(within(row).queryByText('Hiq')).not.toBeInTheDocument();
    await userEvent.click(within(row).getByRole('button', { name: /Më shumë veprime/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Hiq' }));
    expect(deletePayment.mock.calls[0][0]).toBe(7);
  });

  it('gives other roles no row actions', async () => {
    const row = await renderAs('administrator');
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });

  it('names every value for the phone cards', async () => {
    const row = await renderAs('admin');
    expect([...row.querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label)).toEqual(['Nxënësi', 'Shuma', 'Data', 'Mënyra', 'Regjistruar nga']);
  });
});
