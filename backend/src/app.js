const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const workspaceRoutes = require('./routes/workspace.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);
app.use('/workspace', workspaceRoutes);

app.use(errorHandler);

module.exports = app;
