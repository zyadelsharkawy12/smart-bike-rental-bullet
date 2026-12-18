import { useState } from "react";
import api from "../api/client";
import { reportErrorMessage, submitDamageReport } from "./reportsUtils";
import "./Reports.css";

const emptyForm = {
  bike_id: "",
  rental_id: "",
  description: "",
};

export default function Report() {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setMessage(null);

    try {
      const text = await submitDamageReport(api, form);
      setMessage({ type: "success", text });
      setForm(emptyForm);
    } catch (error) {
      setMessage({
        type: "error",
        text: reportErrorMessage(error, "Could not submit the damage report."),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="reports-module">
      <header className="page-header">
        <h1>Report Damage</h1>
        <p className="page-subtitle">
          Let the maintenance team know about a problem with a bike.
        </p>
      </header>

      <div className="card report-form-card">
        <form className="report-form" onSubmit={handleSubmit} aria-busy={submitting}>
          <div className="report-field">
            <label htmlFor="report-bike-id">Bike ID <span className="report-required">*</span></label>
            <input
              id="report-bike-id"
              name="bike_id"
              type="number"
              min="1"
              step="1"
              required
              value={form.bike_id}
              onChange={handleChange}
              disabled={submitting}
              placeholder="e.g. 12"
            />
          </div>
          <div className="report-field">
            <label htmlFor="report-rental-id">Rental ID <span className="report-optional">(optional)</span></label>
            <input
              id="report-rental-id"
              name="rental_id"
              type="number"
              min="1"
              step="1"
              value={form.rental_id}
              onChange={handleChange}
              disabled={submitting}
              placeholder="e.g. 24"
            />
            <small className="report-help">Enter your rental ID if the damage occurred during a rental.</small>
          </div>
          <div className="report-field">
            <label htmlFor="report-description">Damage description <span className="report-required">*</span></label>
            <textarea
              id="report-description"
              name="description"
              rows={5}
              required
              value={form.description}
              onChange={handleChange}
              disabled={submitting}
              placeholder="Describe the damage and where it is on the bike."
            />
          </div>
          {message && (
            <p
              className={`report-notice report-notice--${message.type}`}
              role={message.type === "error" ? "alert" : "status"}
            >
              {message.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary report-submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </section>
  );
}
