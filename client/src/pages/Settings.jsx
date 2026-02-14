import { useState, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const response = await api.get(`/tasks/export/${format}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tasks.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success(`تم تصدير المهام بنجاح`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل في تصدير المهام');
    } finally {
      setExporting(false);
    }
  };

  const handleBackup = async () => {
    try {
      const { data } = await api.get('/tasks/backup');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('تم إنشاء النسخ الاحتياطي');
    } catch (error) {
      toast.error('فشل في إنشاء النسخ الاحتياطي');
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current.click();
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImporting(true);
    try {
      const fileContent = await file.text();
      const backupData = JSON.parse(fileContent);
      
      if (!backupData.data?.tasks) {
        throw new Error('ملف غير صالح');
      }

      await api.post('/tasks/restore', { tasks: backupData.data.tasks });
      
      toast.success('تم استعادة النسخة الاحتياطية بنجاح');
      // إعادة تحميل الصفحة بعد ثانية
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast.error(error.message || 'فشل في استعادة النسخة الاحتياطية');
    } finally {
      setImporting(false);
      event.target.value = ''; // إعادة تعيين input
    }
  };

  return (
    <div className="settings-container">
      <h1>⚙️ الإعدادات</h1>
      
      <div className="settings-grid">
        <div className="setting-card">
          <h3>📤 تصدير المهام</h3>
          <p>تصدير مهامك إلى ملف CSV أو PDF</p>
          <div className="button-group">
            <button 
              onClick={() => handleExport('csv')} 
              disabled={exporting}
              className="export-btn csv"
            >
              {exporting ? 'جاري...' : 'CSV'}
            </button>
            <button 
              onClick={() => handleExport('pdf')} 
              disabled={exporting}
              className="export-btn pdf"
            >
              {exporting ? 'جاري...' : 'PDF'}
            </button>
          </div>
        </div>

        <div className="setting-card">
          <h3>💾 النسخ الاحتياطي</h3>
          <p>إنشاء أو استعادة نسخة احتياطية من جميع مهامك</p>
          <div className="button-group" style={{ flexDirection: 'column' }}>
            <button onClick={handleBackup} className="backup-btn" style={{ width: '100%' }}>
              إنشاء نسخة احتياطية
            </button>
            <button 
              onClick={handleRestoreClick} 
              disabled={importing}
              className="restore-btn"
              style={{
                width: '100%',
                padding: '1rem',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                marginTop: '1rem'
              }}
            >
              {importing ? 'جاري الاستعادة...' : 'استعادة نسخة احتياطية'}
            </button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".json"
            style={{ display: 'none' }}
          />
        </div>
      </div>
    </div>
  );
};

export default Settings;