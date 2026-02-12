import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import "../styles/school-dashboard.css";
import StudentList from "../components/StudentList";
import { getNotifications, deleteNotification, markAsRead, getNotificationIcon, getNotificationColor } from "../utils/notifications";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function SchoolDashboard() {
  const [students, setStudents] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [schoolDetails, setSchoolDetails] = useState(null);
  const [showSchoolForm, setShowSchoolForm] = useState(false);
  const [schoolForm, setSchoolForm] = useState({
    schoolName: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    phone: '',
    email: '',
    website: '',
    establishedYear: '',
    affiliationBoard: '',
    schoolCode: '',
    directorName: '',
    principalName: '',
    headMasterName: ''
  });

  // Check if user is Director
  const isDirector = currentUser && currentUser.role === 'Director';

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("students")) || [];
    setStudents(saved);
    loadNotifications();
    
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
    
    // Load school details
    const savedSchoolDetails = JSON.parse(localStorage.getItem('schoolDetails'));
    if (savedSchoolDetails) {
      setSchoolDetails(savedSchoolDetails);
      setSchoolForm(savedSchoolDetails);
    }
  }, [refresh]);

  const loadNotifications = () => {
    const notifs = getNotifications();
    setNotifications(notifs);
  };

  const handleDeleteNotification = (id) => {
    deleteNotification(id);
    loadNotifications();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
      loadNotifications();
    }
  };

  const handleSchoolDetailsSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('schoolDetails', JSON.stringify(schoolForm));
    setSchoolDetails(schoolForm);
    setShowSchoolForm(false);
  };

  const handleDeleteSchoolDetails = () => {
    if (confirm('Are you sure you want to delete school details?')) {
      localStorage.removeItem('schoolDetails');
      setSchoolDetails(null);
      setSchoolForm({
        schoolName: '',
        address: '',
        city: '',
        state: '',
        pinCode: '',
        phone: '',
        email: '',
        website: '',
        establishedYear: '',
        affiliationBoard: '',
        schoolCode: '',
        directorName: '',
        principalName: '',
        headMasterName: ''
      });
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // compute quick stats
  const total = students.length;
  
  // Calculate attendance percentage correctly
  const calculateAttendance = () => {
    if (students.length === 0) return 0;
    
    const today = new Date();
    const monthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    let totalPresent = 0;
    let totalAbsent = 0;
    
    students.forEach(student => {
      const attendance = student.attendance || {};
      const monthAttendance = attendance[monthKey] || {};
      
      // Count present and absent days
      Object.values(monthAttendance).forEach(status => {
        if (status === 'P') totalPresent++;
        if (status === 'A') totalAbsent++;
      });
    });
    
    const totalDays = totalPresent + totalAbsent;
    if (totalDays === 0) return 0;
    
    return Math.round((totalPresent / totalDays) * 100);
  };
  
  const attendance = calculateAttendance();
  
  const newAdmissions = students.filter(s => {
    // assume added within last 30 days based on id timestamp if present
    if (!s.createdAt) return false;
    const days = (Date.now() - s.createdAt) / (1000 * 60 * 60 * 24);
    return days <= 30;
  }).length;

  // build enrollment per class chart
  const classes = {};
  students.forEach(s => {
    const cls = s.className || "Unknown";
    classes[cls] = (classes[cls] || 0) + 1;
  });

  const barData = {
    labels: Object.keys(classes),
    datasets: [
      {
        label: "Students per Class",
        data: Object.values(classes),
        backgroundColor: "#06385a",
      },
    ],
  };

  const lineData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Enrollment Trend",
        data: [12, 19, 3, 5, 2, total || 1],
        borderColor: "#00d4ff",
        backgroundColor: "rgba(0,212,255,0.2)",
        fill: true,
      },
    ],
  };

  return (
    <div className="school-page page">
      <div className="dashboard-header">
        <h1>School Dashboard</h1>
        <div className="quick-actions">
          <button 
            onClick={() => setShowNotifications(!showNotifications)} 
            style={{ position: 'relative', marginRight: 10 }}
          >
            🔔 Notifications
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: -8,
                right: -8,
                background: '#dc3545',
                color: 'white',
                borderRadius: '50%',
                width: 24,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 'bold'
              }}>
                {unreadCount}
              </span>
            )}
          </button>
          <button onClick={() => setRefresh(r => r+1)}>Refresh</button>
        </div>
      </div>

      {/* Notifications Popup */}
      {showNotifications && (
        <div style={{
          position: 'fixed',
          top: 80,
          right: 20,
          width: 400,
          maxHeight: 600,
          background: 'white',
          borderRadius: 10,
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          zIndex: 1000,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: 20,
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#06385A',
            color: 'white'
          }}>
            <h3 style={{ margin: 0 }}>Notifications ({unreadCount} unread)</h3>
            <button 
              onClick={() => setShowNotifications(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: 24,
                cursor: 'pointer',
                padding: 0,
                width: 30,
                height: 30
              }}
            >
              ×
            </button>
          </div>
          
          <div style={{ 
            overflowY: 'auto', 
            maxHeight: 500,
            padding: 10
          }}>
            {notifications.length === 0 ? (
              <div style={{ 
                padding: 40, 
                textAlign: 'center', 
                color: '#666' 
              }}>
                <p style={{ fontSize: 48, margin: 0 }}>🔔</p>
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  style={{
                    padding: 15,
                    marginBottom: 10,
                    background: notification.read ? '#f8f9fa' : '#e3f2fd',
                    borderRadius: 8,
                    borderLeft: `4px solid ${getNotificationColor(notification.type)}`,
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                        <span style={{ fontSize: 20 }}>{getNotificationIcon(notification.type)}</span>
                        <strong style={{ color: '#06385A' }}>{notification.title}</strong>
                        {!notification.read && (
                          <span style={{
                            width: 8,
                            height: 8,
                            background: '#dc3545',
                            borderRadius: '50%'
                          }}></span>
                        )}
                      </div>
                      <p style={{ margin: '5px 0', fontSize: 14, color: '#666' }}>
                        {notification.message}
                      </p>
                      <p style={{ margin: '5px 0 0 0', fontSize: 12, color: '#999' }}>
                        {new Date(notification.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNotification(notification.id);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#dc3545',
                        fontSize: 20,
                        cursor: 'pointer',
                        padding: 0,
                        width: 30,
                        height: 30,
                        marginLeft: 10
                      }}
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Overlay to close notifications */}
      {showNotifications && (
        <div 
          onClick={() => setShowNotifications(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
        />
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Students</h3>
          <p className="stat-value">{total}</p>
        </div>

        <div className="stat-card">
          <h3>New Admissions (30d)</h3>
          <p className="stat-value">{newAdmissions}</p>
        </div>

        <div className="stat-card">
          <h3>Attendance</h3>
          <p className="stat-value">{attendance}%</p>
        </div>

        <div className="stat-card">
          <h3>Active Classes</h3>
          <p className="stat-value">{Object.keys(classes).length}</p>
        </div>
      </div>

      {/* School Details Section */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3>School Details</h3>
          {isDirector && (
            <div>
              {schoolDetails && (
                <>
                  <button onClick={() => setShowSchoolForm(true)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={handleDeleteSchoolDetails} className="btn-delete">Delete</button>
                </>
              )}
              {!schoolDetails && (
                <button onClick={() => setShowSchoolForm(true)} className="btn-primary">+ Add School Details</button>
              )}
            </div>
          )}
        </div>

        {showSchoolForm && isDirector && (
          <div className="card" style={{ marginBottom: 20, background: '#f8f9fa' }}>
            <form onSubmit={handleSchoolDetailsSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>School Name *</label>
                  <input 
                    type="text" 
                    value={schoolForm.schoolName} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, schoolName: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>School Code</label>
                  <input 
                    type="text" 
                    value={schoolForm.schoolCode} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, schoolCode: e.target.value })} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address *</label>
                <input 
                  type="text" 
                  value={schoolForm.address} 
                  onChange={(e) => setSchoolForm({ ...schoolForm, address: e.target.value })} 
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>City *</label>
                  <input 
                    type="text" 
                    value={schoolForm.city} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, city: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>State *</label>
                  <input 
                    type="text" 
                    value={schoolForm.state} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, state: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>PIN Code *</label>
                  <input 
                    type="text" 
                    value={schoolForm.pinCode} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, pinCode: e.target.value })} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>Phone *</label>
                  <input 
                    type="tel" 
                    value={schoolForm.phone} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, phone: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input 
                    type="email" 
                    value={schoolForm.email} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, email: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input 
                    type="url" 
                    value={schoolForm.website} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, website: e.target.value })} 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>Established Year</label>
                  <input 
                    type="number" 
                    value={schoolForm.establishedYear} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, establishedYear: e.target.value })} 
                  />
                </div>
                <div className="form-group">
                  <label>Affiliation Board</label>
                  <input 
                    type="text" 
                    value={schoolForm.affiliationBoard} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, affiliationBoard: e.target.value })} 
                    placeholder="e.g., CBSE, State Board"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
                <div className="form-group">
                  <label>Director Name</label>
                  <input 
                    type="text" 
                    value={schoolForm.directorName} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, directorName: e.target.value })} 
                  />
                </div>
                <div className="form-group">
                  <label>Principal Name</label>
                  <input 
                    type="text" 
                    value={schoolForm.principalName} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, principalName: e.target.value })} 
                  />
                </div>
                <div className="form-group">
                  <label>Head Master Name</label>
                  <input 
                    type="text" 
                    value={schoolForm.headMasterName} 
                    onChange={(e) => setSchoolForm({ ...schoolForm, headMasterName: e.target.value })} 
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">Save Details</button>
                <button type="button" onClick={() => setShowSchoolForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {schoolDetails && !showSchoolForm && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: 20,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: 30,
            borderRadius: 15,
            color: 'white',
            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
          }}>
            <div>
              <div style={{ marginBottom: 25 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 15 }}>
                  {schoolDetails.schoolSeal ? (
                    <img 
                      src={schoolDetails.schoolSeal} 
                      alt="School Seal" 
                      style={{ 
                        width: 100, 
                        height: 100, 
                        objectFit: 'contain',
                        background: 'white',
                        borderRadius: 15,
                        padding: 10,
                        border: '4px solid white',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                        imageRendering: '-webkit-optimize-contrast'
                      }} 
                    />
                  ) : (
                    <div style={{
                      width: 100,
                      height: 100,
                      background: 'white',
                      borderRadius: 15,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '4px solid white',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                      fontSize: 48
                    }}>
                      🏫
                    </div>
                  )}
                  <div>
                    <h2 style={{ 
                      margin: 0, 
                      fontSize: 36, 
                      fontWeight: 'bold',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                      letterSpacing: '1px'
                    }}>
                      {schoolDetails.schoolName}
                    </h2>
                    {schoolDetails.schoolCode && (
                      <p style={{ margin: '8px 0 0 0', fontSize: 16, opacity: 0.95, fontWeight: '500' }}>
                        School Code: {schoolDetails.schoolCode}
                      </p>
                    )}
                  </div>
                </div>
                {schoolDetails.affiliationBoard && (
                  <p style={{ margin: '5px 0', fontSize: 15, opacity: 0.9, fontWeight: '500' }}>
                    📚 Affiliated to: {schoolDetails.affiliationBoard}
                  </p>
                )}
                {schoolDetails.establishedYear && (
                  <p style={{ margin: '5px 0', fontSize: 15, opacity: 0.9, fontWeight: '500' }}>
                    📅 Established: {schoolDetails.establishedYear}
                  </p>
                )}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>📍 Address</h4>
                <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                  {schoolDetails.address}<br />
                  {schoolDetails.city}, {schoolDetails.state} - {schoolDetails.pinCode}
                </p>
              </div>
            </div>

            <div>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10, marginBottom: 15 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>📞 Contact Information</h4>
                <p style={{ margin: '5px 0', fontSize: 14 }}>Phone: {schoolDetails.phone}</p>
                <p style={{ margin: '5px 0', fontSize: 14 }}>Email: {schoolDetails.email}</p>
                {schoolDetails.website && (
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Website: {schoolDetails.website}</p>
                )}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>👥 Administration</h4>
                {schoolDetails.directorName && (
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Director: {schoolDetails.directorName}</p>
                )}
                {schoolDetails.principalName && (
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Principal: {schoolDetails.principalName}</p>
                )}
                {schoolDetails.headMasterName && (
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Head Master: {schoolDetails.headMasterName}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {!schoolDetails && !showSchoolForm && (
          <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
            <p style={{ fontSize: 48, margin: 0 }}>🏫</p>
            <p style={{ margin: '10px 0 0 0' }}>No school details added yet</p>
            {!isDirector && (
              <p style={{ margin: '5px 0 0 0', fontSize: 14, color: '#999' }}>Only Director can add school details</p>
            )}
          </div>
        )}
      </div>

      <div className="panels">
        <div className="panel">
          <h3>Enrollment by Class</h3>
          <Bar data={barData} />
        </div>

        <div className="panel">
          <h3>Enrollment Trend</h3>
          <Line data={lineData} />
        </div>
      </div>

      <div className="bottom-row">
        <div className="panel wide">
          <h3>Recent Students</h3>
          <StudentList refresh={refresh} showActions={false} showAdd={false} />
        </div>
      </div>
    </div>
  );
}
