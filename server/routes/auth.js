const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

// ✅ مسار اختباري - أضفه في أي مكان
router.get('/test', (req, res) => {
  res.json({ message: '✅ مسار auth يعمل بشكل صحيح' });
});

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;