export default function Topbar({ search, onSearch, onAdd, onMenu }) {
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>
      <input
        className="search"
        type="search"
        placeholder="Search tasks by title"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        aria-label="Search tasks by title"
      />
      <button className="btn primary" onClick={onAdd}>+ Add task</button>
      <span className="avatar" aria-hidden="true">U</span>
    </header>
  );
}
