import { apiFetch } from "./api";

// Reportes generados por la función serverless (Lambda + API Gateway)
export const getReports = () => apiFetch("/reports");
export const createReport = (data) => apiFetch("/reports", { method: "POST", body: data });
export const getReportDownload = (id) => apiFetch(`/reports/${id}/download`);
