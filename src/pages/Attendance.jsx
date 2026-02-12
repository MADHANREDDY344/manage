import { useEffect, useState } from "react";
import "../styles/attendance.css";
import AttendanceTable from "../components/AttendanceTable";

export default function Attendance() {
  const [attendancePct, setAttendancePct] = useState(0);

  const compute = () => {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    if (!students.length) return setAttendancePct(0);

    const today = new Date();
    const monthKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}`;
    const daysSoFar = today.getDate();

    let totalPresent = 0;
    let totalAbsent = 0;
    students.forEach(s => {
      const att = (s.attendance && s.attendance[monthKey]) || {};
      if (Array.isArray(att)) {
        totalPresent += att.length;
      } else {
        totalPresent += Object.values(att).filter(v => v === 'P').length;
        totalAbsent += Object.values(att).filter(v => v === 'A').length;
      }
    });

    const counted = totalPresent + totalAbsent;
    let pct = counted > 0 ? Math.round((totalPresent / counted) * 100) : 0;
    pct = Math.min(100, pct);
    setAttendancePct(pct);
  };

  useEffect(() => {
    compute();
    const handler = () => compute();
    window.addEventListener('studentsUpdated', handler);
    const poll = setInterval(compute, 5000);
    return () => {
      window.removeEventListener('studentsUpdated', handler);
      clearInterval(poll);
    }
  }, []);

  return (
    <div className="page attendance-page">
      <h1>Student Attendance</h1>

      <div className="attendance-card">
        <h2>Monthly Attendance</h2>
        <p>{attendancePct}% present</p>
      </div>

      <AttendanceTable />
    </div>
  );
}
