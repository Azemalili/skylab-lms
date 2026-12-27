import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

const backdrop = () => screen.getByRole('dialog').parentElement;

describe('Modal', () => {
  it('opens from the right only when asked', () => {
    const { unmount } = render(<Modal side title="Ndrysho" onClose={vi.fn()}>Forma</Modal>);
    expect(backdrop()).toHaveClass('is-side');
    unmount();
    render(<Modal title="Shënime" onClose={vi.fn()}>Teksti</Modal>);
    expect(backdrop()).not.toHaveClass('is-side');
  });

  it('keeps confirmations in the centre', () => {
    render(<ConfirmDialog title="Të hiqet?" message="…" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(backdrop()).not.toHaveClass('is-side');
  });
});
