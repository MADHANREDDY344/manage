import { useState, useEffect } from "react";
import "../styles/table.css";

export default function Timetable() {
  const [timetables, setTimetables] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTimetable, setEditingTimetable] = useState(null);
  const [form, setForm] = useState({
    className: '',
    day: 'Monday',
    classTeacher: '',
    periods: []
  });

  const classes = ['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', 
                   '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const periodSlots = [
    '9:00 AM - 9:45 AM',
    '9:45 AM - 10:30 AM',
    '10:30 AM - 11:15 AM',
    '11:15 AM - 11:30 AM (Break)',
    '11:30 AM - 12:15 PM',
    '12:15 PM - 1:00 PM',
    '1:00 PM - 1:45 PM',
    '1:45 PM - 2:00 PM (Lunch)',
    '2:00 PM - 2:45 PM',
    '2:45 PM - 3:30 PM'
  ];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('timetables')) || [];
    const savedStaff = JSON.parse(localStorage.getItem('staff')) || [];
    setTimetables(saved);
    setStaff(savedStaff);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingTimetable) {
      const updated = timetables.map(t => 
        t.id === editingTimetable.id ? { ...form, id: t.id } : t
      );
      setTimetables(updated);
      localStorage.setItem('timetables', JSON.stringify(updated));
    } else {
      const newTimetable = { ...form, id: Date.now() };
      const updated = [...timetables, newTimetable];
      setTimetables(updated);
      localStorage.setItem('timetables', JSON.stringify(updated));
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({ className: '', day: 'Monday', classTeacher: '', periods: [] });
    setShowForm(false);
    setEditingTimetable(null);
  };

  const handleEdit = (timetable) => {
    setForm(timetable);
    setEditingTimetable(timetable);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this timetable?')) {
      const updated = timetables.filter(t => t.id !== id);
      setTimetables(updated);
      localStorage.setItem('timetables', JSON.stringify(updated));
    }
  };

  const addPeriod = () => {
    setForm({
      ...form,
      periods: [...form.periods, { time: periodSlots[0], subject: '', teacher: '' }]
    });
  };

  const updatePeriod = (index, field, value) => {
    const updated = [...form.periods];
    updated[index][field] = value;
    setForm({ ...form, periods: updated });
  };

  const removePeriod = (index) => {
    setForm({
      ...form,
      periods: form.periods.filter((_, i) => i !== index)
    });
  };

  const filteredTimetables = selectedClass
    ? timetables.filter(t => t.className === selectedClass)
    : timetables;

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Timetable Management</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          + Add Timetable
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

      {/* Timetable List */}
      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Day</th>
              <th>Class Teacher</th>
              <th>Periods</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTimetables.map(timetable => (
              <tr key={timetable.id}>
                <td>{timetable.className}</td>
                <td>{timetable.day}</td>
                <td>{timetable.classTeacher || '-'}</td>
                <td>{timetable.periods.length} periods</td>
                <td>
                  <button onClick={() => handleEdit(timetable)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => handleDelete(timetable.id)} className="btn-delete">Delete</button>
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
            <h3>{editingTimetable ? 'Edit Timetable' : 'Add Timetable'}</h3>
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
                <label>Day</label>
                <select
                  value={form.day}
                  onChange={(e) => setForm({ ...form, day: e.target.value })}
                  required
                >
                  {days.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Class Teacher</label>
                <select
                  value={form.classTeacher}
                  onChange={(e) => setForm({ ...form, classTeacher: e.target.value })}
                  required
                >
                  <option value="">Select Class Teacher</option>
                  {staff.map(s => (
                    <option key={s.id} value={s.name}>{s.name} - {s.subject}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Periods</label>
                {form.periods.map((period, index) => (
                  <div key={index} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                    <select
                      value={period.time}
                      onChange={(e) => updatePeriod(index, 'time', e.target.value)}
                      style={{ flex: 1 }}
                    >
                      {periodSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Subject"
                      value={period.subject}
                      onChange={(e) => updatePeriod(index, 'subject', e.target.value)}
                      style={{ flex: 1 }}
                      required
                    />
                    <select
                      value={period.teacher}
                      onChange={(e) => updatePeriod(index, 'teacher', e.target.value)}
                      style={{ flex: 1 }}
                      required
                    >
                      <option value="">Select Teacher</option>
                      {staff.map(s => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                    <button type="button" onClick={() => removePeriod(index)} className="btn-delete">×</button>
                  </div>
                ))}
                <button type="button" onClick={addPeriod} className="btn-secondary">+ Add Period</button>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingTimetable ? 'Update' : 'Add'}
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
