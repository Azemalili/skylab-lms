import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAttendance, getAttendanceSetup, saveAttendance } from '../../api/attendanceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import PageHeading from '../../components/layout/PageHeading.jsx';
import Spinner from '../../components/common/Spinner.jsx';

const today = new Date().toISOString().slice(0, 10);
const attendanceLabel = { present: 'I pranishëm', absent: 'Mungon', late: 'Me vonesë' };

export default function AttendancePage() {
  const context = useAuthStore((state) => state.activeContext);
  const [groupId, setGroupId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(today);
  const [draft, setDraft] = useState({});
  const [message, setMessage] = useState('');
  const queryClient = useQueryClient();
  const locationId = context.location_id;
  const contextRole = context.role;
  const setup = useQuery({
    queryKey: ['attendance-setup', locationId, contextRole],
    queryFn: () => getAttendanceSetup(locationId, contextRole),
    staleTime: 0,
    refetchOnMount: 'always',
  });
  const assignments = setup.data?.assignments || [];
  const groups = useMemo(() => [...new Map(assignments.map((row) => [row.group_id, { id: row.group_id, name: row.group_name }])).values()], [assignments]);
  const subjects = useMemo(() => assignments.filter((row) => String(row.group_id) === String(groupId)), [assignments, groupId]);
  const attendance = useQuery({
    queryKey: ['attendance', locationId, contextRole, groupId, subjectId, date],
    queryFn: () => getAttendance(locationId, contextRole, { group_id: groupId, subject_id: subjectId, date }),
    enabled: Boolean(groupId && subjectId && date),
  });
  const students = useMemo(() => (setup.data?.students || []).filter((row) => String(row.group_id) === String(groupId)), [setup.data, groupId]);
  const existing = Object.fromEntries((attendance.data || []).map((row) => [row.student_id, row]));
  const selection = (studentId) => draft[studentId] || existing[studentId]?.status || 'present';
  const notes = (studentId) => draft[`${studentId}:notes`] ?? existing[studentId]?.notes ?? '';
  useEffect(() => {
    setGroupId('');
    setSubjectId('');
    setDraft({});
    setMessage('');
  }, [locationId, contextRole]);
  const save = useMutation({
    mutationFn: () => saveAttendance(students.map((student) => ({
      student_id: student.student_id, group_id: Number(groupId), subject_id: Number(subjectId), location_id: Number(locationId), context_role: contextRole,
      date, status: selection(student.student_id), notes: notes(student.student_id),
    }))),
    onSuccess: () => {
      setDraft({});
      setMessage('Attendance saved successfully.');
      queryClient.invalidateQueries({ queryKey: ['attendance', locationId, contextRole, groupId, subjectId, date] });
    },
  });
  return (
    <>
      <PageHeading eyebrow="Klasa ditore" title="Vijueshmëria" description="Zgjidhni grupin, lëndën dhe datën për të regjistruar vijueshmërinë." />
      {message && <div className="toast">{message}</div>}
      <section className="panel attendance-panel">
        <div className="filter-grid">
          <label>Grupi<select value={groupId} onChange={(event) => { setGroupId(event.target.value); setSubjectId(''); setDraft({}); }}><option value="">Zgjidhni grupin</option>{groups.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
          <label>Lënda<select disabled={!groupId} value={subjectId} onChange={(event) => { setSubjectId(event.target.value); setDraft({}); }}><option value="">Zgjidhni lëndën</option>{subjects.map((row) => <option key={row.subject_id} value={row.subject_id}>{row.subject_name}</option>)}</select></label>
          <label>Data<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        </div>
        {save.isError && <div className="form-error form-margin">{getApiError(save.error)}</div>}
        {!groupId || !subjectId ? <div className="state-box"><strong>Zgjidhni grupin dhe lëndën për të filluar</strong><p>Vetëm detyrat tuaja mësimore shfaqen këtu.</p></div> : attendance.isLoading ? <div className="state-box"><Spinner /></div> : (
          <>
            <div className="attendance-list">
              {students.map((student) => (
                <div className="attendance-row" key={student.student_id}>
                  <span className="student-name"><span className="avatar">{student.first_name.charAt(0)}</span><strong>{student.first_name} {student.last_name}</strong></span>
                  <div className="segmented">{['present', 'absent', 'late'].map((status) => <button key={status} className={selection(student.student_id) === status ? `selected ${status}` : ''} onClick={() => setDraft({ ...draft, [student.student_id]: status })}>{attendanceLabel[status]}</button>)}</div>
                  <input placeholder="Shënime opsionale" value={notes(student.student_id)} onChange={(event) => setDraft({ ...draft, [`${student.student_id}:notes`]: event.target.value })} />
                </div>
              ))}
              {students.length === 0 && <div className="state-box"><strong>Nuk ka nxënës aktivë në këtë grup</strong><p>Krijoni regjistrimet para se të shënoni vijueshmërinë.</p></div>}
            </div>
            {students.length > 0 && <div className="panel-footer"><span>{students.length} students</span><button className="primary-button" disabled={!subjectId || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Duke ruajtur…' : 'Save attendance'}</button></div>}
          </>
        )}
      </section>
    </>
  );
}
