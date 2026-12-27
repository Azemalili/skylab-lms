import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCoreValue, createSoftSkill, evaluateCoreValue, evaluateSoftSkill, getCoreValues, getSoftSkills } from '../../api/evaluationsApi.js';
import { listResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../../components/common/Modal.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';

function EvaluateForm({ type, items, enrollments, onDone, onClose }) {
  const [form, setForm] = useState({ enrollment_id: '', item_id: '', score: 3, month: new Date().getMonth() + 1, year: new Date().getFullYear() });
  const mutation = useMutation({
    mutationFn: () => (type === 'core'
      ? evaluateCoreValue({ enrollment_id: Number(form.enrollment_id), core_value_id: Number(form.item_id), score: Number(form.score), month: Number(form.month), year: Number(form.year) })
      : evaluateSoftSkill({ enrollment_id: Number(form.enrollment_id), soft_skill_id: Number(form.item_id), score: Number(form.score), month: Number(form.month), year: Number(form.year) })),
    onSuccess: onDone,
  });
  return <form className="resource-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>{mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}<div className="form-grid"><label className="full">Regjistrimi i nxënësit<select required value={form.enrollment_id} onChange={(event) => setForm({ ...form, enrollment_id: event.target.value })}><option value="">Zgjidhni nxënësin</option>{enrollments.map((row) => <option key={row.id} value={row.id}>{row.first_name} {row.last_name} · {row.group_name}</option>)}</select></label><label className="full">{type === 'core' ? 'Vlerë themelore' : 'Aftësi e butë'}<select required value={form.item_id} onChange={(event) => setForm({ ...form, item_id: event.target.value })}><option value="">Zgjidhni elementin</option>{items.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label><label>Vlerësimi<select value={form.score} onChange={(event) => setForm({ ...form, score: event.target.value })}>{[1,2,3,4,5].map((score) => <option key={score}>{score}</option>)}</select></label><label>Muaji<input type="number" min="1" max="12" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} /></label><label>Viti<input type="number" min="2020" value={form.year} onChange={(event) => setForm({ ...form, year: event.target.value })} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Anulo</button><button className="primary-button" disabled={mutation.isPending}>Ruaj vlerësimin</button></div></form>;
}

function DefinitionForm({ type, locationId, subjects, programs, onDone, onClose }) {
  const [form, setForm] = useState(type === 'core' ? { name: '', subject_id: '', pack_id: '', level: 1, description: '' } : { name: '', description: '' });
  const mutation = useMutation({ mutationFn: () => type === 'core' ? createCoreValue({ ...form, location_id: locationId, subject_id: Number(form.subject_id), pack_id: Number(form.pack_id), level: Number(form.level) }) : createSoftSkill({ ...form, location_id: locationId }), onSuccess: onDone });
  return <form className="resource-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>{mutation.isError && <div className="form-error">{getApiError(mutation.error)}</div>}<div className="form-grid"><label className="full">Emri<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>{type === 'core' && <><label>Lënda<select required value={form.subject_id} onChange={(event) => setForm({ ...form, subject_id: event.target.value })}><option value="">Zgjidhni lëndën</option>{subjects.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label><label>Programi<select required value={form.pack_id} onChange={(event) => setForm({ ...form, pack_id: event.target.value })}><option value="">Zgjidhni programin</option>{programs.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label><label>Niveli<input type="number" min="1" value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value })} /></label></>}<label className="full">Përshkrimi<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Anulo</button><button className="primary-button">Krijo</button></div></form>;
}

export default function EvaluationsPage() {
  const context = useAuthStore((state) => state.activeContext);
  const [tab, setTab] = useState('core');
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState('');
  const queryClient = useQueryClient();
  const locationId = context.location_id;
  const core = useQuery({ queryKey: ['core-values', locationId], queryFn: () => getCoreValues(locationId) });
  const soft = useQuery({ queryKey: ['soft-skills', locationId], queryFn: () => getSoftSkills(locationId) });
  const enrollments = useQuery({ queryKey: ['/enrollments', locationId], queryFn: () => listResource('/enrollments', locationId) });
  const subjects = useQuery({ queryKey: ['/subjects', locationId], queryFn: () => listResource('/subjects', locationId) });
  const programs = useQuery({ queryKey: ['/packs', locationId], queryFn: () => listResource('/packs', locationId) });
  const query = tab === 'core' ? core : soft;
  const canDefine = context.role === 'head_of_education';
  const canEvaluate = ['teacher', 'head_of_education', 'admin'].includes(context.role);
  const done = (message) => { setDialog(null); setToast(message); queryClient.invalidateQueries({ queryKey: [tab === 'core' ? 'core-values' : 'soft-skills', locationId] }); };
  return <>
    <PageHeading eyebrow="Zhvillimi i nxënësit" title="Vlerësimet" description="Përcaktoni dhe vlerësoni vlerat themelore dhe aftësitë e buta që zhvillojnë nxënësit.">{canDefine && <button className="secondary-button" onClick={() => setDialog('definition')}>+ Shto përkufizim</button>}{canEvaluate && <button className="primary-button" onClick={() => setDialog('evaluate')}>Vlerësim i ri</button>}</PageHeading>
    {toast && <div className="toast">{toast}</div>}
    <div className="tab-list"><button className={tab === 'core' ? 'active' : ''} onClick={() => setTab('core')}>Vlerat themelore</button><button className={tab === 'soft' ? 'active' : ''} onClick={() => setTab('soft')}>Aftësitë e buta</button></div>
    <section className="panel">{query.isLoading ? <div className="state-box"><Spinner /></div> : query.isError ? <div className="state-box error">{getApiError(query.error)}</div> : <div className="definition-grid">{(query.data || []).map((row) => <article key={row.id}><span className="definition-icon">{tab === 'core' ? 'V' : 'A'}</span><div><strong>{row.name}</strong><p>{row.description || 'Nuk është dhënë përshkrim.'}</p>{row.subject_name && <small>{row.subject_name} · {row.pack_name} · Niveli {row.level}</small>}</div></article>)}{(query.data || []).length === 0 && <div className="state-box"><strong>Ende nuk ka përkufizime</strong><p>Udhëheqësi i arsimit mund të shtojë të parin.</p></div>}</div>}</section>
    {dialog === 'evaluate' && <Modal side title={`Vlerëso një ${tab === 'core' ? 'vlerë themelore' : 'aftësi të butë'}`} onClose={() => setDialog(null)}><EvaluateForm type={tab} items={query.data || []} enrollments={enrollments.data || []} onDone={() => done('Vlerësimi u ruajt.')} onClose={() => setDialog(null)} /></Modal>}
    {dialog === 'definition' && <Modal side title={`Shto ${tab === 'core' ? 'vlerë themelore' : 'aftësi të butë'}`} onClose={() => setDialog(null)}><DefinitionForm type={tab} locationId={locationId} subjects={subjects.data || []} programs={programs.data || []} onDone={() => done('Përkufizimi u krijua.')} onClose={() => setDialog(null)} /></Modal>}
  </>;
}
