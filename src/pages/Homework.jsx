import { useState, useEffect } from "react";
import "../styles/table.css";

export default function Homework() {
  const [homework, setHomework] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingHomework, setEditingHomework] = useState(null);
  const [form, setForm] = useState({
    className: '',
    subject: '',
    title: '',
    description: '',
    dueDate: '',
    assignedDate: new Date().toISOString().split('T')[0],
    status: 'Pending'
  });

  const classes = ['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', 
                   '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('homework')) || [];
    setHomework(saved);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingHomework) {
      const updated = homework.map(h => 
        h.id === editingHomework.id ? { ...form, id: h.id } : h
      );
      setHomework(updated);
      localStorage.setItem('homework', JSON.stringify(updated));
    } else {
      const newHomework = { ...form, id: Date.now() };
      const updated = [...homework, newHomework];
      setHomework(updated);
      localStorage.setItem('homework', JSON.stringify(updated));
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({
      className: '',
      subject: '',
      title: '',
      description: '',
      dueDate: '',
      assignedDate: new Date().toISOString().split('T')[0],
      status: 'Pending'
    });
    setShowForm(false);
    setEditingHomework(null);
  };

  const handleEdit = (hw) => {
    setForm(hw);
    setEditingHomework(hw);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this homework?')) {
      const updated = homework.filter(h => h.id !== id);
      setHomework(updated);
      localStorage.setItem('homework', JSON.stringify(updated));
    }
  };

  const toggleStatus = (id) => {
    const updated = homework.map(h => 
      h.id === id ? { ...h, status: h.status === 'Pending' ? 'Completed' : 'Pending' } : h
    );
    setHomework(updated);
    localStorage.setItem('homework', JSON.stringify(updated));
  };

  const filteredHomework = selectedClass
    ? homework.filter(h => h.className === selectedClass)
    : homework;

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Homework & Assignments</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          + Add Homework
        </button>
      </div>

      {/* Class Filter */}
      <div style={{ marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedClass(null)}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: !selectedClass ? '#06385A' : '#e0e0e0',
            color: !selectedClass ? 'white' : '#333',
            cursor: 'pointer'
          }}
        >
          All Classes
        </button>
        {classes.map(cls => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: 'none',
              background: selectedClass === cls ? '#06385A' : '#e0e0e0',
              color: selectedClass === cls ? 'white' : '#333',
              cursor: 'pointer'
            }}
          >
            {cls}
          </button>
        ))}
      </div>

      {/* Homework List */}
      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Subject</th>
              <th>Title</th>
              <th>Assigned Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHomework.map(hw => (
              <tr key={hw.id}>
                <td>{hw.className}</td>
                <td>{hw.subject}</td>
                <td>{hw.title}</td>
                <td>{new Date(hw.assignedDate).toLocaleDateString()}</td>
                <td>{new Date(hw.dueDate).toLocaleDateString()}</td>
                <td>
                  <span
                    onClick={() => toggleStatus(hw.id)}
                    style={{
                      padding: '4px 12px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      background: hw.status === 'Completed' ? '#28a745' : '#ffc107',
                      color: 'white'
                    }}
                  >
                    {hw.status}
                  </span>
                </td>
                <td>
                  <button onClick={() => handleEdit(hw)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(hw.id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{editingHomework ? 'Edit Homework' : 'Add Homework'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Class</label>
                <select
                  value={form.className}
                  onChange={(e) => setForm({ ...form, className: e.target.value })}
                  required
                >
                  <option value="">Select Class</option>
                  {classes.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  required
                />
              </div>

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
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows="4"
                  required
                />
              </div>

              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingHomework ? 'Update' : 'Add'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
