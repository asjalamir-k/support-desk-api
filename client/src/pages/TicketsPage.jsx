import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api/index.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";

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

  const isCustomer = user.role === "customer";

  return (
    <section>
      <div className="page-title">
        <h1>{HEADING[user.role]}</h1>
        {isCustomer && (
          <Link to="/tickets/new" className="button">
            New ticket
          </Link>
        )}
      </div>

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
              {!isCustomer && <th>Customer</th>}
              <th>Assigned to</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>
                  <Link to={`/tickets/${t.id}`}>{t.title}</Link>
                </td>
                <td>
                  <StatusBadge status={t.status} />
                </td>
                <td>{t.priority}</td>
                {!isCustomer && <td>{t.customerName}</td>}
                <td>
                  {t.assignedAgentName ?? (
                    <span className="muted">Unassigned</span>
                  )}
                </td>
                <td>{new Date(t.updatedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

export { TicketsPage };
