import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
// ✅ تأكد من عدم وجود import مكرر لـ recharts هنا

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    byCategory: {},
    byPriority: {}
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/tasks/stats');
      setStats(data.data);
    } catch (error) {
      console.error('خطأ في جلب الإحصائيات:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">جاري التحميل...</div>;

  // بيانات الرسم الدائري للحالات
  const statusData = {
    labels: ['مكتملة', 'قيد التنفيذ', 'معلقة'],
    datasets: [{
      data: [stats.completed, stats.inProgress, stats.pending],
      backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
      borderWidth: 0
    }]
  };

  // بيانات الرسم البياني للأولويات
  const priorityData = {
    labels: ['عالية', 'متوسطة', 'منخفضة'],
    datasets: [{
      label: 'عدد المهام',
      data: [
        stats.byPriority?.high || 0,
        stats.byPriority?.medium || 0,
        stats.byPriority?.low || 0
      ],
      backgroundColor: ['#F44336', '#FFC107', '#4CAF50']
    }]
  };

  return (
    <div className="dashboard-container">
      <h1>📊 لوحة التحكم</h1>
      <p>مرحباً {user?.name}، هذه إحصائيات مهامك</p>

      {/* بطاقات الإحصائيات */}
      <div className="stats-grid">
        <div className="stat-card total">
          <h3>إجمالي المهام</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="stat-card completed">
          <h3>مكتملة</h3>
          <p className="stat-number">{stats.completed}</p>
        </div>
        <div className="stat-card pending">
          <h3>معلقة</h3>
          <p className="stat-number">{stats.pending}</p>
        </div>
        <div className="stat-card progress">
          <h3>نسبة الإنجاز</h3>
          <p className="stat-number">
            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* الرسوم البيانية */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>توزيع المهام</h3>
          <Pie data={statusData} />
        </div>
        <div className="chart-card">
          <h3>المهام حسب الأولوية</h3>
          <Bar data={priorityData} />
        </div>
      </div>

      {/* نصائح وإنجازات */}
      <div className="achievements">
        <h3>🏆 إنجازاتك</h3>
        <div className="achievements-grid">
          {stats.total >= 10 && (
            <div className="achievement-badge">💪 أنجزت 10 مهام</div>
          )}
          {stats.completed >= 5 && (
            <div className="achievement-badge">⭐ 5 مهام مكتملة</div>
          )}
          {stats.total === 0 && (
            <div className="achievement-badge">🚀 ابدأ بإضافة مهامك الأولى</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;