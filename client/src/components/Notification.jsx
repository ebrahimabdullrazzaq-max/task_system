import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Notification = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    checkDueTasks();
    const interval = setInterval(checkDueTasks, 60000);
    return () => clearInterval(interval);
  }, []);

  const checkDueTasks = async () => {
    try {
      const { data } = await api.get('/tasks/due-soon');
      if (data.data.length > 0) {
        data.data.forEach(task => {
          toast.custom((t) => (
            <div className={`notification-card priority-${task.priority}`}>
              <h4>⏰ مهمة قريبة</h4>
              <p>{task.title}</p>
              <small>تاريخ الاستحقاق: {new Date(task.dueDate).toLocaleDateString('ar-EG')}</small>
            </div>
          ), { duration: 5000 });
        });
        setNotifications(data.data);
      }
    } catch (error) {
      console.error('خطأ في جلب الإشعارات:', error);
    }
  };

  return null;
};

export default Notification;