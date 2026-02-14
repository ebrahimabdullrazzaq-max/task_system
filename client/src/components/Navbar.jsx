import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          ✅ مدير المهام
        </Link>
        
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/tasks">المهام</Link>
              <Link to="/dashboard">الإحصائيات</Link>
              <Link to="/profile">الملف الشخصي</Link>
              <Link to="/settings">الإعدادات</Link>
              <span className="user-name">مرحباً {user.name}</span>
              <button onClick={handleLogout} className="logout-btn">
                تسجيل خروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login">دخول</Link>
              <Link to="/register">تسجيل</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;