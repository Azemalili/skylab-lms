export const navigation = [
  { path: '/overview', label: 'Përmbledhje', icon: 'overview', roles: ['administrator', 'admin', 'head_of_education', 'teacher', 'parent', 'student'] },
  { path: '/applications', label: 'Aplikimet', icon: 'enrollment', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/generations', label: 'Gjeneratat', icon: 'generations', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/programs', label: 'Programet', icon: 'programs', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/subjects', label: 'Lëndët', icon: 'subjects', roles: ['administrator', 'admin', 'head_of_education', 'teacher'] },
  { path: '/groups', label: 'Grupet', icon: 'groups', roles: ['administrator', 'admin', 'head_of_education', 'teacher'] },
  { path: '/attendance', label: 'Vijueshmëria', icon: 'attendance', roles: ['administrator', 'admin', 'head_of_education', 'teacher'] },
  { path: '/evaluations', label: 'Vlerësimet', icon: 'evaluations', roles: ['administrator', 'admin', 'head_of_education', 'teacher'] },
  { path: '/payments', label: 'Pagesat', icon: 'payments', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/users', label: 'Përdoruesit dhe rolet', icon: 'users', roles: ['administrator', 'admin'] },
  { path: '/teachers', label: 'Mësimdhënësit', icon: 'teacher', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/parents', label: 'Prindërit', icon: 'family', roles: ['administrator', 'admin', 'head_of_education'] },
  { path: '/students', label: 'Nxënësit', icon: 'student', roles: ['administrator', 'admin', 'head_of_education', 'teacher'] },
  { path: '/family', label: 'Fëmijët e mi', icon: 'children', roles: ['parent'] },
  { path: '/my-learning', label: 'Mësimi im', icon: 'learning', roles: ['student'] },
];

export const roleLabels = {
  administrator: 'Administrator',
  admin: 'Administrator i degës',
  head_of_education: 'Udhëheqës i arsimit',
  teacher: 'Mësimdhënës',
  parent: 'Prind',
  student: 'Nxënës',
};
