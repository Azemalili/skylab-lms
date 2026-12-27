import { useRef, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { listResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { scheduleText } from '../../utils/labels.js';

const steps = ['Gjenerata', 'Programet', 'Përmbledhja'];
const tutorName = tutor => tutor?.name || tutor?.email;
const shortDays = { Monday: 'Hën', Tuesday: 'Mar', Wednesday: 'Mër', Thursday: 'Enj', Friday: 'Pre', Saturday: 'Sht', Sunday: 'Die' };

function shortSchedule(group) {
  if (!group.schedule_days?.length) return group.schedule?.trim() || 'Pa orar';
  return group.schedule_days.map(({ day, start_time, time, end_time }) => {
    const hours = [start_time || time, end_time].filter(Boolean).map(t => t.slice(0, 5)).join('–');
    return [shortDays[day] || day, hours].filter(Boolean).join(' ');
  }).join(' · ');
}

const copyGroup = template => ({
  template_group_id: Number(template.id), pack_id: Number(template.pack_id),
  name: template.name, schedule: template.schedule || '', max_students: Number(template.max_students),
  subjects: template.subjects?.length ? template.subjects.map(s => ({
    subject_id: Number(s.subject_id), tutor_user_id: Number(s.tutor_user_id),
  })) : [],
});

export default function GenerationWizard({ locationId, mutation, onClose }) {
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState({ name: '', start_date: '', end_date: '', is_active: 1 });
  const [ids, setIds] = useState([]);
  const [drafts, setDrafts] = useState({});
  const form = useRef(null);
  const queries = useQueries({ queries: ['/packs', '/group-templates', '/subjects'].map(endpoint => ({
    queryKey: [endpoint, locationId, 'options'], queryFn: () => listResource(endpoint, locationId),
  })) });
  const [packs, templates, subjects] = queries.map(q => q.data || []);
  const programs = packs.filter(p => Number(p.is_active) && !p.archived_at);
  const selected = programs.filter(p => ids.includes(Number(p.id)));
  const subject = a => subjects.find(s => Number(s.id) === a.subject_id);
  const tutor = a => subject(a)?.tutors?.find(t => Number(t.id) === a.tutor_user_id);
  const missing = new Map();
  function noteMissing(message, group) {
    if (!missing.has(message)) missing.set(message, []);
    missing.get(message).push(group);
  }
  const groups = selected.flatMap(p => drafts[p.id] || []).map(group => {
    const latest = templates.find(t => Number(t.id) === group.template_group_id);
    if (latest) group = copyGroup(latest);
    if (!group.subjects.length) noteMissing('Pa lëndë', group.name);
    const assignments = group.subjects.map(a => {
      if (tutor(a)) return a;
      const course = subject(a);
      if (course?.tutors?.length === 1) {
        return { ...a, tutor_user_id: Number(course.tutors[0].id) };
      }
      const reason = course?.tutors?.length ? 'Zgjidhni mësimdhënësin te Grupet' : 'Caktoni mësimdhënës te Lëndët';
      noteMissing(`${reason} · ${course?.name || a.subject_id}`, group.name);
      return a;
    });
    return { ...group, subjects: assignments };
  });
  const loading = queries.some(q => q.isLoading);
  const failed = queries.some(q => q.isError);
  const names = groups.map(g => g.name.trim().toLowerCase());
  const errors = [
    !info.name.trim() && 'Shkruani emrin e gjeneratës.',
    (!ids.length || selected.length !== ids.length) && 'Zgjidhni të paktën një program aktiv.',
    selected.some(p => !drafts[p.id]?.length) ? 'Zgjidhni të paktën një grup për çdo program.' :
      names.includes('') || new Set(names).size !== names.length ? 'Çdo grup duhet të ketë emër unik.' : '',
    step === 2 && missing.size > 0 && 'Plotësoni caktimet e mësimdhënësve para krijimit.',
  ];
  const error = step ? errors.find(Boolean) : errors[0];
  function go(next) {
    setStep(next);
    mutation.reset();
    form.current.closest('section')?.scrollTo?.(0, 0);
  }
  function replace(id, list) { setDrafts(current => ({ ...current, [id]: list })); }
  function submit(event) {
    event.preventDefault();
    if (error || loading || failed || mutation.isPending) return;
    if (step < 2) return go(step + 1);
    mutation.mutate({ ...info, name: info.name.trim(),
      location_id: locationId, program_ids: ids, groups });
  }
  return <form ref={form} className="resource-form generation-wizard" onSubmit={submit}>
    <div className="wizard-steps">{steps.map((label,i) =>
      <div key={label} aria-current={step === i ? 'step' : undefined} className={step === i ? 'active' : i < step ? 'complete' : ''}>
        <span>{i < step ? '✓' : i + 1}</span><small>{label}</small>
      </div>)}</div>
    {failed && <div role="alert">Nuk u ngarkuan të dhënat. <button type="button" onClick={() => queries.forEach(q => q.refetch())}>Provo përsëri</button></div>}
    {step === 0 && <div className="form-grid">
      <label>Emri i gjeneratës<input required maxLength={150} value={info.name} onChange={e => setInfo({...info,name:e.target.value})}/></label>
      <label>Numri i gjeneratës<input readOnly placeholder="Gjenerata" value="Caktohet automatikisht" /></label>
      <p className="full">Regjistrimi për prindërit hapet në datën e fillimit dhe mbyllet në fund të ditës së fundit (sipas orës lokale të degës).</p>
      <label>Data e fillimit<input required type="date" value={info.start_date} onChange={e => setInfo({...info,start_date:e.target.value})}/></label>
      <label>Data e përfundimit<input required type="date" min={info.start_date} value={info.end_date} onChange={e => setInfo({...info,end_date:e.target.value})}/></label>
    </div>}
    {step === 1 && <div className="gw-stack">
      <p>Zgjidhni programet. Të gjitha grupet përzgjidhen automatikisht. Hiqni shenjën te grupet që nuk do të përfshihen.</p>
      {!programs.length && <p>Nuk ka programe aktive në këtë degë.</p>}
      {programs.map(p => {
        const id = Number(p.id);
        const defaults = templates.filter(t => Number(t.pack_id) === id && !t.archived_at);
        const checked = ids.includes(id);
        const list = drafts[id] || [];
        return <div key={id} className="gw-stack">
          <button type="button" className="gw-program" aria-pressed={checked} disabled={!defaults.length}
            onClick={() => {
              if (!drafts[id]) replace(id, defaults.map(copyGroup));
              setIds(checked ? ids.filter(item => item !== id) : [...ids,id]);
            }}>
            <strong>{p.name}</strong><span>{defaults.length ? (checked ? '✓' : '+') : 'Pa grupe'}</span>
          </button>
          {checked && <details className="gw-options">
            <summary>Grupet e programit {p.name} ({list.length}/{defaults.length})</summary>
            {defaults.map(template => {
              const included = list.some(g => g.template_group_id === Number(template.id));
              return <label key={template.id} className="check-control">
                <input type="checkbox" aria-label={template.name} aria-describedby={`schedule-${template.id}`} checked={included} onChange={() => replace(id, included
                  ? list.filter(g => g.template_group_id !== Number(template.id))
                  : [...list, copyGroup(template)])} />
                <span>{template.name}
                  <small id={`schedule-${template.id}`}>{shortSchedule(template)}</small>
                </span>
              </label>;
            })}
          </details>}
        </div>;
      })}
    </div>}
    {step === 2 && <div className="gw-summary"><strong>{info.name}</strong>
      <p>Regjistrimi: {info.start_date} – {info.end_date}</p>
      <p>{selected.length} programe · {groups.length} grupe · {groups.reduce((n,g) => n + Number(g.max_students),0)} vende</p>
    </div>}
    {step > 0 && missing.size > 0 && !loading && <div role="alert">
      {[...missing].map(([message, names]) => <div key={message}>{message} ({names.join(', ')})</div>)}
      <button type="button" className="secondary-button" onClick={() => queries.slice(1).forEach(query => query.refetch())}>Rifresko mësimdhënësit</button>
    </div>}
    {step === 2 && selected.map(p => <section className="gw-stack" key={p.id}>
      <h3>{p.name}</h3>
      {groups.filter(g => g.pack_id === Number(p.id)).map(g => <div className="gw-group" key={g.template_group_id}>
        <strong>{g.name} · {g.max_students} vende · {scheduleText(g.schedule) || 'Pa orar'}</strong>
        {g.subjects.map(a => <p key={a.subject_id}>{subject(a)?.name} · {tutorName(tutor(a)) || 'Pa mësimdhënës'}</p>)}
      </div>)}
    </section>)}
    {error && step > 0 && <p className="muted-copy">{error}</p>}
    {mutation.isError && <p role="alert">{getApiError(mutation.error)}</p>}
    <div className="modal-actions">
      <button type="button" className="secondary-button" disabled={mutation.isPending} onClick={() => step ? go(step-1) : onClose()}>{step ? 'Prapa' : 'Anulo'}</button>
      <button className="primary-button" disabled={!!error || failed || loading || mutation.isPending}>{mutation.isPending ? 'Duke krijuar…' : step === 2 ? 'Krijo gjeneratën' : 'Vazhdo'}</button>
    </div>
  </form>;
}
