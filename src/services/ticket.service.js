import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { USER_ROLES, TICKET_STATUSES } from "../constants.js";

const TICKET_COLUMNS = `id, title, description, status, priority,
  customer_id AS "customerId", assigned_agent_id AS "assignedAgentId",
  created_at AS "createdAt", updated_at AS "updatedAt"`;

// Which tickets a user may see. The SQL text is fixed (never built from user
// input); the user's id is bound as a parameter at the given $ position.
const visibilityFilter = (user, paramPosition) => {
  switch (user.role) {
    case USER_ROLES.ADMIN:
      return { sql: "TRUE", params: [] };
    case USER_ROLES.AGENT:
      return {
        sql: `assigned_agent_id = $${paramPosition}`,
        params: [user.id],
      };
    case USER_ROLES.CUSTOMER:
      return { sql: `customer_id = $${paramPosition}`, params: [user.id] };
    default:
      return { sql: "FALSE", params: [] };
  }
};

const createTicket = async ({ title, description, priority, customerId }) => {
  const result = await pool.query(
    `INSERT INTO tickets (title, description, priority, customer_id)
     VALUES ($1, $2, $3, $4)
     RETURNING ${TICKET_COLUMNS}`,
    [title, description, priority, customerId]
  );

  return result.rows[0];
};

const listTicketsForUser = async (user) => {
  const filter = visibilityFilter(user, 1);

  const result = await pool.query(
    `SELECT ${TICKET_COLUMNS}
     FROM tickets
     WHERE ${filter.sql}
     ORDER BY created_at DESC
     LIMIT 100`,
    filter.params
  );

  return result.rows;
};

const getTicketForUser = async (ticketId, user) => {
  const filter = visibilityFilter(user, 2);

  const result = await pool.query(
    `SELECT ${TICKET_COLUMNS}
     FROM tickets
     WHERE id = $1 AND ${filter.sql}`,
    [ticketId, ...filter.params]
  );

  if (result.rowCount === 0) {
    throw new ApiError(404, "Ticket not found");
  }

  return result.rows[0];
};

// PUT: replaces every client-editable field. Only the owning customer may do
// it (getTicketForUser returns 404 for anyone else), and not once closed.
const replaceTicket = async (
  ticketId,
  user,
  { title, description, priority }
) => {
  await getTicketForUser(ticketId, user);

  const result = await pool.query(
    `UPDATE tickets
     SET title = $2, description = $3, priority = $4, updated_at = now()
     WHERE id = $1 AND status <> $5
     RETURNING ${TICKET_COLUMNS}`,
    [ticketId, title, description, priority, TICKET_STATUSES.CLOSED]
  );

  if (result.rowCount === 0) {
    throw new ApiError(409, "A closed ticket cannot be edited");
  }

  return result.rows[0];
};

// PATCH: changes only the status. Agents can reach only tickets assigned to
// them; admins can reach all.
const updateTicketStatus = async (ticketId, user, status) => {
  await getTicketForUser(ticketId, user);

  const result = await pool.query(
    `UPDATE tickets
     SET status = $2, updated_at = now()
     WHERE id = $1
     RETURNING ${TICKET_COLUMNS}`,
    [ticketId, status]
  );

  return result.rows[0];
};

export {
  createTicket,
  listTicketsForUser,
  getTicketForUser,
  replaceTicket,
  updateTicketStatus,
};
