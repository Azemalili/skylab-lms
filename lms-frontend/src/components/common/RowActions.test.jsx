import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RowActions from './RowActions.jsx';

const more = () => screen.queryByRole('button', { name: /Më shumë veprime/ });

describe('RowActions', () => {
  it('keeps the primary action visible and the others behind the menu', async () => {
    const edit = vi.fn();
    const archive = vi.fn();
    render(<RowActions name="Robotikë" actions={[
      { label: 'Mësimdhënësit', onClick: vi.fn() },
      { label: 'Ndrysho', onClick: edit, primary: true },
      { label: 'Arkivo', onClick: archive },
    ]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ndrysho' }));
    expect(edit).toHaveBeenCalledOnce();
    expect(screen.queryByText('Arkivo')).not.toBeInTheDocument();

    await userEvent.click(more());
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Mësimdhënësit', 'Arkivo']);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Arkivo' }));
    expect(archive).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('shows the first available action when there is no primary one', () => {
    render(<RowActions name="Robotikë" actions={[false, { label: 'Rikthe nga arkivi', onClick: vi.fn() }, { label: 'Hiq', onClick: vi.fn(), danger: true }]} />);
    expect(screen.getByText('Rikthe nga arkivi')).toBeInTheDocument();
    expect(screen.queryByText('Hiq')).not.toBeInTheDocument();
  });

  it('keeps a dangerous action in the menu even when it is the only one', async () => {
    render(<RowActions name="Robotikë" actions={[{ label: 'Hiq', onClick: vi.fn(), danger: true }]} />);
    expect(screen.queryByText('Hiq')).not.toBeInTheDocument();
    await userEvent.click(more());
    expect(screen.getByRole('menuitem', { name: 'Hiq' })).toBeInTheDocument();
  });

  it('has no menu for one action and nothing for none', () => {
    const { rerender, container } = render(<RowActions name="Robotikë" actions={[{ label: 'Ndrysho', onClick: vi.fn(), primary: true }]} />);
    expect(more()).not.toBeInTheDocument();
    rerender(<RowActions name="Robotikë" actions={[false, null]} />);
    expect(container.querySelector('button')).toBeNull();
  });

  it('works from the keyboard and gives focus back on Escape', async () => {
    render(<RowActions name="Robotikë" actions={[{ label: 'Ndrysho', onClick: vi.fn(), primary: true }, { label: 'Arkivo', onClick: vi.fn() }, { label: 'Hiq', onClick: vi.fn(), danger: true }]} />);
    more().focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Arkivo' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Hiq' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(more()).toHaveFocus();
  });
});
