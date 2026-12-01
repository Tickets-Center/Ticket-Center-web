import { useEffect, useRef } from "react";
import Navbar from "../../../components/layout/Navbar";
import { useCreateTicket } from "../hooks/useCreateTicket";

export default function CreateTicket() {
  const textareaRef = useRef(null);

  const {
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
  } = useCreateTicket();

  useEffect(() => {
    const element = textareaRef.current;

    if (!element) return;

    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [formData.description]);

  return (
    <>
      <Navbar />

      <div className="route-container">
        <h1 className="page-title">Create Ticket</h1>

        {serverError && (
          <p className="error-message server-error">
            {serverError}
          </p>
        )}

        {/* STEP 1: Write the problem */}
        {stage === "editing" && (
          <form
            className="ticket-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div>
              <textarea
                ref={textareaRef}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write your problem..."
                disabled={isLoading}
                className={`textarea ${
                  errors.description ? "input-error" : ""
                }`}
              />

              {errors.description && (
                <p className="error-message">
                  {errors.description}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading
                ? "Finding compatible tickets..."
                : "Find Compatible Tickets"}
            </button>
          </form>
        )}

        {/* STEP 2: Choose an existing ticket or create a new one */}
        {stage === "results" && (
          <div className="ticket-suggestions">
            <h2>Related Tickets</h2>

            <p>
              We found {matches.length} potentially compatible
              tickets for your problem.
            </p>

            {matches.length === 0 && (
              <p>
                No compatible tickets were found. You can create
                a new ticket.
              </p>
            )}

            {/* Existing ticket suggestions */}
            <div className="ticket-matches">
              {matches.map((ticket) => (
                <div
                  key={ticket.ticket_id}
                  className="ticket-match"
                >
                  <div>
                    <h3>
                      {ticket.ticket_title ||
                        `Ticket #${ticket.ticket_id}`}
                    </h3>

                    <p>
                      Ticket ID: {ticket.ticket_id}
                    </p>

                    <p>
                      Compatibility:{" "}
                      {Math.round(ticket.compatibility * 100)}%
                    </p>

                    <p>{ticket.reason}</p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!!actionLoading}
                    onClick={() =>
                      handleSelectTicket(ticket.ticket_id)
                    }
                  >
                    {actionLoading ===
                    `ticket-${ticket.ticket_id}`
                      ? "Linking..."
                      : "Select This Ticket"}
                  </button>
                </div>
              ))}
            </div>

            {/* None of the above */}
            <div className="create-new-ticket">
              <h3>None of the above?</h3>

              <p>
                If none of these tickets describes your problem,
                create a new ticket instead.
              </p>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!!actionLoading}
                onClick={handleCreateNew}
              >
                {actionLoading === "new"
                  ? "Generating and creating..."
                  : "Create New Ticket"}
              </button>
            </div>

            <button
              type="button"
              className="btn"
              disabled={!!actionLoading}
              onClick={handleBack}
            >
              Back to Description
            </button>
          </div>
        )}
      </div>
    </>
  );
}