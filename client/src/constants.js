// Must match the backend's allowed values (src/constants.js on the server).
const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"];
const TICKET_PRIORITIES = ["low", "medium", "high", "urgent"];
const USER_ROLES = ["customer", "agent", "admin"];

const formatLabel = (value) => value.replace("_", " ");

export { TICKET_STATUSES, TICKET_PRIORITIES, USER_ROLES, formatLabel };
