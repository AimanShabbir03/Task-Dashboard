import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import StatsCards from './components/StatsCards.jsx';
import Filters from './components/Filters.jsx';
import TaskTable from './components/TaskTable.jsx';
import TaskModal from './components/TaskModal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toasts from './components/Toasts.jsx';

const NO_FILTERS = { search: '', status: '', priority: '' };
let toastId = 0;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [modal, setModal] = useState(null); // null | { task: null | task }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'success') => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));
  const reload = () => setReloadKey((k) => k + 1);

  // Debounce search typing
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  // READ: load tasks + stats whenever filters change or after any mutation
  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [list, summary] = await Promise.all([
          api.fetchTasks({ search: debouncedSearch, status: filters.status, priority: filters.priority }),
          api.fetchStats(),
        ]);
        if (ignore) return;
        setTasks(list);
        setStats(summary);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, [debouncedSearch, filters.status, filters.priority, reloadKey]);

  const changeFilters = (patch) => setFilters((f) => ({ ...f, ...patch }));

  // CREATE / UPDATE (modal rethrows errors so the form can show them)
  async function saveTask(values) {
    const editing = modal.task;
    if (editing) await api.updateTask(editing._id, values);
    else await api.createTask(values);
    setModal(null);
    toast(editing ? 'Task updated' : 'Task created');
    reload();
  }

  // UPDATE (quick status change from the table)
  async function changeStatus(task, status) {
    setBusyId(task._id);
    try {
      await api.updateTask(task._id, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
        status,
      });
      toast(`Marked as ${status}`);
      reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  // DELETE (after confirmation)
  async function confirmDelete() {
    try {
      await api.deleteTask(deleteTarget._id);
      toast('Task deleted');
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast(err.message, 'error');
      setDeleteTarget(null);
      reload();
    }
  }

  const hasFilters = filters.search || filters.status || filters.priority;

  return (
    <div className="layout">
      <Sidebar
        activeStatus={filters.status}
        onSelect={(status) => setFilters({ ...NO_FILTERS, status })}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="main">
        <Topbar
          search={filters.search}
          onSearch={(search) => changeFilters({ search })}
          onAdd={() => setModal({ task: null })}
          onMenu={() => setMenuOpen(true)}
        />
        <main className="content">
          <h1>Task dashboard</h1>
          <StatsCards stats={stats} />
          <Filters filters={filters} onChange={changeFilters} onClear={() => setFilters(NO_FILTERS)} count={tasks.length} />

          {error && (
            <div className="alert error" role="alert">
              <span>{error}</span>
              <button className="btn small" onClick={reload}>Retry</button>
            </div>
          )}

          {loading && tasks.length === 0 && !error && (
            <div className="state"><div className="spinner" aria-label="Loading" /><p>Loading tasks…</p></div>
          )}

          {!loading && !error && tasks.length === 0 && (
            <div className="state">
              <h3>{hasFilters ? 'No tasks match your filters' : 'No tasks yet'}</h3>
              <p>{hasFilters ? 'Try a different search or clear the filters.' : 'Add your first task to start tracking work.'}</p>
              {!hasFilters && <button className="btn primary" onClick={() => setModal({ task: null })}>+ Add task</button>}
            </div>
          )}

          {tasks.length > 0 && (
            <div className={loading ? 'refreshing' : ''}>
              <TaskTable
                tasks={tasks}
                busyId={busyId}
                onEdit={(task) => setModal({ task })}
                onDelete={setDeleteTarget}
                onStatusChange={changeStatus}
              />
            </div>
          )}
        </main>
      </div>

      {modal && <TaskModal task={modal.task} onClose={() => setModal(null)} onSubmit={saveTask} />}
      {deleteTarget && <ConfirmDialog task={deleteTarget} onCancel={() => setDeleteTarget(null)} onConfirm={confirmDelete} />}
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
