const { STATUSES, PRIORITIES } = require('../models/Task');

// Remove control characters and HTML tags, then trim.
function clean(value) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

/**
 * Validates + sanitizes a task payload.
 * Only whitelisted fields are returned (prevents mass-assignment / operator injection).
 * Returns { data, errors } where errors is [{ field, message }].
 */
function validateTask(body) {
  const errors = [];
  const data = {};
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};

  // title (required)
  if (typeof input.title !== 'string' || !clean(input.title)) {
    errors.push({ field: 'title', message: 'Title is required' });
  } else {
    const title = clean(input.title);
    if (title.length > 100) errors.push({ field: 'title', message: 'Title must be 100 characters or fewer' });
    else data.title = title;
  }

  // description (optional)
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description !== 'string') {
      errors.push({ field: 'description', message: 'Description must be text' });
    } else {
      const description = clean(input.description);
      if (description.length > 500) errors.push({ field: 'description', message: 'Description must be 500 characters or fewer' });
      else data.description = description;
    }
  }

  // status (optional, enum)
  if (input.status !== undefined) {
    if (!STATUSES.includes(input.status)) {
      errors.push({ field: 'status', message: `Status must be one of: ${STATUSES.join(', ')}` });
    } else data.status = input.status;
  }

  // priority (optional, enum)
  if (input.priority !== undefined) {
    if (!PRIORITIES.includes(input.priority)) {
      errors.push({ field: 'priority', message: `Priority must be one of: ${PRIORITIES.join(', ')}` });
    } else data.priority = input.priority;
  }

  // dueDate (optional; empty string / null clears it)
  if (input.dueDate !== undefined) {
    if (input.dueDate === null || input.dueDate === '') {
      data.dueDate = null;
    } else if (typeof input.dueDate !== 'string' || Number.isNaN(Date.parse(input.dueDate))) {
      errors.push({ field: 'dueDate', message: 'Due date must be a valid date' });
    } else {
      data.dueDate = new Date(input.dueDate);
    }
  }

  return { data, errors };
}

module.exports = { validateTask };
