export default function StudentDetails({ student }) {
  if (!student) return null;
  return (
    <div className="card staff-details">
      <h4>Student Details</h4>
      <div className="detail-row"><span className="label">ID</span><span className="value">{student.id}</span></div>
      <div className="detail-row"><span className="label">Name</span><span className="value">{student.name}</span></div>
      <div className="detail-row"><span className="label">Father</span><span className="value">{student.fatherName}</span></div>
      <div className="detail-row"><span className="label">Class</span><span className="value">{student.className}</span></div>
      <div className="detail-row"><span className="label">Phone</span><span className="value">{student.phone || '-'}</span></div>
      <div className="detail-row"><span className="label">Email</span><span className="value">{student.email || '-'}</span></div>
      <div className="detail-row"><span className="label">Joined</span><span className="value">{student.joinedDate ? new Date(student.joinedDate).toLocaleDateString() : '-'}</span></div>
    </div>
  );
}
