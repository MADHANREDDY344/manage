import { useState, useEffect } from "react";
import { addNotification } from "../utils/notifications";

export default function Sports() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [viewingEvent, setViewingEvent] = useState(null);
  const [form, setForm] = useState({
    eventName: '',
    sport: '',
    date: '',
    venue: '',
    participants: '',
    status: 'Upcoming'
  });

  const sports = ['Cricket', 'Football', 'Basketball', 'Volleyball', 'Badminton', 'Table Tennis', 'Athletics', 'Chess'];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('sportsEvents')) || [];
    setEvents(saved);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingEvent) {
      const updated = events.map(ev => 
        ev.id === editingEvent.id ? { ...form, id: ev.id } : ev
      );
      setEvents(updated);
      localStorage.setItem('sportsEvents', JSON.stringify(updated));
    } else {
      const newEvent = { ...form, id: Date.now() };
      const updated = [...events, newEvent];
      setEvents(updated);
      localStorage.setItem('sportsEvents', JSON.stringify(updated));
      
      // Add notification
      addNotification(
        'sports',
        'New Sports Event',
        `${form.eventName} - ${form.sport} on ${new Date(form.date).toLocaleDateString()}`
      );
    }
    
    setForm({ eventName: '', sport: '', date: '', venue: '', participants: '', status: 'Upcoming' });
    setShowForm(false);
    setEditingEvent(null);
  };

  const handleEdit = (event) => {
    setForm(event);
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this event?')) {
      const updated = events.filter(e => e.id !== id);
      setEvents(updated);
      localStorage.setItem('sportsEvents', JSON.stringify(updated));
    }
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Sports Management</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Add Event</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Event Name</label>
              <input type="text" value={form.eventName} onChange={(e) => setForm({ ...form, eventName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Sport</label>
              <select value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })} required>
                <option value="">Select Sport</option>
                {sports.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Venue</label>
                <input type="text" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Participants</label>
              <input type="text" value={form.participants} onChange={(e) => setForm({ ...form, participants: e.target.value })} placeholder="Class/Team names" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingEvent ? 'Update' : 'Add Event'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingEvent(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Event Name</th>
              <th>Sport</th>
              <th>Date</th>
              <th>Venue</th>
              <th>Participants</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event.id}>
                <td>{event.eventName}</td>
                <td>{event.sport}</td>
                <td>{new Date(event.date).toLocaleDateString()}</td>
                <td>{event.venue}</td>
                <td>{event.participants}</td>
                <td>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 'bold',
                    background: event.status === 'Completed' ? '#28a745' : '#ffc107',
                    color: 'white'
                  }}>
                    {event.status}
                  </span>
                </td>
                <td>
                  <button onClick={() => setViewingEvent(event)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                  <button onClick={() => handleEdit(event)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => handleDelete(event.id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewingEvent && (
        <div className="modal-overlay" onClick={() => setViewingEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Sports Event Details</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>Event Name:</strong> {viewingEvent.eventName}</p>
              <p><strong>Sport:</strong> {viewingEvent.sport}</p>
              <p><strong>Date:</strong> {new Date(viewingEvent.date).toLocaleDateString()}</p>
              <p><strong>Venue:</strong> {viewingEvent.venue}</p>
              <p><strong>Participants:</strong> {viewingEvent.participants}</p>
              <p><strong>Status:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: viewingEvent.status === 'Completed' ? '#28a745' : '#ffc107',
                color: 'white'
              }}>{viewingEvent.status}</span></p>
            </div>
            <button onClick={() => setViewingEvent(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
