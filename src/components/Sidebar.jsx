import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/sidebar.css";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [schoolDetails, setSchoolDetails] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
    
    // Load school details
    const savedSchoolDetails = JSON.parse(localStorage.getItem('schoolDetails'));
    setSchoolDetails(savedSchoolDetails);
    
    if (!user) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('currentUser');
      navigate('/login');
    }
  };

  const baseMenuItems = [
    { path: "/", label: "Dashboard", icon: "📊", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/school", label: "School", icon: "🏫", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/students", label: "Students", icon: "👥", roles: ["Director", "Principal", "Head Master", "Teacher"] },
    { path: "/staff", label: "Staff", icon: "👩‍🏫", roles: ["Director", "Principal", "Head Master"] },
    { path: "/timetable", label: "Timetable", icon: "📅", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/homework", label: "Homework", icon: "📚", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/exams", label: "Exams", icon: "📝", roles: ["Director", "Principal", "Head Master", "Teacher"] },
    { path: "/results", label: "Results", icon: "📊", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/attendance", label: "Attendance", icon: "✓", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/fees", label: "Fees", icon: "💰", roles: ["Director", "Principal", "Head Master", "Accountant", "Student", "Parent"] },
    { path: "/leave", label: "Leave", icon: "📋", roles: ["Director", "Principal", "Head Master", "Student", "Parent"] },
    { path: "/payroll", label: "Payroll", icon: "💵", roles: ["Director", "Principal", "Head Master", "Accountant"] },
  ];
  const bottomMenuItems = [
    { path: "/announcements", label: "Announcements", icon: "📢", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/events", label: "Events", icon: "🎉", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/sports", label: "Sports", icon: "⚽", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/certificates", label: "Certificates", icon: "📜", roles: ["Director", "Principal", "Head Master", "Student", "Parent"] },
    { path: "/complaints", label: "Complaints", icon: "📝", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/achievements", label: "Achievements", icon: "🏆", roles: ["Director", "Principal", "Head Master", "Teacher", "Student", "Parent"] },
    { path: "/profile", label: "Profile", icon: "👤", roles: ["Director", "Principal", "Head Master", "Teacher", "Accountant", "Student", "Parent"] }
  ];

  // Filter menu items based on user role
  const filteredBaseMenuItems = currentUser 
    ? baseMenuItems.filter(item => item.roles.includes(currentUser.role))
    : [];
  
  const filteredBottomMenuItems = currentUser
    ? bottomMenuItems.filter(item => item.roles.includes(currentUser.role))
    : [];

  const menuItems = [...filteredBaseMenuItems, ...filteredBottomMenuItems];

  const isActive = (path) => location.pathname === path;

  if (!currentUser) return null;

  return (
    <div className={collapsed ? "sidebar collapsed" : "sidebar"}>
      
      {/* Brand */}
      <div className="brand premium">
        <div className="logo" aria-hidden="true" style={{
          width: 50,
          height: 50,
          minWidth: 50,
          minHeight: 50,
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'transparent',
          padding: 0,
          border: 'none',
          boxShadow: 'none',
          position: 'relative'
        }}>
          {schoolDetails?.schoolSeal ? (
            <img 
              src={schoolDetails.schoolSeal} 
              alt="School Seal" 
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                objectPosition: 'center',
                borderRadius: '50%',
                display: 'block'
              }} 
            />
          ) : (
            <div style={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid rgba(255,255,255,0.2)'
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2l2.5 3.5L18 4l1.5 4 2.5-1-1 5-6 4-6-4-1-5L6.5 4 9.5 5.5 12 2z" fill="white" opacity="0.95"/>
                <circle cx="7" cy="17" r="2" fill="rgba(255,255,255,0.15)" />
                <circle cx="17" cy="17" r="2" fill="rgba(255,255,255,0.15)" />
              </svg>
            </div>
          )}
        </div>
        <span className="name" style={{
          fontSize: 16,
          fontWeight: 'bold',
          letterSpacing: '0.5px',
          textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
          background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginLeft: 10
        }}>
          {schoolDetails?.schoolName || 'SchoolHub'}
        </span>
      </div>

      {/* Menu - Scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <ul className="menu">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={isActive(item.path) ? "active" : ""}
                title={item.label}
              >
                <span className="icon">{item.icon}</span>
                <span className="label">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Logout Button - Always visible at bottom */}
      <div style={{ padding: '15px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px',
            background: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#c82333';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = '#dc3545';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>

      {/* Footer */}
      <div className="footer">
        <span>v1.0</span>
      </div>
    </div>
  );
}
