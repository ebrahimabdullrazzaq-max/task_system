import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'شخصي',
    priority: 'medium',
    dueDate: ''
  });
  
  const { user } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data);
    } catch (error) {
      toast.error('فشل في جلب المهام');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tasks', formData);
      setTasks([data.data, ...tasks]);
      setFormData({ 
        title: '', 
        description: '', 
        category: 'شخصي', 
        priority: 'medium',
        dueDate: '' 
      });
      toast.success('تم إضافة المهمة بنجاح');
    } catch (error) {
      toast.error('فشل في إضافة المهمة');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكد من حذف المهمة؟')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(task => task._id !== id));
      toast.success('تم حذف المهمة');
    } catch (error) {
      toast.error('فشل في حذف المهمة');
    }
  };

  const toggleStatus = async (task) => {
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const { data } = await api.put(`/tasks/${task._id}`, {
        status: newStatus
      });
      setTasks(tasks.map(t => t._id === task._id ? data.data : t));
      toast.success('تم تحديث المهمة');
    } catch (error) {
      toast.error('فشل في تحديث المهمة');
    }
  };

  // فلترة المهام حسب البحث والتصنيفات
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  if (loading) {
    return <div className="loading">جاري التحميل...</div>;
  }

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <h1>مرحباً {user?.name} 👋</h1>
        <p>هذه قائمة مهامك</p>
      </div>

      {/* قسم البحث والفلاتر */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="🔍 بحث في المهام..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <div className="filter-group">
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">كل التصنيفات</option>
            <option value="شخصي">شخصي</option>
            <option value="عمل">عمل</option>
            <option value="دراسة">دراسة</option>
            <option value="أخرى">أخرى</option>
          </select>

          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="all">كل الأولويات</option>
            <option value="high">عالية</option>
            <option value="medium">متوسطة</option>
            <option value="low">منخفضة</option>
          </select>

          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">كل الحالات</option>
            <option value="pending">معلقة</option>
            <option value="in-progress">قيد التنفيذ</option>
            <option value="completed">مكتملة</option>
          </select>
        </div>
      </div>

      {/* نموذج إضافة مهمة */}
      <form onSubmit={handleSubmit} className="task-form">
        <input
          type="text"
          placeholder="عنوان المهمة"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          required
        />
        
        <textarea
          placeholder="وصف المهمة"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
        />
        
        <div className="form-row">
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            <option value="شخصي">شخصي</option>
            <option value="عمل">عمل</option>
            <option value="دراسة">دراسة</option>
            <option value="أخرى">أخرى</option>
          </select>

          <select
            value={formData.priority}
            onChange={(e) => setFormData({...formData, priority: e.target.value})}
          >
            <option value="low">منخفضة</option>
            <option value="medium">متوسطة</option>
            <option value="high">عالية</option>
          </select>

          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
          />
        </div>

        <button type="submit">➕ إضافة مهمة</button>
      </form>

      {/* قائمة المهام */}
      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <p className="no-tasks">لا توجد مهام تطابق بحثك</p>
        ) : (
          filteredTasks.map(task => (
            <div key={task._id} className={`task-card priority-${task.priority}`}>
              <div className="task-header">
                <h3 style={{ textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>
                  {task.title}
                </h3>
                <span className={`priority-badge ${task.priority}`}>
                  {task.priority === 'high' ? 'عالية' : task.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                </span>
              </div>
              
              <p className="task-description">{task.description}</p>
              
              <div className="task-meta">
                <span className="category">🏷️ {task.category}</span>
                {task.dueDate && (
                  <span className="due-date">📅 {new Date(task.dueDate).toLocaleDateString('ar-EG')}</span>
                )}
              </div>
              
              <div className="task-footer">
                <span className={`status ${task.status}`}>
                  {task.status === 'completed' ? '✔ مكتملة' : 
                   task.status === 'in-progress' ? '⏳ قيد التنفيذ' : '⏰ معلقة'}
                </span>
                
                <div className="task-actions">
                  <button 
                    onClick={() => toggleStatus(task)}
                    className="toggle-btn"
                  >
                    {task.status === 'completed' ? 'إعادة' : 'إكمال'}
                  </button>
                  <button 
                    onClick={() => handleDelete(task._id)}
                    className="delete-btn"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;