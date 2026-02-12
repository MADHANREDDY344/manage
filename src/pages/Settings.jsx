import { useState } from "react";

export default function Settings() {
  const [username, setUsername] = useState("Chaitanya");
  const [email, setEmail] = useState("example@email.com");

  return (
    <div className="page">
      <h2>Settings</h2>

      <div className="card" style={{ width: "350px" }}>
        <label>Name</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />

        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />

        <button>Save Changes</button>
      </div>
    </div>
  );
}
