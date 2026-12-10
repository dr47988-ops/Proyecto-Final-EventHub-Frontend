
import { ref } from "vue";

const STORAGE_KEY = "eventhub-theme";

const getInitialTheme = () => {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
  } catch {
    // Si el almacenamiento no está disponible,
    // se utiliza el tema claro.
  }

  return "light";
};

export const theme = ref(getInitialTheme());

const applyTheme = () => {
  document.documentElement.setAttribute(
    "data-theme",
    theme.value
  );

  document.documentElement.style.colorScheme = theme.value;
};

export const setTheme = (newTheme) => {
  if (!["light", "dark"].includes(newTheme)) {
    return;
  }

  theme.value = newTheme;

  try {
    localStorage.setItem(STORAGE_KEY, newTheme);
  } catch {
    // El tema puede funcionar sin almacenamiento.
  }

  applyTheme();
};

export const toggleTheme = () => {
  setTheme(theme.value === "light" ? "dark" : "light");
};

export const initTheme = () => {
  applyTheme();
};
