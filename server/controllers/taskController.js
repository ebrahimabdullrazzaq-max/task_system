const Task = require('../models/Task');
const mongoose = require('mongoose');

// @desc    إنشاء مهمة جديدة
// @route   POST /api/tasks
const createTask = async (req, res) => {
  try {
    req.body.user = req.user.id;
    const task = await Task.create(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    جلب كل مهام المستخدم
// @route   GET /api/tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort('-createdAt');
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    جلب مهمة واحدة
// @route   GET /api/tasks/:id
const getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'المهمة غير موجودة' });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    تحديث مهمة
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'المهمة غير موجودة' });
    }

    if (req.body.status === 'completed' && task.status !== 'completed') {
      req.body.completedAt = Date.now();
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    حذف مهمة
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'المهمة غير موجودة' });
    }
    res.json({ success: true, message: 'تم حذف المهمة بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ @desc    الحصول على إحصائيات المهام
// ✅ @route   GET /api/tasks/stats
const getTaskStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // إحصائيات عامة
    const total = await Task.countDocuments({ user: userId });
    const completed = await Task.countDocuments({ user: userId, status: 'completed' });
    const pending = await Task.countDocuments({ user: userId, status: 'pending' });
    const inProgress = await Task.countDocuments({ user: userId, status: 'in-progress' });
    
    // إحصائيات حسب التصنيف
    const byCategory = await Task.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    // إحصائيات حسب الأولوية
    const byPriority = await Task.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    // تحويل البيانات لشكل مناسب
    const categoryStats = {};
    byCategory.forEach(item => { categoryStats[item._id] = item.count; });
    
    const priorityStats = {};
    byPriority.forEach(item => { priorityStats[item._id] = item.count; });
    
    res.json({
      success: true,
      data: {
        total,
        completed,
        pending,
        inProgress,
        byCategory: categoryStats,
        byPriority: priorityStats
      }
    });
  } catch (error) {
    console.error('خطأ في الإحصائيات:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    تصدير المهام (CSV أو PDF)
// @route   GET /api/tasks/export/:format
const exportTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    
    if (req.params.format === 'csv') {
      // تصدير CSV
      let csv = 'العنوان,الوصف,التصنيف,الأولوية,الحالة,تاريخ الإنشاء\n';
      
      tasks.forEach(task => {
        csv += `"${task.title}","${task.description || ''}","${task.category}","${task.priority}","${task.status}","${task.createdAt}"\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=tasks.csv');
      res.send(csv);
    } 
    else if (req.params.format === 'pdf') {
      // تصدير PDF (نحتاج مكتبة إضافية)
      // يمكنك استخدام pdfkit أو jsPDF في Frontend بدلاً من ذلك
      res.status(501).json({ message: 'PDF export coming soon' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    إنشاء نسخة احتياطية
// @route   GET /api/tasks/backup
const backupTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    
    res.json({
      success: true,
      data: {
        user: req.user.id,
        exportDate: new Date(),
        tasks: tasks
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    استيراد نسخة احتياطية
// @route   POST /api/tasks/restore
const restoreTasks = async (req, res) => {
  try {
    const { tasks } = req.body;
    
    // حذف المهام الحالية
    await Task.deleteMany({ user: req.user.id });
    
    // إضافة المهام الجديدة
    const newTasks = await Task.insertMany(
      tasks.map(task => ({
        ...task,
        user: req.user.id,
        _id: undefined // لتجنب duplicate key error
      }))
    );
    
    res.json({
      success: true,
      message: 'تم استعادة النسخة الاحتياطية بنجاح',
      count: newTasks.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    تحديث الملف الشخصي
// @route   PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    // التحقق من عدم تكرار البريد الإلكتروني
    if (email !== req.user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ 
          success: false, 
          message: 'البريد الإلكتروني مستخدم بالفعل' 
        });
      }
    }
    
    // تحديث المستخدم
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// @desc    تغيير كلمة المرور
// @route   PUT /api/users/password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // جلب المستخدم مع كلمة المرور
    const user = await User.findById(req.user.id).select('+password');
    
    // التحقق من كلمة المرور الحالية
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'كلمة المرور الحالية غير صحيحة' 
      });
    }
    
    // تحديث كلمة المرور
    user.password = newPassword;
    await user.save();
    
    res.json({
      success: true,
      message: 'تم تغيير كلمة المرور بنجاح'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// ✅ تصدير جميع الدوال
module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats , // ✅ تأكد من وجود هذا السطر
  exportTasks,    // ✅ أضف هذا
  backupTasks,    // ✅ أضف هذا
  restoreTasks  
};

