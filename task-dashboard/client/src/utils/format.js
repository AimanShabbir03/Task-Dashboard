export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

// Dates are stored as UTC midnight, so format in UTC to avoid off-by-one days.
export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export const toInputDate = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export function isOverdue(task) {
  if (!task.dueDate || task.status === 'Completed') return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate.slice(0, 10) < today;
}
