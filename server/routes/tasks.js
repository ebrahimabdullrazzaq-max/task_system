const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats,  // ✅ تأكد من استيراد الدالة
  exportTasks,    // ✅ أضف هذا
  backupTasks,    // ✅ أضف هذا
  restoreTasks,    // ✅ أضف هذا
} = require('../controllers/taskController');

// جميع مسارات المهام محمية
router.use(protect);

// ✅ مسار الإحصائيات (يجب وضعه قبل route العام)
router.get('/stats', getTaskStats);

// مسارات الإعدادات
router.get('/export/:format', exportTasks);
router.get('/backup', backupTasks);
router.post('/restore', restoreTasks);

router.route('/')
  .get(getTasks)
  .post(createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;