import { useEffect, useMemo, useState } from 'react';
import { getApiError } from '../../api/apiClient.js';
import { formatDate } from '../../utils/date.js';
import { dayLabel, scheduleText } from '../../utils/labels.js';

const steps = ['Gjenerata', 'Programi', 'Grupi', 'Detajet', 'Rishikimi'];
const ageOnDate = (birthdate, date) => {
  const birth = new Date(birthdate), target = new Date(date);
  let age = target.getFullYear() - birth.getFullYear();
  if (target.getMonth() < birth.getMonth() || (target.getMonth() === birth.getMonth() && target.getDate() < birth.getDate())) age -= 1;
  return age;
};

export default function ApplicationWizard({ child, generations, unavailableGroupIds = [], initialValue, mutation, onSubmit, onClose }) {
  const [step, setStep] = useState(0);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [form, setForm] = useState({ student_id: child.id, gjenerata_id: '', pack_id: '', group_id: '', notes: '' });
  useEffect(() => {
    setStep(0);
    setAvailabilityMessage('');
    setForm({ student_id: child.id, gjenerata_id: initialValue?.gjenerata_id || '', pack_id: initialValue?.pack_id || '', group_id: initialValue?.group_id || '', notes: initialValue?.notes || '' });
  }, [child.id, initialValue]);
  useEffect(() => {
    if (!form.gjenerata_id) return;
    const isAvailable = generations.some((item) => Number(item.id) === Number(form.gjenerata_id));
    if (!isAvailable) {
      setStep(0);
      setForm((current) => ({ ...current, gjenerata_id: '', pack_id: '', group_id: '' }));
      setAvailabilityMessage('Kjo gjeneratë nuk është më e disponueshme. Ju lutemi zgjidhni një tjetër.');
    }
  }, [generations, form.gjenerata_id]);
  const generation = generations.find((item) => Number(item.id) === Number(form.gjenerata_id));
  const program = generation?.programs?.find((item) => Number(item.id) === Number(form.pack_id));
  const group = program?.groups?.find((item) => Number(item.id) === Number(form.group_id));
  const childAge = generation ? ageOnDate(child.birthdate, generation.start_date) : null;
  const canContinue = [form.gjenerata_id, form.pack_id, form.group_id, true, true][step];
  const selectGeneration = (id) => {
    setAvailabilityMessage('');
    setForm({ ...form, gjenerata_id: id, pack_id: '', group_id: '' });
  };
  const selectProgram = (id) => setForm({ ...form, pack_id: id, group_id: '' });
  const schedule = useMemo(() => group?.schedule_days?.length ? group.schedule_days.map((item) => `${dayLabel(item.day)} ${item.start_time || item.time}–${item.end_time || '?'}`).join(', ') : scheduleText(group?.schedule), [group]);
  return <form className="application-wizard" onSubmit={(event) => { event.preventDefault(); onSubmit(form); }}>
    <div className="wizard-steps">{steps.map((label, index) => <div key={label} className={`${index === step ? 'active' : ''} ${index < step ? 'complete' : ''}`}><span>{index < step ? '✓' : index + 1}</span><small>{label}</small></div>)}</div>
    {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
    {availabilityMessage && <div className="form-error">{availabilityMessage}</div>}
    <div className="wizard-content">
      {step === 0 && <><div className="wizard-heading"><span className="eyebrow">Hapi 1</span><h3>Zgjidhni një gjeneratë</h3><p>Zgjidhni periudhën akademike për {child.first_name}.</p></div><div className="choice-card-grid">{generations.map((item) => <button type="button" key={item.id} className={`choice-card ${Number(form.gjenerata_id) === Number(item.id) ? 'selected' : ''}`} onClick={() => selectGeneration(item.id)}><strong>{item.name}</strong><p>{formatDate(item.start_date)} – {formatDate(item.end_date)}</p><small>{item.programs?.length || 0} programe të disponueshme</small></button>)}</div></>}
      {step === 1 && <><div className="wizard-heading"><span className="eyebrow">Hapi 2</span><h3>Zgjidhni një program</h3><p>Programet përfshijnë lëndët, çmimin dhe grupmoshën.</p></div><div className="choice-card-grid">{(generation?.programs || []).map((item) => { const eligible = childAge >= Number(item.age_min) && childAge <= Number(item.age_max); return <button type="button" key={item.id} disabled={!eligible} className={`choice-card program-choice ${Number(form.pack_id) === Number(item.id) ? 'selected' : ''}`} onClick={() => selectProgram(item.id)}><strong>{item.name}</strong><div className="choice-meta"><span>Moshat {item.age_min}–{item.age_max}</span><span>{Number(item.base_price).toLocaleString()} MKD</span></div><div className="subject-chips">{item.subjects.map((subject) => <span key={subject.id}>{subject.name}</span>)}</div><small>{eligible ? `${item.groups.length} grupe të disponueshme` : `${child.first_name} do të jetë ${childAge} vjeç; ky program kërkon moshat ${item.age_min}–${item.age_max}.`}</small></button>; })}</div></>}
      {step === 2 && <><div className="wizard-heading"><span className="eyebrow">Hapi 3</span><h3>Zgjidhni një grup</h3><p>Krahasoni kapacitetin dhe oraret e seancave.</p></div><div className="choice-card-grid">{(program?.groups || []).map((item) => { const full = item.available_places <= 0; const alreadyApplied = unavailableGroupIds.some((id) => Number(id) === Number(item.id)); return <button type="button" key={item.id} disabled={full || alreadyApplied} className={`choice-card group-choice ${Number(form.group_id) === Number(item.id) ? 'selected' : ''}`} onClick={() => setForm({ ...form, group_id: item.id })}><strong>{item.name}</strong><div className="capacity-line"><span>{item.available_places} vende të lira</span><small>{item.max_students} maksimumi</small></div>{item.schedule_days?.length ? <div className="group-session-list">{item.schedule_days.map((session) => <span key={session.day}><strong>{dayLabel(session.day)}</strong><small>{session.start_time || session.time} – {session.end_time || '?'}</small></span>)}</div> : <p>Orari do të njoftohet</p>}{alreadyApplied && <small>Një aplikim për këtë fëmijë dhe grup ekziston tashmë.</small>}{full && <b>Grupi është plot</b>}</button>; })}</div></>}
      {step === 3 && <><div className="wizard-heading"><span className="eyebrow">Hapi 4</span><h3>Detajet e aplikimit</h3><p>Ndani çdo informacion që ekipi i pranimeve duhet ta dijë.</p></div><div className="application-child-card"><span className="avatar">{child.first_name.charAt(0)}</span><div><strong>{child.first_name} {child.last_name}</strong><small>Aplikon në {program?.name} · {group?.name}</small></div></div><label className="wizard-notes">Mesazhi (opsional)<textarea rows="6" maxLength="2000" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Nevojat mësimore, disponueshmëria ose çdo gjë tjetër që duhet ta marrim parasysh…" /><small>{form.notes.length}/2000 karaktere</small></label></>}
      {step === 4 && <><div className="wizard-heading"><span className="eyebrow">Hapi 5</span><h3>Rishikoni aplikimin tuaj</h3><p>Konfirmoni zgjedhjen para dorëzimit.</p></div><div className="application-review"><div><small>Fëmija</small><strong>{child.first_name} {child.last_name}</strong></div><div><small>Gjenerata</small><strong>{generation?.name}</strong></div><div><small>Programi</small><strong>{program?.name}</strong><span>{Number(program?.base_price || 0).toLocaleString()} MKD</span></div><div><small>Grupi</small><strong>{group?.name}</strong><span>{group?.available_places} vende të lira</span></div><div className="full"><small>Orari</small><strong>{schedule || 'Do të njoftohet'}</strong></div><div className="full"><small>Lëndët</small><div className="subject-chips">{program?.subjects.map((subject) => <span key={subject.id}>{subject.name}</span>)}</div></div>{form.notes && <div className="full"><small>Mesazhi</small><p>{form.notes}</p></div>}</div></>}
    </div>
    <div className="modal-actions wizard-actions"><button type="button" className="secondary-button" onClick={step === 0 ? onClose : () => setStep(step - 1)}>{step === 0 ? 'Anulo' : 'Kthehu'}</button>{step < steps.length - 1 ? <button type="button" className="primary-button" disabled={!canContinue} onClick={() => setStep(step + 1)}>Vazhdo</button> : <button className="primary-button" disabled={mutation.isPending}>{mutation.isPending ? 'Duke dorëzuar…' : initialValue ? 'Ruaj aplikimin' : 'Dorëzo aplikimin'}</button>}</div>
  </form>;
}
