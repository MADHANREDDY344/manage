import { useEffect, useState } from 'react';

export default function Notifications() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const addNote = (msg) => setNotes(n => [{ msg, time: Date.now() }, ...n].slice(0, 10));

    const onStudentAdded = (e) => addNote(`Student added: ${e?.detail?.name || 'New student'}`);
    const onStudentUpdated = (e) => addNote(`Student updated: ${e?.detail?.name || e?.detail?.id || 'Student'}`);
    const onStaffAdded = (e) => addNote(`Staff added: ${e?.detail?.name || 'New staff'}`);
    const onStaffUpdated = (e) => addNote(`Staff updated: ${e?.detail?.name || 'Staff'}`);

    window.addEventListener('studentAdded', onStudentAdded);
    window.addEventListener('studentUpdated', onStudentUpdated);
    window.addEventListener('staffAdded', onStaffAdded);
    window.addEventListener('staffUpdated', onStaffUpdated);

    return () => {
      window.removeEventListener('studentAdded', onStudentAdded);
      window.removeEventListener('studentUpdated', onStudentUpdated);
      window.removeEventListener('staffAdded', onStaffAdded);
      window.removeEventListener('staffUpdated', onStaffUpdated);
    };
  }, []);

  return (
    <div className="card notifications-card">
      <h3>Notifications</h3>
      <ul>
        {notes.length === 0 ? <li>No notifications</li> : notes.map((n, i) => (
          <li key={i}>🔔 {n.msg} <small style={{ color: '#666', marginLeft: 8 }}>{new Date(n.time).toLocaleTimeString()}</small></li>
        ))}
      </ul>
    </div>
  );
}
