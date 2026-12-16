import { formatLabel } from "../constants.js";

const StatusBadge = ({ status }) => (
  <span className={`badge status-${status}`}>{formatLabel(status)}</span>
);

export { StatusBadge };
