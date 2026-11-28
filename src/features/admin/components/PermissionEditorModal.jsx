import { useMemo, useState } from "react";

import Modal from "../../../components/ui/Modal";
import {
  getPermissionGroup,
  getPermissionGroupLabel,
} from "../../../lib/permissions";

const PERMISSION_PATTERN = /^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/;
const ACTIONS = ["view", "create", "edit", "delete", "manage"];
const DEFAULT_MODULES = ["tickets", "users", "roles", "permissions", "reports"];

export default function PermissionEditorModal({
  permission,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(permission);
  const [name, setName] = useState(permission?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const groupKey = getPermissionGroup(name.trim());
  const groupLabel = getPermissionGroupLabel(groupKey);

  const suggestions = useMemo(() => {
    const module = name.includes(".")
      ? name.split(".")[0]
      : DEFAULT_MODULES[0];

    return ACTIONS.map((action) => `${module}.${action}`);
  }, [name]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim().toLowerCase();

    if (!cleanName) {
      setError("Permission name is required.");
      return;
    }

    if (!PERMISSION_PATTERN.test(cleanName) || cleanName.length > 100) {
      setError(
        "Use a module.action name such as tickets.create. Letters, numbers, dots, hyphens and underscores are allowed.",
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({ name: cleanName });
    } catch (err) {
      setError(err.message || "Failed to save the permission.");
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit permission" : "Create permission"}
      subtitle="Use module.action naming so permissions stay grouped by resource."
      size="md"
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
            form="permission-editor-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving
              ? "Saving…"
              : isEditing
                ? "Save changes"
                : "Create permission"}
          </button>
        </>
      }
    >
      <form
        id="permission-editor-form"
        className="stack"
        onSubmit={handleSubmit}
      >
        <div className="field">
          <label className="field-label" htmlFor="permission-name">
            Permission name
          </label>
          <input
            id="permission-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="tickets.create"
            maxLength={100}
            autoFocus
          />
          <p className="field-hint">
            Group: <strong>{groupLabel}</strong>
          </p>
        </div>

        <div className="field">
          <span className="field-label">Quick suggestions</span>
          <div className="suggestion-chips">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={`suggestion-chip ${
                  name.trim().toLowerCase() === suggestion ? "active" : ""
                }`}
                onClick={() => setName(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {isEditing && (
          <div className="callout callout-info">
            <strong>Used by {permission.roles_count} role(s).</strong>
            {permission.roles.length > 0 ? (
              <span> {permission.roles.map((role) => role.name).join(", ")}</span>
            ) : (
              <span> Not assigned to any role yet.</span>
            )}
          </div>
        )}

        {error && <p className="error-message">{error}</p>}
      </form>
    </Modal>
  );
}
