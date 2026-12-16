import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { USER_ROLES, TICKET_STATUSES } from "../constants.js";

// Every read returns the same shape, including the customer's and agent's
// names. JOIN users twice: `c` = the customer, `a` = the assigned agent.
// LEFT JOIN for the agent, because a ticket may not be assigned yet.
const TICKET_SELECT = `
  SELECT t.id, t.title, t.description, t.status, t.priority,
         t.customer_id AS "customerId", c.full_name AS "customerName",
         t.assigned_agent_id AS "assignedAgentId",
         a.full_name AS "assignedAgentName",
         t.created_at AS "createdAt", t.updated_at AS "updatedAt"
  FROM tickets t
  JOIN users c ON c.id = t.customer_id
  LEFT JOIN users a ON a.id = t.assigned_agent_id`;

// Which tickets a user may see. The SQL text is fixed (never built from user
// input); the user's id is bound as a parameter at the given $ position.
const visibilityFilter = (user, paramPosition) => {
  switch (user.role) {
    case USER_ROLES.ADMIN:
      return { sql: "TRUE", params: [] };
    case USER_ROLES.AGENT:
      return {
        sql: `t.assigned_agent_id = $${paramPosition}`,
        params: [user.id],
      };
    case USER_ROLES.CUSTOMER:
      return { sql: `t.customer_id = $${paramPosition}`, params: [user.id] };
    default:
      return { sql: "FALSE", params: [] };
  }
};

// Internal: read one ticket with no visibility check. Only used after the
// caller was already authorized (e.g. right after an update).
const findTicketById = async (ticketId) => {
  const result = await pool.query(`${TICKET_SELECT} WHERE t.id = $1`, [
    ticketId,
  ]);
  return result.rows[0];
};

const createTicket = async ({ title, description, priority, customerId }) => {
  const result = await pool.query(
    `INSERT INTO tickets (title, description, priority, customer_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [title, description, priority, customerId]
  );

  return findTicketById(result.rows[0].id);
};

const listTicketsForUser = async (user) => {
  const filter = visibilityFilter(user, 1);

  const result = await pool.query(
    `${TICKET_SELECT}
     WHERE ${filter.sql}
     ORDER BY t.created_at DESC
     LIMIT 100`,
    filter.params
  );

  return result.rows;
};

const getTicketForUser = async (ticketId, user) => {
  const filter = visibilityFilter(user, 2);

  const result = await pool.query(
    `${TICKET_SELECT} WHERE t.id = $1 AND ${filter.sql}`,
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
     WHERE id = $1 AND status <> $5`,
    [ticketId, title, description, priority, TICKET_STATUSES.CLOSED]
  );

  if (result.rowCount === 0) {
    throw new ApiError(409, "A closed ticket cannot be edited");
  }

  return findTicketById(ticketId);
};

// PATCH: changes only the status. Agents can reach only tickets assigned to
// them; admins can reach all.
const updateTicketStatus = async (ticketId, user, status) => {
  await getTicketForUser(ticketId, user);

  await pool.query(
    `UPDATE tickets SET status = $2, updated_at = now() WHERE id = $1`,
    [ticketId, status]
  );

  return findTicketById(ticketId);
};

// Admin assigns a ticket to an agent. The DB only knows agentId is *a* user,
// so we check here that it is an existing user whose role is agent.
const assignTicket = async (ticketId, user, agentId) => {
  await getTicketForUser(ticketId, user);

  const agentResult = await pool.query("SELECT role FROM users WHERE id = $1", [
    agentId,
  ]);
  const agent = agentResult.rows[0];

  if (!agent || agent.role !== USER_ROLES.AGENT) {
    throw new ApiError(422, "Validation failed", [
      { field: "agentId", message: "agentId must belong to an existing agent" },
    ]);
  }

  const result = await pool.query(
    `UPDATE tickets
     SET assigned_agent_id = $2, updated_at = now()
     WHERE id = $1 AND status <> $3`,
    [ticketId, agentId, TICKET_STATUSES.CLOSED]
  );

  if (result.rowCount === 0) {
    throw new ApiError(409, "A closed ticket cannot be assigned");
  }

  return findTicketById(ticketId);
};

export {
  createTicket,
  listTicketsForUser,
  getTicketForUser,
  replaceTicket,
  updateTicketStatus,
  assignTicket,
};
