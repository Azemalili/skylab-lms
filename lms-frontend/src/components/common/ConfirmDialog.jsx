import Modal from './Modal.jsx';

export default function ConfirmDialog({
  title,
  message,
  error,
  busy,
  onConfirm,
  onClose,
  confirmLabel = 'Hiq',
  busyLabel = 'Duke hequr…',
  confirmClassName = 'danger-button',
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="confirm-copy">{message}</p>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions">
        <button className="secondary-button" onClick={onClose} disabled={busy}>Anulo</button>
        <button className={confirmClassName} onClick={onConfirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
