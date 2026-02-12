import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from "chart.js";
import "./../styles/layout.css";
import "../styles/dashboard.css";

import Notifications from "../components/Notifications";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [totalStudents, setTotalStudents] = useState(450);
  const [newAdmissions, setNewAdmissions] = useState(120);
  const [attendance, setAttendance] = useState(98);
  const [enrollmentData, setEnrollmentData] = useState({
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Student Enrollment",
        data: [300, 320, 350, 380, 420, 450],
        borderColor: "#00d4ff",
        backgroundColor: "rgba(0, 212, 255, 0.2)",
        fill: true,
        tension: 0.3
      },
    ],
  });
  // compute stats and listen for updates
  useEffect(() => {
    const computeAll = () => {
      const students = JSON.parse(localStorage.getItem('students')) || [];

      // total students
      setTotalStudents(students.length);

      // attendance (reuse existing logic)
      if (!students.length) setAttendance(0);
      else {
        const today = new Date();
        const monthKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}`;
        let totalPresent = 0;
        let totalAbsent = 0;
        students.forEach(s => {
          const att = (s.attendance && s.attendance[monthKey]) || {};
          if (Array.isArray(att)) totalPresent += att.length;
          else {
            totalPresent += Object.values(att).filter(v => v === 'P').length;
            totalAbsent += Object.values(att).filter(v => v === 'A').length;
          }
        });
        const counted = totalPresent + totalAbsent;
        let pct = counted > 0 ? Math.round((totalPresent / counted) * 100) : 0;
        pct = Math.min(100, pct);
        setAttendance(pct);
      }

      // new admissions in last 30 days
      const newAdmissionsCount = students.filter(s => {
        if (!s.createdAt) return false;
        const days = (Date.now() - s.createdAt) / (1000 * 60 * 60 * 24);
        return days <= 30;
      }).length;
      setNewAdmissions(newAdmissionsCount);

      // enrollment trend: last 6 months counts
      const months = [];
      const counts = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const label = d.toLocaleString('default', { month: 'short' });
        months.push(label);
        const keyStart = +new Date(d.getFullYear(), d.getMonth(), 1);
        const keyEnd = +new Date(d.getFullYear(), d.getMonth() + 1, 1);
        const c = students.filter(s => s.createdAt && s.createdAt >= keyStart && s.createdAt < keyEnd).length;
        counts.push(c);
      }
      setEnrollmentData({
        labels: months,
        datasets: [{ label: 'Student Enrollment', data: counts, borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.2)', fill: true, tension: 0.3 }]
      });
    };

    computeAll();
    const handler = () => computeAll();
    window.addEventListener('studentsUpdated', handler);
    window.addEventListener('studentAdded', handler);
    window.addEventListener('studentUpdated', handler);
    const poll = setInterval(computeAll, 5000);
    return () => {
      window.removeEventListener('studentsUpdated', handler);
      window.removeEventListener('studentAdded', handler);
      window.removeEventListener('studentUpdated', handler);
      clearInterval(poll);
    }
  }, []);

  return (
    <div className="page">
      <h1>Dashboard Overview</h1>

      <div className="cards-row">
        <div className="card animate">
          <h2>{totalStudents}</h2>
          <p>Total Students</p>
        </div>

        <div className="card animate">
          <h2>{newAdmissions}</h2>
          <p>New Admissions</p>
        </div>

        <div className="card animate">
          <h2>{attendance}%</h2>
          <p>Attendance</p>
        </div>
      </div>

      <div className="cards-row chart-card">
        <h3>Student Enrollment Trend</h3>
        <Line data={enrollmentData} />
      </div>

      <div className="cards-row">
        <Notifications />
      </div>
    </div>
  );
}
