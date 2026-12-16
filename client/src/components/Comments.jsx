import { useEffect, useState } from "react";
import { api } from "../api/index.js";
import { FormErrors } from "./FormErrors.jsx";

// GET  /tickets/:id/comments → thread (oldest first)
// POST /tickets/:id/comments → add one; the backend returns 409 when closed,
// so the form is hidden for closed tickets.
const Comments = ({ ticketId, isClosed }) => {
  const [comments, setComments] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .request(`/tickets/${ticketId}/comments`)
      .then(setComments)
      .catch(setLoadError);
  }, [ticketId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const comment = await api.request(`/tickets/${ticketId}/comments`, {
        method: "POST",
        body: { body },
      });
      setComments((list) => [...list, comment]);
      setBody("");
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <h2>Comments</h2>

      {loadError && <p className="error">{loadError.message}</p>}
      {!comments && !loadError && <p className="muted">Loading…</p>}
      {comments?.length === 0 && <p className="muted">No comments yet.</p>}
      {comments?.map((c) => (
        <div key={c.id} className="comment">
          <div className="comment-meta">
            <strong>{c.authorName}</strong>{" "}
            <span className="badge">{c.authorRole}</span>{" "}
            <span className="muted">
              {new Date(c.createdAt).toLocaleString()}
            </span>
          </div>
          <p className="comment-body">{c.body}</p>
        </div>
      ))}

      {isClosed ? (
        <p className="muted">This ticket is closed, so no new comments.</p>
      ) : (
        <form className="stack wide" onSubmit={handleSubmit}>
          <label>
            Add a comment
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </label>
          <FormErrors error={error} />
          <div className="row">
            <button type="submit" disabled={saving || !body.trim()}>
              {saving ? "Posting…" : "Post comment"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export { Comments };
