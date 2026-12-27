import { useEffect, useState } from 'react';
import { getApiError } from '../../api/apiClient.js';

export default function SubjectTutorsForm({ subject, teachers, query, mutation, onClose }) {
  const [selected, setSelected] = useState([]);
  useEffect(() => {
    if (query.data) setSelected(query.data.map((tutor) => Number(tutor.id)));
  }, [query.data]);

  const toggle = (id) => setSelected((current) =>
    current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
  );

  return <form className="resource-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(selected); }}>
    {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
    <p className="form-intro">Zgjidhni mësimdhënësit që janë të kualifikuar për lëndën <strong>{subject.name}</strong>.</p>
    <div className="selection-list">
      {teachers.map((teacher) => <label className="selection-row" key={teacher.id}>
        <input type="checkbox" checked={selected.includes(Number(teacher.id))} onChange={() => toggle(Number(teacher.id))} />
        <span><strong>{teacher.label}</strong></span>
      </label>)}
      {!teachers.length && <div className="notice">Krijoni llogaritë e mësimdhënësve para se t’i caktoni në lëndë.</div>}
    </div>
    <div className="modal-actions">
      <button type="button" className="secondary-button" onClick={onClose}>Anulo</button>
      <button className="primary-button" disabled={query.isLoading || mutation.isPending}>{mutation.isPending ? 'Duke ruajtur…' : 'Ruaj mësimdhënësit'}</button>
    </div>
  </form>;
}
