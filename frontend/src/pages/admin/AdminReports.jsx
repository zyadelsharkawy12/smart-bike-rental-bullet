import { useEffect, useState } from "react";
import api from "../../api/client";
import {
  fetchDamageReports,
  filterReports,
  formatReportDate,
  reportErrorMessage,
} from "../reportsUtils";
import "../Reports.css";

function display(value) {
  return value ?? "—";
}

function ReportRow({ report }) {
  return (
    <tr>
      <td data-label="Report">
        <strong>#{report.damage_report_id}</strong>
        <small>{formatReportDate(report.reported_at)}</small>
      </td>
      <td data-label="Rider">
        <strong>{display(report.reported_by)}</strong>
        <small>User ID: {display(report.user_id)}</small>
      </td>
      <td data-label="Bike">
        <strong>#{report.bike_id}</strong>
        <small>QR: {display(report.qr_code)}</small>
        <small>Rental: {display(report.rental_id)}</small>
      </td>
      <td data-label="Description" className="report-description-cell">
        {display(report.description)}
      </td>
      <td data-label="Status">
        <span className="report-status">{display(report.report_status)}</span>
      </td>
      <td data-label="Review">
        <small>Reviewer: {display(report.reviewed_by_user_id)}</small>
        <small>Resolved: {formatReportDate(report.resolved_at)}</small>
      </td>
    </tr>
  );
}

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadReports() {
      try {
        const items = await fetchDamageReports(api, controller.signal);
        if (!controller.signal.aborted) {
          setReports(items);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(reportErrorMessage(error, "Could not load damage reports."));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadReports();
    return () => controller.abort();
  }, [requestId]);

  function refreshReports() {
    if (loading) return;
    setError("");
    setLoading(true);
    setRequestId((previous) => previous + 1);
  }

  const statuses = [...new Set(reports.map((report) => report.report_status).filter(Boolean))].sort();
  const activeStatus = statuses.includes(status) ? status : "";
  const visibleReports = filterReports(reports, search, activeStatus);

  return (
    <section className="reports-module">
      <header className="page-header admin-reports-heading">
        <div>
          <h1>Damage Reports</h1>
          <p className="page-subtitle">View and review damage reports submitted by riders.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={refreshReports} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      <div className="card admin-reports-card" aria-busy={loading}>
        {loading ? (
          <p className="report-empty" role="status">Loading damage reports...</p>
        ) : error ? (
          <p className="report-notice report-notice--error" role="alert">{error}</p>
        ) : reports.length === 0 ? (
          <p className="report-empty">No damage reports have been submitted.</p>
        ) : (
          <>
            <div className="admin-reports-filters">
              <div className="report-field">
                <label htmlFor="reports-search">Search reports</label>
                <input id="reports-search" type="search" placeholder="Report ID, bike ID, rider, or description" value={search} onChange={(event) => setSearch(event.target.value)} />
              </div>
              <div className="report-field">
                <label htmlFor="reports-status">Status</label>
                <select id="reports-status" value={activeStatus} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">All statuses</option>
                  {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            </div>

            <p className="report-count" role="status">
              Showing {visibleReports.length} of {reports.length} reports
            </p>

            {visibleReports.length === 0 ? (
              <p className="report-empty">No reports match your filters.</p>
            ) : (
              <div className="admin-reports-table-wrap">
                <table className="admin-reports-table">
                  <caption className="report-sr-only">Submitted damage reports</caption>
                  <thead>
                    <tr>
                      <th scope="col">Report / Date</th>
                      <th scope="col">Reported By</th>
                      <th scope="col">Bike / Rental</th>
                      <th scope="col">Description</th>
                      <th scope="col">Status</th>
                      <th scope="col">Review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleReports.map((report) => <ReportRow key={report.damage_report_id} report={report} />)}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
