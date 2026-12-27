import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addUserRole, getUsers, removeUserRole, updateUserRole } from '../../api/usersApi.js';
import { inviteUser } from '../../api/authApi.js';
import { getApiError } from '../../api/apiClient.js';
import { roleLabels } from '../../config/navigation.js';
import { useAuthStore } from '../../store/authStore.js';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import Modal from '../../components/common/Modal.jsx';
import { formatDate } from '../../utils/date.js';

const branchRoles = ['admin', 'head_of_education', 'teacher', 'parent'];

function InviteForm({ locationId, onDone, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'teacher' });
  const mutation = useMutation({
    mutationFn: () => inviteUser({ ...form, location_id: locationId }),
    onSuccess: onDone,
  });
  return (
    <form className="resource-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>
      {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
      <div className="form-grid">
        <label>Emri i plotë<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Adresa e emailit<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label className="full">Roli fillestar<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>{branchRoles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Anulo</button><button className="primary-button" disabled={mutation.isPending}>{mutation.isPending ? 'Duke dërguar…' : 'Dërgo ftesën'}</button></div>
    </form>
  );
}

function RolesForm({ user, locationId, onDone, onClose }) {
  const [newRole, setNewRole] = useState('teacher');
  const [error, setError] = useState('');
  const addMutation = useMutation({
    mutationFn: () => addUserRole(user.id, { role: newRole, location_id: locationId }),
    onSuccess: onDone,
    onError: (requestError) => setError(getApiError(requestError)),
  });
  const changeRole = async (assignmentId, role) => {
    setError('');
    try {
      await updateUserRole(user.id, assignmentId, { role, location_id: locationId });
      onDone();
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  };
  const removeRole = async (assignmentId) => {
    setError('');
    try {
      await removeUserRole(user.id, assignmentId);
      onDone();
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  };
  return (
    <div>
      {error && <div className="form-error">{error}</div>}
      <div className="role-editor-list">
        {user.roles.map((item) => (
          <div key={item.assignment_id}>
            <select value={item.role} onChange={(event) => changeRole(item.assignment_id, event.target.value)}>
              {branchRoles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
            </select>
            <button className="danger-text" onClick={() => removeRole(item.assignment_id)}>Hiq</button>
          </div>
        ))}
      </div>
      <div className="add-role-row">
        <select value={newRole} onChange={(event) => setNewRole(event.target.value)}>{branchRoles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}</select>
        <button className="primary-button" onClick={() => addMutation.mutate()} disabled={addMutation.isPending}>Shto rol</button>
      </div>
      <div className="modal-actions"><button className="secondary-button" onClick={onClose}>U krye</button></div>
    </div>
  );
}

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState('');
  const activeContext = useAuthStore((state) => state.activeContext);
  const locationId = activeContext?.location_id;
  const queryClient = useQueryClient();
  const usersQuery = useQuery({
    queryKey: ['përdorues', locationId],
    queryFn: () => getUsers(locationId),
    enabled: Boolean(locationId),
  });

  const users = useMemo(() => {
    const map = new Map();
    for (const row of usersQuery.data || []) {
      const current = map.get(row.id) || { ...row, roles: [] };
      current.roles.push({ role: row.role, assignment_id: row.assignment_id });
      map.set(row.id, current);
    }
    return [...map.values()].filter((user) =>
      `${user.name || ''} ${user.email}`.toLowerCase().includes(search.toLowerCase())
    );
  }, [usersQuery.data, search]);
  const refresh = (message = 'Qasja e përdoruesit u përditësua.') => {
    queryClient.invalidateQueries({ queryKey: ['përdorues', locationId] });
    queryClient.invalidateQueries({ queryKey: ['session-user'] });
    setToast(message);
    if (dialog?.type === 'invite') setDialog(null);
    window.setTimeout(() => setToast(''), 2500);
  };

  return (
    <>
      <PageHeading eyebrow="Menaxhimi i qasjes" title="Përdoruesit dhe rolet" description="Menaxhoni kush mund të punojë në këtë degë dhe çfarë mund të përdorë.">{activeContext.role === 'admin' && <button className="primary-button" onClick={() => setDialog({ type: 'invite' })}>Fto përdorues</button>}</PageHeading>
      {toast && <div className="toast">{toast}</div>}
      <section className="panel">
        <div className="table-toolbar">
          <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kërko sipas emrit ose emailit" /></label>
          <span className="result-count">{users.length} përdorues</span>
        </div>
        {usersQuery.isLoading ? (
          <div className="state-box"><Spinner /><p>Duke ngarkuar përdoruesit e degës…</p></div>
        ) : usersQuery.isError ? (
          <div className="state-box error"><strong>Nuk mund të ngarkoheshin përdoruesit</strong><p>{getApiError(usersQuery.error)}</p><button onClick={() => usersQuery.refetch()}>Provo përsëri</button></div>
        ) : (
          <div className="table-wrap">
            <table className="as-cards">
              <thead><tr><th>Përdoruesi</th><th>Rolet në degë</th><th>Statusi</th><th>Hyrja e fundit</th><th /></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td data-label="Përdoruesi"><div className="person"><span className="avatar">{(user.name || user.email).charAt(0).toUpperCase()}</span><span><strong>{user.name || 'Përdorues pa emër'}</strong><small>{user.email}</small></span></div></td>
                    <td data-label="Rolet në degë"><div className="role-stack">{user.roles.map((item) => <span key={item.assignment_id}>{roleLabels[item.role]}</span>)}</div></td>
                    <td data-label="Statusi"><span className={`status ${user.is_active ? 'active' : 'pending'}`}>{user.is_active ? 'Aktiv' : 'I ftuar'}</span></td>
                    <td data-label="Hyrja e fundit">{user.last_login_at ? formatDate(user.last_login_at) : 'Asnjëherë'}</td>
                    <td>{activeContext.role === 'admin' && <div className="row-actions"><button className="row-action" aria-label={`Ndrysho ${user.email}`} onClick={() => setDialog({ type: 'roles', user })}>•••</button></div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="state-box"><strong>Nuk u gjetën përdorues</strong><p>Provoni një kërkim tjetër ose ftoni dikë në këtë degë.</p></div>}
          </div>
        )}
      </section>
      {dialog?.type === 'invite' && <Modal side title="Fto një përdorues të ri" subtitle="Do të marrin një lidhje të sigurt për të krijuar fjalëkalimin." onClose={() => setDialog(null)}><InviteForm locationId={locationId} onDone={() => refresh('Ftesa u dërgua.')} onClose={() => setDialog(null)} /></Modal>}
      {dialog?.type === 'roles' && <Modal side title={`Rolet për ${dialog.user.name || dialog.user.email}`} subtitle="Një përdorues mund të ketë më shumë se një rol në këtë degë." onClose={() => setDialog(null)}><RolesForm user={dialog.user} locationId={locationId} onDone={() => refresh()} onClose={() => setDialog(null)} /></Modal>}
    </>
  );
}
