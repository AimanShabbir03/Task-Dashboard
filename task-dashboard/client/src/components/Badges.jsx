import { slug } from '../utils/format.js';

export const StatusBadge = ({ value }) => <span className={`badge status-${slug(value)}`}>{value}</span>;
export const PriorityBadge = ({ value }) => <span className={`badge priority-${slug(value)}`}>{value}</span>;
