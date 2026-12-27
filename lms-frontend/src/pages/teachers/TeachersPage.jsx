import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getTeachers } from '../../api/teachersApi.js';
import { changeSubjectTutor, listResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../../components/common/Modal.jsx';
import RowActions from '../../components/common/RowActions.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { formatDate } from '../../utils/date.js';

function AssignmentDialog({ teacher, locationId, canUnassign, onClose }) {
  const [subjectId, setSubjectId] = useState('');
  const queryClient = useQueryClient();
  const subjects = useQuery({ queryKey: ['/subjects', locationId, 'options'], queryFn: () => listResource('/subjects', locationId) });
  const assigned = (subject) => subject.tutors?.some(tutor => Number(tutor.id) === Number(teacher.id));
  const current = (subjects.data || []).filter(assigned);
  const available = (subjects.data || []).filter(subject => !assigned(subject));
  const change = useMutation({
    mutationFn: ({ id, add }) => changeSubjectTutor(id, Number(teacher.id), add, locationId),
    onSuccess: async (_, { id }) => {
      setSubjectId('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['subject-tutors', id] }),
        queryClient.invalidateQueries({ queryKey: ['/subjects', locationId] }),
      ]);
    },
  });
  return (
    <Modal side title={teacher.email} subtitle="Caktoni lëndët që mund të japë ky mësimdhënës." onClose={onClose}>
      {change.isError && <div role="alert" className="form-error">{getApiError(change.error)}</div>}
      {subjects.isLoading ? <Spinner /> : subjects.isError ? (
        <div role="alert" className="form-error">{getApiError(subjects.error)}</div>
      ) : <>
        <div className="assignment-list">
          {current.map(subject => (
            <div key={subject.id}>
              <strong>{subject.name}</strong>
              {canUnassign && <button className="danger-text" disabled={change.isPending}
                aria-label={`Hiq ${subject.name}`} onClick={() => change.mutate({ id: subject.id, add: false })}>Hiq</button>}
            </div>
          ))}
          {!current.length && <p className="muted-copy">Ende nuk ka lëndë të caktuara.</p>}
        </div>
        {!teacher.is_active ? <p className="muted-copy">Mësimdhënësi duhet të jetë aktiv për të marrë lëndë.</p>
          : available.length ? <div className="inline-form">
            <select aria-label="Lënda" value={subjectId} disabled={change.isPending} onChange={event => setSubjectId(event.target.value)}>
              <option value="">Zgjidhni lëndën</option>
              {available.map(subject => <option value={subject.id} key={subject.id}>{subject.name}</option>)}
            </select>
            <button className="primary-button" disabled={!subjectId || change.isPending}
              onClick={() => change.mutate({ id: Number(subjectId), add: true })}>Cakto</button>
          </div> : <p className="muted-copy">{current.length ? 'Të gjitha lëndët janë caktuar.' : 'Nuk ka lëndë në këtë degë.'}</p>}
      </>}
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
      <PageHeading title="Mësimdhënësit" />
      <section className="panel">
        <div className="table-toolbar"><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kërko mësimdhënësit" /></label><span className="result-count">{rows.length} mësimdhënës</span></div>
        {query.isLoading ? <div className="state-box"><Spinner /></div> : query.isError ? <div className="state-box error">{getApiError(query.error)}</div> : <div className="table-wrap"><table className="as-cards">
          <thead><tr><th>Mësimdhënësi</th><th>Degët</th><th>Statusi</th><th>Hyrja e fundit</th><th /></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}>
            <td data-label="Mësimdhënësi"><div className="person"><span className="avatar">{row.email.charAt(0).toUpperCase()}</span><strong>{row.email}</strong></div></td>
            <td data-label="Degët">{row.locations}</td>
            <td data-label="Statusi"><span className={`status ${row.is_active ? 'active' : 'pending'}`}>{row.is_active ? 'Aktiv' : 'I ftuar'}</span></td>
            <td data-label="Hyrja e fundit">{row.last_login_at ? formatDate(row.last_login_at) : 'Asnjëherë'}</td>
            <td>{canAssign && <RowActions name={row.email} actions={[{ label: 'Lëndët', onClick: () => setSelected(row) }]} />}</td>
          </tr>)}</tbody>
        </table>{rows.length === 0 && <div className="state-box"><strong>Nuk ka mësimdhënës në këtë degë</strong><p>Fillimisht ftoni një përdorues me rolin e mësimdhënësit.</p></div>}</div>}
      </section>
      {selected && <AssignmentDialog teacher={selected} locationId={context.location_id} canUnassign={context.role === 'admin'} onClose={() => setSelected(null)} />}
    </>
  );
}
