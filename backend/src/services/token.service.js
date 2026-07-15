const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const {
  jwtAccessSecret,
  jwtRefreshSecret,
  jwtAccessExpiresIn,
  jwtRefreshExpiresIn,
} = require('../config/env');

function issueAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, workspaceId: user.workspaceId.toString() },
    jwtAccessSecret,
    { expiresIn: jwtAccessExpiresIn }
  );
}

function issueRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString() }, jwtRefreshSecret, { expiresIn: jwtRefreshExpiresIn });
}

function verifyAccessToken(token) {
  return jwt.verify(token, jwtAccessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, jwtRefreshSecret);
}

async function hashToken(token) {
  return bcrypt.hash(token, 10);
}

async function compareToken(token, hash) {
  if (!hash) return false;
  return bcrypt.compare(token, hash);
}

module.exports = {
  issueAccessToken,
  issueRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  compareToken,
};
