import { useState, useEffect } from "react";
import "../styles/table.css";
import StaffDetails from "./StaffDetails";
import StaffForm from "./StaffForm";

export default function StaffList() {
  const [staff, setStaff] = useState(JSON.parse(localStorage.getItem('staff')) || []);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStaff, setModalStaff] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
    
    const handler = () => setStaff(JSON.parse(localStorage.getItem('staff')) || []);
    window.addEventListener('staffUpdated', handler);
    window.addEventListener('staffAdded', handler);
    handler();
    return () => {
      window.removeEventListener('staffUpdated', handler);
      window.removeEventListener('staffAdded', handler);
    };
  }, []);

  // Check if user is Student or Parent (view-only)
  const isViewOnly = currentUser && (currentUser.role === 'Student' || currentUser.role === 'Parent');

  const openAdd = () => { setModalStaff(null); setModalOpen(true); };
  const openEdit = (s) => { setModalStaff(s); setModalOpen(true); };

  const remove = (id) => {
    if (!confirm('Delete this staff member?')) return;
    const updated = (JSON.parse(localStorage.getItem('staff')) || []).filter(s => s.id !== id);
    localStorage.setItem('staff', JSON.stringify(updated));
    try { window.dispatchEvent(new Event('staffUpdated')); } catch(e){}
  };

  const closeModal = () => { setModalOpen(false); setModalStaff(null); };

  return (
    <div style={{ maxWidth: '1800px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: '20px' }}>
        <h3 style={{ margin: 0 }}>Staff List</h3>
        <div>
          {!isViewOnly && <button onClick={openAdd}>Add Staff</button>}
        </div>
      </div>

      <div className="card">
        {staff.length === 0 ? <p>No staff added yet.</p> : (
          <table className="staff-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Subject</th>
                <th>Contact</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(s => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.role}</td>
                  <td>{s.role === 'Teaching' ? (s.subject || '-') : (s.nonTeachingRole || '-')}</td>
                  <td>{s.email || s.phone || '-'}</td>
                  <td>
                    <div className="action-group">
                      <button className="action-btn view-btn" onClick={() => setSelected(s)}>View</button>
                      {!isViewOnly && (
                        <>
                          <button className="action-btn edit-btn" onClick={() => openEdit(s)}>Edit</button>
                          <button className="action-btn delete-btn" onClick={() => remove(s.id)}>Delete</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <StaffDetails staff={selected} />
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40 }} onClick={closeModal}>
          <div style={{ width: '720px', maxWidth: '95%', background: '#fff', padding: 20, borderRadius: 8 }} onClick={(e) => e.stopPropagation()}>
            <StaffForm editingStaff={modalStaff} onAdded={() => { closeModal(); }} onEdited={() => { closeModal(); }} onClose={closeModal} />
          </div>
        </div>
      )}
    </div>
  );
}
