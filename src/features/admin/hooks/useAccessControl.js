import { useCallback } from "react";

import { useAsyncData } from "../../../hooks/useAsyncData";
import { adminApi } from "../../../services/api/admin";

const toArray = (payload) =>
  Array.isArray(payload) ? payload : (payload?.data ?? []);

const byName = (left, right) => left.name.localeCompare(right.name);

const normaliseRole = (role) => ({
  ...role,
  users_count: Number(role.users_count ?? 0),
  permissions: toArray(role.permissions),
});

const normalisePermission = (permission) => ({
  ...permission,
  roles: toArray(permission.roles),
  roles_count: Number(
    permission.roles_count ?? permission.roles?.length ?? 0,
  ),
});

/**
 * Owns the Spatie role/permission workspace state. Mutations update the local
 * cache immediately using the API response, so the UI never needs a hard
 * refresh after each checkbox change.
 */
export function useAccessControl() {
  const loader = useCallback(async () => {
    const [roles, permissions] = await Promise.all([
      adminApi.getManagedRoles(),
      adminApi.getPermissions(),
    ]);

    return {
      roles: toArray(roles).map(normaliseRole).sort(byName),
      permissions: toArray(permissions).map(normalisePermission).sort(byName),
    };
  }, []);

  const { data, loading, error, setData } = useAsyncData(
    loader,
    [],
    "Failed to load roles and permissions. Make sure you have the admin role.",
  );

  const roles = data?.roles ?? [];
  const permissions = data?.permissions ?? [];

  const createRole = async (payload) => {
    const response = await adminApi.createRole(payload);
    const created = normaliseRole(response?.role ?? response);

    setData((previous) => {
      if (!previous) return previous;

      const selectedIds = new Set(
        created.permissions.map((permission) => permission.id),
      );

      return {
        roles: [...previous.roles, created].sort(byName),
        permissions: previous.permissions.map((permission) => {
          if (!selectedIds.has(permission.id)) return permission;

          const nextRoles = [
            ...permission.roles,
            { id: created.id, name: created.name },
          ];

          return { ...permission, roles: nextRoles, roles_count: nextRoles.length };
        }),
      };
    });

    return created;
  };

  const updateRole = async (roleId, payload) => {
    const response = await adminApi.updateRole(roleId, payload);
    const updated = normaliseRole(response?.role ?? response);

    setData((previous) => {
      if (!previous) return previous;

      return {
        roles: previous.roles
          .map((role) => (role.id === updated.id ? { ...role, ...updated } : role))
          .sort(byName),
        permissions: previous.permissions.map((permission) => {
          const isAssigned = updated.permissions.some(
            (entry) => entry.id === permission.id,
          );
          const withoutRole = permission.roles.filter(
            (role) => role.id !== updated.id,
          );
          const nextRoles = isAssigned
            ? [...withoutRole, { id: updated.id, name: updated.name }].sort(byName)
            : withoutRole;

          return { ...permission, roles: nextRoles, roles_count: nextRoles.length };
        }),
      };
    });

    return updated;
  };

  const deleteRole = async (roleId) => {
    await adminApi.deleteRole(roleId);

    setData((previous) => {
      if (!previous) return previous;

      return {
        roles: previous.roles.filter((role) => role.id !== roleId),
        permissions: previous.permissions.map((permission) => {
          const nextRoles = permission.roles.filter((role) => role.id !== roleId);
          return { ...permission, roles: nextRoles, roles_count: nextRoles.length };
        }),
      };
    });
  };

  const createPermission = async (payload) => {
    const response = await adminApi.createPermission(payload);
    const created = normalisePermission(
      response?.permission ?? response,
    );

    setData((previous) =>
      previous
        ? {
            ...previous,
            permissions: [...previous.permissions, created].sort(byName),
          }
        : previous,
    );

    return created;
  };

  const updatePermission = async (permissionId, payload) => {
    const response = await adminApi.updatePermission(permissionId, payload);
    const updated = normalisePermission(
      response?.permission ?? response,
    );

    setData((previous) => {
      if (!previous) return previous;

      return {
        roles: previous.roles.map((role) => ({
          ...role,
          permissions: role.permissions
            .map((permission) =>
              permission.id === updated.id
                ? { ...permission, name: updated.name }
                : permission,
            )
            .sort(byName),
        })),
        permissions: previous.permissions
          .map((permission) =>
            permission.id === updated.id ? { ...permission, ...updated } : permission,
          )
          .sort(byName),
      };
    });

    return updated;
  };

  const deletePermission = async (permissionId, force = false) => {
    await adminApi.deletePermission(permissionId, force);

    setData((previous) =>
      previous
        ? {
            roles: previous.roles.map((role) => ({
              ...role,
              permissions: role.permissions.filter(
                (permission) => permission.id !== permissionId,
              ),
            })),
            permissions: previous.permissions.filter(
              (permission) => permission.id !== permissionId,
            ),
          }
        : previous,
    );
  };

  return {
    roles,
    permissions,
    loading,
    error,
    createRole,
    updateRole,
    deleteRole,
    createPermission,
    updatePermission,
    deletePermission,
  };
}
