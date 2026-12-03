import { reactive } from "vue";
import { CATEGORIES } from "../utils/format";
import { apiFetch } from "./api";

export const categories = reactive({ ...CATEGORIES });

export const loadCategories = async () => {
  const data = await apiFetch("/categories");
  Object.assign(categories, data.categories);
};

export const saveCategory = (slug, name) =>
  apiFetch("/categories/" + encodeURIComponent(slug), { method: "PUT", body: { name } });
