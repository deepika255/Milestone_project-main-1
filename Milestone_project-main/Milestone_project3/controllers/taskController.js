import mongoose from 'mongoose';
import { Task } from '../models/taskModel.js';

const statuses = ['Pending', 'In Progress', 'Completed'];
const priorities = ['Low', 'Medium', 'High'];

function validateTaskFields(body, { creating = false } = {}) {
  const errors = [];

  if (creating && (typeof body.title !== 'string' || !body.title.trim())) {
    errors.push('A non-empty title is required.');
  }
  if ('title' in body && (typeof body.title !== 'string' || !body.title.trim())) {
    errors.push('Title must be a non-empty string.');
  }
  if ('status' in body && !statuses.includes(body.status)) {
    errors.push(`Status must be one of: ${statuses.join(', ')}.`);
  }
  if ('priority' in body && !priorities.includes(body.priority)) {
    errors.push(`Priority must be one of: ${priorities.join(', ')}.`);
  }
  if ('description' in body && typeof body.description !== 'string') {
    errors.push('Description must be a string.');
  }
  if ('dueDate' in body && body.dueDate !== null && body.dueDate !== '') {
    if (Number.isNaN(Date.parse(body.dueDate))) errors.push('Due date must be a valid date.');
  }

  return errors;
}

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

// POST /api/tasks - create a task.
export async function createTask(req, res, next) {
  const errors = validateTaskFields(req.body, { creating: true });
  if (errors.length) return res.status(400).json({ message: 'Validation failed.', errors });

  try {
    const task = await Task.create(req.body);
    return res.status(201).json({ message: 'Task created successfully.', data: task });
  } catch (error) {
    return next(error);
  }
}

// GET /api/tasks - list, filter, search and sort tasks.
export async function getTasks(req, res, next) {
  try {
    const { status, priority, search, sort = 'latest' } = req.query;
    const filter = {};

    if (status) {
      if (!statuses.includes(status)) {
        return res.status(400).json({ message: `Status must be one of: ${statuses.join(', ')}.` });
      }
      filter.status = status;
    }
    if (priority) {
      if (!priorities.includes(priority)) {
        return res.status(400).json({ message: `Priority must be one of: ${priorities.join(', ')}.` });
      }
      filter.priority = priority;
    }
    if (search) filter.title = { $regex: search, $options: 'i' };

    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      dueDate: { dueDate: 1, createdAt: -1 }
    };
    if (!sortOptions[sort]) {
      return res.status(400).json({ message: 'Sort must be latest, oldest, or dueDate.' });
    }

    const tasks = await Task.find(filter).sort(sortOptions[sort]);
    return res.status(200).json({ count: tasks.length, data: tasks });
  } catch (error) {
    return next(error);
  }
}

// GET /api/tasks/stats - return task counts.
export async function getTaskStats(req, res, next) {
  try {
    const [total, grouped] = await Promise.all([
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    const counts = Object.fromEntries(grouped.map(({ _id, count }) => [_id, count]));

    return res.status(200).json({
      data: {
        total,
        pending: counts.Pending ?? 0,
        inProgress: counts['In Progress'] ?? 0,
        completed: counts.Completed ?? 0
      }
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/tasks/:id - fetch one task.
export async function getTaskById(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });

  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.status(200).json({ data: task });
  } catch (error) {
    return next(error);
  }
}

// PATCH /api/tasks/:id - update only the supplied fields.
export async function updateTask(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
  const errors = validateTaskFields(req.body);
  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
  const hasAllowedField = allowedFields.some((field) => field in req.body);

  if (errors.length) return res.status(400).json({ message: 'Validation failed.', errors });
  if (!hasAllowedField) return res.status(400).json({ message: 'Provide at least one task field to update.' });

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.status(200).json({ message: 'Task updated successfully.', data: task });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/tasks/:id - remove one task.
export async function deleteTask(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });

  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.status(200).json({ message: 'Task deleted successfully.', data: task });
  } catch (error) {
    return next(error);
  }
}
