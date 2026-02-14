import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('كلمة المرور غير متطابقة');
      return;
    }

    setLoading(true);

    try {
      console.log('📝 بيانات النموذج:', formData);
      
      const result = await register(
        formData.name, 
        formData.email, 
        formData.password
      );
      
      console.log('✅ نتيجة التسجيل:', result);
      toast.success('تم التسجيل بنجاح');
      navigate('/tasks');
    } catch (error) {
      console.error('❌ خطأ:', error);
      const errorMessage = error.response?.data?.message || 'حدث خطأ في التسجيل';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>إنشاء حساب جديد</h2>
        
        <div className="form-group">
          <label>الاسم الكامل</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="أدخل اسمك"
          />
        </div>

        <div className="form-group">
          <label>البريد الإلكتروني</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="example@email.com"
          />
        </div>

        <div className="form-group">
          <label>كلمة المرور</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="6"
            placeholder="******"
          />
        </div>

        <div className="form-group">
          <label>تأكيد كلمة المرور</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            minLength="6"
            placeholder="******"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'جاري إنشاء الحساب...' : 'تسجيل'}
        </button>

        <p className="auth-link">
          لديك حساب بالفعل؟ <Link to="/login">تسجيل الدخول</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;