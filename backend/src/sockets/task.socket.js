const Task = require('../models/Task');
const {
  isValidTransition,
  isValidHandoffToQA,
  resolveTeamForStatus,
} = require('../services/taskStateMachine');

function registerTaskHandlers(io, socket, room) {
  const { user } = socket;

  socket.on('task:create', async (payload, ack) => {
    try {
      const task = await Task.create({
        workspaceId: user.workspaceId,
        title: payload.title,
        description: payload.description || '',
        team: 'dev',
        status: 'New',
        assigneeId: payload.assigneeId || null,
        createdBy: user.id,
        history: [{ status: 'New', changedBy: user.id }],
        subtasks: (payload.subtasks || []).map((title) => ({ title, done: false })),
      });

      io.to(room).emit('task:created', task);
      ack?.({ ok: true, task });
    } catch (err) {
      ack?.({ ok: false, error: err.message });
    }
  });

  socket.on('task:update_status', async ({ taskId, newStatus }, ack) => {
    try {
      const task = await Task.findOne({ _id: taskId, workspaceId: user.workspaceId });
      if (!task) return ack?.({ ok: false, error: 'Task not found' });

      const isHandoff = newStatus === 'QA In Progress' && isValidHandoffToQA(task.status, user.role);
      const isNormalTransition = isValidTransition(task.status, newStatus, user.role);

      if (!isHandoff && !isNormalTransition) {
        return ack?.({ ok: false, error: `Transition ${task.status} -> ${newStatus} not allowed for role ${user.role}` });
      }

      task.status = newStatus;
      task.team = resolveTeamForStatus(newStatus);
      task.history.push({ status: newStatus, changedBy: user.id });
      await task.save();

      io.to(room).emit('task:updated', task);
      ack?.({ ok: true, task });
    } catch (err) {
      ack?.({ ok: false, error: err.message });
    }
  });

  socket.on('task:assign', async ({ taskId, assigneeId }, ack) => {
    try {
      const task = await Task.findOneAndUpdate(
        { _id: taskId, workspaceId: user.workspaceId },
        { assigneeId },
        { new: true }
      );
      if (!task) return ack?.({ ok: false, error: 'Task not found' });

      io.to(room).emit('task:updated', task);
      ack?.({ ok: true, task });
    } catch (err) {
      ack?.({ ok: false, error: err.message });
    }
  });

  socket.on('task:subtask_toggle', async ({ taskId, subtaskId, done }, ack) => {
    try {
      const task = await Task.findOne({ _id: taskId, workspaceId: user.workspaceId });
      if (!task) return ack?.({ ok: false, error: 'Task not found' });

      const subtask = task.subtasks.id(subtaskId);
      if (!subtask) return ack?.({ ok: false, error: 'Subtask not found' });

      subtask.done = done;
      await task.save();

      io.to(room).emit('task:updated', task);
      ack?.({ ok: true, task });
    } catch (err) {
      ack?.({ ok: false, error: err.message });
    }
  });
}

module.exports = registerTaskHandlers;
