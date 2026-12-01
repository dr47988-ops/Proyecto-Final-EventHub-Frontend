import { apiFetch } from "./api";

// Convierte un objeto de filtros en una cadena de consulta (ignora vacíos)
const toQuery = (filters) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  return params.toString();
};

// Eventos
export const getEvents = (filters = {}) => apiFetch(`/events?${toQuery(filters)}`);
export const getMyEvents = () => apiFetch("/events/mine");
export const getEvent = (id) => apiFetch(`/events/${id}`);
export const createEvent = (data) => apiFetch("/events", { method: "POST", body: data });
export const updateEvent = (id, data) => apiFetch(`/events/${id}`, { method: "PUT", body: data });
export const publishEvent = (id) => apiFetch(`/events/${id}/publish`, { method: "PATCH" });
export const cancelEvent = (id) => apiFetch(`/events/${id}/cancel`, { method: "PATCH" });

// Comentarios
export const getComments = (eventId, page = 1) =>
  apiFetch(`/events/${eventId}/comments?page=${page}`);
export const createComment = (eventId, data) =>
  apiFetch(`/events/${eventId}/comments`, { method: "POST", body: data });
export const updateComment = (id, data) =>
  apiFetch(`/comments/${id}`, { method: "PUT", body: data });
export const deleteComment = (id) => apiFetch(`/comments/${id}`, { method: "DELETE" });

// Estadísticas del organizador
export const getOrganizerStats = () => apiFetch("/organizer/stats");
