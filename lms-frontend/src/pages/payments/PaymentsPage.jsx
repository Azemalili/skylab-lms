import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPayment, deletePayment, getPayments } from '../../api/paymentsApi.js';
import { listResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../../components/common/Modal.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatDate } from '../../utils/date.js';
import { methodLabel, statusLabel } from '../../utils/labels.js';
import { debtsFrom } from './debts.js';

const money = (value) => `${Number(value).toLocaleString()} MKD`;

function PaymentForm({ enrollments, onClose, onDone }) {
  const [form, setForm] = useState({ enrollment_id: '', amount: '', payment_date: new Date().toISOString().slice(0, 10), method: 'cash', notes: '' });
  const mutation = useMutation({ mutationFn: () => createPayment({ ...form, enrollment_id: Number(form.enrollment_id), amount: Number(form.amount) }), onSuccess: onDone });
  return <form className="resource-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>{mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}<div className="form-grid"><label className="full">Regjistrimi<select required value={form.enrollment_id} onChange={(event) => setForm({ ...form, enrollment_id: event.target.value })}><option value="">Zgjidhni regjistrimin e nxënësit</option>{enrollments.map((row) => <option key={row.id} value={row.id}>{row.first_name} {row.last_name} · {row.group_name}</option>)}</select></label><label>Shuma (MKD)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label><label>Data e pagesës<input required type="date" value={form.payment_date} onChange={(event) => setForm({ ...form, payment_date: event.target.value })} /></label><label>Mënyra<select value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}>{['cash', 'card', 'bank_transfer'].map((item) => <option value={item} key={item}>{methodLabel(item)}</option>)}</select></label><label className="full">Shënime<textarea rows="3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Anulo</button><button className="primary-button" disabled={mutation.isPending}>Regjistro pagesën</button></div></form>;
}

function DebtTable({ rows }) {
  return <div className="table-wrap"><table className="as-cards dense">
    <thead><tr><th>Nxënësi</th><th>Programi</th><th>Grupi</th><th>Regjistrimi</th><th>Çmimi</th><th>Paguar</th><th>Mbetur</th></tr></thead>
    <tbody>{rows.map((row) => <tr key={row.id}>
      <td data-label="Nxënësi">{row.first_name} {row.last_name}</td>
      <td data-label="Programi" className="wrap-cell">{row.pack_name}</td>
      <td data-label="Grupi">{row.group_name} · Gjenerata {row.gjenerata_number}</td>
      <td data-label="Regjistrimi"><span className={`status ${row.status}`}>{statusLabel(row.status)}</span></td>
      <td data-label="Çmimi" className="number-cell">{money(row.price)}</td>
      <td data-label="Paguar" className="number-cell">{money(row.paid)}</td>
      <td data-label="Mbetur" className="number-cell">{row.left > 0 ? <strong>{money(row.left)}</strong> : <span className="status active">Paguar</span>}</td>
    </tr>)}</tbody>
  </table>{rows.length === 0 && <div className="state-box"><strong>Nuk u gjetën regjistrime</strong></div>}</div>;
}

export default function PaymentsPage() {
  const context = useAuthStore((state) => state.activeContext);
  const [showForm, setShowForm] = useState(false);
  const [showDebts, setShowDebts] = useState(false);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const queryClient = useQueryClient();
  const locationId = context.location_id;
  const payments = useQuery({ queryKey: ['payments', locationId], queryFn: () => getPayments(locationId) });
  const enrollments = useQuery({ queryKey: ['/enrollments', locationId], queryFn: () => listResource('/enrollments', locationId) });
  const remove = useMutation({ mutationFn: deletePayment, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payments', locationId] }) });
  const rows = (payments.data || []).filter((row) => `${row.first_name} ${row.last_name} ${methodLabel(row.method)}`.toLowerCase().includes(search.toLowerCase()));
  const debts = debtsFrom(enrollments.data || [], payments.data || [])
    .filter((row) => `${row.first_name} ${row.last_name} ${row.pack_name} ${row.group_name}`.toLowerCase().includes(search.toLowerCase()));
  const owing = debts.filter((row) => row.left > 0);
  const debtsReady = payments.isSuccess && enrollments.isSuccess;
  const active = showDebts ? [payments, enrollments] : [payments];
  const failed = active.find((query) => query.isError);
  const summary = showDebts
    ? [['Nxënës me borxh', debtsReady ? new Set(owing.map((row) => row.student_id)).size : '—'], ['Borxhi i mbetur', debtsReady ? money(owing.reduce((sum, row) => sum + row.left, 0)) : '—']]
    : [['Pagesat e shfaqura', rows.length], ['Totali i pranuar', money(rows.reduce((sum, row) => sum + Number(row.amount), 0))]];
  const showTab = (next) => { setShowDebts(next); setSearch(''); };
  const canWrite = ['admin', 'head_of_education'].includes(context.role);
  const done = () => { setShowForm(false); setToast('Pagesa u regjistrua.'); queryClient.invalidateQueries({ queryKey: ['payments', locationId] }); };
  return <>
    <PageHeading title="Pagesat">{canWrite && <button className="primary-button" onClick={() => setShowForm(true)}>+ Regjistro pagesën</button>}</PageHeading>
    {toast && <div className="toast">{toast}</div>}
    <div className="payment-summary">{summary.map(([label, value]) => <span key={label}><small>{label}</small><strong>{value}</strong></span>)}</div>
    <section className="panel"><div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={showDebts ? 'Kërko nxënësin ose grupin' : 'Kërko nxënësin ose mënyrën'} /></label><div className="archive-tabs"><button type="button" className={showDebts ? '' : 'active'} aria-pressed={!showDebts} onClick={() => showTab(false)}>Pagesat</button><button type="button" className={showDebts ? 'active' : ''} aria-pressed={showDebts} onClick={() => showTab(true)}>Borxhet</button></div></div>{active.some((query) => query.isLoading) ? <div className="state-box"><Spinner /></div> : failed ? <div className="state-box error">{getApiError(failed.error)}</div> : showDebts ? <DebtTable rows={debts} /> : <div className="table-wrap"><table className="as-cards">
      <thead><tr><th>Nxënësi</th><th>Shuma</th><th>Data</th><th>Mënyra</th><th>Regjistruar nga</th>{context.role === 'admin' && <th />}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id}>
        <td data-label="Nxënësi">{row.first_name} {row.last_name}</td>
        <td data-label="Shuma" className="number-cell">{money(row.amount)}</td>
        <td data-label="Data">{formatDate(row.payment_date)}</td>
        <td data-label="Mënyra">{methodLabel(row.method)}</td>
        <td data-label="Regjistruar nga">{row.created_by_email}</td>
        {context.role === 'admin' && <td><RowActions name={`${row.first_name} ${row.last_name}`} actions={[{ label: 'Hiq', onClick: () => remove.mutate(row.id), danger: true }]} /></td>}
      </tr>)}</tbody>
    </table>{rows.length === 0 && <div className="state-box"><strong>Nuk ka pagesa të regjistruara</strong></div>}</div>}</section>
    {showForm && <Modal side title="Regjistro një pagesë" subtitle="Lidheni pagesën me një regjistrim aktiv." onClose={() => setShowForm(false)}><PaymentForm enrollments={enrollments.data || []} onClose={() => setShowForm(false)} onDone={done} /></Modal>}
  </>;
}
