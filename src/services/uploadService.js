import { apiFetch } from "./api";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// Revisa el archivo antes de pedir la URL firmada
export const validateImage = (file) => {
  if (!IMAGE_TYPES.includes(file.type)) return "La imagen debe ser JPG, PNG o WEBP";
  if (file.size > MAX_IMAGE_SIZE) return "La imagen debe pesar como máximo 5 MB";
  return "";
};

// Sube la imagen de un evento directo a S3 con una URL firmada por el backend.
// Devuelve la clave que se guarda como imageKey del evento.
export const uploadEventImage = async (file) => {
  const { url, fields, key } = await apiFetch("/uploads/event-image", {
    method: "POST",
    body: { contentType: file.type, size: file.size }
  });

  const formData = new FormData();
  Object.entries(fields).forEach(([name, value]) => formData.append(name, value));
  formData.append("file", file); // S3 exige que el archivo vaya al final

  const response = await fetch(url, { method: "POST", body: formData });
  if (!response.ok) {
    throw new Error("No se pudo subir la imagen a S3");
  }

  return key;
};
