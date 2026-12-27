import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import GroupTemplateForm from './GroupTemplateForm.jsx';

const drita = { id: 31, name: 'Drita' };
const arben = { id: 32, name: 'Arben' };
const subject = (id, label, tutors) => ({ id, label, raw: { id, tutors } });
const subjects = [subject(1, 'Robotikë', [drita]), subject(2, 'Matematikë', [drita, arben]), subject(3, 'Fizikë', []), subject(4, 'Kimi', [arben])];
const programs = [
  { id: 7, label: 'Teknologji', raw: { subject_ids: [1, 2] } },
  { id: 8, label: 'Shkencë', raw: { subject_ids: [2, 3] } },
  { id: 9, label: 'Fëmijët', raw: { subject_ids: [] } },
];
const record = {
  id: 5, name: 'Grupi A', pack_id: 7, max_students: 12, is_active: 1, active_from_month: '2026-09', active_to_month: '2027-01',
  schedule_days: [{ day: 'Monday', start_time: '17:00', end_time: '18:30' }], subjects: [{ subject_id: 4, tutor_user_id: 32 }],
};

const open = (current = null) => {
  const mutate = vi.fn();
  const { container } = render(<GroupTemplateForm record={current} locationId={1} mutation={{ mutate }} subjects={subjects} programs={programs} onClose={() => {}} />);
  const picked = () => screen.queryAllByLabelText('Lënda').map((select, index) => [
    select.selectedOptions[0].textContent,
    screen.getAllByLabelText('Mësimdhënësi')[index].selectedOptions[0].textContent,
  ]);
  return { mutate, picked, submit: () => fireEvent.submit(container.querySelector('form')) };
};
const choose = (name) => userEvent.selectOptions(screen.getByLabelText('Shto në një program'), name);
const addSubject = async (name) => {
  await userEvent.click(screen.getByRole('button', { name: '+ Shto lëndë' }));
  await userEvent.selectOptions(screen.getAllByLabelText('Lënda').at(-1), name);
};

describe('GroupTemplateForm program subjects', () => {
  it('fills in the subjects of the chosen program, and the tutor when only one is qualified', async () => {
    const { picked } = open();
    await choose('Teknologji');
    expect(picked()).toEqual([['Robotikë', 'Drita'], ['Matematikë', 'Zgjidhni mësimdhënësin']]);
  });

  it('lets a subject be removed and another added before saving', async () => {
    const { picked, mutate, submit } = open();
    await choose('Teknologji');
    await userEvent.click(screen.getAllByRole('button', { name: 'Hiq lëndën' })[1]);
    await addSubject('Kimi');
    expect(picked()).toEqual([['Robotikë', 'Drita'], ['Kimi', 'Arben']]);
    submit();
    expect(mutate.mock.calls[0][0]).toMatchObject({ pack_id: 7 });
    expect(mutate.mock.calls[0][0].subjects).toEqual([{ subject_id: 1, tutor_user_id: 31 }, { subject_id: 4, tutor_user_id: 32 }]);
  });

  it('swaps the filled-in subjects for another program and keeps those added by hand', async () => {
    const { picked } = open();
    await choose('Teknologji');
    await addSubject('Kimi');
    await choose('Shkencë');
    expect(picked().map(([name]) => name)).toEqual(['Kimi', 'Matematikë', 'Fizikë']);
    await choose('Zgjidhni programin');
    expect(picked().map(([name]) => name)).toEqual(['Kimi']);
  });

  it('does not add a subject twice', async () => {
    const { picked } = open();
    await addSubject('Matematikë');
    await choose('Teknologji');
    expect(picked().map(([name]) => name)).toEqual(['Matematikë', 'Robotikë']);
  });

  it('says when a filled-in subject has no qualified tutor', async () => {
    const { picked } = open();
    await choose('Shkencë');
    expect(picked()[1]).toEqual(['Fizikë', 'Nuk ka mësimdhënës të caktuar']);
  });

  it('explains why nothing is filled in when the program has no subjects', async () => {
    open();
    const hint = 'Ky program nuk ka lëndë të caktuara. Shtoni lëndët këtu, ose caktojini te “Programet” që të plotësohen vetë.';
    expect(screen.queryByText(hint)).not.toBeInTheDocument();
    await choose('Fëmijët');
    expect(screen.getByText(hint)).toBeInTheDocument();
    await choose('Teknologji');
    expect(screen.queryByText(hint)).not.toBeInTheDocument();
  });

  it('fills in nothing when an existing group is edited', async () => {
    const { picked } = open(record);
    await choose('Shkencë');
    expect(picked()).toEqual([['Kimi', 'Arben']]);
  });
});
