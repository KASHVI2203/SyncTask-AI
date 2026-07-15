const bcrypt = require('bcryptjs');
const User = require('../models/User');
const {
  issueAccessToken,
  issueRefreshToken,
  verifyRefreshToken,
  hashToken,
  compareToken,
} = require('../services/token.service');

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const accessToken = issueAccessToken(user);
  const refreshToken = issueRefreshToken(user);
  user.refreshTokenHash = await hashToken(refreshToken);
  await user.save();

  res.json({
    accessToken,
    refreshToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, workspaceId: user.workspaceId },
  });
}

async function refresh(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' });

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  const user = await User.findById(payload.sub);
  if (!user || !(await compareToken(refreshToken, user.refreshTokenHash))) {
    return res.status(401).json({ error: 'Refresh token not recognized' });
  }

  const accessToken = issueAccessToken(user);
  const newRefreshToken = issueRefreshToken(user);
  user.refreshTokenHash = await hashToken(newRefreshToken);
  await user.save();

  res.json({ accessToken, refreshToken: newRefreshToken });
}

async function logout(req, res) {
  await User.findByIdAndUpdate(req.user.id, { refreshTokenHash: null });
  res.status(204).send();
}

module.exports = { login, refresh, logout };
