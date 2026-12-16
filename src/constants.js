const BCRYPT_SALT_ROUNDS = 12;

const USER_ROLES = Object.freeze({
  CUSTOMER: "customer",
  AGENT: "agent",
  ADMIN: "admin",
});

const TICKET_STATUSES = Object.freeze({
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
});

const TICKET_PRIORITIES = Object.freeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
});

const PG_ERROR_CODES = Object.freeze({
  UNIQUE_VIOLATION: "23505",
});

export {
  BCRYPT_SALT_ROUNDS,
  USER_ROLES,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
  PG_ERROR_CODES,
};
