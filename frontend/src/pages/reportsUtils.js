// The Reports controller accepts positive integer IDs and a non-blank description.
function positiveId(value) {
  const text = String(value ?? "").trim();
  const number = Number(text);
  return /^\d+$/.test(text) && Number.isSafeInteger(number) && number > 0
    ? number
    : null;
}

export function buildReportPayload({ bike_id, rental_id, description }) {
  const bikeId = positiveId(bike_id);
  const rentalText = String(rental_id ?? "").trim();
  const rentalId = rentalText ? positiveId(rentalText) : null;
  const cleanDescription = typeof description === "string" ? description.trim() : "";

  if (!bikeId) throw new Error("Bike ID must be a positive whole number.");
  if (rentalText && !rentalId) {
    throw new Error("Rental ID must be a positive whole number.");
  }
  if (!cleanDescription) throw new Error("Please describe the bike damage.");

  return { bike_id: bikeId, rental_id: rentalId, description: cleanDescription };
}

export async function submitDamageReport(api, form) {
  const payload = buildReportPayload(form);
  const { data } = await api.post("/reports", payload);

  if (data?.success !== true) {
    throw new Error(data?.message || "The report could not be submitted.");
  }

  return data.message || "Damage report submitted successfully.";
}

export async function fetchDamageReports(api, signal) {
  const { data } = await api.get("/reports", { signal });

  if (data?.success !== true || !Array.isArray(data.data)) {
    throw new Error(data?.message || "The server returned an invalid reports response.");
  }

  return data.data;
}

export function reportErrorMessage(error, fallback) {
  const serverMessage = error?.response?.data?.message;
  if (typeof serverMessage === "string" && serverMessage.trim()) {
    return serverMessage;
  }

  if (error?.response?.status === 401) return "Your session expired. Please sign in again.";
  if (error?.response?.status === 403) return "You do not have permission for this action.";
  if (error?.response?.status >= 500) return "A server error occurred. Please try again later.";
  if (error?.isAxiosError && !error?.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }
  if (error instanceof Error && !error.isAxiosError) return error.message;
  return fallback;
}

export function formatReportDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export function filterReports(reports, search, status) {
  const query = search.trim().toLowerCase();
  return reports.filter((report) => {
    if (status && report.report_status !== status) return false;
    if (!query) return true;
    return [
      report.damage_report_id,
      report.reported_by,
      report.user_id,
      report.bike_id,
      report.qr_code,
      report.rental_id,
      report.description,
    ].some((value) => String(value ?? "").toLowerCase().includes(query));
  });
}
