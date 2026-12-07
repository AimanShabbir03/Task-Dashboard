const NAV = [
  { label: 'Dashboard', status: '' },
  { label: 'Pending', status: 'Pending' },
  { label: 'In Progress', status: 'In Progress' },
  { label: 'Completed', status: 'Completed' },
];

export default function Sidebar({ activeStatus, onSelect, open, onClose }) {
  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Primary">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TaskBoard</span>
        </div>
        <nav>
          {NAV.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activeStatus === item.status ? 'active' : ''}`}
              onClick={() => {
                onSelect(item.status);
                onClose();
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <p className="sidebar-foot">Data is stored in your local MongoDB.</p>
      </aside>
      {open && <div className="scrim" onClick={onClose} />}
    </>
  );
}
