import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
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
    headMasterName: '',
    schoolSeal: ''
  });
  const navigate = useNavigate();

  const isDirector = currentUser && currentUser.role === 'Director';

  const handleSealUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size should be less than 2MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setSchoolForm({ ...schoolForm, schoolSeal: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSeal = () => {
    setSchoolForm({ ...schoolForm, schoolSeal: '' });
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) {
      navigate('/login');
    } else {
      setCurrentUser(user);
    }

    // Load school details
    const savedSchoolDetails = JSON.parse(localStorage.getItem('schoolDetails'));
    if (savedSchoolDetails) {
      setSchoolDetails(savedSchoolDetails);
      setSchoolForm(savedSchoolDetails);
    }
  }, [navigate]);

  const handleSchoolDetailsSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('schoolDetails', JSON.stringify(schoolForm));
    setSchoolDetails(schoolForm);
    setShowSchoolForm(false);
    alert('School details saved successfully!');
  };

  const handleDeleteSchoolDetails = () => {
    if (confirm('Are you sure you want to delete school details? This action cannot be undone.')) {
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
        headMasterName: '',
        schoolSeal: ''
      });
      alert('School details deleted successfully!');
    }
  };

  if (!currentUser) return null;

  return (
    <div className="page">
      <h2>Profile</h2>

      <div className="card" style={{ maxWidth: 600 }}>
        <h3 style={{ marginTop: 0, color: '#06385A', borderBottom: '2px solid #06385A', paddingBottom: 10 }}>
          User Information
        </h3>

        <div style={{ display: 'grid', gap: 20, marginTop: 20 }}>
          <div>
            <label style={{ display: 'block', color: '#666', fontSize: 14, marginBottom: 5 }}>
              Username
            </label>
            <p style={{ margin: 0, fontSize: 18, color: '#06385A', fontWeight: 500 }}>
              {currentUser.username}
            </p>
          </div>

          <div>
            <label style={{ display: 'block', color: '#666', fontSize: 14, marginBottom: 5 }}>
              Role
            </label>
            <p style={{ margin: 0, fontSize: 18, color: '#06385A', fontWeight: 500 }}>
              {currentUser.role}
            </p>
          </div>

          <div>
            <label style={{ display: 'block', color: '#666', fontSize: 14, marginBottom: 5 }}>
              Account Created
            </label>
            <p style={{ margin: 0, fontSize: 18, color: '#06385A', fontWeight: 500 }}>
              {new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>

        <div style={{ marginTop: 30, padding: 15, background: '#e8f4f8', borderRadius: 6 }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#06385A' }}>Access Level</h4>
          <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
            {currentUser.role === 'Accountant' 
              ? 'You have access to Fees and Profile pages only.'
              : currentUser.role === 'Teacher'
              ? 'You have access to all pages except Staff and Fees.'
              : currentUser.role === 'Student' || currentUser.role === 'Parent'
              ? 'You have access to most pages. You cannot access Students, Staff, Exams, or Payroll pages. You can add and edit Complaints but cannot delete them. Fees page is view-only.'
              : 'You have full access to all pages in the system.'}
          </p>
        </div>
      </div>

      {/* School Details Management - Director Only */}
      {isDirector && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0, color: '#06385A', borderBottom: '2px solid #06385A', paddingBottom: 10 }}>
              School Details Management
            </h3>
            {schoolDetails && !showSchoolForm && (
              <div>
                <button onClick={() => setShowSchoolForm(true)} className="btn-edit" style={{ marginRight: 8 }}>
                  Edit Details
                </button>
                <button onClick={handleDeleteSchoolDetails} className="btn-delete">
                  Delete Details
                </button>
              </div>
            )}
          </div>

          {!schoolDetails && !showSchoolForm && (
            <div style={{ textAlign: 'center', padding: 40, background: '#f8f9fa', borderRadius: 10 }}>
              <p style={{ fontSize: 48, margin: 0 }}>🏫</p>
              <p style={{ margin: '10px 0', color: '#666' }}>No school details added yet</p>
              <button onClick={() => setShowSchoolForm(true)} className="btn-primary">
                + Add School Details
              </button>
            </div>
          )}

          {showSchoolForm && (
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

              {/* School Seal Upload */}
              <div className="form-group">
                <label>School Seal / Logo</label>
                <div style={{ 
                  border: '2px dashed #ddd', 
                  borderRadius: 8, 
                  padding: 20, 
                  textAlign: 'center',
                  background: '#f8f9fa'
                }}>
                  {schoolForm.schoolSeal ? (
                    <div>
                      <img 
                        src={schoolForm.schoolSeal} 
                        alt="School Seal" 
                        style={{ 
                          maxWidth: 200, 
                          maxHeight: 200, 
                          objectFit: 'contain',
                          marginBottom: 15,
                          border: '2px solid #06385A',
                          borderRadius: 8,
                          padding: 10,
                          background: 'white'
                        }} 
                      />
                      <div>
                        <button 
                          type="button" 
                          onClick={removeSeal} 
                          className="btn-delete"
                          style={{ fontSize: 14 }}
                        >
                          Remove Seal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p style={{ margin: '0 0 15px 0', color: '#666' }}>
                        📤 Upload School Seal or Logo
                      </p>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleSealUpload}
                        style={{ display: 'none' }}
                        id="sealUpload"
                      />
                      <label 
                        htmlFor="sealUpload" 
                        className="btn-primary"
                        style={{ cursor: 'pointer', display: 'inline-block' }}
                      >
                        Choose Image
                      </label>
                      <p style={{ margin: '10px 0 0 0', fontSize: 12, color: '#999' }}>
                        Max size: 2MB | Formats: JPG, PNG, GIF
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">Save School Details</button>
                <button type="button" onClick={() => setShowSchoolForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          )}

          {schoolDetails && !showSchoolForm && (
            <div style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: 30,
              borderRadius: 15,
              color: 'white',
              boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
            }}>
              <div style={{ marginBottom: 25 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 15 }}>
                  <span style={{ fontSize: 32 }}>🏫</span>
                  <h2 style={{ margin: 0, fontSize: 28, fontWeight: 'bold' }}>{schoolDetails.schoolName}</h2>
                </div>
                {schoolDetails.schoolCode && (
                  <p style={{ margin: '5px 0', fontSize: 14, opacity: 0.9 }}>School Code: {schoolDetails.schoolCode}</p>
                )}
                {schoolDetails.affiliationBoard && (
                  <p style={{ margin: '5px 0', fontSize: 14, opacity: 0.9 }}>Affiliated to: {schoolDetails.affiliationBoard}</p>
                )}
                {schoolDetails.establishedYear && (
                  <p style={{ margin: '5px 0', fontSize: 14, opacity: 0.9 }}>Established: {schoolDetails.establishedYear}</p>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10 }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>📍 Address</h4>
                  <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                    {schoolDetails.address}<br />
                    {schoolDetails.city}, {schoolDetails.state} - {schoolDetails.pinCode}
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10 }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>📞 Contact</h4>
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Phone: {schoolDetails.phone}</p>
                  <p style={{ margin: '5px 0', fontSize: 14 }}>Email: {schoolDetails.email}</p>
                  {schoolDetails.website && (
                    <p style={{ margin: '5px 0', fontSize: 14 }}>Website: {schoolDetails.website}</p>
                  )}
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.2)', padding: 15, borderRadius: 10, marginTop: 20 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 16 }}>👥 Administration</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
                  {schoolDetails.directorName && (
                    <p style={{ margin: 0, fontSize: 14 }}>Director: {schoolDetails.directorName}</p>
                  )}
                  {schoolDetails.principalName && (
                    <p style={{ margin: 0, fontSize: 14 }}>Principal: {schoolDetails.principalName}</p>
                  )}
                  {schoolDetails.headMasterName && (
                    <p style={{ margin: 0, fontSize: 14 }}>Head Master: {schoolDetails.headMasterName}</p>
                  )}
                </div>
              </div>

              {schoolDetails.schoolSeal && (
                <div style={{ 
                  marginTop: 20, 
                  textAlign: 'center', 
                  padding: 20,
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: 10
                }}>
                  <h4 style={{ margin: '0 0 15px 0', fontSize: 16 }}>🏛️ School Seal</h4>
                  <img 
                    src={schoolDetails.schoolSeal} 
                    alt="School Seal" 
                    style={{ 
                      maxWidth: 150, 
                      maxHeight: 150, 
                      objectFit: 'contain',
                      border: '3px solid white',
                      borderRadius: 10,
                      padding: 10,
                      background: 'white'
                    }} 
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
