// Nombres de categorías en español
export const CATEGORIES = {
  music: "Música",
  sports: "Deportes",
  technology: "Tecnología",
  art: "Arte",
  food: "Gastronomía",
  business: "Negocios",
  education: "Educación",
  other: "Otros"
};

export const STATUS_NAMES = {
  draft: "Borrador",
  published: "Publicado",
  cancelled: "Cancelado"
};

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("es-CR", {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "";

export const formatPrice = (value) =>
  value > 0 ? `₡${Number(value).toLocaleString("es-CR")}` : "Gratis";
