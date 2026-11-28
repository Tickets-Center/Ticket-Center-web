import Modal from "./Modal";

export default function ConfirmDialog({
  title,
  description,
  children,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  error = "",
  onConfirm,
  onClose,
}) {
  const isDanger = tone === "danger";

  return (
    <Modal
      title={title}
      size="sm"
      onClose={loading ? () => {} : onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${isDanger ? "btn-danger" : "btn-primary"}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Working…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-dialog">
        <span
          className={`confirm-icon ${isDanger ? "confirm-icon-danger" : ""}`}
          aria-hidden="true"
        >
          !
        </span>
        <div>
          {description && <p>{description}</p>}
          {children}
          {error && <p className="error-message">{error}</p>}
        </div>
      </div>
    </Modal>
  );
}
