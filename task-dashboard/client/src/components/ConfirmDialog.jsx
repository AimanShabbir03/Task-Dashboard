import { useState } from 'react';

export default function ConfirmDialog({ task, onCancel, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    await onConfirm(); // App handles errors + closing
    setDeleting(false);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !deleting && onCancel()}>
      <div className="modal small" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Delete this task?</h2>
        <p>“{task.title}” will be removed permanently. This cannot be undone.</p>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onCancel} disabled={deleting}>Keep task</button>
          <button className="btn danger-solid" onClick={confirm} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  );
}
