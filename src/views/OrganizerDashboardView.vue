
<script setup>
import { computed, onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import ReportsPanel from "../components/ReportsPanel.vue";
import { authState } from "../services/authService";
import { getOrganizerStats } from "../services/eventService";
import {
  STATUS_NAMES,
  formatDate,
  formatPrice
} from "../utils/format";

const stats = ref(null);
const error = ref("");
const loading = ref(true);
const section = ref("overview");

const userName = computed(() =>
  authState.user?.name?.trim().split(/\s+/)[0] || "Organizador"
);

const sections = [
  { key: "overview", label: "Vista general", icon: "dashboard" },
  { key: "events", label: "Mis eventos", icon: "calendar" },
  { key: "reports", label: "Reportes", icon: "reports" }
];

const icons = {
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15h2 M14 15h2",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  chart: "M3 3v18h18 M7 15v2 M12 10v7 M17 5v12",
  money: "M12 2v20 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  reports: "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8",
  plus: "M12 5v14 M5 12h14",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 14-2l1 6 M4 12l1 6a8 8 0 0 0 14-2",
  check: "M5 12l4 4L19 6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2",
  cancel: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 8l8 8 M16 8l-8 8",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
  arrow: "M5 12h14 M12 5l7 7-7 7"
};

const search = ref("");
const statusFilter = ref("all");

const sectionTitle = computed(() =>
  sections.find(item => item.key === section.value)?.label
  || "Vista general"
);

const indicators = computed(() => {
  if (!stats.value) return [];

  const summary = stats.value.summary;

  return [
    {
      label: "Eventos",
      value: summary.totalEvents,
      detail: `${summary.published} publicados`,
      icon: "calendar",
      color: "blue"
    },
    {
      label: "Reservas",
      value: summary.reservations,
      detail: `${summary.ticketsSold} entradas vendidas`,
      icon: "ticket",
      color: "purple"
    },
    {
      label: "Ocupación",
      value: `${summary.occupancy}%`,
      detail: "De la capacidad total",
      icon: "chart",
      color: "orange",
      progress: summary.occupancy
    },
    {
      label: "Ingresos",
      value: formatPrice(summary.revenue),
      detail: `Calificación media: ${summary.averageRating} ★`,
      icon: "money",
      color: "green"
    }
  ];
});

const eventStatuses = computed(() => {
  if (!stats.value) return [];

  const summary = stats.value.summary;

  return [
    {
      label: "Publicados",
      value: summary.published,
      color: "green",
      icon: "check"
    },
    {
      label: "Borradores",
      value: summary.draft,
      color: "orange",
      icon: "clock"
    },
    {
      label: "Cancelados",
      value: summary.cancelled,
      color: "red",
      icon: "cancel"
    }
  ];
});

const filteredEvents = computed(() => {
  const events = stats.value?.events || [];
  const query = search.value.trim().toLowerCase();

  return events.filter(event => {
    const matchesSearch =
      !query ||
      (event.title || "").toLowerCase().includes(query);

    const matchesStatus =
      statusFilter.value === "all" ||
      event.status === statusFilter.value;

    return matchesSearch && matchesStatus;
  });
});

const percentage = (value) =>
  Math.max(0, Math.min(Number(value) || 0, 100));

const loadStats = async () => {
  loading.value = true;
  error.value = "";

  try {
    stats.value = await getOrganizerStats();
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const switchSection = (next) => {
  section.value = next;
};

onMounted(loadStats);
</script>

<template>
  <main class="eh-page organizer-page">

    <AppHeader />

    <div class="organizer-layout">

      <!-- MENÚ LATERAL -->

      <aside class="organizer-sidebar">

        <div class="sidebar-heading">
          <span class="sidebar-label">
            ESPACIO DE TRABAJO
          </span>

          <h2>Organizador</h2>

          <p>Gestión de tus eventos</p>
        </div>

        <nav
          class="sidebar-nav"
          aria-label="Panel del organizador"
        >

          <span class="nav-label">GENERAL</span>

          <button
            v-for="item in sections"
            :key="item.key"
            type="button"
            :class="{ active: section === item.key }"
            :aria-pressed="section === item.key"
            @click="switchSection(item.key)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path :d="icons[item.icon]"/>
            </svg>

            {{ item.label }}
          </button>

          <div class="nav-divider"></div>

          <span class="nav-label">HERRAMIENTAS</span>

          <router-link to="/organizer/events/new">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path :d="icons.plus"/>
            </svg>

            Crear evento
          </router-link>

          <router-link to="/tickets/verify">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path :d="icons.ticket"/>
            </svg>

            Verificar entradas
          </router-link>

        </nav>

        <div class="sidebar-footer">

          <div class="footer-logo">EH</div>

          <div>
            <strong>EventHub</strong>
            <small>Panel del organizador</small>
          </div>

        </div>

      </aside>

      <!-- CONTENIDO PRINCIPAL -->

      <section class="organizer-content">

        <div class="breadcrumb">
          <span>Organizador</span>
          <span>/</span>
          <strong>{{ sectionTitle }}</strong>
        </div>

        <!-- BIENVENIDA -->

        <div
          v-if="section === 'overview'"
          class="welcome-banner"
        >

          <div class="welcome-text">

            <span class="eyebrow">
              PANEL DEL ORGANIZADOR
            </span>

            <h1>¡Hola, {{ userName }}!</h1>

            <p>
              Organiza experiencias increíbles y
              supervisa el rendimiento de tus eventos.
            </p>

            <div class="welcome-actions">

              <router-link
                to="/organizer/events/new"
                class="eh-btn"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path :d="icons.plus"/>
                </svg>

                Nuevo evento
              </router-link>

              <button
                type="button"
                class="eh-btn eh-btn-light"
                :disabled="loading"
                @click="loadStats"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="icons.refresh"/>
                </svg>

                Actualizar
              </button>

            </div>

          </div>

          <!-- ILUSTRACIÓN -->

          <svg
            class="welcome-art"
            viewBox="0 0 230 170"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="115"
              cy="85"
              r="76"
              fill="var(--eh-primary-soft)"
            />

            <circle
              cx="115"
              cy="85"
              r="61"
              stroke="#93c5fd"
              stroke-dasharray="5 7"
            />

            <rect
              x="48"
              y="33"
              width="133"
              height="110"
              rx="13"
              fill="var(--eh-surface)"
              stroke="#93c5fd"
              stroke-width="2"
            />

            <path
              d="M48 46a13 13 0 0 1 13-13h107a13 13 0 0 1 13 13v17H48z"
              fill="#60a5fa"
            />

            <path
              d="M81 23v20M148 23v20"
              stroke="#2563eb"
              stroke-width="7"
              stroke-linecap="round"
            />

            <rect
              x="69" y="106"
              width="19" height="22"
              rx="4" fill="#93c5fd"
            />

            <rect
              x="99" y="91"
              width="19" height="37"
              rx="4" fill="#60a5fa"
            />

            <rect
              x="129" y="75"
              width="19" height="53"
              rx="4" fill="#2563eb"
            />

            <circle
              cx="180"
              cy="131"
              r="25"
              fill="#2563eb"
            />

            <path
              d="m169 131 8 8 15-17"
              stroke="white"
              stroke-width="4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <circle cx="30" cy="45" r="5" fill="#93c5fd"/>
            <circle cx="202" cy="55" r="4" fill="#60a5fa"/>
          </svg>

        </div>

        <!-- ENCABEZADO DE OTRAS SECCIONES -->

        <div v-else class="page-heading">

          <div>

            <span class="eyebrow">
              GESTIÓN DE EVENTOS
            </span>

            <h1 class="eh-title">
              {{ sectionTitle }}
            </h1>

            <p>
              {{
                section === "events"
                  ? "Consulta el rendimiento y la disponibilidad de tus eventos."
                  : "Genera y consulta los reportes de tus eventos."
              }}
            </p>

          </div>

          <router-link
            v-if="section === 'events'"
            to="/organizer/events/new"
            class="eh-btn"
          >
            + Nuevo evento
          </router-link>

        </div>

        <!-- MENSAJES -->

        <p
          v-if="error && section !== 'reports'"
          class="eh-error"
          role="alert"
        >
          {{ error }}
        </p>

        <div
          v-if="loading && section !== 'reports'"
          class="loading"
          role="status"
        >
          <span class="spinner"></span>
          Cargando información de tus eventos…
        </div>

        <!-- VISTA GENERAL -->

        <template v-if="section === 'overview' && stats">

          <div class="section-heading">
            <h2>Indicadores generales</h2>
            <p>Resumen del rendimiento de tus eventos.</p>
          </div>

          <section class="cards">

            <article
              v-for="item in indicators"
              :key="item.label"
              class="eh-panel stat-card"
            >

              <div class="card-top">

                <span>{{ item.label }}</span>

                <div
                  class="card-icon"
                  :class="item.color"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons[item.icon]"/>
                  </svg>
                </div>

              </div>

              <strong>{{ item.value }}</strong>

              <small>{{ item.detail }}</small>

              <div
                v-if="item.progress !== undefined"
                class="mini-progress"
                role="progressbar"
                aria-label="Ocupación total"
                :aria-valuenow="percentage(item.progress)"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  :style="{
                    width: percentage(item.progress) + '%'
                  }"
                ></div>
              </div>

            </article>

          </section>

          <div class="dashboard-grid">

            <!-- OCUPACIÓN -->

            <section class="eh-panel chart-panel">

              <div class="section-heading">
                <h2>Ocupación por evento</h2>
                <p>Porcentaje de capacidad reservada.</p>
              </div>

              <div
                v-if="!stats.events.length"
                class="empty-state"
              >

                <div class="empty-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.calendar"/>
                  </svg>
                </div>

                <h3>Aún no tienes eventos</h3>

                <p>
                  Crea tu primer evento para
                  visualizar las estadísticas.
                </p>

                <router-link
                  to="/organizer/events/new"
                  class="eh-btn eh-btn-small"
                >
                  Crear evento
                </router-link>

              </div>

              <div
                v-for="event in stats.events"
                :key="event.id"
                class="bar-row"
              >

                <div class="bar-heading">

                  <router-link
                    :to="`/events/${event.id}`"
                    :title="event.title"
                  >
                    {{ event.title }}
                  </router-link>

                  <strong>{{ event.occupancy }}%</strong>

                </div>

                <div
                  class="bar-track"
                  role="progressbar"
                  :aria-label="event.title"
                  :aria-valuenow="percentage(event.occupancy)"
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <div
                    class="bar-fill"
                    :style="{
                      width: percentage(event.occupancy) + '%'
                    }"
                  ></div>
                </div>

                <small>
                  {{ event.ticketsSold }}
                  de {{ event.capacity }} entradas
                </small>

              </div>

            </section>

            <!-- ESTADO DE EVENTOS -->

            <section class="eh-panel status-panel">

              <div class="section-heading">
                <h2>Estado de eventos</h2>
                <p>Distribución de tus publicaciones.</p>
              </div>

              <div
                v-for="item in eventStatuses"
                :key="item.label"
                class="status-row"
              >

                <div
                  class="card-icon"
                  :class="item.color"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons[item.icon]"/>
                  </svg>
                </div>

                <span>{{ item.label }}</span>

                <strong>{{ item.value }}</strong>

              </div>

              <button
                type="button"
                class="view-events"
                @click="switchSection('events')"
              >
                Ver todos los eventos

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="icons.arrow"/>
                </svg>
              </button>

            </section>

          </div>

        </template>

        <!-- LISTADO DE EVENTOS -->

        <section
          v-if="
            stats &&
            (section === 'overview' || section === 'events')
          "
          class="eh-panel table-panel"
        >

          <div class="table-heading">

            <div class="section-heading">

              <h2>Detalle de eventos</h2>

              <p>
                Reservas, disponibilidad,
                ingresos y calificaciones.
              </p>

            </div>

            <span class="total-label">
              {{ filteredEvents.length }} eventos
            </span>

          </div>

          <!-- FILTROS -->

          <div class="filters">

            <div class="search-field">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path :d="icons.search"/>
              </svg>

              <input
                v-model="search"
                type="search"
                placeholder="Buscar evento..."
                aria-label="Buscar evento"
              />

            </div>

            <select
              v-model="statusFilter"
              aria-label="Filtrar por estado"
            >
              <option value="all">
                Todos los estados
              </option>

              <option value="published">
                Publicados
              </option>

              <option value="draft">
                Borradores
              </option>

              <option value="cancelled">
                Cancelados
              </option>

            </select>

          </div>

          <!-- TABLA -->

          <div class="table-scroll">

            <table>

              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Reservas</th>
                  <th>Vendidas / Capacidad</th>
                  <th>Disponibles</th>
                  <th>Ingresos</th>
                  <th>Calificación</th>
                </tr>
              </thead>

              <tbody>

                <tr
                  v-for="event in filteredEvents"
                  :key="event.id"
                >

                  <td>
                    <router-link
                      :to="`/events/${event.id}`"
                    >
                      {{ event.title }}
                    </router-link>
                  </td>

                  <td>{{ formatDate(event.date) }}</td>

                  <td>
                    <span
                      class="eh-chip"
                      :class="`eh-chip-${event.status}`"
                    >
                      {{ STATUS_NAMES[event.status] }}
                    </span>
                  </td>

                  <td>{{ event.reservations }}</td>

                  <td>
                    {{ event.ticketsSold }}
                    / {{ event.capacity }}
                  </td>

                  <td>{{ event.available }}</td>

                  <td class="revenue">
                    {{ formatPrice(event.revenue) }}
                  </td>

                  <td>
                    {{
                      event.commentsCount
                        ? `${event.averageRating} ★ (${event.commentsCount})`
                        : "—"
                    }}
                  </td>

                </tr>

                <tr v-if="!filteredEvents.length">

                  <td colspan="8" class="empty-table">

                    {{
                      stats.events.length
                        ? "No hay eventos que coincidan con los filtros."
                        : "No hay eventos registrados."
                    }}

                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </section>

        <!-- REPORTES AWS -->

        <section
          v-show="section === 'reports'"
          class="reports-section"
        >
          <ReportsPanel />
        </section>

      </section>

    </div>

  </main>
</template>

<style scoped>

/* =====================================
   DISTRIBUCIÓN GENERAL
===================================== */

.organizer-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.organizer-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  min-height: calc(100vh - 73px);
  max-width: 1800px;
  margin: 0 auto;
}

.organizer-content {
  min-width: 0;
  padding: 28px 32px 45px;
}

/* =====================================
   MENÚ LATERAL
===================================== */

.organizer-sidebar {
  background: var(--eh-surface);
  border-right: 1px solid var(--eh-border);
  padding: 30px 17px;
  display: flex;
  flex-direction: column;
  align-self: start;
  position: sticky;
  top: 73px;
  min-height: calc(100vh - 73px);
  max-height: calc(100vh - 73px);
  overflow-y: auto;
}

.sidebar-heading {
  padding: 0 10px;
  margin-bottom: 32px;
}

.sidebar-label,
.nav-label {
  color: var(--eh-muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.2px;
}

.sidebar-heading h2 {
  color: var(--eh-heading);
  font-size: 20px;
  margin: 9px 0 5px;
  letter-spacing: -0.5px;
}

.sidebar-heading p {
  color: var(--eh-muted);
  font-size: 12px;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.nav-label {
  padding: 0 12px;
  margin-bottom: 8px;
}

.sidebar-nav button,
.sidebar-nav a {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  border: none;
  background: transparent;
  color: var(--eh-muted);
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  padding: 13px 12px;
  border-radius: 8px;
  transition: background 0.2s, color 0.2s;
}

.sidebar-nav svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
}

.sidebar-nav button:hover,
.sidebar-nav a:hover {
  background: var(--eh-hover);
  color: var(--eh-primary-text);
}

.sidebar-nav button.active {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.sidebar-nav button.active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 4px;
  background: var(--eh-primary);
}

.nav-divider {
  height: 1px;
  background: var(--eh-border);
  margin: 17px 10px;
}

.sidebar-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid var(--eh-border);
  padding: 20px 8px 0;
  margin-top: auto;
}

.footer-logo {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  border-radius: 10px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.sidebar-footer strong {
  display: block;
  color: var(--eh-heading);
  font-size: 12px;
}

.sidebar-footer small {
  display: block;
  color: var(--eh-muted);
  font-size: 10px;
  margin-top: 4px;
}

/* =====================================
   RUTA DE NAVEGACIÓN
===================================== */

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  color: var(--eh-muted);
  font-size: 12px;
  margin-bottom: 22px;
}

.breadcrumb strong {
  color: var(--eh-text);
  font-weight: 600;
}

/* =====================================
   BIENVENIDA
===================================== */

.welcome-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-height: 190px;
  padding: 28px 34px;
  margin-bottom: 30px;
  border: 1px solid var(--eh-banner-border);
  border-radius: 16px;
  background: linear-gradient(
    115deg,
    var(--eh-surface),
    var(--eh-banner)
  );
  overflow: hidden;
}

.welcome-text {
  flex: 1;
  min-width: 0;
}

.eyebrow {
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.welcome-banner h1 {
  color: var(--eh-heading);
  font-size: clamp(24px, 3vw, 34px);
  letter-spacing: -1px;
  line-height: 1.2;
  margin: 12px 0 10px;
}

.welcome-banner p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

.welcome-art {
  width: 205px;
  max-width: 32%;
  flex-shrink: 0;
}

.welcome-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.welcome-actions svg {
  width: 16px;
  height: 16px;
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 26px;
}

.page-heading h1 {
  margin: 10px 0;
}

.page-heading p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* =====================================
   TÍTULOS
===================================== */

.section-heading {
  margin-bottom: 18px;
}

.section-heading h2 {
  color: var(--eh-heading);
  font-size: 18px;
  letter-spacing: -0.3px;
  margin-bottom: 6px;
}

.section-heading p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* =====================================
   TARJETAS
===================================== */

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 25px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 155px;
  padding: 19px;
  border-radius: 13px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--eh-shadow-lg);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.card-top span {
  color: var(--eh-muted);
  font-size: 13px;
  font-weight: 600;
}

.card-icon {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 10px;
  flex-shrink: 0;
}

.card-icon svg {
  width: 20px;
  height: 20px;
}

.card-icon.blue {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.card-icon.purple {
  background: var(--eh-purple-bg);
  color: var(--eh-purple-text);
}

.card-icon.orange {
  background: var(--eh-warning-bg);
  color: var(--eh-warning-text);
}

.card-icon.green {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.card-icon.red {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

.stat-card strong {
  color: var(--eh-heading);
  font-size: clamp(23px, 2vw, 30px);
  font-weight: 700;
  letter-spacing: -0.8px;
  margin: 13px 0 6px;
  overflow-wrap: anywhere;
}

.stat-card small {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
  margin-top: auto;
}

.mini-progress {
  height: 5px;
  background: var(--eh-track);
  border-radius: 20px;
  overflow: hidden;
  margin-top: 10px;
}

.mini-progress > div {
  height: 100%;
  background: var(--eh-primary);
  border-radius: 20px;
}

/* =====================================
   GRÁFICOS Y ESTADOS
===================================== */

.dashboard-grid {
  display: grid;
  grid-template-columns:
    minmax(0, 1.5fr)
    minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  margin-bottom: 25px;
}

.chart-panel,
.status-panel {
  min-width: 0;
  padding: 23px;
  border-radius: 14px;
}

.bar-row {
  padding: 16px 0;
  border-bottom: 1px solid var(--eh-border);
}

.bar-row:last-child {
  border-bottom: none;
}

.bar-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 10px;
}

.bar-heading a {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar-heading a:hover {
  color: var(--eh-primary-text);
}

.bar-heading strong {
  color: var(--eh-primary-text);
  font-size: 13px;
}

.bar-track {
  height: 10px;
  background: var(--eh-track);
  border-radius: 20px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(
    90deg,
    #60a5fa,
    #2563eb
  );
  border-radius: 20px;
  transition: width 0.4s ease;
}

.bar-row small {
  display: block;
  color: var(--eh-muted);
  font-size: 11px;
  margin-top: 8px;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 17px 0;
  border-bottom: 1px solid var(--eh-border);
}

.status-row span {
  flex: 1;
  color: var(--eh-text);
  font-size: 13px;
}

.status-row strong {
  color: var(--eh-heading);
  font-size: 21px;
}

.view-events {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border: none;
  border-radius: 8px;
  padding: 13px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 20px;
}

.view-events:hover {
  background: var(--eh-hover);
}

.view-events svg {
  width: 17px;
  height: 17px;
}

/* =====================================
   TABLA DE EVENTOS
===================================== */

.table-panel {
  min-width: 0;
  padding: 23px;
  border-radius: 14px;
  margin-bottom: 25px;
}

.table-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.total-label {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

/* =====================================
   FILTROS
===================================== */

.filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.search-field {
  display: flex;
  align-items: center;
  gap: 9px;
  flex: 1;
  min-width: 180px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  padding: 0 12px;
}

.search-field svg {
  width: 17px;
  height: 17px;
  color: var(--eh-muted);
  flex-shrink: 0;
}

.search-field input {
  width: 100%;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--eh-text);
  padding: 11px 0;
  font-size: 13px;
  outline: none;
}

.search-field input::placeholder {
  color: var(--eh-muted);
}

.search-field:focus-within {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.filters select {
  padding: 11px 13px;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  font-size: 13px;
  max-width: 100%;
}

.filters select:focus {
  outline: 2px solid var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

/* =====================================
   ESTILOS DE TABLA
===================================== */

.table-scroll {
  overflow-x: auto;
  border: 1px solid var(--eh-border);
  border-radius: 10px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th,
td {
  text-align: left;
  padding: 15px 13px;
  border-bottom: 1px solid var(--eh-border);
  white-space: nowrap;
}

th {
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

td {
  color: var(--eh-text);
}

tbody tr:hover {
  background: var(--eh-hover);
}

tbody tr:last-child td {
  border-bottom: none;
}

td a {
  color: var(--eh-primary-text);
  font-weight: 600;
}

.revenue {
  color: var(--eh-success-text);
  font-weight: 600;
}

.empty-table {
  text-align: center;
  padding: 30px;
  color: var(--eh-muted);
}

/* =====================================
   ESTADO VACÍO
===================================== */

.empty-state {
  text-align: center;
  padding: 35px 20px;
  background: var(--eh-surface-secondary);
  border: 1px dashed var(--eh-input-border);
  border-radius: 12px;
}

.empty-icon {
  display: inline-grid;
  place-items: center;
  width: 60px;
  height: 60px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 16px;
}

.empty-icon svg {
  width: 29px;
  height: 29px;
}

.empty-state h3 {
  color: var(--eh-heading);
  font-size: 17px;
  margin: 15px 0 8px;
}

.empty-state p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
  margin-bottom: 20px;
}

/* =====================================
   CARGA
===================================== */

.loading {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 9px;
  padding: 13px 16px;
  margin-bottom: 18px;
  font-size: 13px;
}

.spinner {
  width: 15px;
  height: 15px;
  border: 2px solid var(--eh-border);
  border-top-color: var(--eh-primary-text);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.reports-section {
  min-width: 0;
}

/* =====================================
   DISEÑO RESPONSIVE
===================================== */

@media (max-width: 1250px) {

  .organizer-layout {
    grid-template-columns: 215px minmax(0, 1fr);
  }

  .organizer-content {
    padding: 24px;
  }

  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

}

@media (max-width: 1050px) {

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 800px) {

  .organizer-layout {
    grid-template-columns: 1fr;
  }

  .organizer-sidebar {
    position: static;
    min-height: auto;
    max-height: none;
    border-right: none;
    border-bottom: 1px solid var(--eh-border);
    padding: 18px;
  }

  .sidebar-heading {
    margin-bottom: 18px;
  }

  .sidebar-nav {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .nav-label,
  .nav-divider {
    grid-column: 1 / -1;
  }

  .sidebar-footer {
    display: none;
  }

  .organizer-content {
    padding: 20px 16px 35px;
  }

  .welcome-banner {
    padding: 22px;
  }

}

@media (max-width: 480px) {

  .welcome-art {
    display: none;
  }

  .welcome-banner {
    min-height: auto;
    padding: 22px 18px;
  }

  .cards {
    gap: 10px;
  }

  .stat-card {
    padding: 13px;
    min-height: 130px;
  }

  .card-top span {
    font-size: 11px;
  }

  .card-icon {
    width: 30px;
    height: 30px;
  }

  .card-icon svg {
    width: 16px;
    height: 16px;
  }

  .stat-card strong {
    font-size: 23px;
  }

  .chart-panel,
  .status-panel,
  .table-panel {
    padding: 16px;
  }

  .sidebar-nav button,
  .sidebar-nav a {
    font-size: 12px;
    gap: 8px;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .search-field {
    min-width: 0;
  }

  .welcome-actions {
    flex-direction: column;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

  .stat-card,
  .bar-fill,
  .sidebar-nav button,
  .sidebar-nav a {
    transition: none;
  }

  .stat-card:hover {
    transform: none;
  }

}

</style>
