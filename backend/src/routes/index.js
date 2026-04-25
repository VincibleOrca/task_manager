const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const taskCtrl = require('../controllers/taskController');
const projectCtrl = require('../controllers/projectController');
const userCtrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

// Auth
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', authenticate, authCtrl.me);

// Tasks
router.get('/tasks', authenticate, taskCtrl.getAll);
router.get('/tasks/stats', authenticate, authorize('admin', 'manager'), taskCtrl.stats);
router.get('/tasks/:id', authenticate, taskCtrl.getOne);
router.post('/tasks', authenticate, authorize('admin', 'manager'), taskCtrl.create);
router.put('/tasks/:id', authenticate, taskCtrl.update);
router.patch('/tasks/:id/complete', authenticate, taskCtrl.complete);
router.delete('/tasks/:id', authenticate, authorize('admin', 'manager'), taskCtrl.remove);

// Projects
router.get('/projects', authenticate, projectCtrl.getAll);
router.get('/projects/:id', authenticate, projectCtrl.getOne);
router.post('/projects', authenticate, authorize('admin', 'manager'), projectCtrl.create);
router.put('/projects/:id', authenticate, authorize('admin', 'manager'), projectCtrl.update);
router.delete('/projects/:id', authenticate, authorize('admin'), projectCtrl.remove);

// Users (admin only)
router.get('/users', authenticate, authorize('admin', 'manager'), userCtrl.getAll);
router.get('/users/:id', authenticate, userCtrl.getOne);
router.put('/users/:id', authenticate, authorize('admin'), userCtrl.update);
router.delete('/users/:id', authenticate, authorize('admin'), userCtrl.remove);

module.exports = router;
