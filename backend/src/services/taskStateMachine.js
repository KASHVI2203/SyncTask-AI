// Allowed status transitions, keyed by current status -> role allowed to move it -> next statuses.
const TRANSITIONS = {
  New: { dev: ['In Progress'] },
  'In Progress': { dev: ['On Hold', 'In Test'] },
  'On Hold': { dev: ['In Progress'] },
  'In Test': { dev: ['In Progress'] }, // dev can pull back before QA picks it up
  'QA In Progress': { qa: ['Ready for Prod', 'Blocker', 'Reopen'] },
  'Ready for Prod': {},
  Blocker: {},
  Reopen: {},
};

// Statuses owned by QA's queue vs Dev's board.
const QA_STATUSES = new Set(['QA In Progress', 'Ready for Prod', 'Blocker', 'Reopen']);

function isValidTransition(currentStatus, nextStatus, role) {
  const allowedForRole = TRANSITIONS[currentStatus]?.[role] || [];
  return allowedForRole.includes(nextStatus);
}

// Special case: Dev moving "In Test" -> assigns to QA, which flips team + status to "QA In Progress".
function isValidHandoffToQA(currentStatus, role) {
  return role === 'dev' && currentStatus === 'In Test';
}

// Special case: QA setting Blocker/Reopen routes the task back to Dev's board.
function resolveTeamForStatus(status) {
  return QA_STATUSES.has(status) && status !== 'Blocker' && status !== 'Reopen' ? 'qa' : 'dev';
}

module.exports = {
  TRANSITIONS,
  isValidTransition,
  isValidHandoffToQA,
  resolveTeamForStatus,
};
