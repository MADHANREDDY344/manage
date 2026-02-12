import { useState, useEffect } from "react";
import "../styles/table.css";

export default function Results() {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewingReport, setViewingReport] = useState(null);

  const classes = ['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', 
                   '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'];

  useEffect(() => {
    const savedStudents = JSON.parse(localStorage.getItem('students')) || [];
    const savedExams = JSON.parse(localStorage.getItem('exams')) || [];
    setStudents(savedStudents);
    setExams(savedExams);
  }, []);

  const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 35) return 'C';
    return 'F';
  };

  const generateReportCard = (student) => {
    const studentExams = exams.filter(e => e.studentId === student.id);
    
    if (studentExams.length === 0) {
      alert('No exam records found for this student');
      return;
    }

    const totalMarks = studentExams.reduce((sum, exam) => 
      sum + exam.subjects.reduce((s, sub) => s + Number(sub.marks), 0), 0
    );
    const totalMaxMarks = studentExams.reduce((sum, exam) => 
      sum + exam.subjects.reduce((s, sub) => s + Number(sub.maxMarks), 0), 0
    );
    const percentage = ((totalMarks / totalMaxMarks) * 100).toFixed(2);
    const grade = calculateGrade(percentage);

    setViewingReport({
      student,
      exams: studentExams,
      totalMarks,
      totalMaxMarks,
      percentage,
      grade
    });
  };

  const filteredStudents = selectedClass
    ? students.filter(s => s.className === selectedClass)
    : students;

  return (
    <div className="page">
      <h2>Results & Report Cards</h2>

      {/* Class Filter */}
      <div style={{ marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedClass(null)}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: !selectedClass ? '#06385A' : '#e0e0e0',
            color: !selectedClass ? 'white' : '#333',
            cursor: 'pointer'
          }}
        >
          All Classes
        </button>
        {classes.map(cls => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: 'none',
              background: selectedClass === cls ? '#06385A' : '#e0e0e0',
              color: selectedClass === cls ? 'white' : '#333',
              cursor: 'pointer'
            }}
          >
            {cls}
          </button>
        ))}
      </div>

      {/* Students List */}
      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Class</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map(student => (
              <tr key={student.id}>
                <td>{student.rollNumber}</td>
                <td>{student.name}</td>
                <td>{student.className}</td>
                <td>
                  <button onClick={() => generateReportCard(student)} className="btn-primary">
                    View Report Card
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Report Card Modal */}
      {viewingReport && (
        <div className="modal-overlay" onClick={() => setViewingReport(null)}>
          <div className="modal-content" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #06385A', paddingBottom: 20, marginBottom: 20 }}>
              <h2 style={{ color: '#06385A', marginBottom: 5 }}>REPORT CARD</h2>
              <p style={{ margin: 0, color: '#666' }}>Academic Year 2025-2026</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <p><strong>Name:</strong> {viewingReport.student.name}</p>
                <p><strong>Roll No:</strong> {viewingReport.student.rollNumber}</p>
                <p><strong>Class:</strong> {viewingReport.student.className}</p>
              </div>
              <div>
                <p><strong>Father's Name:</strong> {viewingReport.student.fatherName}</p>
                <p><strong>Date of Birth:</strong> {viewingReport.student.dob}</p>
              </div>
            </div>

            <table className="data-table" style={{ marginBottom: 20 }}>
              <thead>
                <tr>
                  <th>Exam Type</th>
                  <th>Subject</th>
                  <th>Marks Obtained</th>
                  <th>Max Marks</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {viewingReport.exams.map(exam => 
                  exam.subjects.map((subject, idx) => {
                    const percentage = ((Number(subject.marks) / Number(subject.maxMarks)) * 100).toFixed(2);
                    return (
                      <tr key={`${exam.id}-${idx}`}>
                        {idx === 0 && <td rowSpan={exam.subjects.length}>{exam.examType}</td>}
                        <td>{subject.name}</td>
                        <td>{subject.marks}</td>
                        <td>{subject.maxMarks}</td>
                        <td>{calculateGrade(percentage)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div style={{ background: '#f8f9fa', padding: 15, borderRadius: 6, marginBottom: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, textAlign: 'center' }}>
                <div>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>Total Marks</p>
                  <p style={{ margin: 0, fontSize: 24, fontWeight: 'bold', color: '#06385A' }}>
                    {viewingReport.totalMarks}/{viewingReport.totalMaxMarks}
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>Percentage</p>
                  <p style={{ margin: 0, fontSize: 24, fontWeight: 'bold', color: '#06385A' }}>
                    {viewingReport.percentage}%
                  </p>
                </div>
                <div>
                  <p style={{ margin: 0, color: '#666', fontSize: 14 }}>Overall Grade</p>
                  <p style={{ margin: 0, fontSize: 24, fontWeight: 'bold', color: viewingReport.grade === 'F' ? '#dc3545' : '#28a745' }}>
                    {viewingReport.grade}
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 20, borderTop: '1px solid #ddd' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, borderTop: '1px solid #333', paddingTop: 5 }}>Class Teacher</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, borderTop: '1px solid #333', paddingTop: 5 }}>Principal</p>
              </div>
            </div>

            <button onClick={() => setViewingReport(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
