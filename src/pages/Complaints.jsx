import { useState, useEffect } from "react";

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [viewingComplaint, setViewingComplaint] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    name: '',
    type: 'Student',
    category: 'Academic',
    subject: '',
    description: '',
    priority: 'Medium',
    status: 'Open'
  });

  // Check if user has admin role
  const isAdmin = currentUser && ['Director', 'Principal', 'Head Master'].includes(currentUser.role);

  const categories = ['Academic', 'Discipline', 'Infrastructure', 'Transport', 'Canteen', 'Other'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('complaints')) || [];
    setComplaints(saved);
    
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingComplaint) {
      const updated = complaints.map(c => 
        c.id === editingComplaint.id ? { ...form, id: c.id, submittedDate: c.submittedDate } : c
      );
      setComplaints(updated);
      localStorage.setItem('complaints', JSON.stringify(updated));
    } else {
      const newComplaint = { ...form, id: Date.now(), submittedDate: new Date().toISOString().split('T')[0] };
      const updated = [...complaints, newComplaint];
      setComplaints(updated);
      localStorage.setItem('complaints', JSON.stringify(updated));
    }
    
    setForm({ name: '', type: 'Student', category: 'Academic', subject: '', description: '', priority: 'Medium', status: 'Open' });
    setShowForm(false);
    setEditingComplaint(null);
  };

  const handleEdit = (complaint) => {
    setForm(complaint);
    setEditingComplaint(complaint);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this complaint?')) {
      const updated = complaints.filter(c => c.id !== id);
      setComplaints(updated);
      localStorage.setItem('complaints', JSON.stringify(updated));
    }
  };

  const updateStatus = (id, status) => {
    const updated = complaints.map(c => c.id === id ? { ...c, status } : c);
    setComplaints(updated);
    localStorage.setItem('complaints', JSON.stringify(updated));
  };

  const getPriorityColor = (priority) => {
    const colors = { 'Low': '#28a745', 'Medium': '#ffc107', 'High': '#fd7e14', 'Urgent': '#dc3545' };
    return colors[priority];
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Complaints & Feedback</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Submit Complaint</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="Student">Student</option>
                  <option value="Parent">Parent</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="4" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingComplaint ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingComplaint(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Category</th>
              <th>Subject</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map(complaint => (
              <tr key={complaint.id}>
                <td>#{complaint.id.toString().slice(-4)}</td>
                <td>{complaint.name}</td>
                <td>{complaint.type}</td>
                <td>{complaint.category}</td>
                <td>{complaint.subject}</td>
                <td>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: getPriorityColor(complaint.priority),
                    color: 'white'
                  }}>
                    {complaint.priority}
                  </span>
                </td>
                <td>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: complaint.status === 'Resolved' ? '#28a745' : complaint.status === 'In Progress' ? '#ffc107' : '#dc3545',
                    color: 'white'
                  }}>
                    {complaint.status}
                  </span>
                </td>
                <td>{new Date(complaint.submittedDate).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => setViewingComplaint(complaint)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                  <button onClick={() => handleEdit(complaint)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                  {isAdmin && (
                    <button onClick={() => handleDelete(complaint.id)} className="btn-delete">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewingComplaint && (
        <div className="modal-overlay" onClick={() => setViewingComplaint(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Complaint Details</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>ID:</strong> #{viewingComplaint.id.toString().slice(-4)}</p>
              <p><strong>Name:</strong> {viewingComplaint.name}</p>
              <p><strong>Type:</strong> {viewingComplaint.type}</p>
              <p><strong>Category:</strong> {viewingComplaint.category}</p>
              <p><strong>Priority:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: getPriorityColor(viewingComplaint.priority),
                color: 'white'
              }}>{viewingComplaint.priority}</span></p>
              <p><strong>Status:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: viewingComplaint.status === 'Resolved' ? '#28a745' : viewingComplaint.status === 'In Progress' ? '#ffc107' : '#dc3545',
                color: 'white'
              }}>{viewingComplaint.status}</span></p>
              <p><strong>Submitted Date:</strong> {new Date(viewingComplaint.submittedDate).toLocaleDateString()}</p>
              <p><strong>Subject:</strong> {viewingComplaint.subject}</p>
              <p><strong>Description:</strong></p>
              <p style={{ padding: 15, background: '#f8f9fa', borderRadius: 8, lineHeight: 1.6 }}>{viewingComplaint.description}</p>
            </div>
            <button onClick={() => setViewingComplaint(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
