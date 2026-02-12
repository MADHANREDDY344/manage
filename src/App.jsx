import { Routes, Route } from "react-router-dom";
import Layout from "./Layout.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Students from "./pages/Students.jsx";
import Staff from "./pages/Staff.jsx";
import Exams from "./pages/Exams.jsx";
import Attendance from "./pages/Attendance.jsx";
import Fees from "./pages/Fees.jsx";
import Events from "./pages/Events.jsx";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import SchoolDashboard from "./pages/SchoolDashboard.jsx";
import Timetable from "./pages/Timetable.jsx";
import Homework from "./pages/Homework.jsx";
import Results from "./pages/Results.jsx";
import Announcements from "./pages/Announcements.jsx";
import Sports from "./pages/Sports.jsx";
import Leave from "./pages/Leave.jsx";
import Payroll from "./pages/Payroll.jsx";
import Certificates from "./pages/Certificates.jsx";
import Complaints from "./pages/Complaints.jsx";
import Achievements from "./pages/Achievements.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="staff" element={<Staff />} />
        <Route path="exams" element={<Exams />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="fees" element={<Fees />} />
        <Route path="school" element={<SchoolDashboard />} />
        <Route path="events" element={<Events />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="homework" element={<Homework />} />
        <Route path="results" element={<Results />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="sports" element={<Sports />} />
        <Route path="leave" element={<Leave />} />
        <Route path="payroll" element={<Payroll />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/login" element={<Login />} />
    </Routes>
  );
}
