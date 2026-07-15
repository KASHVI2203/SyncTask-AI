require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Workspace = require('../src/models/Workspace');
const Task = require('../src/models/Task');

const DEV_USERS = ['Dev1', 'Dev2', 'Dev3', 'Dev4'];
const QA_USERS = ['QA1', 'QA2'];
const DEFAULT_PASSWORD = 'password123';

async function seed() {
  await connectDB();

  await Promise.all([Workspace.deleteMany({}), User.deleteMany({}), Task.deleteMany({})]);

  const workspace = await Workspace.create({ name: 'SyncTask Demo Workspace', members: [] });

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const devUsers = await User.insertMany(
    DEV_USERS.map((name) => ({
      name,
      email: `${name.toLowerCase()}@synctask.demo`,
      passwordHash,
      role: 'dev',
      workspaceId: workspace._id,
    }))
  );

  const qaUsers = await User.insertMany(
    QA_USERS.map((name) => ({
      name,
      email: `${name.toLowerCase()}@synctask.demo`,
      passwordHash,
      role: 'qa',
      workspaceId: workspace._id,
    }))
  );

  workspace.members = [...devUsers, ...qaUsers].map((u) => u._id);
  await workspace.save();

  await Task.create({
    workspaceId: workspace._id,
    title: 'Fix login bug',
    description: 'Users get a 401 on password reset flow',
    team: 'dev',
    status: 'New',
    assigneeId: devUsers[0]._id,
    createdBy: devUsers[0]._id,
    history: [{ status: 'New', changedBy: devUsers[0]._id }],
    subtasks: [
      { title: 'Reproduce issue', done: false },
      { title: 'Add failing test', done: false },
      { title: 'Patch auth middleware', done: false },
      { title: 'Verify on staging', done: false },
    ],
  });

  console.log('Seed complete:');
  console.log(`  Workspace: ${workspace.name} (${workspace._id})`);
  console.log(`  Dev users: ${DEV_USERS.map((n) => `${n.toLowerCase()}@synctask.demo`).join(', ')}`);
  console.log(`  QA users:  ${QA_USERS.map((n) => `${n.toLowerCase()}@synctask.demo`).join(', ')}`);
  console.log(`  Password (all users): ${DEFAULT_PASSWORD}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
