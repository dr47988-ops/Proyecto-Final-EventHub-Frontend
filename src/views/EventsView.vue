<script setup>
import { onMounted, reactive, ref } from "vue";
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

const load = async () => {
  loading.value = true;
  error.value = "";

  try {
    const data = await getEvents({ ...filters, page: page.value, limit: 9 });
    events.value = data.events;
    pages.value = data.pages;
    total.value = data.total;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

// Buscar desde la primera página
const search = () => {
  page.value = 1;
  load();
};

const clear = () => {
  Object.assign(filters, {
    q: "", category: "", city: "", minPrice: "", maxPrice: "", dateFrom: "", sort: "date_asc"
  });
  search();
};

const goTo = (newPage) => {
  page.value = newPage;
  load();
};

onMounted(load);
</script>

<template>
  <main class="eh-page">
    <AppHeader />

    <div class="eh-container">
      <h1 class="eh-title">Descubre eventos</h1>
      <p class="eh-subtitle">Busca por nombre, categoría, ciudad o precio.</p>

      <form class="eh-panel filters" @submit.prevent="search">
        <div class="eh-field">
          <label for="q">Buscar</label>
          <input id="q" v-model="filters.q" type="text" placeholder="Nombre o descripción" />
        </div>

        <div class="eh-field">
          <label for="category">Categoría</label>
          <select id="category" v-model="filters.category">
            <option value="">Todas</option>
            <option v-for="(name, key) in categories" :key="key" :value="key">{{ name }}</option>
          </select>
        </div>

        <div class="eh-field">
          <label for="city">Ciudad</label>
          <input id="city" v-model="filters.city" type="text" />
        </div>

        <div class="eh-field">
          <label for="minPrice">Precio mínimo</label>
          <input id="minPrice" v-model="filters.minPrice" type="number" min="0" />
        </div>

        <div class="eh-field">
          <label for="maxPrice">Precio máximo</label>
          <input id="maxPrice" v-model="filters.maxPrice" type="number" min="0" />
        </div>

        <div class="eh-field">
          <label for="dateFrom">Desde</label>
          <input id="dateFrom" v-model="filters.dateFrom" type="date" />
        </div>

        <div class="eh-field">
          <label for="sort">Ordenar por</label>
          <select id="sort" v-model="filters.sort" @change="search">
            <option value="date_asc">Fecha (próximos primero)</option>
            <option value="date_desc">Fecha (lejanos primero)</option>
            <option value="price_asc">Precio (menor a mayor)</option>
            <option value="price_desc">Precio (mayor a menor)</option>
            <option value="newest">Más recientes</option>
          </select>
        </div>

        <div class="filter-actions">
          <button class="eh-btn" type="submit">Buscar</button>
          <button class="eh-btn eh-btn-light" type="button" @click="clear">Limpiar</button>
        </div>
      </form>

      <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
      <p v-if="loading" class="eh-empty">Cargando eventos...</p>

      <template v-else>
        <p v-if="!events.length && !error" class="eh-empty">
          No se encontraron eventos con esos filtros.
        </p>

        <p v-else class="result-count">{{ total }} evento(s) encontrado(s)</p>

        <section class="events-grid">
          <EventCard v-for="event in events" :key="event._id" :event="event" />
        </section>

        <div v-if="pages > 1" class="pagination">
          <button class="eh-btn eh-btn-light eh-btn-small" :disabled="page <= 1" @click="goTo(page - 1)">
            Anterior
          </button>
          <span>Página {{ page }} de {{ pages }}</span>
          <button class="eh-btn eh-btn-light eh-btn-small" :disabled="page >= pages" @click="goTo(page + 1)">
            Siguiente
          </button>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0 16px;
  margin-bottom: 24px;
}

.filter-actions {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  margin-bottom: 16px;
}

.result-count { color: #64748b; margin-bottom: 14px; }

.events-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 30px;
}

@media (max-width: 900px) {
  .filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .events-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 560px) {
  .filters, .events-grid { grid-template-columns: 1fr; }
}
</style>
