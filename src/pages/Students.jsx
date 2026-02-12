import { useState } from "react";
import StudentList from "../components/StudentList";

export default function Students() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="page manage-students" style={{ padding: 0, margin: '-30px', maxWidth: 'calc(100% + 60px)', width: 'calc(100% + 60px)' }}>
      <div style={{ padding: '20px' }}>
        <h2 style={{ marginTop: 0 }}>Manage Students</h2>
      </div>

      <div style={{ padding: '0 20px 20px 20px' }}>
        <StudentList refresh={refresh} />
      </div>
    </div>
  );
}
