import { useState, useEffect } from "react";

export default function Payroll() {
  const [staff, setStaff] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewingPayroll, setViewingPayroll] = useState(null);
  const [editingPayroll, setEditingPayroll] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    staffId: '',
    staffName: '',
    month: new Date().toISOString().slice(0, 7),
    basicSalary: '',
    allowances: '',
    deductions: '',
    netSalary: ''
  });

  // Check if user has admin role
  const isAdmin = currentUser && ['Director', 'Principal', 'Head Master'].includes(currentUser.role);

  useEffect(() => {
    const savedStaff = JSON.parse(localStorage.getItem('staff')) || [];
    const savedPayrolls = JSON.parse(localStorage.getItem('payrolls')) || [];
    setStaff(savedStaff);
    setPayrolls(savedPayrolls);
    
    // Get current user
    const user = JSON.parse(localStorage.getItem('currentUser'));
    setCurrentUser(user);
  }, []);

  const handleStaffChange = (e) => {
    const staffMember = staff.find(s => String(s.id) === e.target.value);
    if (staffMember) {
      setForm({
        ...form,
        staffId: staffMember.id,
        staffName: staffMember.name,
        basicSalary: staffMember.salary || ''
      });
    }
  };

  const calculateNetSalary = () => {
    const basic = Number(form.basicSalary) || 0;
    const allowances = Number(form.allowances) || 0;
    const deductions = Number(form.deductions) || 0;
    return basic + allowances - deductions;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const netSalary = calculateNetSalary();
    
    if (editingPayroll) {
      const updated = payrolls.map(p => 
        p.id === editingPayroll.id ? { ...form, netSalary, id: p.id, generatedDate: p.generatedDate } : p
      );
      setPayrolls(updated);
      localStorage.setItem('payrolls', JSON.stringify(updated));
    } else {
      const newPayroll = { ...form, netSalary, id: Date.now(), generatedDate: new Date().toISOString().split('T')[0] };
      const updated = [...payrolls, newPayroll];
      setPayrolls(updated);
      localStorage.setItem('payrolls', JSON.stringify(updated));
    }
    
    setForm({ staffId: '', staffName: '', month: new Date().toISOString().slice(0, 7), basicSalary: '', allowances: '', deductions: '', netSalary: '' });
    setShowForm(false);
    setEditingPayroll(null);
  };

  const handleEdit = (payroll) => {
    setForm(payroll);
    setEditingPayroll(payroll);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this payroll record?')) {
      const updated = payrolls.filter(p => p.id !== id);
      setPayrolls(updated);
      localStorage.setItem('payrolls', JSON.stringify(updated));
    }
  };

  const handleView = (payroll) => {
    setViewingPayroll(payroll);
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2>Payroll Management</h2>
        {isAdmin && (
          <button onClick={() => { setShowForm(true); setEditingPayroll(null); }} className="btn-primary">+ Generate Payroll</button>
        )}
      </div>

      {!isAdmin && (
        <div className="card" style={{ marginBottom: 20, background: '#fff3cd', border: '1px solid #ffc107', padding: 15 }}>
          <p style={{ margin: 0, color: '#856404' }}>
            ⚠️ You don't have permission to create or edit payroll records. Only Director, Principal, or Head Master can manage payroll.
          </p>
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Staff Member</label>
              <select onChange={handleStaffChange} required>
                <option value="">Select Staff</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.name} - {s.subject}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Month</label>
              <input type="month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15 }}>
              <div className="form-group">
                <label>Basic Salary (₹)</label>
                <input type="number" value={form.basicSalary} onChange={(e) => setForm({ ...form, basicSalary: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Allowances (₹)</label>
                <input type="number" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} placeholder="0" />
              </div>
              <div className="form-group">
                <label>Deductions (₹)</label>
                <input type="number" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div style={{ background: '#f8f9fa', padding: 15, borderRadius: 6, marginBottom: 15 }}>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 'bold', color: '#06385A' }}>
                Net Salary: ₹{calculateNetSalary().toLocaleString('en-IN')}
              </p>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingPayroll ? 'Update' : 'Generate'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingPayroll(null); }} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Staff Name</th>
              <th>Month</th>
              <th>Basic Salary</th>
              <th>Allowances</th>
              <th>Deductions</th>
              <th>Net Salary</th>
              <th>Generated Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map(payroll => (
              <tr key={payroll.id}>
                <td>{payroll.staffName}</td>
                <td>{new Date(payroll.month).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</td>
                <td>₹{Number(payroll.basicSalary).toLocaleString('en-IN')}</td>
                <td>₹{Number(payroll.allowances || 0).toLocaleString('en-IN')}</td>
                <td>₹{Number(payroll.deductions || 0).toLocaleString('en-IN')}</td>
                <td style={{ fontWeight: 'bold', color: '#06385A' }}>₹{Number(payroll.netSalary).toLocaleString('en-IN')}</td>
                <td>{new Date(payroll.generatedDate).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => handleView(payroll)} className="btn-primary" style={{ marginRight: 8 }}>View</button>
                  {isAdmin && (
                    <>
                      <button onClick={() => handleEdit(payroll)} className="btn-edit" style={{ marginRight: 8 }}>Edit</button>
                      <button onClick={() => handleDelete(payroll.id)} className="btn-delete">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Payroll Modal */}
      {viewingPayroll && (
        <div className="modal-overlay" onClick={() => setViewingPayroll(null)}>
          <div className="modal-content" style={{ maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ border: '3px solid #06385A', padding: 40, borderRadius: 10 }}>
              <div style={{ textAlign: 'center', marginBottom: 30 }}>
                <h1 style={{ color: '#06385A', marginBottom: 5 }}>SALARY SLIP</h1>
                <p style={{ margin: 0, color: '#666' }}>Month: {new Date(viewingPayroll.month).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
              </div>

              <div style={{ marginBottom: 30 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                  <span style={{ fontWeight: 'bold' }}>Employee Name:</span>
                  <span>{viewingPayroll.staffName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                  <span style={{ fontWeight: 'bold' }}>Generated Date:</span>
                  <span>{new Date(viewingPayroll.generatedDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <h3 style={{ color: '#06385A', marginBottom: 15 }}>Earnings</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Basic Salary</span>
                  <span style={{ fontWeight: 'bold' }}>₹{Number(viewingPayroll.basicSalary).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Allowances</span>
                  <span style={{ fontWeight: 'bold' }}>₹{Number(viewingPayroll.allowances || 0).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #ddd', marginTop: 10, paddingTop: 10 }}>
                  <span style={{ fontWeight: 'bold' }}>Total Earnings</span>
                  <span style={{ fontWeight: 'bold', color: '#28a745' }}>
                    ₹{(Number(viewingPayroll.basicSalary) + Number(viewingPayroll.allowances || 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <h3 style={{ color: '#06385A', marginBottom: 15 }}>Deductions</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Total Deductions</span>
                  <span style={{ fontWeight: 'bold', color: '#dc3545' }}>₹{Number(viewingPayroll.deductions || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div style={{ background: '#f8f9fa', padding: 20, borderRadius: 6, marginTop: 30 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 18, fontWeight: 'bold' }}>Net Salary</span>
                  <span style={{ fontSize: 24, fontWeight: 'bold', color: '#06385A' }}>
                    ₹{Number(viewingPayroll.netSalary).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 30, textAlign: 'center', paddingTop: 20, borderTop: '1px solid #ddd' }}>
                <p style={{ margin: 0, fontSize: 12, color: '#666' }}>This is a computer-generated salary slip</p>
              </div>
            </div>

            <button onClick={() => setViewingPayroll(null)} className="btn-secondary" style={{ marginTop: 20, width: '100%' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
