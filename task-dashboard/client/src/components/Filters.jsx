import { STATUSES, PRIORITIES } from '../utils/format.js';

export default function Filters({ filters, onChange, onClear, count }) {
  const active = filters.search || filters.status || filters.priority;
  return (
    <div className="filters">
      <label>
        Status
        <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        Priority
        <select value={filters.priority} onChange={(e) => onChange({ priority: e.target.value })}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </label>
      {active && <button className="btn ghost" onClick={onClear}>Clear filters</button>}
      <span className="count">{count} {count === 1 ? 'task' : 'tasks'}</span>
    </div>
  );
}
