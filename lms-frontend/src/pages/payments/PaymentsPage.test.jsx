import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PaymentsPage from './PaymentsPage.jsx';
import { createPayment, deletePayment, getPayments } from '../../api/paymentsApi.js';
import { listResource } from '../../api/resourceApi.js';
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

const enrolled = [
  { id: 1, student_id: 1, first_name: 'Ardit', last_name: 'Krasniqi', pack_name: 'Robotikë', group_name: 'K1', gjenerata_number: 5, status: 'active', total_amount: '11500.00' },
  { id: 2, student_id: 2, first_name: 'Elira', last_name: 'Hoxha', pack_name: 'Robotikë', group_name: 'K1', gjenerata_number: 5, status: 'completed', total_amount: '3000.00' },
  { id: 3, student_id: 1, first_name: 'Ardit', last_name: 'Krasniqi', pack_name: 'Kimi', group_name: 'S1', gjenerata_number: 3, status: 'dropped', total_amount: '2000.00' },
];
const paid = (id, enrollment_id, amount) => ({ id, enrollment_id, first_name: 'Ardit', last_name: 'Krasniqi', amount, payment_date: '2026-12-03', method: 'cash' });
const openDebts = async (role = 'admin') => {
  listResource.mockResolvedValue(enrolled);
  getPayments.mockResolvedValue([paid(1, 1, '4500.00'), paid(2, 2, '3000.00')]);
  useAuthStore.setState({ activeContext: { role, location_id: 1 } });
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PaymentsPage /></QueryClientProvider>);
  await userEvent.click(screen.getByRole('button', { name: 'Borxhet' }));
};
const cells = (row) => [...row.querySelectorAll('td')].map((cell) => cell.textContent);
const summary = () => document.querySelector('.payment-summary').textContent;

describe('PaymentsPage debts', () => {
  it.each(['administrator', 'admin', 'head_of_education'])('shows price, paid and left per enrolment to %s', async (role) => {
    await openDebts(role);
    const rows = (await screen.findAllByRole('row')).slice(1);
    expect(rows.map(cells)).toEqual([
      ['Ardit Krasniqi', 'Robotikë', 'K1 · Gjenerata 5', 'Aktiv', '11,500 MKD', '4,500 MKD', '7,000 MKD'],
      ['Ardit Krasniqi', 'Kimi', 'S1 · Gjenerata 3', 'Ndërprerë', '2,000 MKD', '0 MKD', '2,000 MKD'],
      ['Elira Hoxha', 'Robotikë', 'K1 · Gjenerata 5', 'Përfunduar', '3,000 MKD', '3,000 MKD', 'Paguar'],
    ]);
    expect(summary()).toBe('Nxënës me borxh1Borxhi i mbetur9,000 MKD');
  });

  it('searches by student, program and group', async () => {
    await openDebts();
    await screen.findByText('Elira Hoxha');
    await userEvent.type(screen.getByPlaceholderText('Kërko nxënësin ose grupin'), 's1');
    expect(screen.getAllByRole('row').slice(1)).toHaveLength(1);
    expect(summary()).toContain('2,000 MKD');
  });

  it('lowers the debt after a payment is recorded', async () => {
    createPayment.mockResolvedValue({ id: 3 });
    await openDebts();
    await screen.findByText('7,000 MKD');
    getPayments.mockResolvedValue([paid(1, 1, '4500.00'), paid(2, 2, '3000.00'), paid(3, 1, '7000.00')]);
    await userEvent.click(screen.getByRole('button', { name: '+ Regjistro pagesën' }));
    await userEvent.selectOptions(screen.getByLabelText('Regjistrimi'), '1');
    await userEvent.type(screen.getByLabelText('Shuma (MKD)'), '7000');
    await userEvent.click(within(document.querySelector('form')).getByRole('button', { name: /Regjistro/ }));
    expect(await screen.findAllByText('Paguar', { selector: 'td .status' })).toHaveLength(2);
    expect(summary()).toContain('2,000 MKD');
  });

  it('shows an error, not a zero debt, when the prices do not load', async () => {
    listResource.mockRejectedValue(new Error('Gabim'));
    getPayments.mockResolvedValue([]);
    useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PaymentsPage /></QueryClientProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Borxhet' }));
    await vi.waitFor(() => expect(document.querySelector('.state-box.error')).toBeInTheDocument());
    expect(summary()).toBe('Nxënës me borxh—Borxhi i mbetur—');
  });
});

describe('PaymentsPage', () => {
  beforeEach(() => {
    deletePayment.mockClear();
    listResource.mockResolvedValue([]);
    getPayments.mockResolvedValue([{ id: 7, first_name: 'Ardit', last_name: 'Krasniqi', amount: '4500.00', payment_date: '2026-12-03', method: 'bank_transfer', created_by_email: 'dega@skylab.test' }]);
  });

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
