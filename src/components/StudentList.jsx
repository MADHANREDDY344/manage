import React, { useEffect, useState } from "react";
import StudentForm from "./StudentForm";
import StudentDetails from "./StudentDetails";
import "../styles/table.css";

export default function StudentList({ refresh, showActions = true, showAdd = true }) {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStudent, setModalStudent] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
    
    const load = () => setStudents(JSON.parse(localStorage.getItem("students")) || []);
    load();
    const handler = () => load();
    window.addEventListener('studentsUpdated', handler);
    window.addEventListener('studentAdded', handler);
    window.addEventListener('studentUpdated', handler);
    return () => {
      window.removeEventListener('studentsUpdated', handler);
      window.removeEventListener('studentAdded', handler);
      window.removeEventListener('studentUpdated', handler);
    };
  }, [refresh]);

  // Check if user is Student or Parent (view-only)
  const isViewOnly = currentUser && (currentUser.role === 'Student' || currentUser.role === 'Parent');

  const deleteStudent = (id) => {
    const updated = students.filter((s) => s.id !== id);
    localStorage.setItem("students", JSON.stringify(updated));
    setStudents(updated);
    try { window.dispatchEvent(new Event('studentsUpdated')); } catch (e) {}
  };

  const openAdd = () => { setModalStudent(null); setModalOpen(true); };
  const openEdit = (s) => { setModalStudent(s); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setModalStudent(null); };

  return (
    <div style={{ maxWidth: '1800px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: '20px' }}>
        <h3 style={{ margin: 0 }}>Students List</h3>
        <div>
          {showAdd && !isViewOnly && <button onClick={openAdd}>Add Student</button>}
        </div>
      </div>

      <div className="card">
      {students.length === 0 ? (
        <p>No students added yet.</p>
      ) : (
        <table className="staff-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Joined</th>
              <th>Roll</th>
              <th>Name</th>
              <th>Father Name</th>
              <th>Age</th>
              <th>Class</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Email</th>
              {showActions && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {students.map((s, i) => (
              <tr key={i}>
                <td>{s.id}</td>
                <td>{s.joinedDate ? new Date(s.joinedDate).toLocaleDateString() : '-'}</td>
                <td>{s.roll}</td>
                <td>{s.name}</td>
                <td>{s.fatherName}</td>
                <td>{s.age}</td>
                <td>{s.className}</td>
                <td>{s.gender}</td>
                <td>{s.phone}</td>
                <td>{s.email || '-'}</td>

                {showActions && (
                  <td>
                    <div className="action-group">
                      <button className="action-btn view-btn" onClick={() => setSelectedStudent(s)}>View</button>
                      {!isViewOnly && (
                        <>
                          <button className="action-btn delete-btn" onClick={() => deleteStudent(s.id)}>Delete</button>
                          <button className="action-btn edit-btn" onClick={() => openEdit(s)}>Edit</button>
                        </>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </div>

      <div style={{ marginTop: 12 }}>
        {selectedStudent ? <StudentDetails student={selectedStudent} /> : null}
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40 }} onClick={closeModal}>
          <div style={{ width: '720px', maxWidth: '95%', background: '#fff', padding: 20, borderRadius: 8 }} onClick={(e) => e.stopPropagation()}>
            <StudentForm editingStudent={modalStudent} onAdded={() => { closeModal(); }} onEdited={() => { closeModal(); }} onClose={closeModal} />
          </div>
        </div>
      )}

    </div>
  );
}
