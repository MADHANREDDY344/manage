import { useState, useEffect } from "react";
import "../styles/table.css";

export default function Fees() {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [selectedClassForView, setSelectedClassForView] = useState(null);
  const [searchInClass, setSearchInClass] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    installmentNumber: 1,
    amount: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Cash'
  });
  const [editForm, setEditForm] = useState({
    totalFees: 10000,
    installment1: '',
    installment2: '',
    installment3: ''
  });

  useEffect(() => {
    const savedStudents = JSON.parse(localStorage.getItem('students')) || [];
    setStudents(savedStudents);
    const savedFees = JSON.parse(localStorage.getItem('fees')) || [];
    setFees(savedFees);
  }, []);

  const paymentMethods = ['Cash', 'Online', 'Cheque', 'Card'];

  // Get or create fee record for student
  const getStudentFeeRecord = (studentId) => {
    let feeRecord = fees.find(f => f.studentId === studentId);
    if (!feeRecord) {
      feeRecord = {
        studentId: studentId,
        totalFees: 10000, // Default total fees
        installments: []
      };
    }
    return feeRecord;
  };

  // Calculate totals
  const calculateTotals = (feeRecord) => {
    const totalPaid = feeRecord.installments.reduce((sum, inst) => sum + Number(inst.amount), 0);
    const due = feeRecord.totalFees - totalPaid;
    return { totalPaid, due };
  };

  // Get students for selected class
  const getStudentsForClass = (className) => {
    const classNumber = className.match(/\d+/)?.[0];
    let classStudents = students.filter(student => {
      const studentClass = (student.className || '').toString().trim();
      return studentClass === classNumber || studentClass.toLowerCase() === className.toLowerCase();
    });

    // Apply search within class
    if (searchInClass) {
      classStudents = classStudents.filter(student => 
        student.name.toLowerCase().includes(searchInClass.toLowerCase()) ||
        student.id.toLowerCase().includes(searchInClass.toLowerCase())
      );
    }

    return classStudents;
  };

  const handlePayment = (student) => {
    setSelectedStudent(student);
    const feeRecord = getStudentFeeRecord(student.id);
    // Find next unpaid installment
    let nextInstallment = 1;
    if (feeRecord.installments.find(i => i.installmentNumber === 1)) nextInstallment = 2;
    if (feeRecord.installments.find(i => i.installmentNumber === 2)) nextInstallment = 3;
    
    setPaymentForm({
      installmentNumber: nextInstallment,
      amount: '',
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'Cash'
    });
    setShowPaymentModal(true);
  };

  const handleEdit = (student) => {
    setSelectedStudent(student);
    const feeRecord = getStudentFeeRecord(student.id);
    const inst1 = feeRecord.installments.find(i => i.installmentNumber === 1);
    const inst2 = feeRecord.installments.find(i => i.installmentNumber === 2);
    const inst3 = feeRecord.installments.find(i => i.installmentNumber === 3);
    
    setEditForm({
      totalFees: feeRecord.totalFees,
      installment1: inst1 ? inst1.amount : '',
      installment2: inst2 ? inst2.amount : '',
      installment3: inst3 ? inst3.amount : ''
    });
    setShowEditModal(true);
  };

  const submitEdit = (e) => {
    e.preventDefault();
    
    const updatedFees = [...fees];
    let feeRecord = updatedFees.find(f => f.studentId === selectedStudent.id);
    
    if (!feeRecord) {
      feeRecord = {
        studentId: selectedStudent.id,
        totalFees: Number(editForm.totalFees),
        installments: []
      };
      updatedFees.push(feeRecord);
    } else {
      feeRecord.totalFees = Number(editForm.totalFees);
      feeRecord.installments = [];
    }

    // Add installments
    if (editForm.installment1) {
      feeRecord.installments.push({
        installmentNumber: 1,
        amount: Number(editForm.installment1),
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMethod: 'Cash',
        paidAt: Date.now()
      });
    }
    if (editForm.installment2) {
      feeRecord.installments.push({
        installmentNumber: 2,
        amount: Number(editForm.installment2),
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMethod: 'Cash',
        paidAt: Date.now()
      });
    }
    if (editForm.installment3) {
      feeRecord.installments.push({
        installmentNumber: 3,
        amount: Number(editForm.installment3),
        paymentDate: new Date().toISOString().slice(0, 10),
        paymentMethod: 'Cash',
        paidAt: Date.now()
      });
    }

    localStorage.setItem('fees', JSON.stringify(updatedFees));
    setFees(updatedFees);
    setShowEditModal(false);
    setSelectedStudent(null);
  };

  const submitPayment = (e) => {
    e.preventDefault();
    
    if (!paymentForm.amount || Number(paymentForm.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const updatedFees = [...fees];
    let feeRecord = updatedFees.find(f => f.studentId === selectedStudent.id);
    
    if (!feeRecord) {
      feeRecord = {
        studentId: selectedStudent.id,
        totalFees: 10000,
        installments: []
      };
      updatedFees.push(feeRecord);
    }

    feeRecord.installments.push({
      installmentNumber: paymentForm.installmentNumber,
      amount: Number(paymentForm.amount),
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
      paidAt: Date.now()
    });

    localStorage.setItem('fees', JSON.stringify(updatedFees));
    setFees(updatedFees);
    setShowPaymentModal(false);
    setSelectedStudent(null);
  };

  return (
    <div className="page" style={{ padding: 0, margin: '-30px', maxWidth: 'calc(100% + 60px)', width: 'calc(100% + 60px)' }}>
      <div style={{ padding: '20px' }}>
        <h2 style={{ marginTop: 0 }}>Manage Fees</h2>
      </div>

      <div style={{ padding: '0 20px 20px 20px' }}>
        <div className="card">
          <h3>Fees by Class</h3>
          <p style={{ marginBottom: 15, color: '#666' }}>Select a class to view fee records:</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: 20 }}>
            {['1st Class', '2nd Class', '3rd Class', '4th Class', '5th Class', '6th Class', '7th Class', '8th Class', '9th Class', '10th Class'].map(className => {
              return (
                <button
                  key={className}
                  type="button"
                  onClick={() => {
                    setSelectedClassForView(className);
                    setSearchInClass('');
                  }}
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
                  {selectedClassForView} - Fee Records ({getStudentsForClass(selectedClassForView).length})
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
                  placeholder="Search by student name or ID in this class..."
                  value={searchInClass}
                  onChange={(e) => setSearchInClass(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: 6, border: '1px solid #ddd' }}
                />
              </div>

              {getStudentsForClass(selectedClassForView).length === 0 ? (
                <p style={{ color: '#666', padding: 20, textAlign: 'center', background: '#f8f9fa', borderRadius: 6 }}>
                  {searchInClass 
                    ? `No students found matching "${searchInClass}" in ${selectedClassForView}`
                    : `No students found in ${selectedClassForView}`
                  }
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="staff-table" style={{ width: '100%', fontSize: '13px' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '10px 8px' }}>Name</th>
                        <th style={{ padding: '10px 8px' }}>ID</th>
                        <th style={{ padding: '10px 8px' }}>Joined</th>
                        <th style={{ padding: '10px 8px' }}>Total</th>
                        <th style={{ padding: '10px 8px' }}>Paid</th>
                        <th style={{ padding: '10px 8px' }}>Due</th>
                        <th style={{ padding: '10px 8px' }}>1st</th>
                        <th style={{ padding: '10px 8px' }}>2nd</th>
                        <th style={{ padding: '10px 8px' }}>3rd</th>
                        <th style={{ padding: '10px 8px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getStudentsForClass(selectedClassForView).map((student) => {
                        const feeRecord = getStudentFeeRecord(student.id);
                        const { totalPaid, due } = calculateTotals(feeRecord);
                        const inst1 = feeRecord.installments.find(i => i.installmentNumber === 1);
                        const inst2 = feeRecord.installments.find(i => i.installmentNumber === 2);
                        const inst3 = feeRecord.installments.find(i => i.installmentNumber === 3);

                        return (
                          <tr key={student.id}>
                            <td style={{ padding: '8px' }}>{student.name}</td>
                            <td style={{ padding: '8px', fontSize: '12px' }}>{student.id}</td>
                            <td style={{ padding: '8px', fontSize: '12px' }}>
                              {student.joinedDate ? new Date(student.joinedDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit' }) : '-'}
                            </td>
                            <td style={{ padding: '8px' }}>₹{feeRecord.totalFees.toLocaleString()}</td>
                            <td style={{ padding: '8px', color: '#28a745', fontWeight: 'bold' }}>
                              ₹{totalPaid.toLocaleString()}
                            </td>
                            <td style={{ padding: '8px', color: due > 0 ? '#dc3545' : '#28a745', fontWeight: 'bold' }}>
                              ₹{due.toLocaleString()}
                            </td>
                            <td style={{ padding: '8px', fontSize: '12px' }}>
                              {inst1 ? (
                                <span style={{ color: '#28a745' }}>✓ ₹{inst1.amount.toLocaleString()}</span>
                              ) : (
                                <span style={{ color: '#999' }}>-</span>
                              )}
                            </td>
                            <td style={{ padding: '8px', fontSize: '12px' }}>
                              {inst2 ? (
                                <span style={{ color: '#28a745' }}>✓ ₹{inst2.amount.toLocaleString()}</span>
                              ) : (
                                <span style={{ color: '#999' }}>-</span>
                              )}
                            </td>
                            <td style={{ padding: '8px', fontSize: '12px' }}>
                              {inst3 ? (
                                <span style={{ color: '#28a745' }}>✓ ₹{inst3.amount.toLocaleString()}</span>
                              ) : (
                                <span style={{ color: '#999' }}>-</span>
                              )}
                            </td>
                            <td style={{ padding: '8px' }}>
                              <div className="action-group">
                                <button 
                                  className="action-btn edit-btn"
                                  onClick={() => handlePayment(student)}
                                  disabled={due <= 0}
                                  style={{ 
                                    opacity: due <= 0 ? 0.5 : 1,
                                    padding: '4px 8px',
                                    fontSize: '12px'
                                  }}
                                >
                                  Pay
                                </button>
                                <button 
                                  className="action-btn view-btn"
                                  onClick={() => handleEdit(student)}
                                  style={{ 
                                    padding: '4px 8px',
                                    fontSize: '12px'
                                  }}
                                >
                                  Edit
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: '#666', padding: 20, textAlign: 'center', background: '#f8f9fa', borderRadius: 6 }}>
              Please select a class to view fee records
            </p>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedStudent && (
        <div 
          style={{ 
            position: 'fixed', 
            inset: 0, 
            background: 'rgba(0,0,0,0.5)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            zIndex: 50 
          }} 
          onClick={() => setShowPaymentModal(false)}
        >
          <div 
            style={{ 
              width: '500px', 
              maxWidth: '95%', 
              background: '#fff', 
              padding: 30, 
              borderRadius: 12 
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0, color: '#06385A' }}>Add Payment</h2>
            <p style={{ color: '#666', marginBottom: 20 }}>
              Student: <strong>{selectedStudent.name}</strong> ({selectedStudent.id})
            </p>

            <form onSubmit={submitPayment}>
              <div style={{ marginBottom: 15 }}>
                <label>Installment Number</label>
                <select
                  value={paymentForm.installmentNumber}
                  onChange={(e) => setPaymentForm({ ...paymentForm, installmentNumber: Number(e.target.value) })}
                  required
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                >
                  <option value={1}>1st Installment</option>
                  <option value={2}>2nd Installment</option>
                  <option value={3}>3rd Installment</option>
                </select>
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>Amount (₹)</label>
                <input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  min="1"
                  required
                  placeholder="Enter amount"
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>Payment Date</label>
                <input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                  required
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  required
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                >
                  {paymentMethods.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button type="submit" style={{ flex: 1 }}>Submit Payment</button>
                <button 
                  type="button" 
                  onClick={() => setShowPaymentModal(false)}
                  style={{ flex: 1, background: '#6c757d' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedStudent && (
        <div 
          style={{ 
            position: 'fixed', 
            inset: 0, 
            background: 'rgba(0,0,0,0.5)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            zIndex: 50 
          }} 
          onClick={() => setShowEditModal(false)}
        >
          <div 
            style={{ 
              width: '500px', 
              maxWidth: '95%', 
              background: '#fff', 
              padding: 30, 
              borderRadius: 12 
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0, color: '#06385A' }}>Edit Fee Details</h2>
            <p style={{ color: '#666', marginBottom: 20 }}>
              Student: <strong>{selectedStudent.name}</strong> ({selectedStudent.id})
            </p>

            <form onSubmit={submitEdit}>
              <div style={{ marginBottom: 15 }}>
                <label>Total Fees (₹)</label>
                <input
                  type="number"
                  value={editForm.totalFees}
                  onChange={(e) => setEditForm({ ...editForm, totalFees: e.target.value })}
                  min="0"
                  required
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>1st Installment (₹)</label>
                <input
                  type="number"
                  value={editForm.installment1}
                  onChange={(e) => setEditForm({ ...editForm, installment1: e.target.value })}
                  min="0"
                  placeholder="Leave empty if not paid"
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>2nd Installment (₹)</label>
                <input
                  type="number"
                  value={editForm.installment2}
                  onChange={(e) => setEditForm({ ...editForm, installment2: e.target.value })}
                  min="0"
                  placeholder="Leave empty if not paid"
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ marginBottom: 15 }}>
                <label>3rd Installment (₹)</label>
                <input
                  type="number"
                  value={editForm.installment3}
                  onChange={(e) => setEditForm({ ...editForm, installment3: e.target.value })}
                  min="0"
                  placeholder="Leave empty if not paid"
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button type="submit" style={{ flex: 1 }}>Save Changes</button>
                <button 
                  type="button" 
                  onClick={() => setShowEditModal(false)}
                  style={{ flex: 1, background: '#6c757d' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
