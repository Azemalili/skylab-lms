import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MultiSelect from './MultiSelect.jsx';

const options = [{ value: 1, label: 'Robotikë' }, { value: 2, label: 'Matematikë' }];

function Example({ initial = [], onKeyDown, items = options }) {
  const [value, setValue] = useState(initial);
  return <div onKeyDown={onKeyDown}><MultiSelect label="Lëndët" options={items} value={value} onChange={setValue} /><button>Tjetër</button></div>;
}
const trigger = () => screen.getByRole('button', { name: /^Lëndët/ });

describe('MultiSelect', () => {
  it('opens a list where several options can be ticked and unticked', async () => {
    render(<Example />);
    expect(trigger()).toHaveTextContent('Zgjidhni: lëndët');
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('checkbox', { name: 'Matematikë' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Robotikë' }));
    expect(trigger()).toHaveTextContent('Robotikë, Matematikë');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Robotikë' }));
    expect(trigger()).toHaveTextContent(/^Matematikë$/);
  });

  it('closes with Escape without closing the panel around it', async () => {
    const onKeyDown = vi.fn();
    render(<Example onKeyDown={onKeyDown} />);
    await userEvent.click(trigger());
    onKeyDown.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('closes on a click elsewhere', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByText('Tjetër'));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('says when there is nothing to choose', async () => {
    render(<Example items={[]} />);
    await userEvent.click(trigger());
    expect(screen.getByText('Nuk ka asgjë për të zgjedhur.')).toBeInTheDocument();
  });
});
