const express = require('express');
const { listTasks, getTask } = require('../controllers/task.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', listTasks);
router.get('/:id', getTask);

module.exports = router;
