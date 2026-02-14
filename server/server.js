const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// 🔌 طباعة الرابط للتأكد
console.log('🔌 محاولة الاتصال بـ:', process.env.MONGO_URI);

// ✅ الاتصال بالقاعدة مع خيارات أمان وسرعة
mongoose.connect(process.env.MONGO_URI, {
  family: 4, // فرض استخدام IPv4 لتجنب مشاكل DNS
  serverSelectionTimeoutMS: 5000 // مهلة 5 ثواني
})
  .then(() => console.log('✅✅✅ قاعدة البيانات متصلة بنجاح!'))
  .catch(err => console.log('❌❌❌ فشل الاتصال:', err.message));

// استيراد المسارات
app.use('/api/auth', require('./routes/auth'));
 app.use('/api/tasks', require('./routes/tasks'));  
 app.use('/api/users', require('./routes/users'));  

app.get('/', (req, res) => {
  res.json({ message: '🚀 API يعمل بنجاح' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 الخادم يعمل على المنفذ ${PORT}`);
});
