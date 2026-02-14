const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { updateProfile, changePassword } = require('../controllers/authController');

// جميع مسارات المستخدمين محمية
router.use(protect);

// تحديث الملف الشخصي
router.put('/profile', updateProfile);

// تغيير كلمة المرور
router.put('/password', changePassword);

module.exports = router;