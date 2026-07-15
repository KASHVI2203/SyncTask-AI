const Task = require('../models/Task');

// REST reads only — all writes go through sockets (see src/sockets/task.socket.js)
// so that every mutation flows through the single broadcast pipeline.

async function listTasks(req, res) {
  const tasks = await Task.find({ workspaceId: req.user.workspaceId }).sort({ updatedAt: -1 });
  res.json(tasks);
}

async function getTask(req, res) {
  const task = await Task.findOne({ _id: req.params.id, workspaceId: req.user.workspaceId });
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
}

module.exports = { listTasks, getTask };
