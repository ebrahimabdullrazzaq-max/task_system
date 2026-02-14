const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // التحقق من وجود التوكن في الهيدر
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // إذا لم يوجد توكن
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'غير مصرح بالدخول. يرجى تسجيل الدخول' 
    });
  }

  try {
    // التحقق من صحة التوكن
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // إضافة المستخدم للطلب (بدون كلمة المرور)
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'المستخدم غير موجود' 
      });
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'التوكن غير صالح أو منتهي الصلاحية' 
    });
  }
};

module.exports = { protect };