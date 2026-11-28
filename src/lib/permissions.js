const GENERAL_GROUP = "general";

const GROUP_LABELS = {
  assignments: "Assignments",
  interventions: "Interventions",
  messages: "Messages",
  notifications: "Notifications",
  permissions: "Permissions",
  reports: "Reports",
  roles: "Roles",
  settings: "Settings",
  tickets: "Tickets",
  users: "Users",
};

/**
 * Permissions follow the Spatie-friendly `module.action` convention. Anything
 * without a prefix is grouped as General so custom names remain supported.
 */
export function getPermissionGroup(name = "") {
  if (!name.includes(".")) return GENERAL_GROUP;
  return name.split(".")[0].toLowerCase() || GENERAL_GROUP;
}

export function getPermissionGroupLabel(group) {
  return (
    GROUP_LABELS[group] ||
    group
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

export function groupPermissions(permissions) {
  const groups = new Map();

  permissions.forEach((permission) => {
    const key = getPermissionGroup(permission.name);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        label: getPermissionGroupLabel(key),
        items: [],
      });
    }
    groups.get(key).items.push(permission);
  });

  return [...groups.values()]
    .map((group) => ({
      ...group,
      items: group.items.sort((left, right) =>
        left.name.localeCompare(right.name),
      ),
    }))
    .sort((left, right) => {
      if (left.key === GENERAL_GROUP) return 1;
      if (right.key === GENERAL_GROUP) return -1;
      return left.label.localeCompare(right.label);
    });
}
