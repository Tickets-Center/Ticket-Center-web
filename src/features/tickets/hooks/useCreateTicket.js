import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ticketsApi, reportsApi } from "../../../services/api/tickets";
import { validateTicketForm } from "../validations/ticket";

const INITIAL_FORM = { description: "" };

export function useCreateTicket() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const [matches, setMatches] = useState([]);
  const [stage, setStage] = useState("editing");

  const [isLoading, setIsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (serverError) setServerError("");
  }

  // Stage 1: Find compatible tickets.
  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateTicketForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setServerError("");

    try {
      const response = await ticketsApi.findSimilar({
        description: formData.description.trim(),
      });

      setMatches(
        Array.isArray(response.matches)
          ? response.matches
          : [],
      );

      setStage("results");
    } catch (err) {
      setServerError(
        err.message || "Failed to find compatible tickets.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Stage 2A: Link the report to an existing ticket.
  async function handleSelectTicket(ticketId) {
    setActionLoading(`ticket-${ticketId}`);
    setServerError("");

    try {
      await reportsApi.create({
        description: formData.description.trim(),
        ticket_id: ticketId,
      });

      navigate("/");
    } catch (err) {
      setServerError(
        err.message || "Failed to link report to ticket.",
      );
    } finally {
      setActionLoading("");
    }
  }

  // Stage 2B: Generate a new ticket and create its report.
  async function handleCreateNew() {
    setActionLoading("new");
    setServerError("");

    try {
      await ticketsApi.createFromReport({
        description: formData.description.trim(),
      });

      navigate("/");
    } catch (err) {
      setServerError(
        err.message || "Failed to create ticket and report.",
      );
    } finally {
      setActionLoading("");
    }
  }

  function handleBack() {
    setStage("editing");
    setMatches([]);
    setServerError("");
  }

  return {
    formData,
    errors,
    serverError,
    matches,
    stage,
    isLoading,
    actionLoading,

    handleChange,
    handleSubmit,
    handleSelectTicket,
    handleCreateNew,
    handleBack,
  };
}