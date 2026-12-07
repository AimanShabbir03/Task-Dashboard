import { useEffect, useRef, useState } from 'react';
import { STATUSES, PRIORITIES, toInputDate } from '../utils/format.js';

const EMPTY = { title: '', description: '', status: 'Pending', priority: 'Medium', dueDate: '' };

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Title is required';
  else if (form.title.trim().length > 100) errors.title = 'Title must be 100 characters or fewer';
  if (form.description.length > 500) errors.description = 'Description must be 500 characters or fewer';
  if (form.dueDate && Number.isNaN(Date.parse(form.dueDate))) errors.dueDate = 'Enter a valid date';
  return errors;
}

// task = null -> create mode, task = object -> edit mode (prefilled)
export default function TaskModal({ task, onClose, onSubmit }) {
  const [form, setForm] = useState(
    task
      ? { title: task.title, description: task.description || '', status: task.status, priority: task.priority, dueDate: toInputDate(task.dueDate) }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await onSubmit({ ...form, title: form.title.trim(), description: form.description.trim() });
    } catch (err) {
      // Map server-side field errors back onto the form
      const fieldErrors = {};
      (err.details || []).forEach((d) => { fieldErrors[d.field] = d.message; });
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? '' : err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onSubmit={handleSubmit} noValidate>
        <h2 id="modal-title">{task ? 'Edit task' : 'Add task'}</h2>
        {formError && <div className="alert error">{formError}</div>}

        <label className="field">
          <span>Title *</span>
          <input ref={titleRef} value={form.title} onChange={set('title')} maxLength={120} placeholder="e.g. Prepare weekly report" />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea rows="3" value={form.description} onChange={set('description')} placeholder="Optional details" />
          {errors.description && <small className="field-error">{errors.description}</small>}
        </label>

        <div className="row">
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            {errors.status && <small className="field-error">{errors.status}</small>}
          </label>
          <label className="field">
            <span>Priority</span>
            <select value={form.priority} onChange={set('priority')}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
            {errors.priority && <small className="field-error">{errors.priority}</small>}
          </label>
        </div>

        <label className="field">
          <span>Due date</span>
          <input type="date" value={form.dueDate} onChange={set('dueDate')} />
          {errors.dueDate && <small className="field-error">{errors.dueDate}</small>}
        </label>

        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Saving…' : task ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </div>
  );
}
