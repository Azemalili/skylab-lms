import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ResourceForm from './ResourceForm.jsx';
import { resourceConfigs } from '../../config/resources.js';

const option = (id, label) => ({ id, value: id, name: label, label, raw: { id } });
const references = {
  programs: [option(4, 'Robotikë dhe programim'), option(5, 'Matematikë avancuar')],
  subjects: [option(1, 'Robotikë'), option(2, 'Matematikë')],
};
const open = (name, record = null) => {
  const mutate = vi.fn();
  const { container } = render(
    <ResourceForm fields={resourceConfigs[name].fields} record={record} locationId={1} mutation={{ mutate }} references={references} onClose={() => {}} />
  );
  return { mutate, field: (key) => container.querySelector(`[name="${key}"]`) };
};
const program = { id: 4, name: 'Robotikë dhe programim', age_min: 8, age_max: 12, base_price: '1500.00', is_active: 0, subject_ids: [2] };

describe('Generation form', () => {
  it('offers the programs in a dropdown and does not ask for a number', async () => {
    const { mutate, field } = open('generations');
    expect(screen.queryByLabelText('Numri i gjeneratës')).not.toBeInTheDocument();
    await userEvent.type(field('name'), 'Vjeshta');
    await userEvent.type(field('start_date'), '2026-09-01');
    await userEvent.type(field('end_date'), '2027-06-01');
    await userEvent.click(screen.getByRole('button', { name: /^Programet/ }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Matematikë avancuar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Krijo' }));
    expect(mutate).toHaveBeenCalledWith({
      location_id: 1, name: 'Vjeshta', program_ids: [5], start_date: '2026-09-01', end_date: '2027-06-01', is_active: 1,
    });
  });

  it('asks for at least one program', async () => {
    const { mutate, field } = open('generations');
    await userEvent.type(field('name'), 'Vjeshta');
    await userEvent.type(field('start_date'), '2026-09-01');
    await userEvent.type(field('end_date'), '2027-06-01');
    await userEvent.click(screen.getByRole('button', { name: 'Krijo' }));
    expect(await screen.findByText('Programet është e detyrueshme.')).toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('offers only programs a generation can use', () => {
    const { filter } = resourceConfigs.generations.references[0];
    expect([{ is_active: 1 }, { is_active: 0 }, { is_active: 0, archived_at: '2026-12-01' }].map((row) => Boolean(filter(row)))).toEqual([true, false, false]);
  });
});

describe('Program form', () => {
  it.each([['adding', null], ['editing', program]])('has no "Aktiv" checkbox when %s', (_, record) => {
    open('programs', record);
    expect(screen.queryByText('Aktiv')).not.toBeInTheDocument();
  });

  it('shows the saved subjects and sends the changed list without a status', async () => {
    const { mutate } = open('programs', program);
    const subjects = screen.getByRole('button', { name: /^Lëndët/ });
    expect(subjects).toHaveTextContent(/^Matematikë$/);
    await userEvent.click(subjects);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Robotikë' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ruaj ndryshimet' }));
    expect(mutate).toHaveBeenCalledWith({
      location_id: 1, name: 'Robotikë dhe programim', age_min: 8, age_max: 12, base_price: 1500, subject_ids: [2, 1],
    });
  });

  it('can be saved without subjects', async () => {
    const { mutate } = open('programs', { ...program, subject_ids: [] });
    await userEvent.click(screen.getByRole('button', { name: 'Ruaj ndryshimet' }));
    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ subject_ids: [] }));
  });
});
