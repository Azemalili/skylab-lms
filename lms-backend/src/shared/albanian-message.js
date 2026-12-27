const entities = {
  Generation: 'Gjenerata', Payment: 'Pagesa', Enrollment: 'Regjistrimi', Location: 'Dega',
  'Soft skill': 'Aftësia e butë', Parent: 'Prindi', Group: 'Grupi', Lesson: 'Mësimi',
  Teacher: 'Mësimdhënësi', Assignment: 'Caktimi', Pack: 'Programi', Program: 'Programi',
  Student: 'Nxënësi', Application: 'Aplikimi', 'Core value': 'Vlera themelore',
  Subject: 'Lënda', 'Attendance record': 'Regjistrimi i vijueshmërisë',
};

const actions = {
  'not found': 'nuk u gjet', created: 'u krijua', updated: 'u përditësua',
  deleted: 'u fshi', removed: 'u hoq', archived: 'u arkivua', unarchived: 'u rikthye nga arkivi',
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
  'Application accepted and student enrolled.': 'Aplikimi u pranua dhe nxënësi u regjistrua.',
  'No fields to update.': 'Nuk ka fusha për përditësim.',
  'Every selected subject must belong to the program branch.': 'Çdo lëndë e zgjedhur duhet t’i përkasë degës së programit.',
  'You do not teach this group.': 'Ju nuk jepni mësim në këtë grup.',
  'Lesson is already unlocked for this group.': 'Mësimi është tashmë i hapur për këtë grup.',
  'Lesson was not unlocked for this group.': 'Mësimi nuk ishte i hapur për këtë grup.',
  'Teacher assigned to group.': 'Mësimdhënësi u caktua në grup.',
  'Teacher unassigned from group.': 'Mësimdhënësi u hoq nga grupi.',
};

function translateMessage(message) {
  if (!message || typeof message !== 'string') return message;
  if (messages[message]) return messages[message];
  const entityAction = message.match(/^(.+?) (not found|created|updated|deleted|removed|archived|unarchived)\.$/);
  if (entityAction && entities[entityAction[1]]) return `${entities[entityAction[1]]} ${actions[entityAction[2]]}.`;
  return message
    .replace(/ is required\.$/, ' është i detyrueshëm.')
    .replace(/ are required\.$/, ' janë të detyrueshme.')
    .replace(/^Cannot delete:/, 'Nuk mund të fshihet:')
    .replace(/^Invalid /, 'E pavlefshme: ');
}

module.exports = translateMessage;
