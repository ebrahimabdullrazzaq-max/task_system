import { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log('🔵 إرسال طلب تسجيل:', { name, email, password });
      
      const response = await api.post('/auth/register', { 
        name, 
        email, 
        password 
      });
      
      console.log('🟢 استجابة ناجحة:', response.data);
      
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        setUser(response.data.data);
        return response.data;
      }
    } catch (error) {
      console.error('🔴 فشل الطلب:', error.response?.data || error.message);
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        setUser(response.data.data);
        return response.data;
      }
    } catch (error) {
      console.error('خطأ في تسجيل الدخول:', error.response?.data || error.message);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};