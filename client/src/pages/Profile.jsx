import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'password'
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.put('/users/profile', {
        name: formData.name,
        email: formData.email
      });
      toast.success('تم تحديث الملف الشخصي بنجاح');
      // تحديث بيانات المستخدم في الـ context
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'حدث خطأ في تحديث البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('كلمة المرور الجديدة غير متطابقة');
      return;
    }
    
    if (formData.newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    
    setLoading(true);
    
    try {
      await api.put('/users/password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      toast.success('تم تغيير كلمة المرور بنجاح');
      setFormData({ 
        ...formData, 
        currentPassword: '', 
        newPassword: '', 
        confirmPassword: '' 
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'حدث خطأ في تغيير كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('تم تسجيل الخروج بنجاح');
  };

  return (
    <div className="profile-page">
      {/* الهيدر مع الخلفية المتدرجة */}
      <div className="profile-cover">
        <div className="cover-content">
          <h1>الملف الشخصي</h1>
          <p>مرحباً بعودتك، {user?.name}</p>
        </div>
      </div>

      <div className="profile-container">
        {/* بطاقة الملف الشخصي */}
        <div className="profile-card glass-effect">
          {/* الصورة الرمزية والاسم */}
          <div className="profile-header">
            <div className="avatar-wrapper">
              <div className="profile-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="avatar-badge">
                <span className="badge-icon">✓</span>
              </div>
            </div>
            <div className="profile-info">
              <h2>{user?.name}</h2>
              <p className="profile-email">{user?.email}</p>
              <p className="profile-join-date">
                عضو منذ {new Date(user?.createdAt || Date.now()).toLocaleDateString('ar-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>

          {/* إحصائيات سريعة */}
          <div className="profile-stats">
            <div className="stat-box">
              <span className="stat-number">12</span>
              <span className="stat-label">إجمالي المهام</span>
            </div>
            <div className="stat-box">
              <span className="stat-number">8</span>
              <span className="stat-label">مهام مكتملة</span>
            </div>
            <div className="stat-box">
              <span className="stat-number">67%</span>
              <span className="stat-label">نسبة الإنجاز</span>
            </div>
          </div>

          {/* علامات التبويب */}
          <div className="profile-tabs">
            <button 
              className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <span className="tab-icon">👤</span>
              البيانات الشخصية
            </button>
            <button 
              className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              <span className="tab-icon">🔒</span>
              تغيير كلمة المرور
            </button>
          </div>

          {/* محتوى التبويبات */}
          <div className="tab-content">
            {/* تبويب البيانات الشخصية */}
            {activeTab === 'profile' && (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-group">
                  <label>
                    <span className="label-icon">👤</span>
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="أدخل اسمك الكامل"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <span className="label-icon">📧</span>
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="example@email.com"
                    className="form-input"
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="submit-btn"
                  >
                    {loading ? (
                      <>
                        <span className="spinner-small"></span>
                        جاري التحديث...
                      </>
                    ) : (
                      <>
                        <span className="btn-icon">✓</span>
                        تحديث البيانات
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* تبويب تغيير كلمة المرور */}
            {activeTab === 'password' && (
              <form onSubmit={handleChangePassword} className="profile-form">
                <div className="form-group">
                  <label>
                    <span className="label-icon">🔑</span>
                    كلمة المرور الحالية
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    required
                    placeholder="أدخل كلمة المرور الحالية"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <span className="label-icon">🆕</span>
                    كلمة المرور الجديدة
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    required
                    minLength="6"
                    placeholder="6 أحرف على الأقل"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <span className="label-icon">✓</span>
                    تأكيد كلمة المرور
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength="6"
                    placeholder="أعد إدخال كلمة المرور"
                    className="form-input"
                  />
                </div>

                <div className="password-requirements">
                  <p>متطلبات كلمة المرور:</p>
                  <ul>
                    <li className={formData.newPassword.length >= 6 ? 'met' : ''}>
                      {formData.newPassword.length >= 6 ? '✓' : '○'} 6 أحرف على الأقل
                    </li>
                    <li className={formData.newPassword === formData.confirmPassword && formData.newPassword ? 'met' : ''}>
                      {formData.newPassword === formData.confirmPassword && formData.newPassword ? '✓' : '○'} تطابق كلمة المرور
                    </li>
                  </ul>
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="submit-btn password-btn"
                  >
                    {loading ? (
                      <>
                        <span className="spinner-small"></span>
                        جاري التغيير...
                      </>
                    ) : (
                      <>
                        <span className="btn-icon">🔒</span>
                        تغيير كلمة المرور
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* زر تسجيل الخروج */}
          <div className="profile-footer">
            <button onClick={handleLogout} className="logout-btn">
              <span className="btn-icon">🚪</span>
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;