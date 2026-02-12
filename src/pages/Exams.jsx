import { useState, useEffect } from "react";
import "../styles/table.css";

export default function Exams() {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedClassForView, setSelectedClassForView] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [viewingExam, setViewingExam] = useState(null);
  const [searchInClass, setSearchInClass] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    studentId: '',
    studentName: '',
    studentClass: '',
    hallTicketNumber: '',
    examType: 'FA 1',
    subjects: []
  });

  useEffect(() => {
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
    
    const savedStudents = JSON.parse(localStorage.getItem('students')) || [];
    setStudents(savedStudents);
    const savedExams = JSON.parse(localStorage.getItem('exams')) || [];
    setExams(savedExams);
  }, []);

  // Check if user is Student or Parent (view-only)
  const isViewOnly = currentUser && (currentUser.role === 'Student' || currentUser.role === 'Parent');

  const examTypes = [
    'FA 1',
    'FA 2',
    'FA 3',
    'FA 4',
    'Quarterly Exams',
    'Half Yearly Exams',
    'Final Exams'
  ];

  const handleStudentChange = (e) => {
    const studentId = e.target.value;
    const student = students.find(s => String(s.id) === String(studentId));
    if (student) {
      // Generate hall ticket number for this student if not already assigned
      let hallTicket = student.hallTicketNumber;
      if (!hallTicket) {
        // Get the highest hall ticket number and increment
        const allStudents = JSON.parse(localStorage.getItem('students')) || [];
        const existingHallTickets = allStudents
          .filter(s => s.hallTicketNumber)
          .map(s => s.hallTicketNumber);
        
        let nextNumber = 1;
        if (existingHallTickets.length > 0) {
          // Extract numbers from existing hall tickets
          const numbers = existingHallTickets.map(ht => {
            const match = ht.match(/HT\d{4}STU(\d+)/);
            return match ? parseInt(match[1]) : 0;
          });
          nextNumber = Math.max(...numbers) + 1;
        }
        
        // Format: HT + Year + STU + 4-digit sequential number (e.g., HT2026STU0001)
        hallTicket = `HT${new Date().getFullYear()}STU${String(nextNumber).padStart(4, '0')}`;
        
        // Save hall ticket to student record
        const updatedStudents = students.map(s => 
          s.id === student.id ? { ...s, hallTicketNumber: hallTicket } : s
        );
        localStorage.setItem('students', JSON.stringify(updatedStudents));
        setStudents(updatedStudents);
      }
      
      setForm({
        ...form,
        studentId: student.id,
        studentName: student.name,
        studentClass: student.className || '',
        hallTicketNumber: hallTicket
      });
    } else {
      setForm({
        ...form,
        studentId: '',
        studentName: '',
        studentClass: '',
        hallTicketNumber: ''
      });
    }
  };

  const addSubject = () => {
    setForm({
      ...form,
      subjects: [...form.subjects, { name: '', marks: '', maxMarks: 100 }]
    });
  };

  const updateSubject = (index, field, value) => {
    const updated = [...form.subjects];
    updated[index][field] = value;
    setForm({ ...form, subjects: updated });
  };

  const deleteSubject = (index) => {
    const updated = form.subjects.filter((_, i) => i !== index);
    setForm({ ...form, subjects: updated });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!form.studentId || !form.hallTicketNumber) {
      alert('Please select a student and enter hall ticket number');
      return;
    }

    const examData = {
      ...form,
      id: editingExam ? editingExam.id : Date.now(),
      createdAt: editingExam ? editingExam.createdAt : Date.now()
    };

    let updatedExams;
    if (editingExam) {
      updatedExams = exams.map(e => e.id === editingExam.id ? examData : e);
    } else {
      updatedExams = [...exams, examData];
    }

    localStorage.setItem('exams', JSON.stringify(updatedExams));
    setExams(updatedExams);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      studentId: '',
      studentName: '',
      studentClass: '',
      hallTicketNumber: '',
      examType: 'FA 1',
      subjects: []
    });
    setEditingExam(null);
    setShowForm(false);
    setSelectedClass(null);
  };

  const handleClassSelect = (className) => {
    setSelectedClass(className);
    setForm({
      ...form,
      studentClass: className,
      studentId: '',
      studentName: '',
      hallTicketNumber: '',
      subjects: []
    });
  };

  const handleEdit = (exam) => {
    setForm(exam);
    setEditingExam(exam);
    setSelectedClass(exam.studentClass);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this exam record?')) return;
    const updated = exams.filter(e => e.id !== id);
    localStorage.setItem('exams', JSON.stringify(updated));
    setExams(updated);
  };

  const handleView = (exam) => {
    setViewingExam(exam);
  };

  // Calculate grade based on percentage
  const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 35) return 'C';  // Changed from 50 to 35 (passing marks)
    return 'F';
  };

  // Check if student passed based on marks and max marks
  const isPassed = (marks, maxMarks) => {
    const m = Number(marks);
    const max = Number(maxMarks);
    
    if (max === 100) return m >= 35;
    if (max === 60) return m >= 28;
    if (max === 50) return m >= 18;
    if (max === 25) return m >= 9;
    
    // Default: 35% pass mark
    return (m / max) * 100 >= 35;
  };

  // Get exams for selected class view with search
  const getExamsForClass = (className) => {
    const classNumber = className.match(/\d+/)?.[0];
    let classExams = exams.filter(exam => {
      const examClass = (exam.studentClass || '').toString().trim();
      return examClass === classNumber || examClass.toLowerCase() === className.toLowerCase();
    });

    // Apply search within class
    if (searchInClass) {
      classExams = classExams.filter(exam => 
        exam.studentName.toLowerCase().includes(searchInClass.toLowerCase()) ||
        exam.hallTicketNumber.toLowerCase().includes(searchInClass.toLowerCase())
      );
    }

    return classExams;
  };

  return (
    <div className="page">
      <h2>Manage Exams</h2>

      <div style={{ marginBottom: 20 }}>
        {!isViewOnly && (
          <button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Add Exam Record'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3>{editingExam ? 'Edit Exam Record' : 'Add Exam Record'}</h3>
          
          {!selectedClass && !editingExam ? (
            <div>
              <p style={{ marginBottom: 15, color: '#666' }}>Select a class to add exam record:</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
                {['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'].map(className => (
                  <button
                    key={className}
                    type="button"
                    onClick={() => handleClassSelect(className)}
                    style={{
                      padding: '15px 10px',
                      background: '#06385A',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: 500
                    }}
                  >
                    {className}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {selectedClass && (
                <div style={{ marginBottom: 15, padding: 10, background: '#e8f4f8', borderRadius: 6 }}>
                  <strong style={{ color: '#06385A' }}>Selected Class: {selectedClass}</strong>
                  <button 
                    type="button" 
                    onClick={() => setSelectedClass(null)}
                    style={{ marginLeft: 15, padding: '4px 10px', fontSize: 12 }}
                  >
                    Change Class
                  </button>
                </div>
              )}

              <div style={{ marginBottom: 12 }}>
                <label>Select Student</label>
                <select 
                  value={form.studentId} 
                  onChange={handleStudentChange}
                  required
                >
                  <option value="">-- Select Student --</option>
                  {students
                    .filter(s => {
                      if (!selectedClass) return true;
                      // Extract class number from selected class (e.g., "7th Class" -> "7")
                      const classNumber = selectedClass.match(/\d+/)?.[0];
                      // Student className might be just "7" or "7th Class"
                      const studentClass = (s.className || '').toString().trim();
                      return studentClass === classNumber || studentClass.toLowerCase() === selectedClass.toLowerCase();
                    })
                    .map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Roll: {s.roll}) - Class {s.className}
                      </option>
                    ))}
                </select>
                {selectedClass && students.filter(s => {
                  const classNumber = selectedClass.match(/\d+/)?.[0];
                  const studentClass = (s.className || '').toString().trim();
                  return studentClass === classNumber || studentClass.toLowerCase() === selectedClass.toLowerCase();
                }).length === 0 && (
                  <p style={{ color: '#dc3545', fontSize: 14, marginTop: 5 }}>
                    No students found in {selectedClass}. Please add students to this class first.
                  </p>
                )}
              </div>

            <div style={{ marginBottom: 12 }}>
              <label>Hall Ticket Number (Auto-generated)</label>
              <input
                type="text"
                value={form.hallTicketNumber}
                readOnly
                disabled
                style={{ background: '#f0f0f0', cursor: 'not-allowed' }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label>Exam Type</label>
              <select
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
                required
              >
                {examTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label>Subjects</label>
              <button type="button" onClick={addSubject} style={{ marginLeft: 10 }}>
                Add Subject
              </button>
            </div>

            {form.subjects.map((subject, index) => (
              <div key={index} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Subject Name"
                  value={subject.name}
                  onChange={(e) => updateSubject(index, 'name', e.target.value)}
                  required
                  style={{ flex: 1 }}
                />
                <input
                  type="number"
                  placeholder="Marks"
                  value={subject.marks}
                  onChange={(e) => updateSubject(index, 'marks', e.target.value)}
                  required
                  style={{ width: 100 }}
                />
                <input
                  type="number"
                  placeholder="Max Marks"
                  value={subject.maxMarks}
                  onChange={(e) => updateSubject(index, 'maxMarks', e.target.value)}
                  required
                  style={{ width: 100 }}
                />
                <button type="button" onClick={() => deleteSubject(index)} className="action-btn delete-btn">
                  Delete
                </button>
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <button type="submit">{editingExam ? 'Update' : 'Save'}</button>
              <button type="button" onClick={resetForm} style={{ marginLeft: 10 }}>
                Cancel
              </button>
            </div>
          </form>
          )}
        </div>
      )}

      <div className="card">
        <h3>Exam Records by Class</h3>
        <p style={{ marginBottom: 15, color: '#666' }}>Select a class to view exam records:</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 20 }}>
          {['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'].map(className => {
            return (
              <button
                key={className}
                type="button"
                onClick={() => setSelectedClassForView(className)}
                style={{
                  padding: '15px 10px',
                  background: selectedClassForView === className ? '#00d4ff' : '#06385A',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 500
                }}
              >
                {className}
              </button>
            );
          })}
        </div>

        {selectedClassForView ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
              <h4 style={{ margin: 0, color: '#06385A' }}>
                {selectedClassForView} - Exam Records ({getExamsForClass(selectedClassForView).length})
              </h4>
              <button 
                onClick={() => {
                  setSelectedClassForView(null);
                  setSearchInClass('');
                }}
                style={{ padding: '6px 12px', fontSize: 14 }}
              >
                Show All Classes
              </button>
            </div>

            {/* Search within class */}
            <div style={{ marginBottom: 15 }}>
              <input
                type="text"
                placeholder="Search by student name or hall ticket in this class..."
                value={searchInClass}
                onChange={(e) => setSearchInClass(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #ddd' }}
              />
            </div>

            {getExamsForClass(selectedClassForView).length === 0 ? (
              <p style={{ color: '#666', padding: 20, textAlign: 'center', background: '#f8f9fa', borderRadius: 6 }}>
                {searchInClass 
                  ? `No exam records found matching "${searchInClass}" in ${selectedClassForView}`
                  : `No exam records found for ${selectedClassForView}`
                }
              </p>
            ) : (
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Hall Ticket</th>
                    <th>Exam Type</th>
                    <th>Subjects</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getExamsForClass(selectedClassForView).map(exam => (
                    <tr key={exam.id}>
                      <td>{exam.studentName}</td>
                      <td>{exam.hallTicketNumber}</td>
                      <td>{exam.examType}</td>
                      <td>{exam.subjects.length} subjects</td>
                      <td>
                        <div className="action-group">
                          <button className="action-btn view-btn" onClick={() => handleView(exam)}>
                            View
                          </button>
                          <button className="action-btn edit-btn" onClick={() => handleEdit(exam)}>
                            Edit
                          </button>
                          <button className="action-btn delete-btn" onClick={() => handleDelete(exam.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <p style={{ color: '#666', padding: 20, textAlign: 'center', background: '#f8f9fa', borderRadius: 6 }}>
            Please select a class to view exam records
          </p>
        )}
      </div>

      {/* View Details Modal */}
      {viewingExam && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={() => setViewingExam(null)}>
          <div style={{ width: '600px', maxWidth: '95%', background: '#fff', padding: 30, borderRadius: 12, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0, color: '#06385A', borderBottom: '2px solid #06385A', paddingBottom: 10 }}>Exam Details</h2>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15, marginBottom: 20 }}>
                <div>
                  <strong style={{ color: '#666', fontSize: 14 }}>Student Name:</strong>
                  <p style={{ margin: '5px 0', fontSize: 16, color: '#06385A' }}>{viewingExam.studentName}</p>
                </div>
                <div>
                  <strong style={{ color: '#666', fontSize: 14 }}>Class:</strong>
                  <p style={{ margin: '5px 0', fontSize: 16, color: '#06385A' }}>{viewingExam.studentClass || '-'}</p>
                </div>
                <div>
                  <strong style={{ color: '#666', fontSize: 14 }}>Hall Ticket Number:</strong>
                  <p style={{ margin: '5px 0', fontSize: 16, color: '#06385A' }}>{viewingExam.hallTicketNumber}</p>
                </div>
                <div>
                  <strong style={{ color: '#666', fontSize: 14 }}>Exam Type:</strong>
                  <p style={{ margin: '5px 0', fontSize: 16, color: '#06385A' }}>{viewingExam.examType}</p>
                </div>
                <div>
                  <strong style={{ color: '#666', fontSize: 14 }}>Total Subjects:</strong>
                  <p style={{ margin: '5px 0', fontSize: 16, color: '#06385A' }}>{viewingExam.subjects.length}</p>
                </div>
              </div>

              <h3 style={{ color: '#06385A', marginTop: 25, marginBottom: 15 }}>Subject-wise Marks</h3>
              
              {viewingExam.subjects.length === 0 ? (
                <p style={{ color: '#666' }}>No subjects added</p>
              ) : (
                <div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#06385A', color: 'white' }}>
                        <th style={{ padding: 12, textAlign: 'left' }}>Subject</th>
                        <th style={{ padding: 12, textAlign: 'center' }}>Marks</th>
                        <th style={{ padding: 12, textAlign: 'center' }}>Max Marks</th>
                        <th style={{ padding: 12, textAlign: 'center' }}>Percentage</th>
                        <th style={{ padding: 12, textAlign: 'center' }}>Grade</th>
                        <th style={{ padding: 12, textAlign: 'center' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewingExam.subjects.map((subject, index) => {
                        const marks = Number(subject.marks);
                        const maxMarks = Number(subject.maxMarks);
                        const percentage = ((marks / maxMarks) * 100).toFixed(2);
                        const grade = calculateGrade(percentage);
                        const passed = isPassed(marks, maxMarks);
                        
                        return (
                          <tr key={index} style={{ borderBottom: '1px solid #e0e0e0' }}>
                            <td style={{ padding: 12, fontWeight: 500 }}>{subject.name}</td>
                            <td style={{ padding: 12, textAlign: 'center' }}>{marks}</td>
                            <td style={{ padding: 12, textAlign: 'center' }}>{maxMarks}</td>
                            <td style={{ padding: 12, textAlign: 'center', color: percentage >= 60 ? '#28a745' : percentage >= 35 ? '#ffc107' : '#dc3545' }}>
                              {percentage}%
                            </td>
                            <td style={{ padding: 12, textAlign: 'center', fontWeight: 'bold', color: grade === 'F' ? '#dc3545' : '#06385A' }}>
                              {grade}
                            </td>
                            <td style={{ padding: 12, textAlign: 'center' }}>
                              <span style={{ 
                                padding: '4px 12px', 
                                borderRadius: 4, 
                                background: passed ? '#d4edda' : '#f8d7da',
                                color: passed ? '#155724' : '#721c24',
                                fontWeight: 500,
                                fontSize: 13
                              }}>
                                {passed ? 'PASS' : 'FAIL'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      <tr style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                        <td style={{ padding: 12 }}>Total</td>
                        <td style={{ padding: 12, textAlign: 'center' }}>
                          {viewingExam.subjects.reduce((sum, s) => sum + Number(s.marks), 0)}
                        </td>
                        <td style={{ padding: 12, textAlign: 'center' }}>
                          {viewingExam.subjects.reduce((sum, s) => sum + Number(s.maxMarks), 0)}
                        </td>
                        <td style={{ padding: 12, textAlign: 'center' }}>
                          {viewingExam.subjects.length > 0 
                            ? ((viewingExam.subjects.reduce((sum, s) => sum + Number(s.marks), 0) / 
                                viewingExam.subjects.reduce((sum, s) => sum + Number(s.maxMarks), 0)) * 100).toFixed(2) 
                            : 0}%
                        </td>
                        <td style={{ padding: 12, textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
                          {viewingExam.subjects.length > 0 
                            ? calculateGrade((viewingExam.subjects.reduce((sum, s) => sum + Number(s.marks), 0) / 
                                viewingExam.subjects.reduce((sum, s) => sum + Number(s.maxMarks), 0)) * 100)
                            : '-'}
                        </td>
                        <td style={{ padding: 12, textAlign: 'center' }}>
                          {(() => {
                            const failedSubjects = viewingExam.subjects.filter(s => !isPassed(s.marks, s.maxMarks));
                            const allPassed = failedSubjects.length === 0;
                            return (
                              <span style={{ 
                                padding: '4px 12px', 
                                borderRadius: 4, 
                                background: allPassed ? '#d4edda' : '#f8d7da',
                                color: allPassed ? '#155724' : '#721c24',
                                fontWeight: 600,
                                fontSize: 14
                              }}>
                                {allPassed ? 'PASS' : 'FAIL'}
                              </span>
                            );
                          })()}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Failed Subjects Summary */}
                  {(() => {
                    const failedSubjects = viewingExam.subjects.filter(s => !isPassed(s.marks, s.maxMarks));
                    if (failedSubjects.length > 0) {
                      return (
                        <div style={{ marginTop: 20, padding: 15, background: '#fff3cd', borderLeft: '4px solid #ffc107', borderRadius: 4 }}>
                          <h4 style={{ margin: '0 0 10px 0', color: '#856404' }}>Failed Subjects ({failedSubjects.length})</h4>
                          <ul style={{ margin: 0, paddingLeft: 20 }}>
                            {failedSubjects.map((subject, idx) => {
                              const marks = Number(subject.marks);
                              const maxMarks = Number(subject.maxMarks);
                              let passMarks = 35;
                              if (maxMarks === 100) passMarks = 35;
                              else if (maxMarks === 60) passMarks = 28;
                              else if (maxMarks === 50) passMarks = 18;
                              else if (maxMarks === 25) passMarks = 9;
                              else passMarks = Math.ceil(maxMarks * 0.35);
                              
                              return (
                                <li key={idx} style={{ color: '#856404', marginBottom: 5 }}>
                                  <strong>{subject.name}</strong>: Scored {marks}/{maxMarks} (Required: {passMarks} to pass)
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              )}
            </div>

            <div style={{ marginTop: 25, textAlign: 'right' }}>
              <button onClick={() => setViewingExam(null)} style={{ padding: '10px 24px', background: '#06385A', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 16 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
