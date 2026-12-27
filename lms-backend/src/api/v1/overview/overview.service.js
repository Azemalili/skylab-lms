const repository = require('./overview.repository');
const attendance = require('../attendance/attendance.service');
const locations = require('../../../models/location.model');

const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });

/** The date, weekday and time on the clock of the branch. */
function branchClock(timeZone, now) {
  const read = (locale, options) => new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(now);
  return {
    day: read('sv-SE', {}),
    weekday: read('en-US', { weekday: 'long' }),
    time: read('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  };
}

/** The hours in "Monday 17:00–18:30, Friday 10:00–11:00" that fall on this weekday. */
const hoursOn = (schedule, weekday) =>
  [...String(schedule || '').matchAll(/(\w+day) (\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/g)]
    .filter(([, name]) => name === weekday)
    .map(([, , start, end]) => ({ start_time: start, end_time: end }));

class OverviewService {
  async show(locationId, user, contextRole, now = new Date()) {
    if (!locationId) throw fail('location_id is required.', 422);
    const branch = await locations.findById(locationId);
    if (!branch) throw fail('Location not found.', 404);

    const { day, weekday, time } = branchClock(branch.time_zone, now);
    const month = day.slice(0, 7);
    const teacherId = attendance.isTutorOnly(user, locationId, contextRole) ? user.id : null;
    const [students, places, enrollments, groups] = await Promise.all([
      repository.countStudents(locationId, teacherId),
      repository.findPlaces(locationId, day, teacherId),
      repository.countEnrollments(locationId, month, teacherId),
      repository.findRunningGroups(locationId, day, month, teacherId),
    ]);

    // Attendance counts as missing only once the lesson is over.
    const lessons = groups.flatMap(({ schedule, has_attendance: saved, ...group }) =>
      hoursOn(schedule, weekday).map((hours) => ({
        ...group, ...hours, state: saved ? 'saved' : hours.end_time <= time ? 'missing' : 'open',
      })));
    lessons.sort((a, b) => a.start_time.localeCompare(b.start_time) || a.group_name.localeCompare(b.group_name));

    return {
      date: day,
      stats: {
        students,
        groups: places.length,
        free_places: places.reduce((sum, free) => sum + free, 0),
        groups_with_places: places.filter(Boolean).length,
        month_enrollments: enrollments,
      },
      lessons,
    };
  }
}

module.exports = new OverviewService();
