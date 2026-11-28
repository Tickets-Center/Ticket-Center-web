export const TICKET_STATUS = {
  open: { label: "Open", color: "#475569" },
  assigned: { label: "Assigned", color: "#1d4ed8" },
  in_progress: { label: "In Progress", color: "#b45309" },
  resolved: { label: "Resolved", color: "#15803d" },
  closed: { label: "Closed", color: "#334155" },
};

export const TICKET_STATUS_FILTERS = [
  "all",
  "open",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
];

export const TICKET_PRIORITY = {
  low: { label: "Low", color: "#475569" },
  normal: { label: "Normal", color: "#1d4ed8" },
  high: { label: "High", color: "#b45309" },
  critical: { label: "Critical", color: "#b91c1c" },
};

export const TICKET_PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

export const TICKET_PRIORITY_ORDER = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
};

export function getStatusMeta(status) {
  return TICKET_STATUS[status] || { label: status || "Unknown", color: "#64748b" };
}

export function getPriorityMeta(priority) {
  return TICKET_PRIORITY[priority] || null;
}
