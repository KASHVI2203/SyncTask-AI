const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const historyEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    team: { type: String, enum: ['dev', 'qa'], required: true, default: 'dev' },
    status: {
      type: String,
      enum: ['New', 'In Progress', 'On Hold', 'In Test', 'QA In Progress', 'Ready for Prod', 'Blocker', 'Reopen'],
      required: true,
      default: 'New',
    },
    assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    history: [historyEntrySchema],
    subtasks: [subtaskSchema],
  },
  { timestamps: true }
);

taskSchema.index({ workspaceId: 1, status: 1 });
taskSchema.index({ workspaceId: 1, team: 1, status: 1 });

module.exports = mongoose.model('Task', taskSchema);
