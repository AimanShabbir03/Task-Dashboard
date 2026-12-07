const Task = require('../models/Task');
const { STATUSES, PRIORITIES } = Task;
const AppError = require('../utils/AppError');
const { validateTask } = require('../utils/validateTask');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tasks?search=&status=&priority=
exports.getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const filter = {};

  if (search !== undefined) {
    if (typeof search !== 'string') throw new AppError('Invalid search value', 400);
    if (search.trim()) filter.title = { $regex: escapeRegex(search.trim().slice(0, 100)), $options: 'i' };
  }
  if (status !== undefined && status !== '') {
    if (!STATUSES.includes(status)) throw new AppError('Invalid status filter', 400);
    filter.status = status;
  }
  if (priority !== undefined && priority !== '') {
    if (!PRIORITIES.includes(priority)) throw new AppError('Invalid priority filter', 400);
    filter.priority = priority;
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: tasks.length, data: tasks });
});

// GET /api/tasks/stats
exports.getStats = asyncHandler(async (req, res) => {
  const rows = await Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const by = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const stats = {
    total: rows.reduce((sum, r) => sum + r.count, 0),
    pending: by['Pending'] || 0,
    inProgress: by['In Progress'] || 0,
    completed: by['Completed'] || 0,
  };
  res.json({ success: true, data: stats });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: task });
});

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const { data, errors } = validateTask(req.body);
  if (errors.length) throw new AppError('Validation failed', 400, errors);
  const task = await Task.create(data);
  res.status(201).json({ success: true, message: 'Task created', data: task });
});

// PUT /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const { data, errors } = validateTask(req.body);
  if (errors.length) throw new AppError('Validation failed', 400, errors);
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, message: 'Task updated', data: task });
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, message: 'Task deleted', data: { _id: task._id } });
});
