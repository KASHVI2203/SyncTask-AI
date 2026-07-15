const express = require('express');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/members', async (req, res) => {
  const members = await User.find({ workspaceId: req.user.workspaceId }).select('name email role');
  res.json(members);
});

module.exports = router;
