import { http, request } from "./client";

export const adminApi = {
  // Users -------------------------------------------------------------------
  getUsers: () => request(http.get("admin/users"), "Failed to load users."),
  updateUserRole: (userId, role) =>
    request(
      http.patch(`admin/users/${userId}/role`, { role }),
      "Failed to update the role.",
    ),
  deleteUser: (userId) =>
    request(http.delete(`admin/users/${userId}`), "Delete failed."),

  // Roles -------------------------------------------------------------------
  getRoles: () => request(http.get("admin/roles"), "Failed to load roles."),
  getManagedRoles: () =>
    request(http.get("admin/roles/manage"), "Failed to load roles."),
  createRole: (payload) =>
    request(http.post("admin/roles", payload), "Failed to create the role."),
  updateRole: (roleId, payload) =>
    request(
      http.patch(`admin/roles/${roleId}`, payload),
      "Failed to update the role.",
    ),
  deleteRole: (roleId) =>
    request(http.delete(`admin/roles/${roleId}`), "Failed to delete the role."),

  // Permissions -------------------------------------------------------------
  getPermissions: () =>
    request(http.get("admin/permissions"), "Failed to load permissions."),
  createPermission: (payload) =>
    request(
      http.post("admin/permissions", payload),
      "Failed to create the permission.",
    ),
  updatePermission: (permissionId, payload) =>
    request(
      http.patch(`admin/permissions/${permissionId}`, payload),
      "Failed to update the permission.",
    ),
  deletePermission: (permissionId, force = false) =>
    request(
      http.delete(`admin/permissions/${permissionId}`, {
        params: force ? { force: 1 } : undefined,
      }),
      "Failed to delete the permission.",
    ),
};
