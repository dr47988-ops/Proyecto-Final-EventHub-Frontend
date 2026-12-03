import { apiFetch } from "./api";

export const reserve = (eventId, quantity) =>
  apiFetch("/reservations", { method: "POST", body: { eventId, quantity } });
export const getReservations = (page) => apiFetch("/reservations/mine?page=" + page);
export const cancelReservation = (id) =>
  apiFetch("/reservations/" + id + "/cancel", { method: "PATCH" });
export const verifyTicket = (code) =>
  apiFetch("/reservations/tickets/verify", { method: "POST", body: { code } });
