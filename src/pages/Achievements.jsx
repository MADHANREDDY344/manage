import { useState, useEffect } from "react";
import { addNotification } from "../utils/notifications";

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [viewingAchievement, setViewingAchievement] = useState(null);
  const [form, setForm] = useState({
    studentName: '',
    className: '',
    achievementType: 'Academic',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    position: ''
  });

  const achievementTypes = ['Academic', 'Sports', 'Cultural', 'Competition', 'Leadership', 'Other'];
  const classes = ['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', 
                   '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('achievements')) || [];
    setAchievements(saved);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingAchievement) {
      const updated = achievements.map(a => 
        a.id === editingAchievement.id ? { ...form, id: a.id } : a
      );
      setAchievements(updated);
      localStorage.setItem('achievements', JSON.stringify(updated));
    } else {
      const newAchievement = { ...form, id: Date.now() };
      const updated = [...achievements, newAchievement];
      setAchievements(updated);
      localStorage.setItem('achievements', JSON.stringify(updated));
      
      // Add notification
      addNotification(
        'achievement',
        'New Achievement',
        `${form.studentName} - ${form.title}`
      );
    }
    
    setForm({ studentName: '', className: '', achievementType: 'Academic', title: '', description: '', date: new Date().toISOString().split('T')[0], position: '' });
    setShowForm(false);
    setEditingAchievement(null);
  };

  const handleEdit = (achievement) => {
    setForm(achievement);
    setEditingAchievement(achievement);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this achievement?')) {
      const updated = achievements.filter(a => a.id !== id);
      setAchievements(updated);
      localStorage.setItem('achievements', JSON.stringify(updated));
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      'Academic': '#06385A',
      'Sports': '#28a745',
      'Cultural': '#fd7e14',
      'Competition': '#dc3545',
      'Leadership': '#6f42c1',
      'Other': '#17a2b8'
    };
    return colors[type] || '#06385A';
  };

  const getTypeIcon = (type) => {
    const icons = {
      'Academic': '🎓',
      'Sports': '🏆',
      'Cultural': '🎭',
      'Competition': '🥇',
      'Leadership': '👑',
      'Other': '⭐'
    };
    return icons[type] || '⭐';
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Student Achievements</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Add Achievement</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Student Name</label>
                <input type="text" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Class</label>
                <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} required>
                  <option value="">Select Class</option>
                  {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Type</label>
                <select value={form.achievementType} onChange={(e) => setForm({ ...form, achievementType: e.target.value })}>
                  {achievementTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Position/Award</label>
                <input type="text" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="1st Place, Gold Medal, etc." required />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Title</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingAchievement ? 'Update' : 'Add'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingAchievement(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: 15 }}>
        {achievements.map(achievement => (
          <div key={achievement.id} className="card" style={{ borderLeft: `4px solid ${getTypeColor(achievement.achievementType)}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 24 }}>{getTypeIcon(achievement.achievementType)}</span>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: getTypeColor(achievement.achievementType),
                    color: 'white'
                  }}>
                    {achievement.achievementType}
                  </span>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    {new Date(achievement.date).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 5px 0', color: '#06385A' }}>{achievement.title}</h3>
                <p style={{ margin: '0 0 10px 0', fontSize: 14, color: '#666' }}>
                  <strong>{achievement.studentName}</strong> - {achievement.className} • {achievement.position}
                </p>
                <p style={{ margin: 0, color: '#666', lineHeight: 1.6 }}>{achievement.description}</p>
              </div>
              <div>
                <button onClick={() => setViewingAchievement(achievement)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                <button onClick={() => handleEdit(achievement)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                <button onClick={() => handleDelete(achievement.id)} className="btn-delete">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {viewingAchievement && (
        <div className="modal-overlay" onClick={() => setViewingAchievement(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{viewingAchievement.title}</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>Student:</strong> {viewingAchievement.studentName}</p>
              <p><strong>Class:</strong> {viewingAchievement.className}</p>
              <p><strong>Type:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: getTypeColor(viewingAchievement.achievementType),
                color: 'white'
              }}>{viewingAchievement.achievementType}</span></p>
              <p><strong>Position/Award:</strong> {viewingAchievement.position}</p>
              <p><strong>Date:</strong> {new Date(viewingAchievement.date).toLocaleDateString()}</p>
              <p><strong>Description:</strong> {viewingAchievement.description}</p>
            </div>
            <button onClick={() => setViewingAchievement(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gap: 15 }}>
        {achievements.map(achievement => (
          <div key={achievement.id} className="card" style={{ borderLeft: `4px solid ${getTypeColor(achievement.achievementType)}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 24 }}>{getTypeIcon(achievement.achievementType)}</span>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: getTypeColor(achievement.achievementType),
                    color: 'white'
                  }}>
                    {achievement.achievementType}
                  </span>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    {new Date(achievement.date).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 5px 0', color: '#06385A' }}>{achievement.title}</h3>
                <p style={{ margin: '0 0 10px 0', fontSize: 14, color: '#666' }}>
                  <strong>{achievement.studentName}</strong> - {achievement.className} • {achievement.position}
                </p>
                <p style={{ margin: 0, color: '#666', lineHeight: 1.6 }}>{achievement.description}</p>
              </div>
              <div>
                <button onClick={() => setViewingAchievement(achievement)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                <button onClick={() => handleEdit(achievement)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                <button onClick={() => handleDelete(achievement.id)} className="btn-delete">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {achievements.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#666' }}>
          <p style={{ fontSize: 18, margin: 0 }}>No achievements recorded yet</p>
          <p style={{ margin: '10px 0 0 0' }}>Click "Add Achievement" to celebrate student success!</p>
        </div>
      )}
    </div>
  );
}
