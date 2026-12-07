import { PriorityBadge } from './Badges.jsx';
import { STATUSES, formatDate, isOverdue, slug } from '../utils/format.js';

export default function TaskTable({ tasks, busyId, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="table-wrap">
      <table className="task-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due date</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t._id} className={busyId === t._id ? 'busy' : ''}>
              <td data-label="Task">
                <div className="task-title">{t.title}</div>
                {t.description && <div className="task-desc">{t.description}</div>}
              </td>
              <td data-label="Status">
                <select
                  className={`status-select status-${slug(t.status)}`}
                  value={t.status}
                  disabled={busyId === t._id}
                  onChange={(e) => onStatusChange(t, e.target.value)}
                  aria-label={`Change status of ${t.title}`}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
              <td data-label="Priority"><PriorityBadge value={t.priority} /></td>
              <td data-label="Due date" className={isOverdue(t) ? 'overdue' : ''}>
                {formatDate(t.dueDate)}{isOverdue(t) && <span className="overdue-tag">Overdue</span>}
              </td>
              <td data-label="Actions" className="actions">
                <button className="btn small" onClick={() => onEdit(t)}>Edit</button>
                <button className="btn small danger" onClick={() => onDelete(t)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
