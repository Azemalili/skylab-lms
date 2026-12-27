// The database stores these values in English. They are translated only when shown.
const days = {
  Monday: 'E hënë', Tuesday: 'E martë', Wednesday: 'E mërkurë', Thursday: 'E enjte',
  Friday: 'E premte', Saturday: 'E shtunë', Sunday: 'E diel',
};
const statuses = {
  active: 'Aktiv', inactive: 'Joaktiv', completed: 'Përfunduar', dropped: 'Ndërprerë',
  pending: 'Në pritje', approved: 'Pranuar', accepted: 'Pranuar', rejected: 'Refuzuar', cancelled: 'Anuluar',
};
const attendance = { present: 'I pranishëm', absent: 'Mungon', late: 'Me vonesë' };
const methods = { cash: 'Para në dorë', card: 'Kartelë', bank_transfer: 'Transfertë bankare' };
const relations = { father: 'Babai', mother: 'Nëna', guardian: 'Kujdestari' };
const genders = { M: 'Mashkull', F: 'Femër' };

const labelFrom = (labels) => (value) => labels[value] || value || '';

export const dayNames = Object.keys(days);
export const dayLabel = labelFrom(days);
export const statusLabel = labelFrom(statuses);
export const attendanceLabel = labelFrom(attendance);
export const methodLabel = labelFrom(methods);
export const relationLabel = labelFrom(relations);
export const genderLabel = labelFrom(genders);

/** "Monday 17:00–18:30" becomes "E hënë 17:00–18:30". */
export const scheduleText = (schedule) =>
  String(schedule || '').replace(new RegExp(`\\b(${dayNames.join('|')})\\b`, 'g'), dayLabel);
