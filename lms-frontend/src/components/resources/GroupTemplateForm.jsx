import { useEffect, useState } from 'react';
import { getApiError } from '../../api/apiClient.js';
import MonthPicker from '../common/MonthPicker.jsx';
import { dayLabel, dayNames } from '../../utils/labels.js';

const blankSchedule = () => ({ day: '', start_time: '', end_time: '' });

const normalizeSchedule = (items) => items.map((item) => ({
  day: item.day || '',
  start_time: item.start_time || item.time || '',
  end_time: item.end_time || '',
}));

/** Fills in the tutor when the subject has exactly one who is qualified. */
const withOnlyTutor = (subjectId, subjects) => {
  const tutors = subjects.find((item) => Number(item.id) === Number(subjectId))?.raw?.tutors || [];
  return { subject_id: Number(subjectId), tutor_user_id: tutors.length === 1 ? tutors[0].id : '' };
};

/** Subjects filled in from the program carry `fromProgram`, so choosing another program swaps only those. */
const subjectsForProgram = (current, program, subjects) => {
  const addedByHand = current.filter((item) => item.subject_id && !item.fromProgram);
  const missing = (program?.raw?.subject_ids || []).filter((id) => !addedByHand.some((item) => Number(item.subject_id) === Number(id)));
  return [...addedByHand, ...missing.map((id) => ({ ...withOnlyTutor(id, subjects), fromProgram: true }))];
};

export default function GroupTemplateForm({ record, locationId, mutation, subjects, programs = [], onClose }) {
  const [form, setForm] = useState({
    name: '', pack_id: '', max_students: 12, is_active: 1, active_from_month: '', active_to_month: '', schedule_days: [blankSchedule()], subjects: [],
  });

  useEffect(() => {
    setForm(record ? {
      name: record.name || '',
      pack_id: record.pack_id || '',
      max_students: Number(record.max_students || 12),
      is_active: Number(record.is_active ?? 1),
      active_from_month: record.active_from_month || '',
      active_to_month: record.active_to_month || '',
      schedule_days: record.schedule_days?.length ? normalizeSchedule(record.schedule_days) : [blankSchedule()],
      subjects: record.subjects || [],
    } : { name: '', pack_id: '', max_students: 12, is_active: 1, active_from_month: '', active_to_month: '', schedule_days: [blankSchedule()], subjects: [] });
  }, [record]);

  const updateSchedule = (index, patch) => setForm((current) => ({
    ...current,
    schedule_days: current.schedule_days.map((item, i) => i === index ? { ...item, ...patch } : item),
  }));
  const updateSubject = (index, patch) => setForm((current) => ({
    ...current,
    subjects: current.subjects.map((item, i) => i === index ? { ...item, ...patch } : item),
  }));

  const chooseProgram = (value) => setForm((current) => ({
    ...current,
    pack_id: value ? Number(value) : '',
    // An existing group keeps its own subjects.
    subjects: record ? current.subjects : subjectsForProgram(current.subjects, programs.find((item) => String(item.id) === value), subjects),
  }));

  const program = programs.find((item) => String(item.id) === String(form.pack_id));
  const programHasNoSubjects = !record && program && !program.raw?.subject_ids?.length;

  return <form className="resource-form" onSubmit={(event) => {
    event.preventDefault();
    mutation.mutate({
      ...form,
      location_id: locationId,
      subjects: form.subjects.map(({ subject_id, tutor_user_id }) => ({ subject_id, tutor_user_id })),
    });
  }}>
    {mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}
    <div className="form-grid">
      <label>Emri i grupit<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Numri maksimal i nxënësve<input required type="number" min="1" value={form.max_students} onChange={(e) => setForm({ ...form, max_students: Number(e.target.value) })} /></label>
      <label className="full">Shto në një program<select value={form.pack_id} onChange={(e) => chooseProgram(e.target.value)}><option value="">Zgjidhni programin</option>{record?.pack_id && !programs.some((program) => Number(program.id) === Number(record.pack_id)) && <option value={record.pack_id}>{record.pack_name || 'Programi i caktuar aktualisht'}</option>}{programs.map((program) => <option key={program.id} value={program.id}>{program.label}</option>)}</select></label>
      <label>Aktiv nga<MonthPicker label="Aktiv nga" value={form.active_from_month} onChange={(value) => setForm({ ...form, active_from_month: value, active_to_month: form.active_to_month && form.active_to_month < value ? value : form.active_to_month })} /></label>
      <label>Aktiv deri<MonthPicker label="Aktiv deri" value={form.active_to_month} minValue={form.active_from_month} onChange={(value) => setForm({ ...form, active_to_month: value })} /></label>
    </div>
    <div className="assignment-list">
      <strong>Lëndët dhe mësimdhënësit</strong>
      {programHasNoSubjects && <p className="muted-copy">Ky program nuk ka lëndë të caktuara. Shtoni lëndët këtu, ose caktojini te “Programet” që të plotësohen vetë.</p>}
      {form.subjects.map((assignment, index) => {
        const subject = subjects.find((item) => Number(item.id) === Number(assignment.subject_id));
        return <div className="subject-assignment" key={index}>
          <label>Lënda<select required value={assignment.subject_id || ''} onChange={(e) => updateSubject(index, { ...withOnlyTutor(e.target.value, subjects), fromProgram: false })}><option value="">Zgjidhni lëndën</option>{subjects.filter((item) => Number(item.id) === Number(assignment.subject_id) || !form.subjects.some((entry) => Number(entry.subject_id) === Number(item.id))).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          <label>Mësimdhënësi<select required disabled={!subject} value={assignment.tutor_user_id || ''} onChange={(e) => updateSubject(index, { tutor_user_id: Number(e.target.value) })}><option value="">{subject && !subject.raw?.tutors?.length ? 'Nuk ka mësimdhënës të caktuar' : 'Zgjidhni mësimdhënësin'}</option>{(subject?.raw?.tutors || []).map((tutor) => <option key={tutor.id} value={tutor.id}>{tutor.name || tutor.email}</option>)}</select></label>
          <button type="button" className="icon-remove" aria-label="Hiq lëndën" onClick={() => setForm({ ...form, subjects: form.subjects.filter((_, i) => i !== index) })}>×</button>
        </div>;
      })}
      <button type="button" className="secondary-button compact" onClick={() => setForm({ ...form, subjects: [...form.subjects, { subject_id: '', tutor_user_id: '' }] })}>+ Shto lëndë</button>
    </div>
    <div className="assignment-list">
      <strong>Orari</strong>
      {form.schedule_days.map((item, index) => <div className="schedule-assignment" key={index}>
        <label>Dita<select required value={item.day} onChange={(e) => updateSchedule(index, { day: e.target.value })}><option value="">Zgjidhni ditën</option>{dayNames.filter((day) => day === item.day || !form.schedule_days.some((entry) => entry.day === day)).map((day) => <option key={day} value={day}>{dayLabel(day)}</option>)}</select></label>
        <label>Fillimi i seancës<input required type="time" value={item.start_time} onChange={(e) => updateSchedule(index, { start_time: e.target.value })} /></label>
        <label>Përfundimi i seancës<input required type="time" min={item.start_time || undefined} value={item.end_time} onChange={(e) => updateSchedule(index, { end_time: e.target.value })} /></label>
        {index > 0 && <button type="button" className="icon-remove" aria-label="Hiq ditën" onClick={() => setForm({ ...form, schedule_days: form.schedule_days.filter((_, i) => i !== index) })}>×</button>}
      </div>)}
      {form.schedule_days.length < 7 && <button type="button" className="secondary-button compact" onClick={() => setForm({ ...form, schedule_days: [...form.schedule_days, blankSchedule()] })}>+ Shto ditë</button>}
    </div>
    <label><span className="check-control"><input type="checkbox" checked={Boolean(form.is_active)} onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })} /><span>Grup aktiv</span></span></label>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Anulo</button><button className="primary-button" disabled={mutation.isPending}>{mutation.isPending ? 'Duke ruajtur…' : record ? 'Ruaj ndryshimet' : 'Krijo grupin'}</button></div>
  </form>;
}
