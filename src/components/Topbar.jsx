export default function Topbar({ onToggleSidebar }) {
  return (
    <header className="topbar">
      <button className="toggle-btn" onClick={onToggleSidebar}>☰</button>
      <h3>Student Management System</h3>
    </header>
  );
}
