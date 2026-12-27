import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addParentChild, deleteParentApplication, getParentPortal, removeParentChild, submitParentApplication, updateParentApplication, updateParentChild } from '../../api/portalApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Spinner from '../../components/common/Spinner.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { AttendanceRecords, EvaluationRecords, LearningRecords, PaymentRecords, PortalTabs, ProfileDetails } from '../../components/portal/PortalRecords.jsx';
import ApplicationWizard from '../../components/portal/ApplicationWizard.jsx';
import { formatDate } from '../../utils/date.js';
import { connectToBranch } from '../../lib/realtime.js';

const statusLabel = { pending: 'Në pritje', accepted: 'Pranuar', rejected: 'Refuzuar', present: 'I pranishëm', absent: 'Mungon', late: 'Me vonesë' };

export default function ParentPortalPage() {
  const context = useAuthStore((state) => state.activeContext);
  const token = useAuthStore((state) => state.token);
  const [selectedId, setSelectedId] = useState(null);
  const [tab, setTab] = useState('overview');
  const [dialog, setDialog] = useState(null);
  const [childForm, setChildForm] = useState({ first_name: '', last_name: '', birthdate: '', gender: 'M', public_school: '', relation: 'father' });
  const [applicationForm, setApplicationForm] = useState({ student_id: '', gjenerata_id: '', pack_id: '', group_id: '', notes: '' });
  const [selectedApplication, setSelectedApplication] = useState(null);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['parent-portal', context.location_id],
    queryFn: () => getParentPortal(context.location_id),
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
  useEffect(() => {
    if (!query.data?.time_zone) return;
    const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: query.data.time_zone });
    let day = calendar.format(new Date());
    const timer = window.setInterval(() => {
      const current = calendar.format(new Date());
      if (current === day) return;
      day = current;
      queryClient.invalidateQueries({ queryKey: ['parent-portal', context.location_id] });
    }, 30000);
    return () => window.clearInterval(timer);
  }, [queryClient, context.location_id, query.data?.time_zone]);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['parent-portal', context.location_id] });
  useEffect(() => {
    if (!token || !context?.location_id) return undefined;
    const socket = connectToBranch({ token, locationId: context.location_id });
    socket.on('generation:changed', refresh);
    return () => socket.disconnect();
  }, [token, context?.location_id, queryClient]);
  const addChild = useMutation({
    mutationFn: () => addParentChild(context.location_id, childForm),
    onSuccess: async () => { await refresh(); setDialog(null); setChildForm({ first_name: '', last_name: '', birthdate: '', gender: 'M', public_school: '', relation: 'father' }); },
  });
  const editChild = useMutation({
    mutationFn: ({ childId }) => updateParentChild(context.location_id, childId, childForm),
    onSuccess: async () => { await refresh(); setDialog(null); },
  });
  const removeChild = useMutation({
    mutationFn: ({ childId }) => removeParentChild(context.location_id, childId),
    onSuccess: async () => { setSelectedId(null); setTab('overview'); await refresh(); setDialog(null); },
  });
  const apply = useMutation({
    mutationFn: (payload) => submitParentApplication(context.location_id, payload),
    onSuccess: async () => { await refresh(); setDialog(null); setTab('applications'); setApplicationForm({ student_id: '', gjenerata_id: '', pack_id: '', group_id: '', notes: '' }); },
  });
  const editApplication = useMutation({
    mutationFn: (payload) => updateParentApplication(context.location_id, selectedApplication.id, payload),
    onSuccess: async () => { await refresh(); setDialog(null); setSelectedApplication(null); setApplicationForm({ student_id: '', gjenerata_id: '', pack_id: '', group_id: '', notes: '' }); },
  });
  const deleteApplication = useMutation({
    mutationFn: () => deleteParentApplication(context.location_id, selectedApplication.id),
    onSuccess: async () => { await refresh(); setDialog(null); setSelectedApplication(null); },
  });
  if (query.isLoading) return <div className="state-box"><Spinner /><p>Duke ngarkuar hapësirën familjare…</p></div>;
  if (query.isError) return <div className="state-box error"><strong>We could not load your parent profile</strong><p>{getApiError(query.error)}</p></div>;
  const { profile, children, active_generations: activeGenerations = [], applications = [] } = query.data;
  const selected = children.find((child) => child.id === selectedId) || children[0];
  const paid = selected?.payments.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
  const due = selected?.enrollments.reduce((sum, item) => sum + Number(item.total_amount), 0) || 0;
  const selectedApplications = selected ? applications.filter((item) => item.student_id === selected.id) : [];
  const emptyChild = { first_name: '', last_name: '', birthdate: '', gender: 'M', public_school: '', relation: 'father' };
  const openAddChild = () => { setChildForm(emptyChild); setDialog('child'); };
  const openApplication = () => { apply.reset(); setApplicationForm({ student_id: selected.id, gjenerata_id: '', pack_id: '', group_id: '', notes: '' }); setDialog('application'); };
  const openEditChild = () => {
    setChildForm({
      first_name: selected.first_name,
      last_name: selected.last_name,
      birthdate: selected.birthdate?.slice(0, 10) || '',
      gender: selected.gender || 'M',
      public_school: selected.public_school || '',
      relation: selected.relation || 'guardian',
    });
    setDialog('edit-child');
  };
  const openEditApplication = (application) => {
    editApplication.reset();
    setSelectedApplication(application);
    setApplicationForm({ student_id: application.student_id, gjenerata_id: application.gjenerata_id, pack_id: application.pack_id || '', group_id: application.group_id || '', notes: application.notes || '' });
    setDialog('edit-application');
  };
  const openDeleteApplication = (application) => {
    deleteApplication.reset();
    setSelectedApplication(application);
    setDialog('delete-application');
  };
  return (
    <>
      <div className="portal-hero parent">
        <div><span className="eyebrow light">Hapësira familjare</span><h1>Mirë se vini, {profile.first_name}</h1><p>Shtoni fëmijët tuaj, aplikoni në gjeneratat aktive dhe ndiqni rrugëtimin e tyre mësimor.</p><div className="portal-hero-actions"><button onClick={openAddChild}>+ Shto fëmijë</button><button onClick={openApplication} disabled={!children.length || !activeGenerations.length}>Apliko në një gjeneratë</button></div></div>
        <span className="portal-avatar">{profile.first_name.charAt(0)}{profile.last_name.charAt(0)}</span>
      </div>
      {children.length > 0 && <div className="child-switcher">{children.map((child) => <button className={selected?.id === child.id ? 'active' : ''} key={child.id} onClick={() => { setSelectedId(child.id); setTab('overview'); }}><span className="avatar">{child.first_name.charAt(0)}</span><span><strong>{child.first_name} {child.last_name}</strong><small>{child.relation}</small></span></button>)}</div>}
      {!selected ? <section className="panel state-box"><strong>Shtoni fëmijën tuaj të parë</strong><p>Fëmijët tuaj nuk kanë nevojë për llogari. Krijoni këtu regjistrimet e tyre për të filluar një aplikim.</p><button onClick={openAddChild}>Shto fëmijë</button></section> : <>
        <div className="child-management-bar"><div><strong>{selected.first_name} {selected.last_name}</strong><small>Menaxhoni të dhënat personale të këtij fëmije</small></div><div><button className="secondary-button" onClick={openEditChild}>Ndrysho fëmijën</button><button className="danger-text child-remove-button" onClick={() => setDialog('remove-child')}>Hiq fëmijën</button></div></div>
        <div className="portal-stats">
          <article><span>{selected.enrollments.filter((item) => item.status === 'active').length}</span><strong>Active programs</strong></article>
          <article><span>{selected.attendance.filter((item) => ['present', 'late'].includes(item.status)).length}/{selected.attendance.length}</span><strong>Present sessions</strong></article>
          <article><span>{Math.max(due - paid, 0).toLocaleString()}</span><strong>MKD të mbetura</strong></article>
        </div>
        <PortalTabs active={tab} onChange={setTab} tabs={['overview', 'profile', 'learning', 'attendance', 'payments', 'evaluations', 'applications']} />
        {tab === 'overview' && <><div className="portal-grid">
          <section className="panel portal-section"><header><div><span className="eyebrow">Mësimi</span><h2>{selected.first_name}’s groups</h2></div></header><div className="portal-card-list">{selected.enrollments.map((item) => <article key={item.id}><span className="definition-icon">G</span><div><strong>{item.group_name}</strong><p>{item.program_name} · {item.generation_name}</p><small>{item.schedule || 'Orari do të njoftohet'}</small></div></article>)}</div></section>
          <section className="panel portal-section"><header><div><span className="eyebrow">Financat</span><h2>Përmbledhja e pagesave</h2></div></header><div className="finance-breakdown"><span><small>Totali i programit</small><strong>{due.toLocaleString()} MKD</strong></span><span><small>Paguar</small><strong>{paid.toLocaleString()} MKD</strong></span><span><small>Mbetur</small><strong>{Math.max(due - paid, 0).toLocaleString()} MKD</strong></span></div></section>
        </div>
        <section className="panel portal-section"><header><div><span className="eyebrow">Aktiviteti i fundit</span><h2>Historia e vijueshmërisë</h2></div></header><div className="timeline-list">{selected.attendance.slice(0, 12).map((item) => <div key={item.id}><span className={`status-dot ${item.status === 'present' ? 'active' : item.status === 'late' ? 'pending' : 'absent'}`} /><div><strong>{item.subject_name}</strong><small>{item.group_name} · {formatDate(item.date)}</small></div><b>{statusLabel[item.status] || item.status}</b></div>)}</div></section>
        </>}
        {tab === 'profile' && <ProfileDetails profile={selected} relation={selected.relation} />}
        {tab === 'learning' && <LearningRecords enrollments={selected.enrollments} firstName={selected.first_name} />}
        {tab === 'attendance' && <AttendanceRecords attendance={selected.attendance} />}
        {tab === 'payments' && <PaymentRecords enrollments={selected.enrollments} payments={selected.payments} />}
        {tab === 'evaluations' && <EvaluationRecords evaluations={selected.evaluations} />}
        {tab === 'applications' && <section className="panel portal-section">
          <header className="portal-section-heading"><div><span className="eyebrow">Pranimet</span><h2>Aplikimet për gjeneratë</h2></div><button className="primary-button" disabled={!activeGenerations.length} onClick={openApplication}>Aplikim i ri</button></header>
          <div className="application-list">{selectedApplications.map((item) => <article key={item.id}><div><strong>{item.student_first_name} {item.student_last_name}</strong><p>{item.generation_name}{item.pack_name ? ` · ${item.pack_name}` : ''}{item.group_name ? ` · ${item.group_name}` : ''}</p><small>Dorëzuar {formatDate(item.created_at)}{item.notes ? ` · ${item.notes}` : ''}</small></div><div className="application-actions"><span className={`application-status ${item.status}`}>{statusLabel[item.status] || item.status}</span>{item.status === 'pending' && <><button className="table-button" onClick={() => openEditApplication(item)}>Ndrysho</button><button className="danger-text" onClick={() => openDeleteApplication(item)}>Fshi</button></>}</div></article>)}{selectedApplications.length === 0 && <p className="empty-copy">Ende nuk ka aplikime të dorëzuara për këtë fëmijë.</p>}</div>
        </section>}
      </>}
      {dialog === 'child' && <Modal title="Shto një fëmijë" subtitle="Kjo krijon regjistrimin e nxënësit pa llogari hyrjeje." onClose={() => setDialog(null)}><form className="resource-form" onSubmit={(event) => { event.preventDefault(); addChild.mutate(); }}>
        {addChild.isError && <div className="form-error">{getApiError(addChild.error)}</div>}<div className="form-grid">
          <label>Emri<input required value={childForm.first_name} onChange={(event) => setChildForm({ ...childForm, first_name: event.target.value })} /></label>
          <label>Mbiemri<input required value={childForm.last_name} onChange={(event) => setChildForm({ ...childForm, last_name: event.target.value })} /></label>
          <label>Datëlindja<input required type="date" value={childForm.birthdate} onChange={(event) => setChildForm({ ...childForm, birthdate: event.target.value })} /></label>
          <label>Gjinia<select value={childForm.gender} onChange={(event) => setChildForm({ ...childForm, gender: event.target.value })}><option value="M">Mashkull</option><option value="F">Femër</option></select></label>
          <label>Lidhja familjare<select value={childForm.relation} onChange={(event) => setChildForm({ ...childForm, relation: event.target.value })}><option value="father">Babai</option><option value="mother">Nëna</option><option value="guardian">Kujdestari</option></select></label>
          <label>Shkolla publike<input value={childForm.public_school} onChange={(event) => setChildForm({ ...childForm, public_school: event.target.value })} /></label>
        </div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDialog(null)}>Anulo</button><button className="primary-button" disabled={addChild.isPending}>{addChild.isPending ? 'Adding…' : 'Shto fëmijë'}</button></div>
      </form></Modal>}
      {dialog === 'edit-child' && <Modal title="Ndrysho fëmijën" subtitle="Përditësoni të dhënat personale dhe familjare të fëmijës." onClose={() => setDialog(null)}><form className="resource-form" onSubmit={(event) => { event.preventDefault(); editChild.mutate({ childId: selected.id }); }}>
        {editChild.isError && <div className="form-error">{getApiError(editChild.error)}</div>}<div className="form-grid">
          <label>Emri<input required value={childForm.first_name} onChange={(event) => setChildForm({ ...childForm, first_name: event.target.value })} /></label>
          <label>Mbiemri<input required value={childForm.last_name} onChange={(event) => setChildForm({ ...childForm, last_name: event.target.value })} /></label>
          <label>Datëlindja<input required type="date" value={childForm.birthdate} onChange={(event) => setChildForm({ ...childForm, birthdate: event.target.value })} /></label>
          <label>Gjinia<select value={childForm.gender} onChange={(event) => setChildForm({ ...childForm, gender: event.target.value })}><option value="M">Mashkull</option><option value="F">Femër</option></select></label>
          <label>Lidhja familjare<select value={childForm.relation} onChange={(event) => setChildForm({ ...childForm, relation: event.target.value })}><option value="father">Babai</option><option value="mother">Nëna</option><option value="guardian">Kujdestari</option></select></label>
          <label>Shkolla publike<input value={childForm.public_school} onChange={(event) => setChildForm({ ...childForm, public_school: event.target.value })} /></label>
        </div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDialog(null)}>Anulo</button><button className="primary-button" disabled={editChild.isPending}>{editChild.isPending ? 'Duke ruajtur…' : 'Ruaj ndryshimet'}</button></div>
      </form></Modal>}
      {dialog === 'remove-child' && <ConfirmDialog title={`Remove ${selected?.first_name || 'child'}?`} message="This removes the child from your family workspace. A child with an application or enrollment history cannot be removed." error={removeChild.isError ? getApiError(removeChild.error) : ''} busy={removeChild.isPending} onConfirm={() => removeChild.mutate({ childId: selected.id })} onClose={() => setDialog(null)} />}
      {dialog === 'application' && <Modal title="Aplikim i ri" subtitle="Zgjidhni gjeneratën, programin dhe grupin më të përshtatshëm për fëmijën tuaj." onClose={() => setDialog(null)} wide><ApplicationWizard child={selected} generations={activeGenerations} unavailableGroupIds={selectedApplications.map((item) => item.group_id).filter(Boolean)} mutation={apply} onSubmit={(payload) => apply.mutate(payload)} onClose={() => setDialog(null)} /></Modal>}
      {dialog === 'edit-application' && <Modal title="Ndrysho aplikimin" subtitle="Aplikimet në pritje mund të ndryshohen para shqyrtimit." onClose={() => setDialog(null)} wide><ApplicationWizard child={children.find((child) => Number(child.id) === Number(selectedApplication.student_id)) || selected} generations={activeGenerations} unavailableGroupIds={applications.filter((item) => Number(item.student_id) === Number(selectedApplication.student_id) && Number(item.id) !== Number(selectedApplication.id)).map((item) => item.group_id).filter(Boolean)} initialValue={applicationForm} mutation={editApplication} onSubmit={(payload) => editApplication.mutate(payload)} onClose={() => setDialog(null)} /></Modal>}
      {dialog === 'delete-application' && <ConfirmDialog title="Të fshihet aplikimi?" message={`Kjo e fshin përgjithmonë aplikimin në pritje për ${selectedApplication?.student_first_name || 'këtë fëmijë'} në ${selectedApplication?.generation_name || 'këtë gjeneratë'}.`} error={deleteApplication.isError ? getApiError(deleteApplication.error) : ''} busy={deleteApplication.isPending} onConfirm={() => deleteApplication.mutate()} onClose={() => setDialog(null)} />}
    </>
  );
}
