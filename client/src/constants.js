// Must match the backend's allowed values (src/constants.js on the server).
const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"];
const TICKET_PRIORITIES = ["low", "medium", "high", "urgent"];

const formatLabel = (value) => value.replace("_", " ");

export { TICKET_STATUSES, TICKET_PRIORITIES, formatLabel };
