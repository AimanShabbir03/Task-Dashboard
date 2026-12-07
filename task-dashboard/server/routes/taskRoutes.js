const express = require('express');
const controller = require('../controllers/taskController');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.route('/').get(controller.getTasks).post(controller.createTask);

// Must be declared before "/:id" so "stats" is not treated as an id.
router.get('/stats', controller.getStats);

router
  .route('/:id')
  .get(validateObjectId, controller.getTask)
  .put(validateObjectId, controller.updateTask)
  .delete(validateObjectId, controller.deleteTask);

module.exports = router;
