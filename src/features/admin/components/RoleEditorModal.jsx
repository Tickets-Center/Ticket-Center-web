import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faLock,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";

import Modal from "../../../components/ui/Modal";
import { groupPermissions } from "../../../lib/permissions";

const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 _-]*$/;

export default function RoleEditorModal({
  role,
  permissions,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(role);
  const isProtected = role?.name === "admin";

  const [name, setName] = useState(role?.name ?? "");
  const [selectedIds, setSelectedIds] = useState(
    () => new Set((role?.permissions ?? []).map((permission) => permission.id)),
  );
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filteredPermissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return permissions;

    return permissions.filter((permission) =>
      permission.name.toLowerCase().includes(query),
    );
  }, [permissions, search]);

  const groups = useMemo(
    () => groupPermissions(filteredPermissions),
    [filteredPermissions],
  );

  const togglePermission = (permissionId) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(permissionId)) next.delete(permissionId);
      else next.add(permissionId);
      return next;
    });
  };

  const toggleGroup = (group) => {
    const groupIds = group.items.map((permission) => permission.id);
    const allSelected = groupIds.every((id) => selectedIds.has(id));

    setSelectedIds((current) => {
      const next = new Set(current);
      groupIds.forEach((id) => {
        if (allSelected) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === permissions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(permissions.map((permission) => permission.id)));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();

    if (!cleanName) {
      setError("Role name is required.");
      return;
    }

    if (!NAME_PATTERN.test(cleanName) || cleanName.length > 50) {
      setError(
        "Use 1–50 letters, numbers, spaces, hyphens or underscores, starting with a letter or number.",
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        name: cleanName,
        permissions: [...selectedIds],
      });
    } catch (err) {
      setError(err.message || "Failed to save the role.");
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit role" : "Create role"}
      subtitle={
        isEditing
          ? "Update the role name and the permissions it grants."
          : "Create a role and choose the permissions it should grant."
      }
      size="lg"
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="role-editor-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? "Saving…" : isEditing ? "Save changes" : "Create role"}
          </button>
        </>
      }
    >
      <form id="role-editor-form" className="stack" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field-label" htmlFor="role-name">
            Role name
          </label>
          <div className="input-with-icon">
            <FontAwesomeIcon icon={faLock} className="input-icon" />
            <input
              id="role-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. support-agent"
              maxLength={50}
              disabled={isProtected || saving}
              autoFocus
            />
          </div>
          {isProtected ? (
            <p className="field-hint">
              The system admin role name is locked. Its permissions can still be
              updated.
            </p>
          ) : (
            <p className="field-hint">
              Letters, numbers, spaces, hyphens and underscores are allowed.
            </p>
          )}
        </div>

        <div className="permission-picker">
          <div className="permission-picker-head">
            <div>
              <span className="field-label">Permissions</span>
              <p className="field-hint">
                {selectedIds.size} of {permissions.length} selected
              </p>
            </div>
            <div className="permission-picker-actions">
              <button
                type="button"
                className="link-button"
                onClick={toggleAll}
                disabled={permissions.length === 0}
              >
                {selectedIds.size === permissions.length && permissions.length > 0
                  ? "Clear all"
                  : "Select all"}
              </button>
            </div>
          </div>

          <div className="picker-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <input
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search permissions…"
              aria-label="Search permissions"
            />
          </div>

          {permissions.length === 0 ? (
            <div className="callout callout-info">
              No permissions exist yet. Create permissions in the Permissions
              tab, then return here to assign them.
            </div>
          ) : groups.length === 0 ? (
            <p className="muted-center">No permissions match “{search}”.</p>
          ) : (
            <div className="picker-groups">
              {groups.map((group) => {
                const allSelected = group.items.every((permission) =>
                  selectedIds.has(permission.id),
                );

                return (
                  <section className="picker-group" key={group.key}>
                    <div className="picker-group-head">
                      <span>{group.label}</span>
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => toggleGroup(group)}
                      >
                        {allSelected ? "Clear" : "Select all"}
                      </button>
                    </div>

                    <div className="picker-options">
                      {group.items.map((permission) => (
                        <label
                          key={permission.id}
                          className={`picker-option ${
                            selectedIds.has(permission.id) ? "selected" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.has(permission.id)}
                            onChange={() => togglePermission(permission.id)}
                          />
                          <span className="picker-check" aria-hidden="true">
                            <FontAwesomeIcon icon={faCheck} />
                          </span>
                          <span className="picker-name">{permission.name}</span>
                        </label>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {error && <p className="error-message">{error}</p>}
      </form>
    </Modal>
  );
}
