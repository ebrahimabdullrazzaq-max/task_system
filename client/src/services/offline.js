// حفظ المهام محلياً عند فقدان الاتصال
export const saveTasksOffline = (tasks) => {
  localStorage.setItem('offlineTasks', JSON.stringify(tasks));
};

export const getTasksOffline = () => {
  const tasks = localStorage.getItem('offlineTasks');
  return tasks ? JSON.parse(tasks) : [];
};

// مزامنة المهام عند عودة الاتصال
export const syncOfflineTasks = async (api) => {
  const offlineTasks = getTasksOffline();
  
  for (const task of offlineTasks) {
    try {
      await api.post('/tasks', task);
    } catch (error) {
      console.error('فشل في مزامنة مهمة:', error);
    }
  }
  
  localStorage.removeItem('offlineTasks');
};