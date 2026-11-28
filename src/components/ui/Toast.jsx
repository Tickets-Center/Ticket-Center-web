import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

const ICONS = {
  success: faCircleCheck,
  error: faCircleExclamation,
};

export default function Toast({ type = "success", message, onClose }) {
  if (!message) return null;

  return (
    <div
      className={`toast toast-${type}`}
      role={type === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      <FontAwesomeIcon icon={ICONS[type] || ICONS.success} />
      <span className="toast-message">{message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </div>
  );
}
