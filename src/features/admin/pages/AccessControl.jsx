import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faKey,
  faLock,
  faMagnifyingGlass,
  faPenToSquare,
  faPlus,
  faShieldHalved,
  faTrashCan,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

import Navbar from "../../../components/layout/Navbar";
import AdminTabs from "../components/AdminTabs";
import PageLoader from "../../../components/ui/PageLoader";
import Toast from "../../../components/ui/Toast";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import { pluralize } from "../../../lib/format";
import {
  getPermissionGroup,
  groupPermissions,
} from "../../../lib/permissions";
import "../../../styles/admin.css";
import PermissionEditorModal from "../components/PermissionEditorModal";
import RoleEditorModal from "../components/RoleEditorModal";
import { useAccessControl } from "../hooks/useAccessControl";

function SummaryCard({ icon, value, label }) {
  return (
    <div className="summary-card">
      <span className="summary-icon" aria-hidden="true">
        <FontAwesomeIcon icon={icon} />
      </span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon" aria-hidden="true">
        <FontAwesomeIcon icon={icon} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export default function AccessControl() {
  const {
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
  } = useAccessControl();

  const [activeTab, setActiveTab] = useState("roles");
  const [roleSearch, setRoleSearch] = useState("");
  const [permissionSearch, setPermissionSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("all");
  const [roleEditor, setRoleEditor] = useState(null);
  const [permissionEditor, setPermissionEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  const notify = (type, message) => setNotice({ type, message });

  const roleAssignments = useMemo(
    () => roles.reduce((total, role) => total + role.users_count, 0),
    [roles],
  );

  const allGroups = useMemo(() => groupPermissions(permissions), [permissions]);

  const filteredRoles = useMemo(() => {
    const query = roleSearch.trim().toLowerCase();
    if (!query) return roles;

    return roles.filter(
      (role) =>
        role.name.toLowerCase().includes(query) ||
        role.permissions.some((permission) =>
          permission.name.toLowerCase().includes(query),
        ),
    );
  }, [roles, roleSearch]);

  const filteredPermissionGroups = useMemo(() => {
    const query = permissionSearch.trim().toLowerCase();

    return groupPermissions(
      permissions.filter((permission) => {
        const matchesSearch =
          !query || permission.name.toLowerCase().includes(query);
        const matchesGroup =
          groupFilter === "all" ||
          getPermissionGroup(permission.name) === groupFilter;

        return matchesSearch && matchesGroup;
      }),
    );
  }, [permissions, permissionSearch, groupFilter]);

  const handleSaveRole = async (payload) => {
    if (roleEditor.mode === "create") {
      await createRole(payload);
      notify("success", `Role “${payload.name}” created successfully.`);
    } else {
      await updateRole(roleEditor.role.id, payload);
      notify("success", `Role “${payload.name}” updated successfully.`);
    }

    setRoleEditor(null);
  };

  const handleSavePermission = async (payload) => {
    if (permissionEditor.mode === "create") {
      await createPermission(payload);
      notify("success", `Permission “${payload.name}” created successfully.`);
    } else {
      await updatePermission(permissionEditor.permission.id, payload);
      notify("success", `Permission “${payload.name}” updated successfully.`);
    }

    setPermissionEditor(null);
  };

  const openDelete = (type, item) => {
    setDeleteError("");
    setDeleteTarget({ type, item });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError("");

    try {
      if (deleteTarget.type === "role") {
        await deleteRole(deleteTarget.item.id);
        notify(
          "success",
          `Role “${deleteTarget.item.name}” deleted successfully.`,
        );
      } else {
        await deletePermission(
          deleteTarget.item.id,
          deleteTarget.item.roles_count > 0,
        );
        notify(
          "success",
          `Permission “${deleteTarget.item.name}” deleted successfully.`,
        );
      }

      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const canDeleteRole = (role) =>
    role.name !== "admin" && role.users_count === 0;

  const roleDeleteTitle = (role) => {
    if (role.name === "admin") return "The system admin role cannot be deleted.";
    if (role.users_count > 0) {
      return `Reassign ${pluralize(role.users_count, "user")} before deleting this role.`;
    }
    return `Delete ${role.name}`;
  };

  return (
    <>
      <Navbar />
      <div className="route-container admin-page">
        <header className="admin-header page-header">
          <div>
            <h1 className="page-title">Access control</h1>
            <p className="page-subtitle">
              Manage roles, permissions and the access they grant across Ticket
              Center.
            </p>
          </div>
          <Link to="/admin/users" className="btn btn-secondary">
            <FontAwesomeIcon icon={faUsers} />
            Manage users
          </Link>
        </header>

        <AdminTabs />

        {notice && (
          <Toast
            type={notice.type}
            message={notice.message}
            onClose={() => setNotice(null)}
          />
        )}

        {error && (
          <div className="callout callout-danger" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <PageLoader label="Loading roles and permissions…" />
        ) : (
          <>
            <div className="access-summary">
              <SummaryCard
                icon={faShieldHalved}
                value={roles.length}
                label={`${pluralize(roles.length, "role")}`}
              />
              <SummaryCard
                icon={faKey}
                value={permissions.length}
                label={`${pluralize(permissions.length, "permission")}`}
              />
              <SummaryCard
                icon={faUsers}
                value={roleAssignments}
                label="Role assignments"
              />
            </div>

            <div className="access-tabs" role="tablist" aria-label="Access control tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "roles"}
                className={`access-tab ${
                  activeTab === "roles" ? "access-tab-active" : ""
                }`}
                onClick={() => setActiveTab("roles")}
              >
                Roles
                <span className="access-tab-count">{roles.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "permissions"}
                className={`access-tab ${
                  activeTab === "permissions" ? "access-tab-active" : ""
                }`}
                onClick={() => setActiveTab("permissions")}
              >
                Permissions
                <span className="access-tab-count">{permissions.length}</span>
              </button>
            </div>

            {activeTab === "roles" ? (
              <section className="access-panel" role="tabpanel">
                <div className="access-toolbar">
                  <div className="search-control">
                    <FontAwesomeIcon icon={faMagnifyingGlass} />
                    <input
                      className="input"
                      value={roleSearch}
                      onChange={(event) => setRoleSearch(event.target.value)}
                      placeholder="Search roles or permissions…"
                      aria-label="Search roles"
                    />
                  </div>
                  <span className="toolbar-count">
                    {filteredRoles.length} of {roles.length}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      setRoleEditor({ mode: "create", role: null })
                    }
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    New role
                  </button>
                </div>

                {roles.length === 0 ? (
                  <EmptyState
                    icon={faShieldHalved}
                    title="No roles yet"
                    description="Create your first role to start grouping permissions for your team."
                    action={
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          setRoleEditor({ mode: "create", role: null })
                        }
                      >
                        <FontAwesomeIcon icon={faPlus} />
                        Create role
                      </button>
                    }
                  />
                ) : filteredRoles.length === 0 ? (
                  <EmptyState
                    icon={faMagnifyingGlass}
                    title="No matching roles"
                    description="Try a different search term."
                  />
                ) : (
                  <div className="role-grid">
                    {filteredRoles.map((role) => (
                      <article className="role-card" key={role.id}>
                        <div className="role-card-head">
                          <span
                            className={`role-icon ${
                              role.name === "admin" ? "role-icon-system" : ""
                            }`}
                            aria-hidden="true"
                          >
                            <FontAwesomeIcon
                              icon={
                                role.name === "admin" ? faLock : faShieldHalved
                              }
                            />
                          </span>
                          <div className="role-card-heading">
                            <div className="role-card-title">
                              <h3>{role.name}</h3>
                              {role.name === "admin" && (
                                <span className="status-chip">System</span>
                              )}
                            </div>
                            <p>
                              {role.users_count}{" "}
                              {pluralize(role.users_count, "user")} ·{" "}
                              {role.permissions.length}{" "}
                              {pluralize(role.permissions.length, "permission")}
                            </p>
                          </div>
                        </div>

                        <div className="role-permissions">
                          {role.permissions.length === 0 ? (
                            <span className="muted-text">
                              No permissions assigned
                            </span>
                          ) : (
                            <>
                              {role.permissions.slice(0, 4).map((permission) => (
                                <span
                                  className="permission-chip"
                                  key={permission.id}
                                >
                                  {permission.name}
                                </span>
                              ))}
                              {role.permissions.length > 4 && (
                                <span className="permission-chip permission-chip-more">
                                  +{role.permissions.length - 4} more
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        <div className="role-card-actions">
                          <Link
                            to={`/admin/users?role=${encodeURIComponent(role.name)}`}
                            className="btn btn-secondary btn-small"
                          >
                            <FontAwesomeIcon icon={faUsers} />
                            Users
                          </Link>
                          <button
                            type="button"
                            className="btn btn-secondary btn-small"
                            onClick={() =>
                              setRoleEditor({ mode: "edit", role })
                            }
                          >
                            <FontAwesomeIcon icon={faPenToSquare} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-small"
                            onClick={() => openDelete("role", role)}
                            disabled={!canDeleteRole(role)}
                            title={roleDeleteTitle(role)}
                          >
                            <FontAwesomeIcon icon={faTrashCan} />
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section className="access-panel" role="tabpanel">
                <div className="access-toolbar">
                  <div className="search-control">
                    <FontAwesomeIcon icon={faMagnifyingGlass} />
                    <input
                      className="input"
                      value={permissionSearch}
                      onChange={(event) =>
                        setPermissionSearch(event.target.value)
                      }
                      placeholder="Search permissions…"
                      aria-label="Search permissions"
                    />
                  </div>
                  <select
                    className="input group-filter"
                    value={groupFilter}
                    onChange={(event) => setGroupFilter(event.target.value)}
                    aria-label="Filter by module"
                  >
                    <option value="all">All modules</option>
                    {allGroups.map((group) => (
                      <option key={group.key} value={group.key}>
                        {group.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      setPermissionEditor({
                        mode: "create",
                        permission: null,
                      })
                    }
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    New permission
                  </button>
                </div>

                {permissions.length === 0 ? (
                  <EmptyState
                    icon={faKey}
                    title="No permissions yet"
                    description="Permissions use module.action names, for example tickets.create or roles.manage."
                    action={
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          setPermissionEditor({
                            mode: "create",
                            permission: null,
                          })
                        }
                      >
                        <FontAwesomeIcon icon={faPlus} />
                        Create permission
                      </button>
                    }
                  />
                ) : filteredPermissionGroups.length === 0 ? (
                  <EmptyState
                    icon={faMagnifyingGlass}
                    title="No matching permissions"
                    description="Try a different search term or module filter."
                  />
                ) : (
                  <div className="permission-groups">
                    {filteredPermissionGroups.map((group) => (
                      <section className="permission-group" key={group.key}>
                        <header className="permission-group-head">
                          <h3>{group.label}</h3>
                          <span className="permission-group-count">
                            {group.items.length}{" "}
                            {pluralize(group.items.length, "permission")}
                          </span>
                        </header>

                        <div className="permission-list">
                          {group.items.map((permission) => (
                            <div
                              className="permission-row"
                              key={permission.id}
                            >
                              <div className="permission-name">
                                <code>{permission.name}</code>
                                <span>
                                  Used by {permission.roles_count}{" "}
                                  {pluralize(permission.roles_count, "role")}
                                </span>
                              </div>

                              <div className="permission-roles">
                                {permission.roles.length === 0 ? (
                                  <span className="muted-text">
                                    Not assigned
                                  </span>
                                ) : (
                                  <>
                                    {permission.roles
                                      .slice(0, 3)
                                      .map((role) => (
                                        <span
                                          className="mini-chip"
                                          key={role.id}
                                        >
                                          {role.name}
                                        </span>
                                      ))}
                                    {permission.roles.length > 3 && (
                                      <span className="mini-chip">
                                        +{permission.roles.length - 3}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>

                              <div className="permission-actions">
                                <button
                                  type="button"
                                  className="icon-button"
                                  onClick={() =>
                                    setPermissionEditor({
                                      mode: "edit",
                                      permission,
                                    })
                                  }
                                  aria-label={`Edit ${permission.name}`}
                                  title="Edit permission"
                                >
                                  <FontAwesomeIcon icon={faPenToSquare} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-button icon-button-danger"
                                  onClick={() =>
                                    openDelete("permission", permission)
                                  }
                                  aria-label={`Delete ${permission.name}`}
                                  title="Delete permission"
                                >
                                  <FontAwesomeIcon icon={faTrashCan} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {roleEditor && (
        <RoleEditorModal
          key={`${roleEditor.mode}-${roleEditor.role?.id ?? "new"}`}
          role={roleEditor.role}
          permissions={permissions}
          onSave={handleSaveRole}
          onClose={() => setRoleEditor(null)}
        />
      )}

      {permissionEditor && (
        <PermissionEditorModal
          key={`${permissionEditor.mode}-${
            permissionEditor.permission?.id ?? "new"
          }`}
          permission={permissionEditor.permission}
          onSave={handleSavePermission}
          onClose={() => setPermissionEditor(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={
            deleteTarget.type === "role" ? "Delete role" : "Delete permission"
          }
          confirmLabel={
            deleteTarget.type === "role" ? "Delete role" : "Delete permission"
          }
          loading={deleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
        >
          <p>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget.item.name}</strong>? This cannot be undone.
          </p>

          {deleteTarget.type === "role" &&
            deleteTarget.item.users_count > 0 && (
              <div className="callout callout-danger">
                This role is assigned to {deleteTarget.item.users_count}{" "}
                {pluralize(deleteTarget.item.users_count, "user")}. Reassign them
                before deleting the role.
              </div>
            )}

          {deleteTarget.type === "permission" &&
            deleteTarget.item.roles_count > 0 && (
              <div className="callout callout-warning">
                This permission is assigned to {deleteTarget.item.roles_count}{" "}
                {pluralize(deleteTarget.item.roles_count, "role")} and will be
                removed from {deleteTarget.item.roles_count === 1 ? "it" : "them"}.
              </div>
            )}
        </ConfirmDialog>
      )}
    </>
  );
}
