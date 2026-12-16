import { pool } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";
import { TICKET_STATUSES } from "../constants.js";
import { getTicketForUser } from "./ticket.service.js";

const COMMENT_SELECT = `
  SELECT cm.id, cm.ticket_id AS "ticketId", cm.body,
         cm.author_id AS "authorId", u.full_name AS "authorName",
         u.role AS "authorRole", cm.created_at AS "createdAt"
  FROM comments cm
  JOIN users u ON u.id = cm.author_id`;

// Who may read/write comments = who may see the ticket. getTicketForUser
// already applies the role/ownership rules and throws 404 otherwise.
const listComments = async (ticketId, user) => {
  await getTicketForUser(ticketId, user);

  const result = await pool.query(
    `${COMMENT_SELECT}
     WHERE cm.ticket_id = $1
     ORDER BY cm.created_at ASC
     LIMIT 200`,
    [ticketId]
  );

  return result.rows;
};

const addComment = async (ticketId, user, body) => {
  const ticket = await getTicketForUser(ticketId, user);

  if (ticket.status === TICKET_STATUSES.CLOSED) {
    throw new ApiError(409, "A closed ticket cannot be commented on");
  }

  const inserted = await pool.query(
    `INSERT INTO comments (ticket_id, author_id, body)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [ticketId, user.id, body]
  );

  const result = await pool.query(`${COMMENT_SELECT} WHERE cm.id = $1`, [
    inserted.rows[0].id,
  ]);
  return result.rows[0];
};

export { listComments, addComment };
