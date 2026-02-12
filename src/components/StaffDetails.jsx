export default function StaffDetails({ staff }) {
  if (!staff) return null;
  return (
    <div className="card staff-details">
      <h4>Details</h4>
      <div className="detail-row"><span className="label">Name</span><span className="value">{staff.name}</span></div>
      <div className="detail-row"><span className="label">Role</span><span className="value">{staff.role}</span></div>
        <div className="detail-row"><span className="label">Joined</span><span className="value">{staff.joinedDate ? new Date(staff.joinedDate).toLocaleDateString() : '-'}</span></div>
      {staff.role === 'Teaching'
        ? <div className="detail-row"><span className="label">Subject</span><span className="value">{staff.subject || '-'}</span></div>
        : <div className="detail-row"><span className="label">Position</span><span className="value">{staff.nonTeachingRole || '-'}</span></div>
      }
      <div className="detail-row"><span className="label">Email</span><span className="value">{staff.email || '-'}</span></div>
      <div className="detail-row"><span className="label">Phone</span><span className="value">{staff.phone || '-'}</span></div>
    </div>
  );
}
