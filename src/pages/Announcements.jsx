import { useState, useEffect } from "react";
import { addNotification } from "../utils/notifications";

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [viewingAnnouncement, setViewingAnnouncement] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'General',
    targetClass: 'All',
    date: new Date().toISOString().split('T')[0]
  });

  // Check if user has admin role
  const isAdmin = currentUser && ['Director', 'Principal', 'Head Master'].includes(currentUser.role);

  const types = ['General', 'Urgent', 'Holiday', 'Exam', 'Event'];
  const classes = ['All', '1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', 
                   '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('announcements')) || [];
    setAnnouncements(saved);
    
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingAnnouncement) {
      const updated = announcements.map(a => 
        a.id === editingAnnouncement.id ? { ...form, id: a.id } : a
      );
      setAnnouncements(updated);
      localStorage.setItem('announcements', JSON.stringify(updated));
    } else {
      const newAnnouncement = { ...form, id: Date.now() };
      const updated = [newAnnouncement, ...announcements];
      setAnnouncements(updated);
      localStorage.setItem('announcements', JSON.stringify(updated));
      
      // Add notification
      addNotification(
        'announcement',
        'New Announcement',
        `${form.title} - ${form.targetClass}`
      );
    }
    
    setForm({ title: '', message: '', type: 'General', targetClass: 'All', date: new Date().toISOString().split('T')[0] });
    setShowForm(false);
    setEditingAnnouncement(null);
  };

  const handleEdit = (announcement) => {
    setForm(announcement);
    setEditingAnnouncement(announcement);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this announcement?')) {
      const updated = announcements.filter(a => a.id !== id);
      setAnnouncements(updated);
      localStorage.setItem('announcements', JSON.stringify(updated));
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      'General': '#06385A',
      'Urgent': '#dc3545',
      'Holiday': '#28a745',
      'Exam': '#ffc107',
      'Event': '#17a2b8'
    };
    return colors[type] || '#06385A';
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Announcements & Notices</h2>
        {isAdmin && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            + New Announcement
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows="4"
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {types.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Target Class</label>
                <select value={form.targetClass} onChange={(e) => setForm({ ...form, targetClass: e.target.value })}>
                  {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingAnnouncement ? 'Update' : 'Post'} Announcement</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingAnnouncement(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: 15 }}>
        {announcements.map(announcement => (
          <div key={announcement.id} className="card" style={{ borderLeft: `4px solid ${getTypeColor(announcement.type)}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: getTypeColor(announcement.type),
                    color: 'white'
                  }}>
                    {announcement.type}
                  </span>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    {new Date(announcement.date).toLocaleDateString()}
                  </span>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    • {announcement.targetClass}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 10px 0', color: '#06385A' }}>{announcement.title}</h3>
                <p style={{ margin: 0, color: '#666', lineHeight: 1.6 }}>{announcement.message}</p>
              </div>
              <div>
                <button onClick={() => setViewingAnnouncement(announcement)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                {isAdmin && (
                  <>
                    <button onClick={() => handleEdit(announcement)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                    <button onClick={() => handleDelete(announcement.id)} className="btn-delete">Delete</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {viewingAnnouncement && (
        <div className="modal-overlay" onClick={() => setViewingAnnouncement(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{viewingAnnouncement.title}</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>Type:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: getTypeColor(viewingAnnouncement.type),
                color: 'white'
              }}>{viewingAnnouncement.type}</span></p>
              <p><strong>Target Class:</strong> {viewingAnnouncement.targetClass}</p>
              <p><strong>Date:</strong> {new Date(viewingAnnouncement.date).toLocaleDateString()}</p>
              <p><strong>Message:</strong></p>
              <p style={{ padding: 15, background: '#f8f9fa', borderRadius: 8, lineHeight: 1.6 }}>{viewingAnnouncement.message}</p>
            </div>
            <button onClick={() => setViewingAnnouncement(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
