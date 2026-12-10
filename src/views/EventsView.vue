
<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import EventCard from "../components/EventCard.vue";
import { getEvents } from "../services/eventService";
import { categories } from "../services/categoryService";

const filters = reactive({
  q: "",
  category: "",
  city: "",
  minPrice: "",
  maxPrice: "",
  dateFrom: "",
  sort: "date_asc"
});

const events = ref([]);
const page = ref(1);
const pages = ref(1);
const total = ref(0);
const loading = ref(false);
const error = ref("");
const showFilters = ref(false);

const icons = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  filter: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
  location: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  close: "M6 6l12 12 M18 6L6 18",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 14-2l1 6 M4 12l1 6a8 8 0 0 0 14-2"
};

const activeFilters = computed(() =>
  [
    filters.category,
    filters.city,
    filters.minPrice,
    filters.maxPrice,
    filters.dateFrom
  ].filter(value => value !== "").length
);

const visiblePages = computed(() => {
  const start = Math.max(
    1,
    Math.min(page.value - 2, pages.value - 4)
  );

  const end = Math.min(pages.value, start + 4);

  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index
  );
});

const load = async () => {
  loading.value = true;
  error.value = "";

  try {
    const data = await getEvents({
      ...filters,
      page: page.value,
      limit: 9
    });

    events.value = data.events;
    pages.value = data.pages;
    total.value = data.total;

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const search = () => {
  if (loading.value) return;

  if (
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  ) {
    error.value =
      "El precio máximo debe ser mayor o igual al precio mínimo.";

    return;
  }

  page.value = 1;
  showFilters.value = false;
  load();
};

const clear = () => {
  if (loading.value) return;

  Object.assign(filters, {
    q: "",
    category: "",
    city: "",
    minPrice: "",
    maxPrice: "",
    dateFrom: "",
    sort: "date_asc"
  });

  search();
};

const selectCategory = (category) => {
  if (loading.value) return;

  filters.category = category;
  search();
};

const goTo = async (newPage) => {
  if (
    loading.value ||
    newPage < 1 ||
    newPage > pages.value ||
    newPage === page.value
  ) return;

  page.value = newPage;

  await load();

  document.getElementById("event-results")
    ?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
};

onMounted(load);
</script>

<template>
  <main class="eh-page catalog-page">

    <AppHeader />

    <!-- ENCABEZADO PRINCIPAL -->

    <section class="catalog-hero">

      <div class="hero-inner">

        <div class="hero-content">

          <div class="hero-label">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path :d="icons.calendar"/>
            </svg>

            TU PRÓXIMA EXPERIENCIA

          </div>

          <h1>
            Descubre eventos.
            <span>Vive nuevas experiencias.</span>
          </h1>

          <p>
            Encuentra actividades, conciertos,
            talleres y experiencias que se adapten
            a tus intereses.
          </p>

          <!-- BUSCADOR -->

          <form
            class="hero-search"
            @submit.prevent="search"
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path :d="icons.search"/>
            </svg>

            <input
              v-model="filters.q"
              type="search"
              placeholder="¿Qué evento estás buscando?"
              aria-label="Buscar eventos"
              :disabled="loading"
            />

            <button
              class="eh-btn"
              type="submit"
              :disabled="loading"
            >
              Buscar eventos
            </button>

          </form>

        </div>

        <!-- ILUSTRACIÓN -->

        <svg
          class="hero-art"
          viewBox="0 0 340 260"
          fill="none"
          aria-hidden="true"
        >

          <circle
            cx="170"
            cy="130"
            r="110"
            fill="var(--eh-primary-soft)"
          />

          <circle
            cx="170"
            cy="130"
            r="95"
            stroke="#93c5fd"
            stroke-dasharray="5 8"
          />

          <g transform="rotate(-8 140 130)">

            <rect
              x="65"
              y="45"
              width="165"
              height="158"
              rx="16"
              fill="var(--eh-surface)"
              stroke="#93c5fd"
              stroke-width="2"
            />

            <path
              d="M65 61a16 16 0 0 1 16-16h133a16 16 0 0 1 16 16v26H65z"
              fill="#60a5fa"
            />

            <path
              d="M105 32v29 M190 32v29"
              stroke="#2563eb"
              stroke-width="9"
              stroke-linecap="round"
            />

            <g fill="var(--eh-track)">
              <rect x="87" y="103" width="23" height="20" rx="5"/>
              <rect x="123" y="103" width="23" height="20" rx="5"/>
              <rect x="159" y="103" width="23" height="20" rx="5"/>
              <rect x="195" y="103" width="16" height="20" rx="5"/>
              <rect x="87" y="138" width="23" height="20" rx="5"/>
              <rect x="159" y="138" width="23" height="20" rx="5"/>
              <rect x="87" y="173" width="23" height="12" rx="4"/>
              <rect x="123" y="173" width="23" height="12" rx="4"/>
            </g>

            <rect
              x="123"
              y="138"
              width="23"
              height="20"
              rx="5"
              fill="#2563eb"
            />

            <path
              d="m129 148 4 4 7-8"
              stroke="white"
              stroke-width="2"
              stroke-linecap="round"
            />

          </g>

          <g transform="rotate(12 235 175)">

            <path
              d="M176 137h121v23a15 15 0 0 0 0 30v23H176v-23a15 15 0 0 0 0-30z"
              fill="#2563eb"
            />

            <path
              d="M263 145v60"
              stroke="#93c5fd"
              stroke-width="2"
              stroke-dasharray="5 5"
            />

            <path
              d="M198 158h43 M198 169h30"
              stroke="white"
              stroke-width="5"
              stroke-linecap="round"
            />

            <path
              d="m207 183 4 8 9 1-6 6 1 9-8-4-8 4 2-9-7-6 9-1z"
              fill="#fbbf24"
            />

          </g>

          <circle cx="45" cy="65" r="7" fill="#60a5fa"/>
          <circle cx="295" cy="55" r="5" fill="#93c5fd"/>
          <circle cx="70" cy="225" r="5" fill="#60a5fa"/>

          <path
            d="M282 92v18 M273 101h18"
            stroke="#60a5fa"
            stroke-width="3"
            stroke-linecap="round"
          />

        </svg>

      </div>

    </section>

    <!-- CONTENIDO -->

    <div class="eh-container catalog-container">

      <!-- CATEGORÍAS -->

      <section class="category-section">

        <div class="section-heading">

          <h2>Explora por categoría</h2>

          <p>
            Encuentra eventos relacionados
            con lo que más te gusta.
          </p>

        </div>

        <div class="category-list">

          <button
            type="button"
            class="category-button"
            :class="{ active: filters.category === '' }"
            :aria-pressed="filters.category === ''"
            :disabled="loading"
            @click="selectCategory('')"
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              aria-hidden="true"
            >
              <path :d="icons.grid"/>
            </svg>

            Todos los eventos

          </button>

          <button
            v-for="(name, key) in categories"
            :key="key"
            type="button"
            class="category-button"
            :class="{ active: filters.category === key }"
            :aria-pressed="filters.category === key"
            :disabled="loading"
            @click="selectCategory(key)"
          >
            {{ name }}
          </button>

        </div>

      </section>

      <!-- CATÁLOGO -->

      <div class="catalog-layout">

        <!-- FILTROS LATERALES -->

        <aside
          class="eh-panel filter-panel"
          :class="{ 'mobile-open': showFilters }"
        >

          <div class="filter-heading">

            <div class="filter-title">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path :d="icons.filter"/>
              </svg>

              <h2>Filtros</h2>

              <span
                v-if="activeFilters"
                class="filter-count"
              >
                {{ activeFilters }}
              </span>

            </div>

            <button
              type="button"
              class="clear-link"
              :disabled="loading"
              @click="clear"
            >
              Limpiar
            </button>

          </div>

          <p class="filter-description">
            Personaliza tu búsqueda.
          </p>

          <form @submit.prevent="search">

            <!-- CATEGORÍA -->

            <div class="filter-group">

              <div class="eh-field">

                <label for="category">
                  Categoría
                </label>

                <select
                  id="category"
                  v-model="filters.category"
                  :disabled="loading"
                >

                  <option value="">
                    Todas las categorías
                  </option>

                  <option
                    v-for="(name, key) in categories"
                    :key="key"
                    :value="key"
                  >
                    {{ name }}
                  </option>

                </select>

              </div>

            </div>

            <!-- UBICACIÓN -->

            <div class="filter-group">

              <div class="eh-field">

                <label for="city">
                  Ciudad
                </label>

                <div class="input-with-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.location"/>
                  </svg>

                  <input
                    id="city"
                    v-model="filters.city"
                    type="text"
                    placeholder="Buscar ciudad"
                    :disabled="loading"
                  />

                </div>

              </div>

            </div>

            <!-- PRECIOS -->

            <div class="filter-group">

              <h3>Rango de precio</h3>

              <div class="price-grid">

                <div class="eh-field">

                  <label for="minPrice">
                    Mínimo
                  </label>

                  <input
                    id="minPrice"
                    v-model="filters.minPrice"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="₡0"
                    :disabled="loading"
                  />

                </div>

                <div class="eh-field">

                  <label for="maxPrice">
                    Máximo
                  </label>

                  <input
                    id="maxPrice"
                    v-model="filters.maxPrice"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Sin límite"
                    :disabled="loading"
                  />

                </div>

              </div>

            </div>

            <!-- FECHA -->

            <div class="filter-group">

              <div class="eh-field">

                <label for="dateFrom">
                  Fecha del evento
                </label>

                <input
                  id="dateFrom"
                  v-model="filters.dateFrom"
                  type="date"
                  :disabled="loading"
                />

                <small>
                  Mostrar eventos a partir de esta fecha.
                </small>

              </div>

            </div>

            <!-- ACCIONES -->

            <button
              class="eh-btn apply-button"
              type="submit"
              :disabled="loading"
            >

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path :d="icons.filter"/>
              </svg>

              Aplicar filtros

            </button>

            <button
              class="eh-btn eh-btn-light reset-button"
              type="button"
              :disabled="loading"
              @click="clear"
            >
              Restablecer filtros
            </button>

          </form>

        </aside>

        <!-- RESULTADOS -->

        <section
          id="event-results"
          class="results-section"
        >

          <div class="results-heading">

            <div>

              <h2>Eventos disponibles</h2>

              <p
                class="result-count"
                aria-live="polite"
              >
                {{
                  loading
                    ? "Buscando eventos..."
                    : `${total} evento(s) encontrado(s)`
                }}
              </p>

            </div>

            <div class="results-actions">

              <button
                type="button"
                class="eh-btn eh-btn-light mobile-filter-button"
                :aria-expanded="showFilters"
                @click="showFilters = !showFilters"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path :d="icons.filter"/>
                </svg>

                Filtros

                <span v-if="activeFilters">
                  ({{ activeFilters }})
                </span>

              </button>

              <div class="sort-field">

                <label for="sort">
                  Ordenar por:
                </label>

                <select
                  id="sort"
                  v-model="filters.sort"
                  :disabled="loading"
                  @change="search"
                >

                  <option value="date_asc">
                    Próximos primero
                  </option>

                  <option value="date_desc">
                    Lejanos primero
                  </option>

                  <option value="price_asc">
                    Menor precio
                  </option>

                  <option value="price_desc">
                    Mayor precio
                  </option>

                  <option value="newest">
                    Más recientes
                  </option>

                </select>

              </div>

            </div>

          </div>

          <!-- ERROR -->

          <p
            v-if="error"
            class="eh-error"
            role="alert"
          >
            {{ error }}
          </p>

          <!-- CARGANDO -->

          <div
            v-if="loading"
            class="skeleton-grid"
            role="status"
            aria-label="Cargando eventos"
          >

            <div
              v-for="item in 6"
              :key="item"
              class="eh-panel skeleton-card"
            >

              <div class="skeleton-image"></div>

              <div class="skeleton-content">

                <div class="skeleton-line short"></div>

                <div class="skeleton-line"></div>

                <div class="skeleton-line medium"></div>

                <div class="skeleton-line short"></div>

              </div>

            </div>

          </div>

          <template v-else>

            <!-- SIN RESULTADOS -->

            <div
              v-if="!events.length && !error"
              class="eh-panel empty-state"
            >

              <div class="empty-icon">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="icons.calendar"/>
                </svg>

              </div>

              <h3>No encontramos eventos</h3>

              <p>
                Por el momento no hay eventos que
                coincidan con tu búsqueda. Prueba
                modificando los filtros.
              </p>

              <button
                type="button"
                class="eh-btn"
                @click="clear"
              >
                Ver todos los eventos
              </button>

            </div>

            <!-- TARJETAS -->

            <section
              v-if="events.length"
              class="events-grid"
            >

              <EventCard
                v-for="event in events"
                :key="event._id"
                :event="event"
              />

            </section>

            <!-- PAGINACIÓN -->

            <nav
              v-if="pages > 1 && !error"
              class="pagination"
              aria-label="Paginación de eventos"
            >

              <button
                type="button"
                class="pagination-arrow"
                :disabled="page <= 1"
                aria-label="Página anterior"
                @click="goTo(page - 1)"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="icons.left"/>
                </svg>

              </button>

              <button
                v-for="number in visiblePages"
                :key="number"
                type="button"
                class="page-button"
                :class="{ active: page === number }"
                :aria-current="page === number ? 'page' : undefined"
                :aria-label="`Página ${number}`"
                @click="goTo(number)"
              >
                {{ number }}
              </button>

              <button
                type="button"
                class="pagination-arrow"
                :disabled="page >= pages"
                aria-label="Página siguiente"
                @click="goTo(page + 1)"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="icons.right"/>
                </svg>

              </button>

            </nav>

            <p
              v-if="pages > 1 && !error"
              class="page-description"
            >
              Página {{ page }} de {{ pages }}
            </p>

          </template>

        </section>

      </div>

    </div>

    <!-- PIE DE PÁGINA -->

    <footer class="catalog-footer">

      <div class="footer-inner">

        <div class="footer-brand">

          <div class="footer-logo">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path :d="icons.calendar"/>
            </svg>

          </div>

          <div>

            <strong>EventHub</strong>

            <p>
              Conectamos personas con experiencias.
            </p>

          </div>

        </div>

        <span class="footer-copy">
          © {{ new Date().getFullYear() }} EventHub
        </span>

      </div>

    </footer>

  </main>
</template>

<style scoped>

/* =====================================
   PÁGINA PRINCIPAL
===================================== */

.catalog-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

/* =====================================
   ENCABEZADO PRINCIPAL
===================================== */

.catalog-hero {
  background: linear-gradient(
    110deg,
    var(--eh-surface),
    var(--eh-banner)
  );
  border-bottom: 1px solid var(--eh-banner-border);
}

.hero-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 35px;
  max-width: 1440px;
  min-height: 320px;
  padding: 45px 40px;
  margin: 0 auto;
}

.hero-content {
  flex: 1;
  min-width: 0;
}

.hero-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 20px;
  padding: 8px 13px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.hero-label svg {
  width: 15px;
  height: 15px;
}

.hero-content h1 {
  color: var(--eh-heading);
  font-size: clamp(28px, 4vw, 46px);
  line-height: 1.2;
  letter-spacing: -1.6px;
  margin: 20px 0 15px;
}

.hero-content h1 span {
  display: block;
  color: var(--eh-primary-text);
}

.hero-content > p {
  max-width: 590px;
  color: var(--eh-muted);
  font-size: 15px;
  line-height: 1.8;
}

.hero-art {
  width: 340px;
  max-width: 34%;
  flex-shrink: 0;
}

/* =====================================
   BUSCADOR PRINCIPAL
===================================== */

.hero-search {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 680px;
  padding: 7px 7px 7px 17px;
  margin-top: 25px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-input-border);
  border-radius: 12px;
  box-shadow: var(--eh-shadow);
}

.hero-search:focus-within {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.hero-search > svg {
  width: 21px;
  height: 21px;
  color: var(--eh-muted);
  flex-shrink: 0;
}

.hero-search input {
  flex: 1;
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--eh-text);
  padding: 12px 0;
  font-size: 14px;
  outline: none;
}

.hero-search input::placeholder {
  color: var(--eh-muted);
}

.hero-search button {
  white-space: nowrap;
  padding: 13px 19px;
  border-radius: 8px;
}

/* =====================================
   CONTENEDOR
===================================== */

.catalog-container {
  max-width: 1440px;
  padding: 32px 32px 55px;
}

/* =====================================
   CATEGORÍAS
===================================== */

.category-section {
  margin-bottom: 32px;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h2,
.results-heading h2 {
  color: var(--eh-heading);
  font-size: 22px;
  letter-spacing: -.5px;
  margin-bottom: 7px;
}

.section-heading p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.category-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--eh-surface);
  color: var(--eh-muted);
  border: 1px solid var(--eh-border);
  border-radius: 9px;
  padding: 12px 17px;
  font-size: 13px;
  font-weight: 600;
  transition: background .2s, color .2s, border-color .2s;
}

.category-button svg {
  width: 16px;
  height: 16px;
}

.category-button:hover {
  border-color: var(--eh-primary);
  color: var(--eh-primary-text);
}

.category-button.active {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
  color: var(--eh-primary-text);
}

/* =====================================
   DISTRIBUCIÓN DEL CATÁLOGO
===================================== */

.catalog-layout {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 25px;
  align-items: start;
}

/* =====================================
   FILTROS LATERALES
===================================== */

.filter-panel {
  position: sticky;
  top: 95px;
  min-width: 0;
  padding: 21px;
  border-radius: 14px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
}

.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.filter-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-title svg {
  width: 20px;
  height: 20px;
  color: var(--eh-primary-text);
}

.filter-title h2 {
  color: var(--eh-heading);
  font-size: 17px;
}

.filter-count {
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.clear-link {
  border: none;
  background: transparent;
  color: var(--eh-primary-text);
  font-size: 12px;
  font-weight: 600;
}

.clear-link:hover {
  text-decoration: underline;
}

.filter-description {
  color: var(--eh-muted);
  font-size: 12px;
  margin: 10px 0 20px;
}

.filter-group {
  padding: 18px 0;
  border-top: 1px solid var(--eh-border);
}

.filter-group .eh-field {
  margin: 0;
  min-width: 0;
}

.filter-group label,
.filter-group h3 {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
}

.filter-group h3 {
  margin-bottom: 14px;
}

.filter-group input,
.filter-group select {
  width: 100%;
  min-width: 0;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 8px;
  padding: 11px;
  font-size: 13px;
}

.filter-group input:focus,
.filter-group select:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.filter-group input::placeholder {
  color: var(--eh-muted);
}

.filter-group small {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
}

.input-with-icon {
  position: relative;
}

.input-with-icon svg {
  position: absolute;
  top: 50%;
  left: 10px;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: var(--eh-muted);
  pointer-events: none;
}

.input-with-icon input {
  padding-left: 33px;
}

.price-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.apply-button,
.reset-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  font-size: 12px;
}

.apply-button svg {
  width: 16px;
  height: 16px;
}

.reset-button {
  margin-top: 10px;
}

/* =====================================
   RESULTADOS
===================================== */

.results-section {
  min-width: 0;
  scroll-margin-top: 100px;
}

.results-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 23px;
}

.result-count {
  color: var(--eh-muted);
  font-size: 13px;
}

.results-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.sort-field {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-field label {
  color: var(--eh-muted);
  font-size: 12px;
  white-space: nowrap;
}

.sort-field select {
  min-height: 40px;
  max-width: 100%;
  padding: 9px 12px;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 8px;
  font-size: 12px;
}

.mobile-filter-button {
  display: none;
}

.mobile-filter-button svg {
  width: 17px;
  height: 17px;
}

/* =====================================
   TARJETAS DE EVENTOS
===================================== */

.events-grid,
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.events-grid > * {
  min-width: 0;
}

/* =====================================
   ESTADO DE CARGA
===================================== */

.skeleton-card {
  overflow: hidden;
  min-height: 310px;
  padding: 0;
  border-radius: 14px;
}

.skeleton-image {
  height: 165px;
  background: var(--eh-track);
  animation: pulse 1.5s ease-in-out infinite;
}

.skeleton-content {
  display: grid;
  gap: 15px;
  padding: 20px;
}

.skeleton-line {
  width: 100%;
  height: 13px;
  background: var(--eh-track);
  border-radius: 5px;
  animation: pulse 1.5s ease-in-out infinite;
}

.skeleton-line.short {
  width: 40%;
}

.skeleton-line.medium {
  width: 70%;
}

@keyframes pulse {
  50% {
    opacity: .45;
  }
}

/* =====================================
   SIN RESULTADOS
===================================== */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 350px;
  padding: 45px 25px;
  text-align: center;
  border-radius: 14px;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 80px;
  height: 80px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 22px;
  margin-bottom: 22px;
}

.empty-icon svg {
  width: 38px;
  height: 38px;
}

.empty-state h3 {
  color: var(--eh-heading);
  font-size: 21px;
  margin-bottom: 10px;
}

.empty-state p {
  max-width: 360px;
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.8;
  margin-bottom: 24px;
}

/* =====================================
   PAGINACIÓN
===================================== */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 35px;
}

.page-button,
.pagination-arrow {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  transition: background .2s;
}

.pagination-arrow svg {
  width: 18px;
  height: 18px;
}

.page-button:hover,
.pagination-arrow:hover:not(:disabled) {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.page-button.active {
  background: var(--eh-primary);
  color: #ffffff;
  border-color: var(--eh-primary);
}

.pagination-arrow:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.page-description {
  color: var(--eh-muted);
  font-size: 12px;
  text-align: center;
  margin-top: 13px;
}

/* =====================================
   PIE DE PÁGINA
===================================== */

.catalog-footer {
  background: var(--eh-surface);
  border-top: 1px solid var(--eh-border);
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  max-width: 1440px;
  padding: 27px 32px;
  margin: 0 auto;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.footer-logo {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 10px;
}

.footer-logo svg {
  width: 22px;
  height: 22px;
}

.footer-brand strong {
  color: var(--eh-heading);
  font-size: 15px;
}

.footer-brand p {
  color: var(--eh-muted);
  font-size: 11px;
  margin-top: 5px;
}

.footer-copy {
  color: var(--eh-muted);
  font-size: 12px;
}

/* =====================================
   RESPONSIVE
===================================== */

@media (max-width: 1200px) {

  .events-grid,
  .skeleton-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .catalog-layout {
    grid-template-columns: 230px minmax(0, 1fr);
    gap: 20px;
  }

  .filter-panel {
    padding: 17px;
  }

}

@media (max-width: 850px) {

  .hero-inner {
    min-height: 280px;
    padding: 32px 24px;
  }

  .hero-art {
    max-width: 30%;
  }

  .catalog-container {
    padding: 25px 20px 40px;
  }

  .catalog-layout {
    grid-template-columns: 1fr;
  }

  .filter-panel {
    display: none;
    position: static;
  }

  .filter-panel.mobile-open {
    display: block;
  }

  .mobile-filter-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

}

@media (max-width: 560px) {

  .hero-inner {
    min-height: auto;
    padding: 28px 20px;
  }

  .hero-art {
    display: none;
  }

  .hero-content h1 {
    font-size: 29px;
    letter-spacing: -.8px;
  }

  .hero-content > p {
    font-size: 13px;
  }

  .hero-search {
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px;
  }

  .hero-search input {
    width: auto;
    flex: 1;
  }

  .hero-search button {
    width: 100%;
  }

  .catalog-container {
    padding: 24px 16px 35px;
  }

  .category-list {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 8px;
  }

  .category-button {
    flex-shrink: 0;
    white-space: nowrap;
    padding: 10px 13px;
    font-size: 12px;
  }

  .events-grid,
  .skeleton-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .results-heading h2,
  .section-heading h2 {
    font-size: 20px;
  }

  .results-actions {
    width: 100%;
    justify-content: space-between;
  }

  .sort-field {
    flex: 1;
    min-width: 0;
  }

  .sort-field label {
    display: none;
  }

  .sort-field select {
    width: 100%;
  }

  .footer-inner {
    padding: 22px 16px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .skeleton-image,
  .skeleton-line {
    animation: none;
  }

  .category-button,
  .page-button,
  .pagination-arrow {
    transition: none;
  }

}

</style>
