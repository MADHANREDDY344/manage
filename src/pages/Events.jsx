import { useState, useEffect } from "react";
import "../styles/table.css";
import { addNotification } from "../utils/notifications";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [viewingEvent, setViewingEvent] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().slice(0, 10),
    time: '',
    location: '',
    type: 'Academic'
  });

  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem('events')) || [];
    setEvents(savedEvents);
  }, []);

  const eventTypes = [
    'Academic',
    'Sports',
    'Cultural',
    'Holiday',
    'Exam',
    'Meeting',
    'Other'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    const eventData = {
      ...form,
      id: editingEvent ? editingEvent.id : Date.now(),
      createdAt: editingEvent ? editingEvent.createdAt : Date.now()
    };

    let updatedEvents;
    if (editingEvent) {
      updatedEvents = events.map(ev => ev.id === editingEvent.id ? eventData : ev);
    } else {
      updatedEvents = [...events, eventData];
      
      // Add notification for new event
      addNotification(
        'event',
        'New Event Added',
        `${form.title} on ${new Date(form.date).toLocaleDateString()}`
      );
    }

    // Sort by date
    updatedEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

    localStorage.setItem('events', JSON.stringify(updatedEvents));
    setEvents(updatedEvents);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      date: new Date().toISOString().slice(0, 10),
      time: '',
      location: '',
      type: 'Academic'
    });
    setEditingEvent(null);
    setShowForm(false);
  };

  const handleEdit = (event) => {
    setForm(event);
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this event?')) return;
    const updated = events.filter(ev => ev.id !== id);
    localStorage.setItem('events', JSON.stringify(updated));
    setEvents(updated);
  };

  const getEventTypeColor = (type) => {
    const colors = {
      'Academic': '#06385A',
      'Sports': '#28a745',
      'Cultural': '#e83e8c',
      'Holiday': '#ffc107',
      'Exam': '#dc3545',
      'Meeting': '#17a2b8',
      'Other': '#6c757d'
    };
    return colors[type] || '#6c757d';
  };

  const isUpcoming = (date) => {
    return new Date(date) >= new Date(new Date().toISOString().slice(0, 10));
  };

  const upcomingEvents = events.filter(ev => isUpcoming(ev.date));
  const pastEvents = events.filter(ev => !isUpcoming(ev.date));

  return (
    <div className="page">
      <h2>School Events</h2>

      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Event'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3>{editingEvent ? 'Edit Event' : 'Add Event'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 12 }}>
              <label>Event Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                placeholder="e.g., Annual Sports Day"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                placeholder="Event details..."
                style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <label>Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label>Time</label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label>Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., School Auditorium"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label>Event Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                required
              >
                {eventTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div style={{ marginTop: 16 }}>
              <button type="submit">{editingEvent ? 'Update' : 'Save'}</button>
              <button type="button" onClick={resetForm} style={{ marginLeft: 10 }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Upcoming Events ({upcomingEvents.length})</h3>
        {upcomingEvents.length === 0 ? (
          <p>No upcoming events scheduled.</p>
        ) : (
          <div style={{ display: 'grid', gap: 15 }}>
            {upcomingEvents.map(event => (
              <div
                key={event.id}
                style={{
                  padding: 15,
                  border: '1px solid #e0e0e0',
                  borderLeft: `4px solid ${getEventTypeColor(event.type)}`,
                  borderRadius: 6,
                  background: '#f8f9fa'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <h4 style={{ margin: 0, color: '#06385A' }}>{event.title}</h4>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 4,
                          background: getEventTypeColor(event.type),
                          color: 'white',
                          fontSize: 12,
                          fontWeight: 500
                        }}
                      >
                        {event.type}
                      </span>
                    </div>
                    {event.description && (
                      <p style={{ margin: '8px 0', color: '#666' }}>{event.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: 14, color: '#666' }}>
                      <span>📅 {new Date(event.date).toLocaleDateString()}</span>
                      {event.time && <span>🕐 {event.time}</span>}
                      {event.location && <span>📍 {event.location}</span>}
                    </div>
                  </div>
                  <div className="action-group">
                    <button className="action-btn" onClick={() => setViewingEvent(event)} style={{ marginRight: 8 }}>
                      View
                    </button>
                    <button className="action-btn edit-btn" onClick={() => handleEdit(event)}>
                      Edit
                    </button>
                    <button className="action-btn delete-btn" onClick={() => handleDelete(event.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {viewingEvent && (
        <div className="modal-overlay" onClick={() => setViewingEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{viewingEvent.title}</h3>
            <div style={{ marginTop: 20 }}>
              <p><strong>Type:</strong> <span style={{
                padding: '4px 12px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 'bold',
                background: getEventTypeColor(viewingEvent.type),
                color: 'white'
              }}>{viewingEvent.type}</span></p>
              <p><strong>Date:</strong> {new Date(viewingEvent.date).toLocaleDateString()}</p>
              {viewingEvent.time && <p><strong>Time:</strong> {viewingEvent.time}</p>}
              {viewingEvent.location && <p><strong>Location:</strong> {viewingEvent.location}</p>}
              {viewingEvent.description && (
                <>
                  <p><strong>Description:</strong></p>
                  <p style={{ padding: 15, background: '#f8f9fa', borderRadius: 8, lineHeight: 1.6 }}>{viewingEvent.description}</p>
                </>
              )}
            </div>
            <button onClick={() => setViewingEvent(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>Close</button>
          </div>
        </div>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="card">
          <h3>Past Events ({pastEvents.length})</h3>
          <div style={{ display: 'grid', gap: 15 }}>
            {pastEvents.map(event => (
              <div
                key={event.id}
                style={{
                  padding: 15,
                  border: '1px solid #e0e0e0',
                  borderLeft: `4px solid ${getEventTypeColor(event.type)}`,
                  borderRadius: 6,
                  background: '#fff',
                  opacity: 0.7
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <h4 style={{ margin: 0, color: '#06385A' }}>{event.title}</h4>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 4,
                          background: getEventTypeColor(event.type),
                          color: 'white',
                          fontSize: 12,
                          fontWeight: 500
                        }}
                      >
                        {event.type}
                      </span>
                    </div>
                    {event.description && (
                      <p style={{ margin: '8px 0', color: '#666' }}>{event.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: 14, color: '#666' }}>
                      <span>📅 {new Date(event.date).toLocaleDateString()}</span>
                      {event.time && <span>🕐 {event.time}</span>}
                      {event.location && <span>📍 {event.location}</span>}
                    </div>
                  </div>
                  <div className="action-group">
                    <button className="action-btn" onClick={() => setViewingEvent(event)} style={{ marginRight: 8 }}>
                      View
                    </button>
                    <button className="action-btn edit-btn" onClick={() => handleEdit(event)} style={{ marginRight: 8 }}>
                      Edit
                    </button>
                    <button className="action-btn delete-btn" onClick={() => handleDelete(event.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
