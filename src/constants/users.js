export const ROLE_COLORS = {
  admin: { bg: "#0b1f3a", label: "Admin" },
  manager: { bg: "#1d4ed8", label: "Manager" },
  technician: { bg: "#0f766e", label: "Technician" },
  employee: { bg: "#475569", label: "Employee" },
  default: { bg: "#64748b", label: "Default" },
};

export function getRoleMeta(role) {
  return ROLE_COLORS[role] || ROLE_COLORS.default;
}
