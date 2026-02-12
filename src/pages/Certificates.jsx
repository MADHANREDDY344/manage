import { useState, useEffect } from "react";

export default function Certificates() {
  const [students, setStudents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState(null);
  const [viewingCertificate, setViewingCertificate] = useState(null);
  const [schoolDetails, setSchoolDetails] = useState(null);
  const [selectedClass, setSelectedClass] = useState('All');
  const [viewMode, setViewMode] = useState('certificates'); // 'certificates' or 'students'
  const [form, setForm] = useState({
    studentId: '',
    studentName: '',
    className: '',
    certificateType: 'Transfer Certificate',
    issueDate: new Date().toISOString().split('T')[0],
    reason: ''
  });

  const certificateTypes = ['Transfer Certificate', 'Bonafide Certificate', 'Character Certificate', 'Study Certificate'];

  useEffect(() => {
    const savedStudents = JSON.parse(localStorage.getItem('students')) || [];
    const savedCertificates = JSON.parse(localStorage.getItem('certificates')) || [];
    const savedSchoolDetails = JSON.parse(localStorage.getItem('schoolDetails'));
    setStudents(savedStudents);
    setCertificates(savedCertificates);
    setSchoolDetails(savedSchoolDetails);
  }, []);

  const handleStudentChange = (e) => {
    const student = students.find(s => String(s.id) === e.target.value);
    if (student) {
      setForm({
        ...form,
        studentId: student.id,
        studentName: student.name,
        className: student.className
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingCertificate) {
      const updated = certificates.map(c => 
        c.id === editingCertificate.id ? { ...form, id: c.id, certificateNo: c.certificateNo } : c
      );
      setCertificates(updated);
      localStorage.setItem('certificates', JSON.stringify(updated));
    } else {
      const newCertificate = { ...form, id: Date.now(), certificateNo: `CERT${Date.now()}` };
      const updated = [...certificates, newCertificate];
      setCertificates(updated);
      localStorage.setItem('certificates', JSON.stringify(updated));
    }
    
    setForm({ studentId: '', studentName: '', className: '', certificateType: 'Transfer Certificate', issueDate: new Date().toISOString().split('T')[0], reason: '' });
    setShowForm(false);
    setEditingCertificate(null);
  };

  const handleEdit = (certificate) => {
    setForm(certificate);
    setEditingCertificate(certificate);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this certificate?')) {
      const updated = certificates.filter(c => c.id !== id);
      setCertificates(updated);
      localStorage.setItem('certificates', JSON.stringify(updated));
    }
  };

  const handleDownload = (certificate) => {
    // Set the certificate to view first
    setViewingCertificate(certificate);
    
    // Wait for the modal to render, then trigger download
    setTimeout(() => {
      const certificateElement = document.getElementById('certificate-content');
      if (!certificateElement) {
        alert('Certificate content not found. Please try again.');
        return;
      }

      // Use html2canvas to capture the certificate
      import('html2canvas').then(html2canvas => {
        html2canvas.default(certificateElement, {
          scale: 2, // Good quality without being too large
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
          width: certificateElement.scrollWidth,
          height: certificateElement.scrollHeight
        }).then(canvas => {
          // Convert to PDF using jsPDF
          import('jspdf').then(({ default: jsPDF }) => {
            const imgData = canvas.toDataURL('image/png', 1.0);
            
            // A4 dimensions in mm
            const pdfWidth = 210;
            const pdfHeight = 297;
            
            // Calculate image dimensions to fit in A4
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            
            // Calculate final dimensions
            const finalWidth = imgWidth * ratio;
            const finalHeight = imgHeight * ratio;
            
            // Center the image on the page
            const xOffset = (pdfWidth - finalWidth) / 2;
            const yOffset = (pdfHeight - finalHeight) / 2;
            
            const pdf = new jsPDF({
              orientation: 'portrait',
              unit: 'mm',
              format: 'a4',
              compress: true
            });
            
            // Add image to PDF - fit to single page
            pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight, '', 'FAST');
            
            // Save the PDF
            const fileName = `${certificate.certificateType.replace(/\s+/g, '_')}_${certificate.studentName.replace(/\s+/g, '_')}_${certificate.certificateNo}.pdf`;
            pdf.save(fileName);
            
            // Close the modal after download
            setTimeout(() => setViewingCertificate(null), 500);
          }).catch(err => {
            console.error('Error loading jsPDF:', err);
            alert('Error generating PDF. Please try again.');
            setViewingCertificate(null);
          });
        }).catch(err => {
          console.error('Error capturing certificate:', err);
          alert('Error capturing certificate. Please try again.');
          setViewingCertificate(null);
        });
      }).catch(err => {
        console.error('Error loading html2canvas:', err);
        alert('Download feature requires html2canvas library. Please install it first.');
        setViewingCertificate(null);
      });
    }, 300); // Increased timeout to ensure modal is fully rendered
  };

  // Get unique classes from students
  const classes = ['All', ...new Set(students.map(s => s.className).filter(Boolean))];

  // Filter certificates by class
  const filteredCertificates = selectedClass === 'All' 
    ? certificates 
    : certificates.filter(cert => cert.className === selectedClass);

  // Get students with certificates
  const studentsWithCertificates = students.map(student => ({
    ...student,
    certificates: certificates.filter(cert => cert.studentId === student.id)
  })).filter(student => selectedClass === 'All' || student.className === selectedClass);

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Certificates</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Generate Certificate</button>
      </div>

      {/* View Mode Toggle and Class Filter */}
      <div style={{ display: 'flex', gap: 15, marginBottom: 20, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button 
            onClick={() => setViewMode('certificates')} 
            className={viewMode === 'certificates' ? 'btn-primary' : 'btn-secondary'}
          >
            📜 View by Certificates
          </button>
          <button 
            onClick={() => setViewMode('students')} 
            className={viewMode === 'students' ? 'btn-primary' : 'btn-secondary'}
          >
            👥 View by Students
          </button>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <label style={{ fontWeight: 'bold' }}>Filter by Class:</label>
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd' }}
          >
            {classes.map(cls => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Student</label>
              <select onChange={handleStudentChange} required>
                <option value="">Select Student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.className}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Certificate Type</label>
              <select value={form.certificateType} onChange={(e) => setForm({ ...form, certificateType: e.target.value })}>
                {certificateTypes.map(ct => <option key={ct} value={ct}>{ct}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Issue Date</label>
              <input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Reason (Optional)</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows="3" />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editingCertificate ? 'Update' : 'Generate'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingCertificate(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Certificates View */}
      {viewMode === 'certificates' && (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Certificate No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Type</th>
                <th>Issue Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCertificates.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 40, color: '#666' }}>
                    No certificates found {selectedClass !== 'All' && `for class ${selectedClass}`}
                  </td>
                </tr>
              ) : (
                filteredCertificates.map(cert => (
                  <tr key={cert.id}>
                    <td>{cert.certificateNo}</td>
                    <td>{cert.studentName}</td>
                    <td>{cert.className}</td>
                    <td>{cert.certificateType}</td>
                    <td>{new Date(cert.issueDate).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => setViewingCertificate(cert)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                      <button onClick={() => handleDownload(cert)} className="btn-primary" style={{ marginRight: 8, background: '#28a745' }}>Download PDF</button>
                      <button onClick={() => handleEdit(cert)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                      <button onClick={() => handleDelete(cert.id)} className="btn-delete">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Students View */}
      {viewMode === 'students' && (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Class</th>
                <th>Total Certificates</th>
                <th>Certificate Types</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {studentsWithCertificates.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: 40, color: '#666' }}>
                    No students found {selectedClass !== 'All' && `in class ${selectedClass}`}
                  </td>
                </tr>
              ) : (
                studentsWithCertificates.map(student => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.className}</td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#06385A' }}>
                      {student.certificates.length}
                    </td>
                    <td>
                      {student.certificates.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {student.certificates.map(cert => (
                            <span 
                              key={cert.id}
                              style={{ 
                                background: '#e3f2fd', 
                                padding: '3px 8px', 
                                borderRadius: 4, 
                                fontSize: 12,
                                color: '#1976d2'
                              }}
                            >
                              {cert.certificateType}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#999', fontSize: 14 }}>No certificates</span>
                      )}
                    </td>
                    <td>
                      {student.certificates.length > 0 ? (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          {student.certificates.map(cert => (
                            <button 
                              key={cert.id}
                              onClick={() => handleDownload(cert)} 
                              className="btn-primary" 
                              style={{ background: '#28a745', fontSize: 12, padding: '5px 10px' }}
                              title={`Download ${cert.certificateType}`}
                            >
                              📥 {cert.certificateType.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: '#999', fontSize: 14 }}>-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="card" style={{ display: 'none' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Certificate No</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Type</th>
              <th>Issue Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {certificates.map(cert => (
              <tr key={cert.id}>
                <td>{cert.certificateNo}</td>
                <td>{cert.studentName}</td>
                <td>{cert.className}</td>
                <td>{cert.certificateType}</td>
                <td>{new Date(cert.issueDate).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => setViewingCertificate(cert)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                  <button onClick={() => handleDownload(cert)} className="btn-primary" style={{ marginRight: 8, background: '#28a745' }}>Download PDF</button>
                  <button onClick={() => handleEdit(cert)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => handleDelete(cert.id)} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewingCertificate && (
        <div className="modal-overlay" onClick={() => setViewingCertificate(null)}>
          <div className="modal-content" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
            <div id="certificate-content">
            
            {/* Transfer Certificate */}
            {viewingCertificate.certificateType === 'Transfer Certificate' && (
              <div style={{ border: '8px double #8B4513', padding: 50, borderRadius: 10, background: '#FFF8DC' }}>
                <div style={{ textAlign: 'center', marginBottom: 30, borderBottom: '3px solid #8B4513', paddingBottom: 20 }}>
                  {schoolDetails?.schoolSeal && (
                    <div style={{ marginBottom: 15 }}>
                      <img 
                        src={schoolDetails.schoolSeal} 
                        alt="School Seal" 
                        style={{ 
                          width: 80, 
                          height: 80, 
                          objectFit: 'contain',
                          border: '3px solid #8B4513',
                          borderRadius: '50%',
                          padding: 8,
                          background: 'white'
                        }} 
                      />
                    </div>
                  )}
                  <h1 style={{ 
                    background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    marginBottom: 10, 
                    fontSize: 32, 
                    fontWeight: 'bold', 
                    letterSpacing: 2,
                    textShadow: '2px 2px 4px rgba(212, 175, 55, 0.3)'
                  }}>
                    {schoolDetails?.schoolName || 'SCHOOL NAME'}
                  </h1>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    {schoolDetails?.affiliationBoard ? `Affiliated to ${schoolDetails.affiliationBoard}` : 'Affiliated to State Board'}
                    {schoolDetails?.schoolCode && ` | School Code: ${schoolDetails.schoolCode}`}
                  </p>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    {schoolDetails?.address || 'Address Line 1'}, {schoolDetails?.city || 'City'}, {schoolDetails?.state || 'State'} - {schoolDetails?.pinCode || 'PIN Code'}
                  </p>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    Phone: {schoolDetails?.phone || '+91-XXXXXXXXXX'} | Email: {schoolDetails?.email || 'school@example.com'}
                  </p>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: 30, background: '#8B4513', color: 'white', padding: 15, borderRadius: 5 }}>
                  <h2 style={{ margin: 0, fontSize: 28, letterSpacing: 1 }}>TRANSFER CERTIFICATE</h2>
                  <p style={{ margin: '5px 0 0 0', fontSize: 14 }}>Certificate No: {viewingCertificate.certificateNo}</p>
                </div>
                
                <div style={{ lineHeight: 2.2, fontSize: 16, marginBottom: 30 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '10px 0', width: '40%' }}><strong>Student Name:</strong></td>
                        <td style={{ padding: '10px 0', borderBottom: '1px dotted #666' }}>{viewingCertificate.studentName}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '10px 0' }}><strong>Class:</strong></td>
                        <td style={{ padding: '10px 0', borderBottom: '1px dotted #666' }}>{viewingCertificate.className}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '10px 0' }}><strong>Date of Issue:</strong></td>
                        <td style={{ padding: '10px 0', borderBottom: '1px dotted #666' }}>{new Date(viewingCertificate.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                      </tr>
                      {viewingCertificate.reason && (
                        <tr>
                          <td style={{ padding: '10px 0' }}><strong>Reason for Transfer:</strong></td>
                          <td style={{ padding: '10px 0', borderBottom: '1px dotted #666' }}>{viewingCertificate.reason}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  
                  <p style={{ marginTop: 30, textAlign: 'justify' }}>
                    This is to certify that <strong>{viewingCertificate.studentName}</strong> was a bonafide student of this institution, 
                    studying in <strong>{viewingCertificate.className}</strong>. The student has been granted transfer certificate 
                    as per the request. All dues have been cleared and the student is free to join any other institution.
                  </p>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 60 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #333', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>
                        {schoolDetails?.principalName || 'Principal'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#666' }}>Principal</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      width: 100, 
                      height: 100, 
                      border: '3px solid #8B4513', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      overflow: 'hidden',
                      background: 'white',
                      padding: schoolDetails?.schoolSeal ? 8 : 0
                    }}>
                      {schoolDetails?.schoolSeal ? (
                        <img 
                          src={schoolDetails.schoolSeal} 
                          alt="School Seal" 
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain'
                          }} 
                        />
                      ) : (
                        <span style={{ fontSize: 11, color: '#8B4513', fontWeight: 'bold', textAlign: 'center' }}>SCHOOL<br/>SEAL</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #333', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold' }}>
                        {schoolDetails?.directorName || 'Director'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#666' }}>Director</p>
                    </div>
                  </div>
                </div>
                
                <div style={{ marginTop: 30, textAlign: 'center', fontSize: 12, color: '#999', borderTop: '1px solid #ddd', paddingTop: 15 }}>
                  <p style={{ margin: 0 }}>This is a computer-generated certificate and requires authorized signatures to be valid.</p>
                </div>
              </div>
            )}

            {/* Bonafide Certificate */}
            {viewingCertificate.certificateType === 'Bonafide Certificate' && (
              <div style={{ border: '6px solid #1e3a8a', padding: 50, borderRadius: 10, background: 'linear-gradient(to bottom, #ffffff 0%, #e0e7ff 100%)' }}>
                <div style={{ textAlign: 'center', marginBottom: 30 }}>
                  {schoolDetails?.schoolSeal && (
                    <div style={{ marginBottom: 15 }}>
                      <img 
                        src={schoolDetails.schoolSeal} 
                        alt="School Seal" 
                        style={{ 
                          width: 80, 
                          height: 80, 
                          objectFit: 'contain',
                          border: '3px solid #1e3a8a',
                          borderRadius: '50%',
                          padding: 8,
                          background: 'white'
                        }} 
                      />
                    </div>
                  )}
                  <div style={{ display: 'inline-block', padding: '10px 30px', background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', borderRadius: 50 }}>
                    <h1 style={{ 
                      background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      margin: 0, 
                      fontSize: 32, 
                      fontWeight: 'bold',
                      textShadow: '0 0 20px rgba(255, 215, 0, 0.5)'
                    }}>
                      {schoolDetails?.schoolName || 'SCHOOL NAME'}
                    </h1>
                  </div>
                  <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: 14 }}>
                    {schoolDetails?.affiliationBoard ? `Recognized by ${schoolDetails.affiliationBoard}` : 'Recognized by State Education Board'}
                  </p>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    {schoolDetails?.address || 'Address Line 1'}, {schoolDetails?.city || 'City'}, {schoolDetails?.state || 'State'} - {schoolDetails?.pinCode || 'PIN Code'}
                  </p>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: 30 }}>
                  <h2 style={{ color: '#1e3a8a', fontSize: 28, textDecoration: 'underline', textUnderlineOffset: 8 }}>BONAFIDE CERTIFICATE</h2>
                  <p style={{ fontSize: 14, color: '#666', marginTop: 10 }}>Certificate No: {viewingCertificate.certificateNo}</p>
                </div>
                
                <div style={{ lineHeight: 2.5, fontSize: 16, textAlign: 'justify', padding: '20px 30px', background: 'white', borderRadius: 10, boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                  <p style={{ marginBottom: 20 }}>TO WHOM IT MAY CONCERN</p>
                  
                  <p>
                    This is to certify that <strong style={{ color: '#1e3a8a', fontSize: 18 }}>{viewingCertificate.studentName}</strong> is 
                    a bonafide student of this institution, currently studying in <strong>{viewingCertificate.className}</strong> during 
                    the academic year <strong>{new Date().getFullYear()}-{new Date().getFullYear() + 1}</strong>.
                  </p>
                  
                  <p>
                    The student bears a good moral character and is regular in attendance. This certificate is issued on the request 
                    of the student/parent for <strong>{viewingCertificate.reason || 'official purposes'}</strong>.
                  </p>
                  
                  <p style={{ marginTop: 30 }}>
                    <strong>Date of Issue:</strong> {new Date(viewingCertificate.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 50 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #1e3a8a', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#1e3a8a' }}>
                        {schoolDetails?.principalName || 'Principal'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#64748b' }}>Principal</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      width: 80, 
                      height: 80, 
                      border: '2px solid #1e3a8a', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      margin: '0 auto 10px',
                      overflow: 'hidden',
                      background: 'white',
                      padding: schoolDetails?.schoolSeal ? 5 : 0
                    }}>
                      {schoolDetails?.schoolSeal ? (
                        <img 
                          src={schoolDetails.schoolSeal} 
                          alt="School Seal" 
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain'
                          }} 
                        />
                      ) : (
                        <span style={{ fontSize: 12, color: '#1e3a8a', textAlign: 'center' }}>SCHOOL<br/>SEAL</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #1e3a8a', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#1e3a8a' }}>
                        {schoolDetails?.directorName || 'Director'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#64748b' }}>Director</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Character Certificate */}
            {viewingCertificate.certificateType === 'Character Certificate' && (
              <div style={{ border: '5px solid #059669', padding: 50, borderRadius: 15, background: '#f0fdf4' }}>
                <div style={{ textAlign: 'center', marginBottom: 30, borderBottom: '2px solid #059669', paddingBottom: 20 }}>
                  {schoolDetails?.schoolSeal && (
                    <div style={{ marginBottom: 15 }}>
                      <img 
                        src={schoolDetails.schoolSeal} 
                        alt="School Seal" 
                        style={{ 
                          width: 80, 
                          height: 80, 
                          objectFit: 'contain',
                          border: '3px solid #059669',
                          borderRadius: '50%',
                          padding: 8,
                          background: 'white'
                        }} 
                      />
                    </div>
                  )}
                  <h1 style={{ 
                    background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #D4AF37 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    marginBottom: 10, 
                    fontSize: 36, 
                    fontWeight: 'bold',
                    textShadow: '2px 2px 4px rgba(212, 175, 55, 0.3)'
                  }}>
                    {schoolDetails?.schoolName || 'SCHOOL NAME'}
                  </h1>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    {schoolDetails?.establishedYear ? `Estd. ${schoolDetails.establishedYear}` : 'Estd. 19XX'}
                    {schoolDetails?.affiliationBoard && ` | Affiliated to ${schoolDetails.affiliationBoard}`}
                  </p>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>
                    {schoolDetails?.address || 'Address Line 1'}, {schoolDetails?.city || 'City'}, {schoolDetails?.state || 'State'} - {schoolDetails?.pinCode || 'PIN Code'}
                  </p>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: 30 }}>
                  <div style={{ display: 'inline-block', background: '#059669', color: 'white', padding: '15px 40px', borderRadius: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 26, letterSpacing: 2 }}>CHARACTER CERTIFICATE</h2>
                  </div>
                  <p style={{ fontSize: 14, color: '#666', marginTop: 15 }}>Certificate No: {viewingCertificate.certificateNo}</p>
                </div>
                
                <div style={{ lineHeight: 2.5, fontSize: 16, textAlign: 'justify', padding: '30px', background: 'white', borderRadius: 10, border: '2px dashed #059669' }}>
                  <p style={{ marginBottom: 25, fontSize: 18, fontWeight: 'bold', color: '#059669' }}>TO WHOM IT MAY CONCERN</p>
                  
                  <p>
                    This is to certify that <strong style={{ color: '#059669', fontSize: 18 }}>{viewingCertificate.studentName}</strong>, 
                    a student of <strong>{viewingCertificate.className}</strong> in our institution, has been under our observation 
                    during their tenure at this school.
                  </p>
                  
                  <p>
                    We are pleased to state that the student has maintained an <strong>excellent character and conduct</strong> throughout 
                    their stay with us. The student is <strong>honest, sincere, hardworking</strong>, and has shown <strong>good moral values</strong>. 
                    They have been regular in attendance and have participated actively in school activities.
                  </p>
                  
                  <p>
                    We have no hesitation in recommending this student for any position of trust and responsibility. We wish them 
                    all success in their future endeavors.
                  </p>
                  
                  <p style={{ marginTop: 30 }}>
                    <strong>Issued on:</strong> {new Date(viewingCertificate.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 50 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #059669', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#059669' }}>
                        {schoolDetails?.principalName || 'Principal'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#666' }}>Principal</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      width: 100, 
                      height: 100, 
                      border: '3px solid #059669', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      overflow: 'hidden',
                      background: 'white',
                      padding: schoolDetails?.schoolSeal ? 8 : 0
                    }}>
                      {schoolDetails?.schoolSeal ? (
                        <img 
                          src={schoolDetails.schoolSeal} 
                          alt="School Seal" 
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain'
                          }} 
                        />
                      ) : (
                        <span style={{ fontSize: 11, color: '#059669', fontWeight: 'bold', textAlign: 'center' }}>SCHOOL<br/>SEAL</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '2px solid #059669', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#059669' }}>
                        {schoolDetails?.directorName || 'Director'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#666' }}>Director</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Study Certificate */}
            {viewingCertificate.certificateType === 'Study Certificate' && (
              <div style={{ border: '4px solid #0ea5e9', padding: 50, borderRadius: 10, background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
                <div style={{ textAlign: 'center', marginBottom: 30 }}>
                  {schoolDetails?.schoolSeal && (
                    <div style={{ marginBottom: 15 }}>
                      <img 
                        src={schoolDetails.schoolSeal} 
                        alt="School Seal" 
                        style={{ 
                          width: 80, 
                          height: 80, 
                          objectFit: 'contain',
                          border: '3px solid #0ea5e9',
                          borderRadius: '50%',
                          padding: 8,
                          background: 'white'
                        }} 
                      />
                    </div>
                  )}
                  <div style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', color: 'white', padding: '20px', borderRadius: 10, marginBottom: 15, boxShadow: '0 4px 15px rgba(14, 165, 233, 0.3)' }}>
                    <h1 style={{ margin: 0, fontSize: 32, fontWeight: 'bold', letterSpacing: 1 }}>
                      {schoolDetails?.schoolName || 'SCHOOL NAME'}
                    </h1>
                    <p style={{ margin: '5px 0 0 0', fontSize: 14 }}>
                      {schoolDetails?.affiliationBoard ? `Recognized by ${schoolDetails.affiliationBoard}` : 'Recognized Educational Institution'}
                    </p>
                  </div>
                  <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
                    {schoolDetails?.address || 'Address Line 1'}, {schoolDetails?.city || 'City'}, {schoolDetails?.state || 'State'} - {schoolDetails?.pinCode || 'PIN Code'}
                  </p>
                  <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
                    Contact: {schoolDetails?.phone || '+91-XXXXXXXXXX'}
                    {schoolDetails?.email && ` | ${schoolDetails.email}`}
                  </p>
                </div>
                
                <div style={{ textAlign: 'center', marginBottom: 30, borderTop: '3px solid #0ea5e9', borderBottom: '3px solid #0ea5e9', padding: '15px 0', background: 'white' }}>
                  <h2 style={{ color: '#0284c7', margin: 0, fontSize: 28 }}>STUDY CERTIFICATE</h2>
                  <p style={{ fontSize: 14, color: '#64748b', marginTop: 5 }}>Certificate No: {viewingCertificate.certificateNo}</p>
                </div>
                
                <div style={{ lineHeight: 2.3, fontSize: 16, padding: '25px', background: 'white', borderRadius: 10, boxShadow: '0 4px 15px rgba(14, 165, 233, 0.15)', border: '1px solid #bae6fd' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 25 }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #e0f2fe' }}>
                        <td style={{ padding: '12px 0', width: '45%', fontWeight: 'bold', color: '#0284c7' }}>Student Name:</td>
                        <td style={{ padding: '12px 0', color: '#475569' }}>{viewingCertificate.studentName}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e0f2fe' }}>
                        <td style={{ padding: '12px 0', fontWeight: 'bold', color: '#0284c7' }}>Class:</td>
                        <td style={{ padding: '12px 0', color: '#475569' }}>{viewingCertificate.className}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #e0f2fe' }}>
                        <td style={{ padding: '12px 0', fontWeight: 'bold', color: '#0284c7' }}>Academic Year:</td>
                        <td style={{ padding: '12px 0', color: '#475569' }}>{new Date().getFullYear()}-{new Date().getFullYear() + 1}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '12px 0', fontWeight: 'bold', color: '#0284c7' }}>Date of Issue:</td>
                        <td style={{ padding: '12px 0', color: '#475569' }}>{new Date(viewingCertificate.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                      </tr>
                    </tbody>
                  </table>
                  
                  <p style={{ textAlign: 'justify', marginBottom: 20, color: '#334155' }}>
                    This is to certify that <strong style={{ color: '#0284c7' }}>{viewingCertificate.studentName}</strong> is a regular student of this institution, 
                    currently pursuing studies in <strong style={{ color: '#0284c7' }}>{viewingCertificate.className}</strong>. The student is enrolled for the 
                    academic year <strong>{new Date().getFullYear()}-{new Date().getFullYear() + 1}</strong> and is attending classes regularly.
                  </p>
                  
                  <p style={{ textAlign: 'justify', color: '#334155' }}>
                    This certificate is issued for <strong>{viewingCertificate.reason || 'official purposes'}</strong> as per the request 
                    of the student/parent.
                  </p>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 50 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '3px solid #0ea5e9', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#0284c7' }}>
                        {schoolDetails?.principalName || 'Principal'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#64748b' }}>Principal</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ 
                      width: 100, 
                      height: 100, 
                      border: '3px solid #0ea5e9', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      overflow: 'hidden',
                      background: 'white',
                      padding: schoolDetails?.schoolSeal ? 8 : 0
                    }}>
                      {schoolDetails?.schoolSeal ? (
                        <img 
                          src={schoolDetails.schoolSeal} 
                          alt="School Seal" 
                          style={{ 
                            width: '100%', 
                            height: '100%', 
                            objectFit: 'contain'
                          }} 
                        />
                      ) : (
                        <span style={{ fontSize: 11, color: '#0284c7', fontWeight: 'bold', textAlign: 'center' }}>SCHOOL<br/>SEAL</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '3px solid #0ea5e9', paddingTop: 5, width: 150 }}>
                      <p style={{ margin: 0, fontWeight: 'bold', color: '#0284c7' }}>
                        {schoolDetails?.directorName || 'Director'}
                      </p>
                      <p style={{ margin: '3px 0 0 0', fontSize: 12, color: '#64748b' }}>Director</p>
                    </div>
                  </div>
                </div>
                
                <div style={{ marginTop: 30, textAlign: 'center', fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>
                  <p style={{ margin: 0 }}>Note: This certificate is valid only with authorized signatures and school seal.</p>
                </div>
              </div>
            )}

            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={() => handleDownload(viewingCertificate)} className="btn-primary" style={{ flex: 1, background: '#28a745' }}>
                📥 Download as PDF
              </button>
              <button onClick={() => setViewingCertificate(null)} className="btn-secondary" style={{ flex: 1 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
