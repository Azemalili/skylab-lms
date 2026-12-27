const entities = {
  Generation: 'Gjenerata', Payment: 'Pagesa', Enrollment: 'Regjistrimi', Location: 'Dega',
  'Soft skill': 'Aftësia e butë', Parent: 'Prindi', Group: 'Grupi', Lesson: 'Mësimi',
  Teacher: 'Mësimdhënësi', Assignment: 'Caktimi', Pack: 'Programi', Program: 'Programi',
  Student: 'Nxënësi', Child: 'Fëmija', 'Group template': 'Grupi', 'Role assignment': 'Roli i caktuar', Attendance: 'Vijueshmëria', Application: 'Aplikimi', 'Core value': 'Vlera themelore',
  Subject: 'Lënda', 'Attendance record': 'Regjistrimi i vijueshmërisë',
};

const actions = {
  'not found': 'nuk u gjet', created: 'u krijua', updated: 'u përditësua',
  deleted: 'u fshi', removed: 'u hoq', archived: 'u arkivua', unarchived: 'u rikthye nga arkivi',
};

const fields = {
  location_id: 'dega', name: 'emri', first_name: 'emri', last_name: 'mbiemri', surname: 'mbiemri', title: 'titulli',
  email: 'emaili', phone: 'telefoni', birthdate: 'datëlindja', gender: 'gjinia', role: 'roli', relation: 'lidhja familjare',
  password: 'fjalëkalimi', 'current password': 'fjalëkalimi aktual', 'new password': 'fjalëkalimi i ri', token: 'lidhja e ftesës',
  student: 'nxënësi', student_id: 'nxënësi', parent_id: 'prindi', user_id: 'përdoruesi', teacher_id: 'mësimdhënësi',
  group: 'grupi', group_id: 'grupi', subject_id: 'lënda', program: 'programi', pack_id: 'programi',
  generation: 'gjenerata', gjenerata_id: 'gjenerata', enrollment_id: 'regjistrimi', enrolled_at: 'data e regjistrimit',
  core_value_id: 'vlera themelore', soft_skill_id: 'aftësia e butë', score: 'vlerësimi', level: 'niveli',
  age_min: 'mosha minimale', age_max: 'mosha maksimale', base_price: 'çmimi bazë', base_amount: 'shuma bazë', max_students: 'numri maksimal i nxënësve',
  start_date: 'data e fillimit', end_date: 'data e përfundimit', date: 'data', month: 'muaji', year: 'viti',
  start_month: 'muaji i fillimit', start_year: 'viti i fillimit', end_month: 'muaji i përfundimit', end_year: 'viti i përfundimit',
  amount: 'shuma', method: 'mënyra e pagesës', payment_date: 'data e pagesës', status: 'statusi', 'payments array': 'pagesat',
};

const messages = {
  Success: 'Sukses', Error: 'Gabim', Unauthorized: 'I paautorizuar', Forbidden: 'E ndaluar',
  'Not found': 'Nuk u gjet', 'Internal server error': 'Gabim i brendshëm i serverit',
  'Server is running': 'Serveri është aktiv', 'Validation failed': 'Validimi dështoi',
  'Please login to access this resource.': 'Ju lutemi hyni për të përdorur këtë burim.',
  'You do not have permission to perform this action.': 'Nuk keni leje për ta kryer këtë veprim.',
  'You do not have permission for this branch.': 'Nuk keni leje për këtë degë.',
  'Referenced records must belong to the same branch.': 'Regjistrimet e referuara duhet t’i përkasin së njëjtës degë.',
  'Invalid email or password.': 'Emaili ose fjalëkalimi është i pavlefshëm.',
  'This account has been deactivated.': 'Kjo llogari është çaktivizuar.',
  'Your account is not active. Please contact the administrator.': 'Llogaria juaj nuk është aktive. Ju lutemi kontaktoni administratorin.',
  'Current password is incorrect.': 'Fjalëkalimi aktual është i pasaktë.',
  'A user with this email already exists.': 'Një përdorues me këtë email ekziston tashmë.',
  'Invalid role specified.': 'Roli i zgjedhur është i pavlefshëm.',
  'Invalid or expired invitation link.': 'Lidhja e ftesës është e pavlefshme ose ka skaduar.',
  'Login successful.': 'Hyrja u krye me sukses.', 'Logged out successfully.': 'Dalja u krye me sukses.',
  'Profile updated successfully.': 'Profili u përditësua me sukses.',
  'Invitation sent successfully.': 'Ftesa u dërgua me sukses.',
  'Password changed successfully.': 'Fjalëkalimi u ndryshua me sukses.',
  'Password set successfully. You can now login.': 'Fjalëkalimi u vendos me sukses. Tani mund të hyni.',
  'Too many requests from this IP, please try again later.': 'Shumë kërkesa nga kjo adresë IP. Ju lutemi provoni përsëri më vonë.',
  'Too many authentication attempts, please try again later.': 'Shumë përpjekje për hyrje. Ju lutemi provoni përsëri më vonë.',
  'Evaluation saved.': 'Vlerësimi u ruajt.', 'Attendance saved.': 'Vijueshmëria u ruajt.',
  'Payment recorded.': 'Pagesa u regjistrua.', 'Role assigned.': 'Roli u caktua.',
  'Role updated.': 'Roli u përditësua.', 'Role removed.': 'Roli u hoq.',
  'Child added.': 'Fëmija u shtua.', 'Child updated.': 'Fëmija u përditësua.',
  'Child removed.': 'Fëmija u hoq.', 'Child linked to parent.': 'Fëmija u lidh me prindin.',
  'Child unlinked from parent.': 'Lidhja e fëmijës me prindin u hoq.',
  'Application submitted.': 'Aplikimi u dorëzua.',
  'Application rejected.': 'Aplikimi u refuzua.',
  'Application accepted and student enrolled.': 'Aplikimi u pranua dhe nxënësi u regjistrua.',
  'No fields to update.': 'Nuk ka fusha për përditësim.',
  'Every selected subject must belong to the program branch.': 'Çdo lëndë e zgjedhur duhet t’i përkasë degës së programit.',
  'You do not teach this group.': 'Ju nuk jepni mësim në këtë grup.',
  'Lesson is already unlocked for this group.': 'Mësimi është tashmë i hapur për këtë grup.',
  'Lesson was not unlocked for this group.': 'Mësimi nuk ishte i hapur për këtë grup.',
  'Teacher assigned to group.': 'Mësimdhënësi u caktua në grup.',
  'Teacher unassigned from group.': 'Mësimdhënësi u hoq nga grupi.',
  'Subject tutors updated.': 'Mësimdhënësit e lëndës u përditësuan.',
  'Lesson unlocked for group. 🔓': 'Mësimi u hap për grupin. 🔓',
  'Lesson locked for group. 🔒': 'Mësimi u mbyll për grupin. 🔒',

  'Invalid email address.': 'Adresa e emailit është e pavlefshme.',
  'Invalid status.': 'Statusi është i pavlefshëm.',
  'Invalid relationship.': 'Lidhja familjare është e pavlefshme.',
  'Invalid payment method.': 'Mënyra e pagesës është e pavlefshme.',
  'A valid role is required.': 'Zgjidhni një rol të vlefshëm.',
  'Valid status is required.': 'Zgjidhni një status të vlefshëm.',
  'status must be present, absent or late.': 'Statusi duhet të jetë: i pranishëm, mungon ose me vonesë.',
  'gender must be M or F.': 'Gjinia duhet të jetë mashkull ose femër.',
  'relation must be father, mother or guardian.': 'Lidhja familjare duhet të jetë babai, nëna ose kujdestari.',
  'Each child relation must be father, mother or guardian.': 'Lidhja familjare e çdo fëmije duhet të jetë babai, nëna ose kujdestari.',
  'Password must be at least 8 characters.': 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.',
  'New password must be at least 8 characters.': 'Fjalëkalimi i ri duhet të ketë të paktën 8 karaktere.',
  'New password must be different from the current password.': 'Fjalëkalimi i ri duhet të jetë i ndryshëm nga ai aktual.',
  'Names cannot exceed 100 characters.': 'Emri dhe mbiemri nuk mund të kenë më shumë se 100 karaktere.',
  'Score must be between 1 and 5.': 'Vlerësimi duhet të jetë nga 1 deri në 5.',
  'Month must be between 1 and 12.': 'Muaji duhet të jetë nga 1 deri në 12.',
  'Months must be between 1 and 12.': 'Muajt duhet të jenë nga 1 deri në 12.',
  'Start period must be before or equal to end period.': 'Periudha e fillimit nuk mund të jetë pas periudhës së përfundimit.',

  'Minimum age must be a non-negative whole number.': 'Mosha minimale duhet të jetë numër i plotë, 0 ose më i madh.',
  'Maximum age must be a non-negative whole number.': 'Mosha maksimale duhet të jetë numër i plotë, 0 ose më i madh.',
  'Maximum age must be greater than or equal to minimum age.': 'Mosha maksimale nuk mund të jetë më e vogël se mosha minimale.',
  'Base price must be a non-negative number.': 'Çmimi bazë duhet të jetë 0 ose më i madh.',
  'Amount must be greater than 0.': 'Shuma duhet të jetë më e madhe se 0.',
  'discount_amount must be between zero and base_amount.': 'Zbritja duhet të jetë nga 0 deri te shuma bazë.',
  'max_students must be a positive integer.': 'Numri maksimal i nxënësve duhet të jetë numër i plotë, më i madh se 0.',
  'subject_ids must be a list of subject ids.': 'Lista e lëndëve është e pavlefshme.',
  'tutor_ids must be an array.': 'Lista e mësimdhënësve është e pavlefshme.',
  'Every tutor_id must be a positive integer.': 'Lista e mësimdhënësve është e pavlefshme.',
  'Every program_id must be a positive integer.': 'Lista e programeve është e pavlefshme.',

  'A core value with this name already exists for this subject, pack and level.': 'Një vlerë themelore me këtë emër ekziston tashmë për këtë lëndë, program dhe nivel.',
  'A group with this name already exists in the branch.': 'Një grup me këtë emër ekziston tashmë në këtë degë.',
  'A generation cannot be moved to another branch.': 'Gjenerata nuk mund të kalojë në një degë tjetër.',
  'A group cannot be moved to another branch.': 'Grupi nuk mund të kalojë në një degë tjetër.',
  'A program cannot be moved to another branch.': 'Programi nuk mund të kalojë në një degë tjetër.',
  'Role assignments cannot be moved between branches.': 'Rolet nuk mund të kalojnë nga një degë në tjetrën.',
  'Group is already archived.': 'Grupi është tashmë i arkivuar.', 'Group is already active.': 'Grupi është tashmë aktiv.',
  'Program is already archived.': 'Programi është tashmë i arkivuar.', 'Program is already active.': 'Programi është tashmë aktiv.',

  'At least one configured program is required.': 'Zgjidhni të paktën një program të konfiguruar.',
  'Every selected program must be active in the generation branch.': 'Çdo program i zgjedhur duhet të jetë aktiv në degën e gjeneratës.',
  'Every selected program must have configured groups.': 'Çdo program i zgjedhur duhet të ketë grupe të konfiguruara.',
  'Every program group must have valid subjects and tutors.': 'Çdo grup i programit duhet të ketë lëndë dhe mësimdhënës të vlefshëm.',
  'Every selected tutor must be an active teacher in the subject branch.': 'Çdo mësimdhënës i zgjedhur duhet të jetë aktiv në degën e lëndës.',
  'Every selected tutor must be eligible for the subject in this branch.': 'Çdo mësimdhënës i zgjedhur duhet të jetë i kualifikuar për lëndën në këtë degë.',
  'Every subject requires an eligible tutor.': 'Çdo lëndë duhet të ketë një mësimdhënës të kualifikuar.',
  'The selected program is invalid.': 'Programi i zgjedhur është i pavlefshëm.',
  'The selected program must be active and belong to this branch.': 'Programi i zgjedhur duhet të jetë aktiv dhe t’i përkasë kësaj dege.',
  'Active start month and end month are required.': 'Zgjidhni muajin e fillimit dhe muajin e përfundimit.',
  'Active end month cannot be earlier than the start month.': 'Muaji i përfundimit nuk mund të jetë para muajit të fillimit.',
  'At least one schedule day with a start and end time is required.': 'Shtoni të paktën një ditë në orar, me kohën e fillimit dhe të përfundimit.',
  'Every schedule entry requires a valid day, start time, and end time.': 'Çdo ditë në orar duhet të ketë ditën, kohën e fillimit dhe kohën e përfundimit.',
  'Session end time must be later than its start time.': 'Seanca duhet të përfundojë pas kohës së fillimit.',
  'Each schedule day can be selected only once.': 'Çdo ditë mund të zgjidhet vetëm një herë në orar.',
  'At least one subject and tutor is required.': 'Shtoni të paktën një lëndë me mësimdhënësin e saj.',
  'A subject can appear only once in a group.': 'Një lëndë mund të shtohet vetëm një herë në grup.',
  'This group is assigned to a program and cannot be removed.': 'Ky grup i është caktuar një programi dhe nuk mund të hiqet.',

  'Only pending applications can be accepted.': 'Vetëm aplikimet në pritje mund të pranohen.',
  'Only pending applications can be rejected.': 'Vetëm aplikimet në pritje mund të refuzohen.',
  'Only pending applications can be edited.': 'Vetëm aplikimet në pritje mund të ndryshohen.',
  'Only pending applications can be deleted.': 'Vetëm aplikimet në pritje mund të fshihen.',
  'Student already has an active enrollment in this group.': 'Nxënësi ka tashmë një regjistrim aktiv në këtë grup.',
  'Invalid source enrollment.': 'Regjistrimi i mëparshëm është i pavlefshëm.',
  'Multiple enrollments exist for this student and generation.': 'Ky nxënës ka më shumë se një regjistrim në këtë gjeneratë.',
  'Cannot change the student of an enrollment.': 'Nxënësi i një regjistrimi nuk mund të ndryshohet.',
  'Invalid branch time zone.': 'Zona kohore e degës është e pavlefshme.',
  'Branch time zone not configured.': 'Zona kohore e degës nuk është caktuar.',
  'Student already has another active enrollment in this group.': 'Nxënësi ka tashmë një regjistrim tjetër aktiv në këtë grup.',
  'The selected group is incompatible with this generation/program or is full.': 'Grupi i zgjedhur nuk i përket kësaj gjenerate dhe këtij programi, ose është plot.',
  'The selected program or group is unavailable, full, or outside the child age range.': 'Programi ose grupi i zgjedhur nuk është i disponueshëm, është plot ose nuk përputhet me moshën e fëmijës.',
  'This child already has an application for the selected group.': 'Ky fëmijë ka tashmë një aplikim për grupin e zgjedhur.',
  'This child already has another application for the selected group.': 'Ky fëmijë ka tashmë një aplikim tjetër për grupin e zgjedhur.',
  'This child already has an application for the selected group. Choose another group or edit the existing pending application.': 'Ky fëmijë ka tashmë një aplikim për grupin e zgjedhur. Zgjidhni një grup tjetër ose ndryshoni aplikimin në pritje.',
  'A child with an application or enrollment history cannot be removed.': 'Një fëmijë me histori aplikimesh ose regjistrimesh nuk mund të hiqet.',
  'Child does not belong to this parent.': 'Fëmija nuk i përket këtij prindi.',
  'Generation is not active in this branch.': 'Gjenerata nuk është aktive në këtë degë.',
  'Parent profile not found for this branch.': 'Profili i prindit nuk u gjet në këtë degë.',
  'Student profile not found for this branch.': 'Profili i nxënësit nuk u gjet në këtë degë.',
  'User not found in this branch.': 'Përdoruesi nuk u gjet në këtë degë.',
  'This user already has that role in this branch.': 'Ky përdorues e ka tashmë këtë rol në këtë degë.',
  'The last active branch administrator cannot be removed.': 'Administratori i fundit aktiv i degës nuk mund të hiqet.',
  'Bulk payment failed. No payments were recorded.': 'Regjistrimi i pagesave dështoi. Asnjë pagesë nuk u regjistrua.',

  'Cannot delete: enrollment has linked payments or attendance.': 'Nuk mund të fshihet: regjistrimi ka pagesa ose vijueshmëri të lidhura.',
  'Cannot delete: payment has a linked invoice.': 'Nuk mund të fshihet: pagesa ka një faturë të lidhur.',
  'Cannot delete: subject is used in attendance or curriculum.': 'Nuk mund të fshihet: lënda përdoret në vijueshmëri ose në planin mësimor.',
  'Cannot delete: this core value has evaluations.': 'Nuk mund të fshihet: kjo vlerë themelore ka vlerësime.',
  'Cannot delete: this soft skill has evaluations.': 'Nuk mund të fshihet: kjo aftësi e butë ka vlerësime.',
  'Cannot delete: this generation is still used by groups or enrollments.': 'Nuk mund të fshihet: gjenerata përdoret ende nga grupe ose regjistrime.',
  'Cannot delete: this group still has enrollments or attendance records.': 'Nuk mund të fshihet: grupi ka ende regjistrime ose të dhëna të vijueshmërisë.',
  'Cannot delete: this location is still used by groups or users.': 'Nuk mund të fshihet: dega përdoret ende nga grupe ose përdorues.',
  'Cannot delete: this pack is still used by groups or enrollments.': 'Nuk mund të fshihet: programi përdoret ende nga grupe ose regjistrime.',
};

const fieldName = (field) => fields[field] || fields[field.toLowerCase()] || (field === 'First name' ? 'emri' : field.replaceAll('_', ' '));

/** "location_id, name and start_date" becomes "dega, emri dhe data e fillimit". */
const fieldList = (text) => {
  const names = text.split(/,? and |, /).map(fieldName);
  return names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} dhe ${names.at(-1)}`;
};

const translatePaymentRow = (text) => {
  if (text === 'method is invalid.') return 'mënyra e pagesës është e pavlefshme.';
  if (text === 'amount must be greater than 0.') return 'shuma duhet të jetë më e madhe se 0.';
  return `plotësoni: ${fieldName(text.replace(/ is required\.$/, ''))}.`;
};

function translateMessage(message) {
  if (!message || typeof message !== 'string') return message;
  if (messages[message]) return messages[message];
  const entityAction = message.match(/^(.+?) (not found|created|updated|deleted|removed|archived|unarchived)\.$/);
  if (entityAction && entities[entityAction[1]]) return `${entities[entityAction[1]]} ${actions[entityAction[2]]}.`;
  const payment = message.match(/^payments\[(\d+)\]\.(.+)$/);
  if (payment) return `Pagesa ${Number(payment[1]) + 1}: ${translatePaymentRow(payment[2])}`;
  const everyRecord = message.match(/^(\w+) is required in every record\.$/);
  if (everyRecord) return `Plotësoni në çdo regjistrim: ${fieldName(everyRecord[1])}.`;
  const required = message.match(/^(.+) (?:is|are) required\.$/);
  if (required) return `Plotësoni: ${fieldList(required[1])}.`;
  const route = message.match(/^Route (.+) not found$/);
  if (route) return `Adresa ${route[1]} nuk u gjet`;
  return message;
}

module.exports = translateMessage;
