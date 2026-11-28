import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Navbar from "../../../components/layout/Navbar";
import AdminTabs from "../components/AdminTabs";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import PageLoader from "../../../components/ui/PageLoader";
import Toast from "../../../components/ui/Toast";
import { ROLE_COLORS, getRoleMeta } from "../../../constants/users";
import { pluralize } from "../../../lib/format";
import "../../../styles/admin.css";
import { useAdminUsers } from "../hooks/useAdminUsers";

const FALLBACK_ROLES = Object.keys(ROLE_COLORS).filter(
  (role) => role !== "default",
);

function RoleSelect({ userId, currentRole, roles, onChange }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = async (event) => {
    const nextRole = event.target.value;
    if (nextRole === currentRole) return;

    setSaving(true);
    setError("");
    try {
      await onChange(userId, nextRole);
    } catch (err) {
      setError(err.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="role-select">
      <select
        value={currentRole}
        onChange={handleChange}
        disabled={saving}
        className="role-select-input"
      >
        {currentRole === "default" && (
          <option value="default" disabled>
            Default
          </option>
        )}
        {roles.map((role) => (
          <option key={role} value={role}>
            {getRoleMeta(role).label}
          </option>
        ))}
      </select>
      {saving && <span className="muted-text">Saving…</span>}
      {error && <span className="error-message">{error}</span>}
    </div>
  );
}

export default function AdminUsers() {
  const { users, roles, loading, error, updateRole, removeUser } =
    useAdminUsers();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState(
    () => searchParams.get("role") || "all",
  );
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

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);
      const matchesRole = filterRole === "all" || user.role === filterRole;
      return matchesSearch && matchesRole;
    });
  }, [users, search, filterRole]);

  const stats = useMemo(() => {
    const counts = {};
    users.forEach((user) => {
      counts[user.role] = (counts[user.role] || 0) + 1;
    });
    return counts;
  }, [users]);

  const availableRoles = roles.length ? roles : FALLBACK_ROLES;
  const filterRoles = ["default", ...availableRoles];

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      const name = deleteTarget.name;
      await removeUser(deleteTarget.id);
      setDeleteTarget(null);
      notify("success", `User “${name}” deleted successfully.`);
    } catch (err) {
      setDeleteError(err.message || "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    await updateRole(userId, role);
    notify("success", "User role updated successfully.");
  };

  return (
    <>
      <Navbar />
      <div className="route-container admin-page">
        <header className="admin-header page-header">
          <div>
            <h1 className="page-title">User management</h1>
            <p className="page-subtitle">
              {users.length} total {pluralize(users.length, "user")} · assign
              roles and keep accounts up to date.
            </p>
          </div>
        </header>

        <AdminTabs />

        {notice && (
          <Toast
            type={notice.type}
            message={notice.message}
            onClose={() => setNotice(null)}
          />
        )}

        {users.length > 0 && (
          <div className="admin-stats">
            {Object.entries(ROLE_COLORS).map(([role, config]) => {
              const count = stats[role] || 0;
              if (!count) return null;

              return (
                <button
                  type="button"
                  key={role}
                  className={`admin-stat ${filterRole === role ? "active" : ""}`}
                  onClick={() =>
                    setFilterRole(filterRole === role ? "all" : role)
                  }
                >
                  <span className="admin-stat-count" style={{ color: config.bg }}>
                    {count}
                  </span>
                  <span className="admin-stat-label">
                    {config.label}
                    {count !== 1 ? "s" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="admin-filters">
          <input
            className="input admin-search"
            placeholder="Search by name or email…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="input admin-select"
            value={filterRole}
            onChange={(event) => setFilterRole(event.target.value)}
          >
            <option value="all">All roles</option>
            {filterRoles.map((role) => (
              <option key={role} value={role}>
                {getRoleMeta(role).label}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="error-message">{error}</p>}
        {loading && <PageLoader label="Loading users…" />}

        {!loading && !error && filtered.length === 0 && (
          <p className="muted-center">No users match your filters.</p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="admin-table-wrap desktop-table">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Verified</th>
                    <th>Joined</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr key={user.id}>
                      <td className="admin-id">#{user.id}</td>
                      <td>
                        <div className="admin-user">
                          <span className="admin-avatar">
                            {user.name[0]?.toUpperCase()}
                          </span>
                          {user.name}
                        </div>
                      </td>
                      <td className="muted-text">{user.email}</td>
                      <td>
                        <RoleSelect
                          userId={user.id}
                          currentRole={user.role}
                          roles={availableRoles}
                          onChange={handleRoleChange}
                        />
                      </td>
                      <td>
                        <span
                          className={
                            user.verified
                              ? "admin-verified"
                              : "admin-pending"
                          }
                        >
                          {user.verified ? "✓ Verified" : "⚠ Pending"}
                        </span>
                      </td>
                      <td className="muted-text admin-date">
                        {user.created_at}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-delete"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget(user);
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-cards mobile-cards">
              {filtered.map((user) => (
                <article key={user.id} className="admin-card">
                  <div className="admin-card-head">
                    <div className="admin-user">
                      <span className="admin-avatar">
                        {user.name[0]?.toUpperCase()}
                      </span>
                      <div>
                        <div className="admin-card-name">{user.name}</div>
                        <div className="muted-text">{user.email}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="admin-delete"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget(user);
                      }}
                      aria-label={`Delete ${user.name}`}
                    >
                      🗑
                    </button>
                  </div>
                  <div className="admin-card-meta">
                    <RoleSelect
                      userId={user.id}
                      currentRole={user.role}
                      roles={availableRoles}
                      onChange={updateRole}
                    />
                    <span
                      className={
                        user.verified ? "admin-verified" : "admin-pending"
                      }
                    >
                      {user.verified ? "✓ Verified" : "⚠ Pending"}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <p className="admin-count">
              Showing {filtered.length} of {users.length} users
            </p>
          </>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete user"
          confirmLabel="Delete user"
          loading={deleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
        >
          <p>
            Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
            This cannot be undone.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
