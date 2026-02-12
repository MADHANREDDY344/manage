import { useState, useEffect } from "react";

export default function StaffForm({ onAdded, editingStaff, onEdited, onClose }) {
  const [form, setForm] = useState({ name: '', role: 'Teaching', subject: '', nonTeachingRole: '', email: '', phone: '', joinedDate: new Date().toISOString().slice(0,10) });

  useEffect(() => {
    if (editingStaff) {
      setForm({ name: '', role: 'Teaching', subject: '', nonTeachingRole: '', email: '', phone: '', joinedDate: new Date().toISOString().slice(0,10), ...editingStaff });
    } else {
      setForm({ name: '', role: 'Teaching', subject: '', nonTeachingRole: '', email: '', phone: '', joinedDate: new Date().toISOString().slice(0,10) });
    }
  }, [editingStaff]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    // validate email required and contains @
    if (!form.email || form.email.indexOf('@') === -1) {
      alert('Please enter a valid email for staff');
      return;
    }

    // validate phone 10 digits
    const digits = (form.phone || '').replace(/\D/g, '');
    if (digits.length !== 10) {
      alert('Staff phone number must be 10 digits');
      return;
    }

    const saved = JSON.parse(localStorage.getItem('staff')) || [];
    if (form.id) {
      const updated = saved.map(s => s.id === form.id ? form : s);
      localStorage.setItem('staff', JSON.stringify(updated));
      try { window.dispatchEvent(new CustomEvent('staffUpdated', { detail: form })); } catch (e) {}
      onEdited && onEdited();
    } else {
      const newItem = { ...form, id: Date.now() };
      saved.push(newItem);
      localStorage.setItem('staff', JSON.stringify(saved));
      try { window.dispatchEvent(new CustomEvent('staffAdded', { detail: newItem })); } catch (e) {}
      onAdded && onAdded();
    }
    setForm({ name: '', role: 'Teaching', subject: '', nonTeachingRole: '', email: '', phone: '' });
    onClose && onClose();
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
      <h3>{form.id ? 'Edit Staff' : 'Add Staff'}</h3>

      <div>
        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />
      </div>

      <div>
        <label>Role</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option>Teaching</option>
          <option>Non-Teaching</option>
        </select>
      </div>

      {form.role === 'Teaching' && (
        <div>
          <label>Subject</label>
          <input name="subject" value={form.subject} onChange={handleChange} placeholder="e.g. Mathematics" />
        </div>
      )}

      {form.role === 'Non-Teaching' && (
        <div>
          <label>Position</label>
          <input name="nonTeachingRole" value={form.nonTeachingRole} onChange={handleChange} placeholder="e.g. Accountant, Clerk" />
        </div>
      )}

      <div>
        <label>Email</label>
        <input name="email" value={form.email} onChange={handleChange} type="email" />
      </div>

      <div>
        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: (e.target.value || '').replace(/\D/g, '').slice(0,10) })} type="tel" pattern="\d{10}" maxLength={10} placeholder="10 digits" required />
      </div>

      <div>
        <label>Joined Date</label>
        <input name="joinedDate" type="date" value={form.joinedDate} onChange={(e) => setForm({ ...form, joinedDate: e.target.value })} />
      </div>

      <div style={{ marginTop: 8 }}>
        <button type="submit">{form.id ? 'Save' : 'Add'}</button>
        {form.id && (
          <button
            type="button"
            onClick={() => {
              setForm({ name: '', role: 'Teaching', subject: '', nonTeachingRole: '', email: '', phone: '' });
              onEdited && onEdited();
              onClose && onClose();
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
