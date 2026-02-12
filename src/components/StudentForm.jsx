import React, { useState } from "react";

export default function StudentForm({ onStudentAdded, editingStudent, onStudentEdited }) {
  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [age, setAge] = useState("");
  const [className, setClassName] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [joinedDate, setJoinedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0,10);
  });

  // populate when editingStudent changes
  React.useEffect(() => {
    if (editingStudent) {
      setName(editingStudent.name || "");
      setFatherName(editingStudent.fatherName || "");
      setAge(editingStudent.age || "");
      setClassName(editingStudent.className || "");
      setGender(editingStudent.gender || "");
      setPhone(editingStudent.phone || "");
      setEmail(editingStudent.email || "");
      setJoinedDate(editingStudent.joinedDate ? (new Date(editingStudent.joinedDate).toISOString().slice(0,10)) : (new Date().toISOString().slice(0,10)));
    }
  }, [editingStudent]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation: class must be 1-10
    const classNum = parseInt(className, 10);
    if (isNaN(classNum) || classNum < 1 || classNum > 10) {
      alert('Class must be a number between 1 and 10');
      return;
    }

    // Validation: phone must be 10 digits
    const digits = (phone || '').replace(/\D/g, '');
    if (digits.length !== 10) {
      alert('Phone number must be 10 digits');
      return;
    }

    // Validation: email required and must contain @
    if (!email || email.indexOf('@') === -1) {
      alert('Please enter a valid email address');
      return;
    }

    const existing = JSON.parse(localStorage.getItem("students")) || [];

    if (editingStudent && editingStudent.id) {
      // update existing student
      const updated = existing.map((s) =>
        s.id === editingStudent.id ? { ...s, name, fatherName, age, className, gender, phone, email, joinedDate } : s
      );
      localStorage.setItem("students", JSON.stringify(updated));
      alert("Student Updated!");
      try { window.dispatchEvent(new CustomEvent('studentUpdated', { detail: { id: editingStudent.id, name, className } })); } catch (e) {}
      if (onStudentEdited) onStudentEdited();
    } else {
      const newStudent = {
        id: "STU" + Date.now().toString().slice(-5),
        roll: existing.length + 1,
        name,
        fatherName,
        age,
        className,
        gender,
        phone,
        email,
        createdAt: Date.now(),
        joinedDate: joinedDate,
      };

      const updated = [...existing, newStudent];
      localStorage.setItem("students", JSON.stringify(updated));

      alert("Student Saved!");
      try { window.dispatchEvent(new CustomEvent('studentAdded', { detail: newStudent })); } catch (e) {}
      if (onStudentAdded) onStudentAdded(); // Refresh list

      // Clear form
      setName("");
      setFatherName("");
      setAge("");
      setClassName("");
      setGender("");
      setPhone("");
      setEmail("");
      setJoinedDate(new Date().toISOString().slice(0,10));
    }

    // notify other pages
    try {
      window.dispatchEvent(new Event('studentsUpdated'));
    } catch (e) {}
  };

  return (
    <div className="card">
      <h2>Add Student</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Father Name"
          value={fatherName}
          onChange={(e) => setFatherName(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Class (1-10)"
          value={className}
          onChange={(e) => {
            const v = e.target.value;
            if (v === '') { setClassName(''); return; }
            const n = parseInt(v, 10);
            if (isNaN(n)) { setClassName(''); return; }
            // clamp to 1-10
            const clamped = Math.max(1, Math.min(10, n));
            setClassName(String(clamped));
          }}
          min={1}
          max={10}
          required
        />

        <select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          required
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <input
          type="tel"
          placeholder="Phone Number (10 digits)"
          value={phone}
          onChange={(e) => setPhone((e.target.value || '').replace(/\D/g, '').slice(0,10))}
          pattern="\d{10}"
          maxLength={10}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label style={{ marginTop: 8, display: 'block' }}>Joined Date</label>
        <input type="date" value={joinedDate} onChange={(e) => setJoinedDate(e.target.value)} />

        <button type="submit">Save Student</button>
      </form>
    </div>
  );
}
