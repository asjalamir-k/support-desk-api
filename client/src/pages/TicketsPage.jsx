import { useEffect, useState } from "react";
import { api } from "../api/index.js";
import { useAuth } from "../auth/AuthContext.jsx";

const EMPTY_MESSAGE = {
  customer: "You haven't created any tickets yet.",
  agent: "No tickets are assigned to you yet.",
  admin: "There are no tickets yet.",
};

const HEADING = {
  customer: "My tickets",
  agent: "Tickets assigned to me",
  admin: "All tickets",
};

// Read-only list for now. Detail, create and role actions come next step.
const TicketsPage = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .request("/tickets")
      .then(setTickets)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section>
      <h1>{HEADING[user.role]}</h1>

      {error && <p className="error">{error}</p>}
      {!error && tickets === null && <p className="muted">Loading…</p>}
      {tickets?.length === 0 && (
        <p className="muted">{EMPTY_MESSAGE[user.role]}</p>
      )}

      {tickets?.length > 0 && (
        <table className="table card">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>{t.title}</td>
                <td>
                  <span className={`badge status-${t.status}`}>
                    {t.status.replace("_", " ")}
                  </span>
                </td>
                <td>{t.priority}</td>
                <td>{new Date(t.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

export { TicketsPage };
