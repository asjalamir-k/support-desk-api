import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { api } from "../api/index.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { FormErrors } from "../components/FormErrors.jsx";
import { TICKET_PRIORITIES } from "../constants.js";

// Only customers create tickets (the backend enforces this too: 403).
const NewTicketPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user.role !== "customer") {
    return <Navigate to="/tickets" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const ticket = await api.request("/tickets", {
        method: "POST",
        body: { title, description, priority },
      });
      navigate(`/tickets/${ticket.id}`);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <section>
      <p>
        <Link to="/tickets">← Back to tickets</Link>
      </p>
      <div className="card">
        <h1>New ticket</h1>
        <form className="stack wide" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
              autoFocus
            />
          </label>
          <label>
            Describe the problem
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              required
            />
          </label>
          <label>
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <FormErrors error={error} />
          <div className="row">
            <button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create ticket"}
            </button>
            <Link to="/tickets" className="button secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
};

export { NewTicketPage };
