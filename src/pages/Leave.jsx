import { useState, useEffect } from "react";

export default function Leave() {
  const [leaves, setLeaves] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLeave, setEditingLeave] = useState(null);
  const [viewingLeave, setViewingLeave] = useState(null);
  const [form, setForm] = useState({
    name: '',
    type: 'Staff',
    leaveType: 'Sick Leave',
    fromDate: '',
    toDate: '',
    reason: '',
    status: 'Pending'
  });

  const leaveTypes = ['Sick Leave', 'Casual Leave', 'Earned Leave', 'Maternity Leave', 'Emergency Leave'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('leaves')) || [];
    setLeaves(saved);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingLeave) {
      const updated = leaves.map(l => 
        l.id === editingLeave.id ? { ...form, id: l.id, appliedDate: l.appliedDate } : l
      );
      setLeaves(updated);
      localStorage.setItem('leaves', JSON.stringify(updated));
    } else {
      const newLeave = { ...form, id: Date.now(), appliedDate: new Date().toISOString().split('T')[0] };
      const updated = [...leaves, newLeave];
      setLeaves(updated);
      localStorage.setItem('leaves', JSON.stringify(updated));
    }
    
    setForm({ name: '', type: 'Staff', leaveType: 'Sick Leave', fromDate: '', toDate: '', reason: '', status: 'Pending' });
    setShowForm(false);
    setEditingLeave(null);
  };

  const handleEdit = (leave) => {
    setForm(leave);
    setEditingLeave(leave);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this leave application?')) {
      const updated = leaves.filter(l => l.id !== id);
      setLeaves(updated);
      localStorage.setItem('leaves', JSON.stringify(updated));
    }
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Leave Management</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Apply Leave</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="Staff">Staff</option>
                  <option value="Student">Student</option>
                </select>
              </div>
              <div className="form-group">
                <label>Leave Type</label>
                <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
                  {leaveTypes.map(lt => <option key={lt} value={lt}>{lt}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>From Date</label>
                <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>To Date</label>
                <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Reason</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows="3" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingLeave ? 'Update' : 'Submit'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingLeave(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {viewingLeave && (
        <div className="modal-overlay" onClick={() => setViewingLeave(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Leave Application Details</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>Name:</strong> {viewingLeave.name}</p>
              <p><strong>Type:</strong> {viewingLeave.type}</p>
              <p><strong>Leave Type:</strong> {viewingLeave.leaveType}</p>
              <p><strong>From Date:</strong> {new Date(viewingLeave.fromDate).toLocaleDateString()}</p>
              <p><strong>To Date:</strong> {new Date(viewingLeave.toDate).toLocaleDateString()}</p>
              <p><strong>Days:</strong> {Math.ceil((new Date(viewingLeave.toDate) - new Date(viewingLeave.fromDate)) / (1000 * 60 * 60 * 24)) + 1}</p>
              <p><strong>Reason:</strong> {viewingLeave.reason}</p>
              <p><strong>Status:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: viewingLeave.status === 'Approved' ? '#28a745' : viewingLeave.status === 'Rejected' ? '#dc3545' : '#ffc107',
                color: 'white'
              }}>{viewingLeave.status}</span></p>
            </div>
            <button onClick={() => setViewingLeave(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Days</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map(leave => {
              const days = Math.ceil((new Date(leave.toDate) - new Date(leave.fromDate)) / (1000 * 60 * 60 * 24)) + 1;
              return (
                <tr key={leave.id}>
                  <td>{leave.name}</td>
                  <td>{leave.type}</td>
                  <td>{leave.leaveType}</td>
                  <td>{new Date(leave.fromDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.toDate).toLocaleDateString()}</td>
                  <td>{days}</td>
                  <td>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 'bold',
                      background: leave.status === 'Approved' ? '#28a745' : leave.status === 'Rejected' ? '#dc3545' : '#ffc107',
                      color: 'white'
                    }}>
                      {leave.status}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => setViewingLeave(leave)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                    <button onClick={() => handleEdit(leave)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                    <button onClick={() => handleDelete(leave.id)} className="btn-delete">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
