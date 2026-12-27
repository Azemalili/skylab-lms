import { fireEvent, render, screen, within } from '@testing-library/react';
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
].map(row => ({ ...row, branch_time_zone: 'Europe/Skopje' }));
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

  const askToRemove = async (row) => {
    await userEvent.click(within(row).getByRole('button', { name: /Më shumë veprime/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Hiq' }));
    return screen.getByRole('dialog');
  };

  it.each(['administrator', 'admin'])('lets %s remove a payment only after confirming', async (role) => {
    const row = await renderAs(role);
    expect(within(row).queryByText('Hiq')).not.toBeInTheDocument();
    const dialog = await askToRemove(row);
    expect(dialog).toHaveTextContent('4,500 MKD');
    expect(dialog).toHaveTextContent('Ardit Krasniqi');
    expect(deletePayment).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Hiq' }));
    expect(deletePayment.mock.calls[0][0]).toBe(7);
    expect(await screen.findByText('Pagesa u hoq.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the payment when removing is cancelled', async () => {
    const dialog = await askToRemove(await renderAs('admin'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Anulo' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deletePayment).not.toHaveBeenCalled();
  });

  it('says so when a payment could not be removed', async () => {
    deletePayment.mockRejectedValueOnce({ response: { data: { message: 'Pagesa ka një faturë.' } } });
    const dialog = await askToRemove(await renderAs('admin'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Hiq' }));
    expect(await within(dialog).findByText('Pagesa ka një faturë.')).toBeInTheDocument();
  });

  it('gives a head of education no row actions', async () => {
    const row = await renderAs('head_of_education');
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });

  it.each(['administrator', 'admin', 'head_of_education'])('lets %s record a payment', async (role) => {
    await renderAs(role);
    expect(screen.getByRole('button', { name: '+ Regjistro pagesën' })).toBeInTheDocument();
  });

  it('uses the selected branch date across midnight and preserves manual dates', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2027-01-01T23:30:00Z'));
      listResource.mockResolvedValue([enrolled[0], { ...enrolled[0], id: 2, gjenerata_number: 6, branch_time_zone: 'America/New_York' }]);
      await renderAs('administrator');
      await userEvent.click(screen.getByRole('button', { name: '+ Regjistro pagesën' }));
      const select = await screen.findByLabelText('Regjistrimi');
      const date = screen.getByLabelText('Data e pagesës');
      await userEvent.selectOptions(select, '1');
      expect(date).toHaveValue('2027-01-02');
      await userEvent.selectOptions(select, '2');
      expect(date).toHaveValue('2027-01-01');
      fireEvent.change(date, { target: { value: '2026-12-30' } });
      await userEvent.selectOptions(select, '1');
      expect(date).toHaveValue('2026-12-30');
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers active enrolments and the others only while they have a debt', async () => {
    listResource.mockResolvedValue([...enrolled, { ...enrolled[1], id: 4, first_name: 'Blerta', status: 'active' }]);
    getPayments.mockResolvedValue([paid(1, 1, '4500.00'), paid(2, 2, '3000.00'), paid(4, 4, '3000.00')]);
    useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
    render(<QueryClientProvider client={new QueryClient()}><PaymentsPage /></QueryClientProvider>);
    await screen.findAllByText('Ardit Krasniqi');
    await userEvent.click(screen.getByRole('button', { name: '+ Regjistro pagesën' }));
    await vi.waitFor(() => expect([...screen.getByLabelText('Regjistrimi').options].slice(1).map((option) => option.text)).toEqual([
      'Ardit Krasniqi · K1 · Gjenerata 5', 'Ardit Krasniqi · S1 · Gjenerata 3 · Ndërprerë', 'Blerta Hoxha · K1 · Gjenerata 5',
    ]));
  });

  it('hides the success message after a moment', async () => {
    const dialog = await askToRemove(await renderAs('admin'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Hiq' }));
    expect(await screen.findByText('Pagesa u hoq.')).toBeInTheDocument();
    await vi.waitFor(() => expect(screen.queryByText('Pagesa u hoq.')).not.toBeInTheDocument(), { timeout: 3500 });
  });

  describe('filters', () => {
    const list = [
      { ...paid(1, 1, '100.00'), payment_date: '2027-01-05' },
      { ...paid(2, 1, '200.00'), payment_date: '2026-12-20', method: 'card' },
      { ...paid(3, 1, '400.00'), payment_date: '2026-12-03' },
      { ...paid(4, 1, '800.00'), payment_date: '2026-04-03' },
    ];
    const open = async () => {
      getPayments.mockResolvedValue(list);
      useAuthStore.setState({ activeContext: { role: 'admin', location_id: 1 } });
      render(<QueryClientProvider client={new QueryClient()}><PaymentsPage /></QueryClientProvider>);
      await screen.findAllByText('Ardit Krasniqi');
    };

    it('lists the months newest first', async () => {
      await open();
      expect([...screen.getByLabelText('Muaji').options].map((option) => option.text)).toEqual(['Çdo muaj', 'janar 2027', 'dhjetor 2026', 'prill 2026']);
    });

    it('filters by method and month, and the totals follow', async () => {
      await open();
      await userEvent.selectOptions(screen.getByLabelText('Muaji'), 'dhjetor 2026');
      expect(summary()).toBe('Pagesat e shfaqura2Totali i pranuar600 MKD');
      await userEvent.selectOptions(screen.getByLabelText('Mënyra'), 'Kartelë');
      expect(summary()).toBe('Pagesat e shfaqura1Totali i pranuar200 MKD');
      await userEvent.click(screen.getByRole('button', { name: 'Pastro filtrat' }));
      expect(screen.getAllByRole('row').slice(1)).toHaveLength(4);
    });

    it('tells a search without results from an empty list', async () => {
      await open();
      await userEvent.type(screen.getByPlaceholderText('Kërko nxënësin ose mënyrën'), 'zzz');
      expect(screen.getByText('Nuk u gjetën pagesa')).toBeInTheDocument();
    });

    it('shows them only on the payments tab', async () => {
      await open();
      await userEvent.click(screen.getByRole('button', { name: 'Borxhet' }));
      expect(screen.queryByLabelText('Muaji')).not.toBeInTheDocument();
    });
  });

  it('names every value for the phone cards', async () => {
    const row = await renderAs('admin');
    expect([...row.querySelectorAll('td[data-label]')].map((cell) => cell.dataset.label)).toEqual(['Nxënësi', 'Shuma', 'Data', 'Mënyra', 'Regjistruar nga']);
  });
});
