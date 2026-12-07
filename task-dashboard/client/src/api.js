const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.status = status;
    this.details = details; // [{ field, message }]
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running on ' + BASE_URL);
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    throw new ApiError('The server sent an invalid response', res.status);
  }

  if (!res.ok || !payload || payload.success === false) {
    throw new ApiError(payload?.message || `Request failed (${res.status})`, res.status, payload?.details || []);
  }
  return payload;
}

export async function fetchTasks({ search = '', status = '', priority = '' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  const qs = params.toString();
  return (await request(`/tasks${qs ? `?${qs}` : ''}`)).data;
}

export async function fetchStats() {
  return (await request('/tasks/stats')).data;
}

export async function fetchTask(id) {
  return (await request(`/tasks/${id}`)).data;
}

export async function createTask(task) {
  return (await request('/tasks', { method: 'POST', body: JSON.stringify(task) })).data;
}

export async function updateTask(id, task) {
  return (await request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) })).data;
}

export async function deleteTask(id) {
  return (await request(`/tasks/${id}`, { method: 'DELETE' })).data;
}
