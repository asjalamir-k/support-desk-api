import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api/index.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { FormErrors } from "../components/FormErrors.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { Comments } from "../components/Comments.jsx";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  formatLabel,
} from "../constants.js";

// What each role can do here mirrors the backend rules:
//   customer (owner) → edit title/description/priority (PUT), not when closed
//   agent (assigned) / admin → change status (PATCH /status)
//   admin → assign to an agent (PATCH /assign), not when closed
const TicketDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    api
      .request(`/tickets/${id}`)
      .then(setTicket)
      .catch((err) => setLoadError(err));
  }, [id]);

  if (loadError) {
    return (
      <section>
        <BackLink />
        <p className="error">
          {loadError.status === 404
            ? "Ticket not found, or you don't have access to it."
            : loadError.message}
        </p>
      </section>
    );
  }

  if (!ticket) return <p className="muted">Loading…</p>;

  const isClosed = ticket.status === "closed";

  return (
    <section>
      <BackLink />

      <div className="card">
        <div className="page-title">
          <h1>{ticket.title}</h1>
          <StatusBadge status={ticket.status} />
        </div>
        <dl className="details">
          <dt>Priority</dt>
          <dd>{ticket.priority}</dd>
          <dt>Customer</dt>
          <dd>{ticket.customerName}</dd>
          <dt>Assigned to</dt>
          <dd>{ticket.assignedAgentName ?? "Not assigned yet"}</dd>
          <dt>Created</dt>
          <dd>{new Date(ticket.createdAt).toLocaleString()}</dd>
          <dt>Last updated</dt>
          <dd>{new Date(ticket.updatedAt).toLocaleString()}</dd>
        </dl>
        <p className="description">{ticket.description}</p>
      </div>

      {user.role === "customer" &&
        (isClosed ? (
          <p className="muted">
            This ticket is closed and can no longer be edited.
          </p>
        ) : (
          <EditTicket ticket={ticket} onSaved={setTicket} />
        ))}

      {(user.role === "agent" || user.role === "admin") && (
        <ChangeStatus ticket={ticket} onSaved={setTicket} />
      )}

      {user.role === "admin" && !isClosed && (
        <AssignAgent ticket={ticket} onSaved={setTicket} />
      )}

      <Comments ticketId={ticket.id} isClosed={isClosed} />
    </section>
  );
};

const BackLink = () => (
  <p>
    <Link to="/tickets">← Back to tickets</Link>
  </p>
);

// Runs an API call for a small form: tracks saving / error / "Saved" state.
const useAction = () => {
  const [state, setState] = useState({
    saving: false,
    error: null,
    saved: false,
  });

  const run = async (fn) => {
    setState({ saving: true, error: null, saved: false });
    try {
      await fn();
      setState({ saving: false, error: null, saved: true });
    } catch (err) {
      setState({ saving: false, error: err, saved: false });
    }
  };

  return [state, run];
};

// PUT: sends ALL editable fields, because PUT replaces the whole thing.
const EditTicket = ({ ticket, onSaved }) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [priority, setPriority] = useState(ticket.priority);
  const [state, run] = useAction();

  if (!editing) {
    return (
      <div className="card">
        <button className="secondary" onClick={() => setEditing(true)}>
          Edit ticket
        </button>
        {state.saved && <span className="ok"> Saved.</span>}
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    run(async () => {
      const updated = await api.request(`/tickets/${ticket.id}`, {
        method: "PUT",
        body: { title, description, priority },
      });
      onSaved(updated);
      setEditing(false);
    });
  };

  return (
    <div className="card">
      <h2>Edit ticket</h2>
      <form className="stack wide" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label>
          Description
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
        <FormErrors error={state.error} />
        <div className="row">
          <button type="submit" disabled={state.saving}>
            {state.saving ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => setEditing(false)}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

// PATCH: sends ONLY the status.
const ChangeStatus = ({ ticket, onSaved }) => {
  const [status, setStatus] = useState(ticket.status);
  const [state, run] = useAction();

  const handleSubmit = (e) => {
    e.preventDefault();
    run(async () => {
      onSaved(
        await api.request(`/tickets/${ticket.id}/status`, {
          method: "PATCH",
          body: { status },
        })
      );
    });
  };

  return (
    <div className="card">
      <h2>Status</h2>
      <form className="row" onSubmit={handleSubmit}>
        <select
          className="inline"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {TICKET_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatLabel(s)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={state.saving || status === ticket.status}
        >
          {state.saving ? "Updating…" : "Update status"}
        </button>
        {state.saved && <span className="ok">Status updated.</span>}
      </form>
      <FormErrors error={state.error} />
    </div>
  );
};

// Admin only: GET /users is admin-only on the backend, so only admins can
// load the agent list.
const AssignAgent = ({ ticket, onSaved }) => {
  const [agents, setAgents] = useState(null);
  const [agentId, setAgentId] = useState(ticket.assignedAgentId ?? "");
  const [state, run] = useAction();

  useEffect(() => {
    api
      .request("/users")
      .then((users) => setAgents(users.filter((u) => u.role === "agent")))
      .catch(() => setAgents([]));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    run(async () => {
      onSaved(
        await api.request(`/tickets/${ticket.id}/assign`, {
          method: "PATCH",
          body: { agentId },
        })
      );
    });
  };

  return (
    <div className="card">
      <h2>Assign to agent</h2>
      {agents?.length === 0 ? (
        <p className="muted">No agents exist yet.</p>
      ) : (
        <form className="row" onSubmit={handleSubmit}>
          <select
            className="inline"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            disabled={!agents}
          >
            <option value="" disabled>
              {agents ? "Choose an agent" : "Loading agents…"}
            </option>
            {agents?.map((a) => (
              <option key={a.id} value={a.id}>
                {a.fullName} ({a.email})
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={
              state.saving || !agentId || agentId === ticket.assignedAgentId
            }
          >
            {state.saving ? "Assigning…" : "Assign"}
          </button>
          {state.saved && <span className="ok">Assigned.</span>}
        </form>
      )}
      <FormErrors error={state.error} />
    </div>
  );
};

export { TicketDetailPage };
