const CARDS = [
  { key: 'total', label: 'Total tasks', tone: 'total' },
  { key: 'pending', label: 'Pending', tone: 'pending' },
  { key: 'inProgress', label: 'In progress', tone: 'in-progress' },
  { key: 'completed', label: 'Completed', tone: 'completed' },
];

export default function StatsCards({ stats }) {
  return (
    <section className="stats" aria-label="Task statistics">
      {CARDS.map((c) => (
        <div key={c.key} className={`stat-card tone-${c.tone}`}>
          <span className="stat-label">{c.label}</span>
          <strong className="stat-value">{stats ? stats[c.key] : '–'}</strong>
        </div>
      ))}
    </section>
  );
}
