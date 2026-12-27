import { dayLabel, dayNames, scheduleText } from '../utils/labels.js';

const activeField = { name: 'is_active', label: 'Statusi', type: 'checkbox', defaultValue: true, full: true };
const isUsableProgram = (row) => row.is_active && !row.archived_at;

export const resourceConfigs = {
  programs: {
    endpoint: '/packs', title: 'Programet', singular: 'Programi', addName: 'program', editName: 'programin', eyebrow: 'Konfigurimi akademik',
    description: 'Përcaktoni programet mësimore që ofron kjo degë.',
    searchKeys: ['name'], writeRoles: ['administrator', 'admin', 'head_of_education'],
    archiveRoles: ['administrator', 'admin', 'head_of_education'],
    displayName: (row) => row.name,
    columns: [
      { key: 'name', label: 'Programi' },
      { key: 'base_price', label: 'Çmimi', type: 'money' },
      { key: 'is_active', label: 'Statusi', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Emri i programit', required: true, full: true },
      { name: 'age_min', label: 'Mosha minimale', type: 'number', min: 0, required: true },
      { name: 'age_max', label: 'Mosha maksimale', type: 'number', min: 0, required: true },
      { name: 'base_price', label: 'Çmimi bazë', type: 'number', min: 0, step: '0.01', required: true },
      { name: 'subject_ids', label: 'Lëndët', type: 'multiselect', reference: 'subjects', full: true },
    ],
    references: [{ key: 'subjects', endpoint: '/subjects', label: (row) => row.name }],
  },
  generations: {
    endpoint: '/generation', title: 'Gjeneratat', singular: 'Gjenerata', addName: 'gjeneratë', editName: 'gjeneratën', eyebrow: 'Periudhat akademike',
    description: 'Krijoni gjenerata nga programet e konfiguruara. Grupet, oraret, lëndët dhe mësimdhënësit kopjohen si një pasqyrë e çastit.',
    searchKeys: ['name', 'number', 'start_date', 'end_date'], writeRoles: ['administrator', 'admin', 'head_of_education'],
    displayName: (row) => row.name,
    columns: [
      { key: 'name', label: 'Gjenerata' }, { key: 'number', label: 'Numri i brendshëm' }, { key: 'start_date', label: 'Fillon', type: 'date' },
      { key: 'end_date', label: 'Përfundon', type: 'date' }, { key: 'is_active', label: 'Statusi', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Emri i gjeneratës', required: true, full: true },
      { name: 'program_ids', label: 'Programet', type: 'multiselect', reference: 'programs', required: true, createOnly: true, full: true },
      { name: 'start_date', label: 'Data e fillimit', type: 'date', required: true },
      { name: 'end_date', label: 'Data e përfundimit', type: 'date', required: true },
      activeField,
    ],
    references: [{ key: 'programs', endpoint: '/packs', label: (row) => row.name, filter: isUsableProgram }],
  },
  subjects: {
    endpoint: '/subjects', title: 'Lëndët', singular: 'Lënda', addName: 'lëndë', editName: 'lëndën', eyebrow: 'Konfigurimi akademik',
    description: 'Menaxhoni lëndët që mësohen në këtë degë.',
    searchKeys: ['name'], writeRoles: ['administrator', 'admin', 'head_of_education'], tutorRoles: ['administrator', 'admin', 'head_of_education'],
    references: [{ key: 'teachers', endpoint: '/teachers', label: (row) => row.name || row.email }],
    displayName: (row) => row.name,
    columns: [
      { key: 'name', label: 'Lënda' },
      {
        key: 'tutors',
        label: 'Mësimdhënësit e kualifikuar',
        wrap: true,
        render: (row) => (row.tutors || [])
          .map((tutor) => tutor.name || tutor.email)
          .join(', ') || 'Nuk ka mësimdhënës të caktuar',
      },
      { key: 'created_at', label: 'Krijuar', type: 'date' },
    ],
    fields: [{ name: 'name', label: 'Emri i lëndës', required: true, full: true }],
  },
  groups: {
    endpoint: '/group-templates', title: 'Grupet', singular: 'Grupi', addName: 'grup', editName: 'grupin', eyebrow: 'Organizimi i klasës',
    description: 'Krijoni dhe menaxhoni grupe të ripërdorshme para se t’i lidhni me programet.',
    searchKeys: ['name', 'schedule'], writeRoles: ['administrator', 'admin', 'head_of_education'], deleteRoles: ['administrator', 'admin'],
    archiveRoles: ['administrator', 'admin', 'head_of_education'],
    customForm: 'group-template', detailsPath: '/groups',
    filters: [
      { key: 'program', label: 'Programi', all: 'Çdo program', values: (row) => [row.pack_name || 'Pa program'], last: 'Pa program' },
      { key: 'day', label: 'Dita', all: 'Çdo ditë', values: (row) => (row.schedule_days || []).map((item) => dayLabel(item.day)), order: dayNames.map(dayLabel) },
      { key: 'subject', label: 'Lënda', all: 'Çdo lëndë', values: (row) => (row.subjects || []).map((item) => item.subject_name) },
      { key: 'teacher', label: 'Mësimdhënësi', all: 'Çdo mësimdhënës', values: (row) => (row.subjects || []).map((item) => item.tutor_name || item.tutor_email) },
      { key: 'status', label: 'Statusi', all: 'Çdo status', values: (row) => [row.is_active ? 'Aktiv' : 'Joaktiv'] },
    ],
    references: [
      { key: 'subjects', endpoint: '/subjects', label: (row) => row.name },
      { key: 'programs', endpoint: '/packs', label: (row) => row.name, filter: isUsableProgram },
    ],
    displayName: (row) => row.name,
    columns: [
      { key: 'name', label: 'Grupi' }, { key: 'schedule', label: 'Orari', wrap: true, render: (row) => scheduleText(row.schedule).replace(/\bE (?=\p{L})/gu, 'E\u00a0') || null },
      { key: 'max_students', label: 'Kapaciteti' }, { key: 'is_active', label: 'Statusi', type: 'boolean' },
      { key: 'pack_name', label: 'Programi', wrap: true, render: (row) => row.pack_name || 'Nuk është caktuar' },
    ],
    fields: [
      { name: 'name', label: 'Emri i grupit', required: true },
      { name: 'max_students', label: 'Numri maksimal i nxënësve', type: 'number', min: 1, required: true },
    ],
  },
  students: {
    endpoint: '/students', title: 'Nxënësit', singular: 'Nxënësi', addName: 'nxënës', editName: 'nxënësin', eyebrow: 'Regjistrimet e nxënësve',
    description: 'Menaxhoni profilet e nxënësve dhe informacionin e regjistrimit në degë.',
    searchKeys: ['first_name', 'last_name', 'email', 'public_school'], writeRoles: ['admin', 'head_of_education'],
    linkParentRoles: ['admin', 'head_of_education'],
    references: [
      { key: 'parents', endpoint: '/parents', label: (row) => `${row.first_name} ${row.last_name}${row.email ? ` · ${row.email}` : ''}` },
    ],
    displayName: (row) => `${row.first_name} ${row.last_name}`,
    columns: [
      { key: 'name', label: 'Nxënësi', render: (row) => `${row.first_name} ${row.last_name}` },
      { key: 'birthdate', label: 'Datëlindja', type: 'date' }, { key: 'public_school', label: 'Shkolla' },
      { key: 'phone', label: 'Telefoni' }, { key: 'is_active', label: 'Statusi', type: 'boolean' },
    ],
    fields: [
      { name: 'first_name', label: 'Emri', required: true }, { name: 'last_name', label: 'Mbiemri', required: true },
      { name: 'birthdate', label: 'Datëlindja', type: 'date', required: true },
      { name: 'gender', label: 'Gjinia', type: 'select', options: [{ value: 'M', label: 'Mashkull' }, { value: 'F', label: 'Femër' }], required: true },
      { name: 'public_school', label: 'Shkolla publike' }, { name: 'phone', label: 'Telefoni' },
      { name: 'email', label: 'Emaili', type: 'email' }, { name: 'scholarship', label: 'Bursa', type: 'number', min: 0, step: '0.01' },
      { name: 'notes', label: 'Shënime', type: 'textarea', full: true },
    ],
  },
  parents: {
    endpoint: '/parents', title: 'Prindërit', singular: 'Prindi', addName: 'prind', editName: 'prindin', eyebrow: 'Regjistrimet familjare',
    description: 'Llogaritë e prindërve krijohen automatikisht kur administratori dërgon një ftesë për prindin.',
    searchKeys: ['first_name', 'last_name', 'email', 'phone'], writeRoles: [],
    displayName: (row) => `${row.first_name} ${row.last_name}`,
    columns: [
      { key: 'name', label: 'Prindi', render: (row) => `${row.first_name} ${row.last_name}` },
      { key: 'email', label: 'Emaili' }, { key: 'phone', label: 'Telefoni' },
      { key: 'created_at', label: 'Krijuar', type: 'date' },
    ],
    fields: [
      { name: 'first_name', label: 'Emri', required: true }, { name: 'last_name', label: 'Mbiemri', required: true },
      { name: 'email', label: 'Emaili', type: 'email' }, { name: 'phone', label: 'Telefoni', required: true },
    ],
  },
  applications: {
    endpoint: '/applications', title: 'Aplikimet', singular: 'Aplikimi', addName: 'aplikim', editName: 'aplikimin', eyebrow: 'Pranimet',
    description: 'Shikoni aplikimet e nxënësve të dorëzuara nga prindërit.',
    searchKeys: ['student_first_name', 'student_last_name', 'parent_first_name', 'parent_last_name', 'generation_number', 'status'],
    writeRoles: [], allowDelete: false,
    displayName: (row) => `${row.student_first_name} ${row.student_last_name}`,
    columns: [
      { key: 'student', label: 'Nxënësi', render: (row) => `${row.student_first_name} ${row.student_last_name}` },
      { key: 'parent', label: 'Prindi', render: (row) => `${row.parent_first_name} ${row.parent_last_name}` },
      { key: 'generation_number', label: 'Gjenerata', render: (row) => `Gjenerata ${row.generation_number}` },
      { key: 'status', label: 'Statusi' }, { key: 'notes', label: 'Shënime', type: 'long-text', maxLength: 35 },
      { key: 'created_at', label: 'Dorëzuar', type: 'date' },
    ],
    fields: [],
  },
};
