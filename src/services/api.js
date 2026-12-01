import { authState, refreshSession } from "./authService";

export const API_URL = "http://localhost:3000/api";

// Hace una petición a la API.
// Envía el token si existe y, si expiró, renueva la sesión y reintenta una vez.
export const apiFetch = async (path, { method = "GET", body } = {}) => {
  const send = () =>
    fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(authState.accessToken && {
          Authorization: `Bearer ${authState.accessToken}`
        })
      },
      body: body ? JSON.stringify(body) : undefined
    });

  let response = await send();

  if (response.status === 401 && authState.accessToken) {
    if (await refreshSession()) {
      response = await send();
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Si hay errores de validación, mostrarlos todos
    const detalle = data.errors?.map((e) => e.msg).join(". ");
    const error = new Error(detalle || data.message || "Ocurrió un error");
    error.status = response.status;
    throw error;
  }

  return data;
};

// Recupera la sesión una sola vez (para páginas públicas con usuario logueado)
let sessionPromise = null;

export const ensureSession = () => {
  if (authState.accessToken) return Promise.resolve();
  if (!sessionPromise) sessionPromise = refreshSession();
  return sessionPromise;
};
