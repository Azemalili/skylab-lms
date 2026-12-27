import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { acceptApplication, listResource, rejectApplication, removeApplication, updateApplication } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatDate } from '../../utils/date.js';
import { scheduleText, statusLabel } from '../../utils/labels.js';
import ApplicationFilters from './ApplicationFilters.jsx';
import { applicationFilters, filterApplications, openApplications } from './applicationFilters.js';
import { emptyFilters, filterOptions, fitFilters } from '../../utils/tableFilters.js';

const today = () => new Date().toISOString().slice(0, 10);

const noRows = [];

export default function ApplicationsPage() {
  const locationId = useAuthStore((state) => state.activeContext?.location_id);
  const client = useQueryClient();
  const [chosenFilters, setFilters] = useState(() => emptyFilters(applicationFilters));
  const [editing, setEditing] = useState(null);
  const [accepting, setAccepting] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [reading, setReading] = useState(null);
  const [toast, setToast] = useState('');
  const [editForm, setEditForm] = useState({ notes: '' });
  const [acceptForm, setAcceptForm] = useState({ base_amount: '', discount_amount: 0, discount_reason: '', scholarship: 0, enrolled_at: today() });
  const applications = useQuery({ queryKey: ['/applications', locationId], queryFn: () => listResource('/applications', locationId), enabled: Boolean(locationId) });
  const done = (message) => { client.invalidateQueries({ queryKey: ['/applications', locationId] }); setEditing(null); setAccepting(null); setRejecting(null); setRemoving(null); setToast(message); window.setTimeout(() => setToast(''), 2500); };
  const editMutation = useMutation({ mutationFn: () => updateApplication(editing.id, editForm), onSuccess: () => done('Aplikimi u përditësua.') });
  const rejectMutation = useMutation({ mutationFn: () => rejectApplication(rejecting.id), onSuccess: () => done('Aplikimi u refuzua.') });
  const removeMutation = useMutation({ mutationFn: () => removeApplication(removing.id), onSuccess: () => done('Aplikimi u hoq.') });
  const acceptMutation = useMutation({ mutationFn: () => acceptApplication(accepting.id, acceptForm), onSuccess: () => done('Aplikimi u pranua dhe nxënësi u regjistrua.') });
  const all = useMemo(() => openApplications(applications.data || noRows), [applications.data]);
  const filters = useMemo(() => fitFilters(all, chosenFilters, applicationFilters), [all, chosenFilters]);
  const rows = useMemo(() => filterApplications(all, filters), [all, filters]);
  const openEdit = (row) => { setEditing(row); setEditForm({ notes: row.notes || '' }); editMutation.reset(); };
  const openAccept = (row) => { setAccepting(row); setAcceptForm({ base_amount: row.base_price ?? '', discount_amount: 0, discount_reason: '', scholarship: 0, enrolled_at: today() }); acceptMutation.reset(); };

  return <>
    <PageHeading eyebrow="Pranimet" title="Aplikimet" description="Shikoni aplikimet dhe regjistroni nxënësit e pranuar." />
    {toast && <div className="toast">{toast}</div>}
    <section className="panel"><ApplicationFilters filters={filters} options={filterOptions(all, filters, applicationFilters)} count={rows.length} onChange={(next) => setFilters(fitFilters(all, next, applicationFilters))} />
      {applications.isLoading ? <div className="state-box"><Spinner /></div> : applications.isError ? <div className="state-box error">{getApiError(applications.error)}</div> : <div className="table-wrap"><table className="as-cards dense">
        <thead><tr><th>Nxënësi</th><th>Prindi</th><th>Gjenerata</th><th>Programi</th><th>Grupi</th><th>Statusi</th><th>Shënime</th><th>Dorëzuar</th><th /></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}>
          <td data-label="Nxënësi">{row.student_first_name} {row.student_last_name}</td>
          <td data-label="Prindi">{row.parent_first_name} {row.parent_last_name}</td>
          <td data-label="Gjenerata">Gjenerata {row.generation_number}</td>
          <td data-label="Programi" className="wrap-cell">{row.pack_name || '—'}</td>
          <td data-label="Grupi">{row.group_name || '—'}</td>
          <td data-label="Statusi"><span className={`status ${row.status}`}>{statusLabel(row.status)}</span></td>
          <td data-label="Shënime" className="wrap-cell">{row.notes && row.notes.length > 35 ? <span className="long-text-preview">{row.notes.slice(0, 35).trimEnd()}… <button onClick={() => setReading(row.notes)}>Lexo më shumë</button></span> : row.notes || '—'}</td>
          <td data-label="Dorëzuar">{formatDate(row.created_at)}</td>
          <td><RowActions name={`${row.student_first_name} ${row.student_last_name}`} actions={[
            row.status === 'pending' && { label: 'Prano', onClick: () => openAccept(row), primary: true, accent: true },
            row.status === 'pending' && { label: 'Ndrysho', onClick: () => openEdit(row) },
            row.status === 'pending' && { label: 'Refuzo', onClick: () => { setRejecting(row); rejectMutation.reset(); } },
            { label: 'Hiq', onClick: () => { setRemoving(row); removeMutation.reset(); }, danger: true, primary: row.status !== 'pending' },
          ]} /></td>
        </tr>)}</tbody>
      </table>{!rows.length && <div className="state-box"><strong>Nuk u gjetën aplikime</strong></div>}</div>}
    </section>
    {reading && <Modal title="Shënime" onClose={() => setReading(null)}><p className="full-text-content">{reading}</p><div className="modal-actions"><button className="primary-button" onClick={() => setReading(null)}>Mbyll</button></div></Modal>}
    {editing && <Modal side title="Ndrysho aplikimin" subtitle={`${editing.pack_name || 'Programi nuk është zgjedhur'} · ${editing.group_name || 'Grupi nuk është zgjedhur'}`} onClose={() => setEditing(null)}><form className="resource-form" onSubmit={(event) => { event.preventDefault(); editMutation.mutate(); }}>{editMutation.isError && <div className="form-error">{getApiError(editMutation.error)}</div>}<div className="form-grid"><label className="full">Shënime<textarea rows="5" value={editForm.notes} onChange={(event) => setEditForm({ ...editForm, notes: event.target.value })} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setEditing(null)}>Anulo</button><button className="primary-button" disabled={editMutation.isPending}>{editMutation.isPending ? 'Duke ruajtur…' : 'Ruaj ndryshimet'}</button></div></form></Modal>}
    {accepting && <Modal side title="Prano aplikimin" subtitle={`Regjistro ${accepting.student_first_name} ${accepting.student_last_name} në Gjeneratën ${accepting.generation_number}.`} onClose={() => setAccepting(null)} wide><form className="resource-form" onSubmit={(event) => { event.preventDefault(); acceptMutation.mutate(); }}>{acceptMutation.isError && <div className="form-error">{getApiError(acceptMutation.error)}</div>}<div className="application-review"><div><small>Programi</small><strong>{accepting.pack_name || 'Nuk është zgjedhur'}</strong></div><div><small>Grupi</small><strong>{accepting.group_name || 'Nuk është zgjedhur'}</strong></div><div className="full"><small>Orari</small><strong>{scheduleText(accepting.schedule) || 'Do të njoftohet'}</strong></div></div><div className="form-grid"><label>Shuma bazë<input required type="number" min="0" step="0.01" value={acceptForm.base_amount} onChange={(event) => setAcceptForm({ ...acceptForm, base_amount: Number(event.target.value) })} /></label><label>Shuma e zbritjes<input type="number" min="0" step="0.01" value={acceptForm.discount_amount} onChange={(event) => setAcceptForm({ ...acceptForm, discount_amount: Number(event.target.value) })} /></label><label className="full">Arsyeja e zbritjes<input value={acceptForm.discount_reason} onChange={(event) => setAcceptForm({ ...acceptForm, discount_reason: event.target.value })} /></label><label>Bursa<input type="number" min="0" step="0.01" value={acceptForm.scholarship} onChange={(event) => setAcceptForm({ ...acceptForm, scholarship: Number(event.target.value) })} /></label><label>Data e regjistrimit<input required type="date" value={acceptForm.enrolled_at} onChange={(event) => setAcceptForm({ ...acceptForm, enrolled_at: event.target.value })} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setAccepting(null)}>Anulo</button><button className="primary-button" disabled={!accepting.pack_id || !accepting.group_id || acceptMutation.isPending}>{acceptMutation.isPending ? 'Duke pranuar…' : 'Prano dhe regjistro'}</button></div></form></Modal>}
    {rejecting && <ConfirmDialog title="Të refuzohet aplikimi?" message={`Aplikimi për “${rejecting.student_first_name} ${rejecting.student_last_name}” do të shënohet si i refuzuar dhe prindi do ta shohë këtë. Refuzimi nuk mund të kthehet.`} confirmLabel="Refuzo" busyLabel="Duke refuzuar…" error={rejectMutation.isError ? getApiError(rejectMutation.error) : ''} busy={rejectMutation.isPending} onConfirm={() => rejectMutation.mutate()} onClose={() => setRejecting(null)} />}
    {removing && <ConfirmDialog title="Të hiqet aplikimi?" message={`Kjo do ta heqë përgjithmonë aplikimin për “${removing.student_first_name} ${removing.student_last_name}”.`} error={removeMutation.isError ? getApiError(removeMutation.error) : ''} busy={removeMutation.isPending} onConfirm={() => removeMutation.mutate()} onClose={() => setRemoving(null)} />}
  </>;
}
