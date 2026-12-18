import test from "node:test";
import assert from "node:assert/strict";
import {
  buildReportPayload,
  fetchDamageReports,
  filterReports,
  formatReportDate,
  reportErrorMessage,
  submitDamageReport,
} from "../src/pages/reportsUtils.js";

test("valid report trims description and normalizes IDs", () => {
  assert.deepEqual(buildReportPayload({ bike_id: "12", rental_id: "24", description: "  Brake damaged  " }), {
    bike_id: 12, rental_id: 24, description: "Brake damaged",
  });
});

test("optional rental is null", () => {
  assert.equal(buildReportPayload({ bike_id: "1", rental_id: "", description: "Flat tire" }).rental_id, null);
});

test("invalid bike and rental IDs are rejected", () => {
  for (const bad of ["", "-1", "0", "2.5", "abc", "1e2", "9007199254740992"]) {
    assert.throws(() => buildReportPayload({ bike_id: bad, rental_id: "", description: "Damage" }), /Bike ID/);
  }
  for (const bad of ["-1", "0", "2.5", "abc"]) {
    assert.throws(() => buildReportPayload({ bike_id: "1", rental_id: bad, description: "Damage" }), /Rental ID/);
  }
});

test("whitespace-only description is rejected", () => {
  assert.throws(() => buildReportPayload({ bike_id: "1", description: " \n " }), /describe/);
});

test("POST uses the exact endpoint and request body", async () => {
  const api = {
    async post(path, body) {
      assert.equal(path, "/reports");
      assert.deepEqual(body, { bike_id: 3, rental_id: null, description: "Damaged brake" });
      return { data: { success: true, message: "Damage report submitted successfully.", data: { damage_report_id: 7 } } };
    },
  };
  const message = await submitDamageReport(api, { bike_id: "3", rental_id: "", description: " Damaged brake " });
  assert.equal(message, "Damage report submitted successfully.");
});

test("POST failure is not shown as success", async () => {
  const api = { post: async () => ({ data: { success: false, message: "Bike not found." } }) };
  await assert.rejects(submitDamageReport(api, { bike_id: "8", description: "Damage" }), /Bike not found/);
});

test("GET uses the exact endpoint and supports empty and populated lists", async () => {
  const signal = new AbortController().signal;
  for (const data of [[], [{ damage_report_id: 1, reported_by: "Test Rider" }]]) {
    const api = {
      async get(path, options) {
        assert.equal(path, "/reports");
        assert.equal(options.signal, signal);
        return { data: { success: true, data } };
      },
    };
    assert.deepEqual(await fetchDamageReports(api, signal), data);
  }
});

test("malformed GET response is rejected", async () => {
  const api = { get: async () => ({ data: { success: true, data: {} } }) };
  await assert.rejects(fetchDamageReports(api), /invalid reports response/);
});

test("400, 403 and 404 messages from backend are preserved", () => {
  for (const [status, message] of [
    [400, "The rental does not belong to the specified bike."],
    [403, "You cannot submit a report using another user's rental."],
    [404, "Bike not found."],
    [404, "Rental not found."],
  ]) {
    assert.equal(reportErrorMessage({ response: { status, data: { message } } }, "Fallback"), message);
  }
});

test("network and authorization errors have useful fallbacks", () => {
  assert.match(reportErrorMessage({ isAxiosError: true }, ""), /connection/);
  assert.match(reportErrorMessage({ response: { status: 401 } }, ""), /sign in/);
  assert.match(reportErrorMessage({ response: { status: 403 } }, ""), /permission/);
  assert.match(reportErrorMessage({ response: { status: 500 } }, ""), /server error/);
});

test("report filtering is case-insensitive and respects selected status", () => {
  const reports = [
    { damage_report_id: 1, reported_by: "Alice", report_status: "pending", bike_id: 101 },
    { damage_report_id: 2, reported_by: "Bob", report_status: "resolved", bike_id: 102 },
  ];
  assert.deepEqual(filterReports(reports, "ALICE", ""), [reports[0]]);
  assert.deepEqual(filterReports(reports, "102", "resolved"), [reports[1]]);
  assert.deepEqual(filterReports(reports, "Alice", "resolved"), []);
  assert.deepEqual(filterReports(reports, "", ""), reports);
});

test("missing and malformed dates are displayed safely", () => {
  assert.equal(formatReportDate(null), "—");
  assert.equal(formatReportDate("invalid"), "—");
  assert.notEqual(formatReportDate("2026-12-16T12:00:00Z"), "—");
});
