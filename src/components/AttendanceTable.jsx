import React, { useEffect, useState } from "react";

function ensureAttendanceShape(student) {
  if (!student.attendance || typeof student.attendance !== 'object') {
    student.attendance = {};
  }
  return student;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export default function AttendanceTable() {
  const [students, setStudents] = useState([]);
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const monthIndex = viewDate.getMonth();
  const monthKey = `${year}-${String(monthIndex+1).padStart(2,'0')}`;
  const totalDays = daysInMonth(year, monthIndex);

  const prevMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() - 1);
    setViewDate(d);
  };

  const nextMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() + 1);
    setViewDate(d);
  };

  useEffect(() => {
    const load = () => {
      const saved = JSON.parse(localStorage.getItem('students')) || [];
      setStudents(saved.map(s => ensureAttendanceShape(s)));
    };
    load();
    const handler = () => load();
    window.addEventListener('studentsUpdated', handler);
    return () => window.removeEventListener('studentsUpdated', handler);
  }, [viewDate]);

  const toggleDay = (studentId, day) => {
    const saved = JSON.parse(localStorage.getItem('students')) || [];
    const updated = saved.map(s => {
      if (s.id === studentId) {
        s = ensureAttendanceShape(s);
        // normalize older array shape -> object
        if (Array.isArray(s.attendance[monthKey])) {
          const arr = s.attendance[monthKey];
          const obj = {};
          arr.forEach(d => { obj[d] = 'P'; });
          s.attendance[monthKey] = obj;
        }
        if (!s.attendance[monthKey] || typeof s.attendance[monthKey] !== 'object') s.attendance[monthKey] = {};
        const current = s.attendance[monthKey][day];
        // cycle: none -> 'P' -> 'A' -> none
        if (!current) s.attendance[monthKey][day] = 'P';
        else if (current === 'P') s.attendance[monthKey][day] = 'A';
        else delete s.attendance[monthKey][day];
      }
      return s;
    });
    localStorage.setItem('students', JSON.stringify(updated));
    try { window.dispatchEvent(new Event('studentsUpdated')); } catch(e){}
    setStudents(updated);
  };

  const editStudent = (s) => {
    const ev = new CustomEvent('editStudent', { detail: s });
    window.dispatchEvent(ev);
  };

  const computeTotals = () => {
    const saved = students;
    let totalPresent = 0;
    saved.forEach(s => {
      const arr = (s.attendance && s.attendance[monthKey]) || [];
      totalPresent += arr.length;
    });
    const possible = saved.length * totalDays || 1;
    const pct = Math.round((totalPresent / possible) * 100) || 0;
    return { totalPresent, possible, pct };
  };

  const { pct } = computeTotals();

  return (
    <div className="card attendance-grid">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <button onClick={prevMonth} style={{padding:'6px 8px'}}>◀</button>
          <h2 style={{margin:0}}>Attendance — {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
          <button onClick={nextMonth} style={{padding:'6px 8px'}}>▶</button>
        </div>
        <div style={{textAlign:'right'}}>
          <div style={{fontSize:'18px',fontWeight:700}}>{pct}%</div>
          <div style={{fontSize:'12px'}}>Month completion</div>
        </div>
      </div>

      {students.length === 0 ? (
        <p>No students available.</p>
      ) : (
        <div style={{overflowX:'auto'}}>
        <table className="attendance-month-table">
          <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Roll</th>
                  <th>Name</th>
                  <th>Class</th>
                  {Array.from({length: totalDays}, (_,i) => (
                    <th key={i+1}>{i+1}</th>
                  ))}
                  <th>Present</th>
                  <th>Absent</th>
                  <th>%</th>
                  <th>Actions</th>
                </tr>
          </thead>
          <tbody>
              {students.map(s => {
              const arr = (s.attendance && s.attendance[monthKey]) || {};
              const presentCount = Array.isArray(arr) ? arr.length : Object.values(arr).filter(v => v === 'P').length;
              const absentCount = Array.isArray(arr) ? 0 : Object.values(arr).filter(v => v === 'A').length;
              const counted = presentCount + absentCount;
              const percent = counted > 0 ? Math.round((presentCount / counted) * 100) : 0;
              const pctClamped = Math.min(100, percent);
              return (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.roll}</td>
                  <td>{s.name}</td>
                  <td>{s.className}</td>
                  {Array.from({length: totalDays}, (_,i) => {
                    const day = i+1;
                    const status = arr && typeof arr === 'object' ? arr[day] : (Array.isArray(arr) && arr.includes(day) ? 'P' : undefined);
                    const isP = status === 'P';
                    const isA = status === 'A';
                    return (
                      <td key={day} style={{padding:6,textAlign:'center'}}>
                        <button
                          onClick={() => toggleDay(s.id, day)}
                          aria-label={`Toggle day ${day} for ${s.name}`}
                          style={{
                            minWidth:36,
                            height:28,
                            borderRadius:6,
                            border:'none',
                            background: isP ? 'green' : isA ? 'crimson' : '#e6e6e6',
                            color: isP || isA ? 'white' : '#222',
                            cursor:'pointer'
                          }}
                        >{isP ? 'P' : isA ? 'A' : ''}</button>
                      </td>
                    )
                  })}
                  <td>{presentCount}</td>
                  <td>{absentCount}</td>
                  <td>{pctClamped}%</td>
                  <td>
                    <button onClick={() => editStudent(s)} style={{ background: '#06385a', color: 'white' }}>Edit</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
