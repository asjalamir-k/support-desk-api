import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { api } from "../api/index.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { FormErrors } from "../components/FormErrors.jsx";
import { USER_ROLES } from "../constants.js";

// Admin only. Uses the three /users routes:
//   GET   /users            → list
//   POST  /users            → create (agents, or any role)
//   PATCH /users/:id/role   → change one user's role
// The backend enforces admin-only (403) — hiding this page is just UX.
const UsersPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (user.role !== "admin") return;
    api.request("/users").then(setUsers).catch(setLoadError);
  }, [user.role]);

  if (user.role !== "admin") return <Navigate to="/tickets" replace />;

  const replaceUser = (updated) =>
    setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)));

  return (
    <section>
      <div className="page-title">
        <h1>Users</h1>
      </div>

      <CreateUser onCreated={(created) => setUsers((l) => [created, ...l])} />

      {loadError && <p className="error">{loadError.message}</p>}
      {!users && !loadError && <p className="muted">Loading…</p>}
      {users && (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.fullName}</td>
                <td>{u.email}</td>
                <td>
                  {u.id === user.id ? (
                    <span className="muted">{u.role} (you)</span>
                  ) : (
                    <RoleSelect target={u} onSaved={replaceUser} />
                  )}
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

// Changing the dropdown immediately sends PATCH /users/:id/role.
const RoleSelect = ({ target, onSaved }) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = async (e) => {
    const role = e.target.value;
    setSaving(true);
    setError(null);
    try {
      onSaved(
        await api.request(`/users/${target.id}/role`, {
          method: "PATCH",
          body: { role },
        })
      );
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <select
        className="inline"
        value={target.role}
        onChange={handleChange}
        disabled={saving}
        aria-label={`Role for ${target.email}`}
      >
        {USER_ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      {error && <span className="error"> {error.message}</span>}
    </>
  );
};

const CreateUser = ({ onCreated }) => {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("agent");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [createdName, setCreatedName] = useState(null);

  if (!open) {
    return (
      <div className="card">
        <button onClick={() => setOpen(true)}>Create user</button>
        {createdName && <span className="ok"> Created {createdName}.</span>}
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const created = await api.request("/users", {
        method: "POST",
        body: { fullName, email, password, role },
      });
      onCreated(created);
      setCreatedName(created.fullName);
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("agent");
      setOpen(false);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <h2>Create user</h2>
      <form className="stack wide" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <FormErrors error={error} />
        <div className="row">
          <button type="submit" disabled={saving}>
            {saving ? "Creating…" : "Create"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export { UsersPage };
