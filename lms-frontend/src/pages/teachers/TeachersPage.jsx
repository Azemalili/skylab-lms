import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assignTeacher, getTeacher, getTeachers, unassignTeacher } from '../../api/teachersApi.js';
import { listResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../../components/common/Modal.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatDate } from '../../utils/date.js';

function AssignmentDialog({ teacher, locationId, canUnassign, onClose }) {
  const [groupId, setGroupId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const queryClient = useQueryClient();
  const detail = useQuery({ queryKey: ['teacher', teacher.id, locationId], queryFn: () => getTeacher(teacher.id, locationId) });
  const groups = useQuery({ queryKey: ['/groups', locationId, 'options'], queryFn: () => listResource('/groups', locationId) });
  const subjects = useQuery({ queryKey: ['/subjects', locationId, 'options'], queryFn: () => listResource('/subjects', locationId) });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['teacher', teacher.id, locationId] });
    queryClient.invalidateQueries({ queryKey: ['teachers', locationId] });
  };
  const assign = useMutation({
    mutationFn: () => assignTeacher(teacher.id, { group_id: Number(groupId), subject_id: Number(subjectId) }),
    onSuccess: () => { setGroupId(''); setSubjectId(''); refresh(); },
  });
  const remove = useMutation({ mutationFn: (id) => unassignTeacher(teacher.id, id), onSuccess: refresh });
  const assignments = detail.data?.assignments || [];
  return (
    <Modal side title={teacher.email} subtitle="Caktojeni këtë mësimdhënës në grupet dhe lëndët e degës." onClose={onClose} wide>
      {(assign.isError || remove.isError) && <div className="form-error">{getApiError(assign.error || remove.error)}</div>}
      <div className="assignment-list">
        {detail.isLoading ? <Spinner /> : assignments.map((item) => (
          <div key={item.id}><span><strong>{item.group_name}</strong><small>{item.subject_name} · Generation {item.gjenerata_number}</small></span>{canUnassign && <button className="danger-text" onClick={() => remove.mutate(item.id)}>Hiq</button>}</div>
        ))}
        {!detail.isLoading && assignments.length === 0 && <p className="muted-copy">Ende nuk ka caktime në grupe.</p>}
      </div>
      <div className="inline-form">
        <select value={groupId} onChange={(event) => setGroupId(event.target.value)}><option value="">Zgjidhni grupin</option>{(groups.data || []).map((row) => <option value={row.id} key={row.id}>{row.name}</option>)}</select>
        <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="">Zgjidhni lëndën</option>{(subjects.data || []).map((row) => <option value={row.id} key={row.id}>{row.name}</option>)}</select>
        <button className="primary-button" disabled={!groupId || !subjectId || assign.isPending} onClick={() => assign.mutate()}>Cakto</button>
      </div>
    </Modal>
  );
}

export default function TeachersPage() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const context = useAuthStore((state) => state.activeContext);
  const query = useQuery({ queryKey: ['teachers', context.location_id], queryFn: () => getTeachers(context.location_id) });
  const rows = (query.data || []).filter((row) => row.email.toLowerCase().includes(search.toLowerCase()));
  const canAssign = ['admin', 'head_of_education'].includes(context.role);
  return (
    <>
      <PageHeading eyebrow="Ekipi mësimor" title="Mësimdhënësit" description="Shikoni mësimdhënësit dhe menaxhoni caktimet e tyre në grupe dhe lëndë." />
      <section className="panel">
        <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kërko mësimdhënësit" /></label><span className="result-count">{rows.length} mësimdhënës</span></div>
        {query.isLoading ? <div className="state-box"><Spinner /></div> : query.isError ? <div className="state-box error">{getApiError(query.error)}</div> : <div className="table-wrap"><table className="as-cards">
          <thead><tr><th>Mësimdhënësi</th><th>Degët</th><th>Statusi</th><th>Hyrja e fundit</th><th /></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}>
            <td data-label="Mësimdhënësi"><div className="person"><span className="avatar">{row.email.charAt(0).toUpperCase()}</span><strong>{row.email}</strong></div></td>
            <td data-label="Degët">{row.locations}</td>
            <td data-label="Statusi"><span className={`status ${row.is_active ? 'active' : 'pending'}`}>{row.is_active ? 'Aktiv' : 'I ftuar'}</span></td>
            <td data-label="Hyrja e fundit">{row.last_login_at ? formatDate(row.last_login_at) : 'Asnjëherë'}</td>
            <td>{canAssign && <RowActions name={row.email} actions={[{ label: 'Caktimet', onClick: () => setSelected(row) }]} />}</td>
          </tr>)}</tbody>
        </table>{rows.length === 0 && <div className="state-box"><strong>Nuk ka mësimdhënës në këtë degë</strong><p>Fillimisht ftoni një përdorues me rolin e mësimdhënësit.</p></div>}</div>}
      </section>
      {selected && <AssignmentDialog teacher={selected} locationId={context.location_id} canUnassign={context.role === 'admin'} onClose={() => setSelected(null)} />}
    </>
  );
}
