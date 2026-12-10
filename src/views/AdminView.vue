
<script setup>
import { computed, onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { apiFetch } from "../services/api";
import { authState } from "../services/authService";
import {
  categories,
  loadCategories,
  saveCategory
} from "../services/categoryService";
import { cancelReservation } from "../services/reservationService";
import { cancelEvent, deleteComment } from "../services/eventService";
import { formatDate, STATUS_NAMES } from "../utils/format";

const sections = {
  stats: "Vista general",
  users: "Usuarios",
  organizers: "Organizadores",
  events: "Eventos",
  reservations: "Reservas",
  categories: "Categorías",
  comments: "Moderación"
};

const roles = {
  attendee: "Asistente",
  organizer: "Organizador",
  admin: "Administrador"
};

const icons = {
  stats: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8",
  organizers: "M3 7h18v14H3z M8 7V3h8v4 M3 13h18 M10 13v2h4v-2",
  events: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15h2 M14 15h2",
  reservations: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  categories: "M12 2 22 7 12 12 2 7z M2 12l10 5 10-5 M2 17l10 5 10-5",
  comments: "M21 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 19 0 M7 9h10 M7 13h7",
  tickets: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  used: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7 12l3 3 7-7",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 14-2l1 6 M4 12l1 6a8 8 0 0 0 14-2"
};

const indicators = [
  { key: "users", label: "Usuarios", color: "blue" },
  { key: "organizers", label: "Organizadores", color: "purple" },
  { key: "events", label: "Eventos", color: "green" },
  { key: "reservations", label: "Reservas", color: "orange" }
];

const activity = [
  { key: "comments", label: "Comentarios" },
  { key: "tickets", label: "Entradas confirmadas" },
  { key: "used", label: "Entradas utilizadas" }
];

const section = ref("stats");
const stats = ref({});
const items = ref([]);
const page = ref(1);
const pages = ref(0);
const slug = ref("");
const name = ref("");
const busy = ref(false);
const error = ref("");
const message = ref("");

const statsReady = computed(() =>
  indicators.every(item =>
    stats.value[item.key] != null &&
    Number.isFinite(Number(stats.value[item.key]))
  )
);

const chartMax = computed(() => {
  const max = Math.max(
    0,
    ...indicators.map(item =>
      Number(stats.value[item.key]) || 0
    )
  );

  return Math.max(5, Math.ceil(max / 5) * 5);
});

const chartTicks = computed(() =>
  Array.from(
    { length: 6 },
    (_, index) => (chartMax.value / 5) * index
  )
);

const barHeight = (key) => {
  const value = Number(stats.value[key]) || 0;

  return Math.max(
    0,
    Math.min(150, (value / chartMax.value) * 150)
  );
};

const load = async (target = 1) => {
  if (section.value === "categories") {
    await loadCategories();

  } else if (section.value === "stats") {
    stats.value = await apiFetch("/admin/stats");

  } else if (
    ["users", "organizers"].includes(section.value)
  ) {
    const { users } = await apiFetch("/admin/users");

    items.value = section.value === "organizers"
      ? users.filter(user => user.role === "organizer")
      : users;

  } else {
    const data = await apiFetch(
      "/admin/" + section.value + "?page=" + target
    );

    if (!data.items.length && target > 1) {
      return load(target - 1);
    }

    items.value = data.items;
    page.value = data.page;
    pages.value = data.pages;
  }
};

const run = async (work) => {
  busy.value = true;
  error.value = "";
  message.value = "";

  try {
    await work();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};

const switchTo = (next) => run(async () => {
  section.value = next;
  items.value = [];
  page.value = 1;
  pages.value = 0;

  await load();
});

const changeUser = (user, field, value) =>
  run(async () => {
    const endpoint = field === "role"
      ? "role"
      : "status";

    const data = await apiFetch(
      "/admin/users/" + user._id + "/" + endpoint,
      {
        method: "PATCH",
        body: { [field]: value }
      }
    );

    user[field] = value;
    message.value = data.message;

    await load();
  });

const changeRole = (user, event) => {
  const role = event.target.value;
  event.target.value = user.role;

  return changeUser(user, "role", role);
};

const manage = (question, action) => {
  if (!window.confirm(question)) return;

  return run(async () => {
    const data = await action();

    message.value = data.message;

    await load(page.value);
  });
};

const editCategory = (key) => {
  slug.value = key;
  name.value = categories[key];
};

const submitCategory = () => run(async () => {
  const data = await saveCategory(
    slug.value,
    name.value
  );

  message.value = data.message;
  slug.value = "";
  name.value = "";

  await load();
});

onMounted(() => run(() => load()));
</script>

<template>
  <main class="eh-page admin-page">

    <AppHeader />

    <div class="admin-layout">

      <!-- MENÚ LATERAL -->

      <aside class="admin-sidebar">

        <div class="sidebar-heading">
          <span class="sidebar-label">
            ESPACIO DE TRABAJO
          </span>

          <h2>Administración</h2>

          <p>Gestión de la plataforma</p>
        </div>

        <nav
          class="admin-nav"
          aria-label="Secciones de administración"
        >

          <span class="nav-label">GENERAL</span>

          <button
            v-for="key in [
              'stats',
              'users',
              'organizers',
              'events',
              'reservations'
            ]"
            :key="key"
            type="button"
            :class="{ active: section === key }"
            :aria-pressed="section === key"
            :disabled="busy"
            @click="switchTo(key)"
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
              <path :d="icons[key]" />
            </svg>

            <span>{{ sections[key] }}</span>
          </button>

          <div class="nav-divider"></div>

          <span class="nav-label">GESTIÓN</span>

          <button
            v-for="key in ['categories', 'comments']"
            :key="key"
            type="button"
            :class="{ active: section === key }"
            :aria-pressed="section === key"
            :disabled="busy"
            @click="switchTo(key)"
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
              <path :d="icons[key]" />
            </svg>

            <span>{{ sections[key] }}</span>
          </button>

        </nav>

        <div class="sidebar-footer">
          <div class="footer-logo">EH</div>

          <div>
            <strong>EventHub</strong>
            <small>Panel administrativo</small>
          </div>
        </div>

      </aside>

      <!-- CONTENIDO PRINCIPAL -->

      <section class="admin-content">

        <div class="breadcrumb">
          <span>Administración</span>
          <span class="separator">/</span>
          <strong>{{ sections[section] }}</strong>
        </div>

        <!-- BIENVENIDA -->

        <div
          v-if="section === 'stats'"
          class="welcome-banner"
        >

          <div class="welcome-text">

            <span class="eyebrow">
              PANEL DE ADMINISTRACIÓN
            </span>

            <h1>¡Bienvenido a EventHub!</h1>

            <p>
              Administra y supervisa tu plataforma
              desde un solo lugar.
            </p>

            <button
              class="refresh-button"
              type="button"
              :disabled="busy"
              @click="run(() => load())"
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
                <path :d="icons.refresh"/>
              </svg>

              Actualizar datos
            </button>

          </div>

          <!-- ILUSTRACIÓN SVG -->

          <svg
            class="welcome-art"
            viewBox="0 0 230 170"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="118"
              cy="85"
              r="76"
              fill="var(--eh-primary-soft)"
            />

            <circle
              cx="118"
              cy="85"
              r="60"
              stroke="#93c5fd"
              stroke-dasharray="5 7"
              opacity=".6"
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

            <g fill="#93c5fd">
              <rect x="65" y="77" width="20" height="15" rx="4"/>
              <rect x="92" y="77" width="20" height="15" rx="4"/>
              <rect x="119" y="77" width="20" height="15" rx="4"/>
              <rect x="146" y="77" width="20" height="15" rx="4"/>
              <rect x="65" y="101" width="20" height="15" rx="4"/>
              <rect x="92" y="101" width="20" height="15" rx="4"/>
              <rect x="119" y="101" width="20" height="15" rx="4"/>
            </g>

            <circle
              cx="178"
              cy="132"
              r="26"
              fill="#2563eb"
            />

            <path
              d="m166 132 8 8 15-17"
              stroke="white"
              stroke-width="4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <circle cx="30" cy="45" r="5" fill="#93c5fd"/>
            <circle cx="202" cy="55" r="4" fill="#60a5fa"/>

            <path
              d="M29 119v14M22 126h14M205 90v12M199 96h12"
              stroke="#93c5fd"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>

        </div>

        <!-- ENCABEZADO DE OTRAS SECCIONES -->

        <div v-else class="admin-heading">

          <span class="eyebrow">
            PANEL ADMINISTRATIVO
          </span>

          <h1 class="eh-title">
            {{ sections[section] }}
          </h1>

          <p>
            Consulta y administra los registros
            de la plataforma.
          </p>

        </div>

        <!-- MENSAJES -->

        <p
          v-if="error"
          class="eh-error"
          role="alert"
        >
          {{ error }}
        </p>

        <p
          v-if="message"
          class="eh-success"
          role="status"
        >
          {{ message }}
        </p>

        <div
          v-if="busy"
          class="loading-message"
          role="status"
        >
          <span class="spinner"></span>
          Cargando información…
        </div>

        <!-- DASHBOARD -->

        <template v-if="section === 'stats'">

          <div class="section-heading">
            <h2>Indicadores generales</h2>
            <p>Resumen de los registros de EventHub.</p>
          </div>

          <dl class="stats-grid">

            <div
              v-for="item in indicators"
              :key="item.key"
              class="eh-panel stat-card"
            >

              <div class="stat-top">

                <dt>{{ item.label }}</dt>

                <span
                  class="stat-icon"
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
                    <path :d="icons[item.key]"/>
                  </svg>
                </span>

              </div>

              <dd>{{ stats[item.key] ?? "—" }}</dd>

              <small>Total registrado</small>

            </div>

          </dl>

          <!-- GRÁFICO Y ACTIVIDAD -->

          <div class="dashboard-grid">

            <section class="eh-panel chart-panel">

              <div class="section-heading">
                <h2>Resumen de la plataforma</h2>
                <p>Registros actuales del sistema.</p>
              </div>

              <svg
                v-if="statsReady"
                class="chart-svg"
                viewBox="0 0 480 230"
                role="img"
                :aria-label="
                  indicators.map(
                    item => item.label + ': ' + stats[item.key]
                  ).join(', ')
                "
              >

                <!-- LÍNEAS DEL GRÁFICO -->

                <g
                  v-for="(tick, index) in chartTicks"
                  :key="index"
                >
                  <line
                    x1="45"
                    x2="465"
                    :y1="185 - index * 30"
                    :y2="185 - index * 30"
                    stroke="var(--eh-border)"
                    stroke-dasharray="4 5"
                  />

                  <text
                    x="34"
                    :y="189 - index * 30"
                    text-anchor="end"
                    class="axis-text"
                  >
                    {{ tick }}
                  </text>
                </g>

                <!-- BARRAS DINÁMICAS -->

                <g
                  v-for="(item, index) in indicators"
                  :key="item.key"
                >

                  <rect
                    :x="70 + index * 105"
                    :y="185 - barHeight(item.key)"
                    width="55"
                    :height="barHeight(item.key)"
                    rx="6"
                    :class="'chart-bar ' + item.color"
                  />

                  <text
                    :x="97.5 + index * 105"
                    :y="175 - barHeight(item.key)"
                    text-anchor="middle"
                    class="chart-number"
                  >
                    {{ stats[item.key] }}
                  </text>

                  <text
                    :x="97.5 + index * 105"
                    y="208"
                    text-anchor="middle"
                    class="axis-text"
                  >
                    {{ item.label }}
                  </text>

                </g>

              </svg>

              <p v-else class="chart-empty">
                Estadísticas no disponibles.
              </p>

              <div class="chart-footer">
                Los valores corresponden a los
                registros actuales, no a un historial mensual.
              </div>

            </section>

            <!-- ACTIVIDAD -->

            <section class="eh-panel activity-panel">

              <div class="section-heading">
                <h2>Actividad de eventos</h2>
                <p>Participación y entradas.</p>
              </div>

              <div
                v-for="item in activity"
                :key="item.key"
                class="activity-row"
              >

                <div class="activity-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons[item.key]"/>
                  </svg>

                </div>

                <span>{{ item.label }}</span>

                <strong>
                  {{ stats[item.key] ?? "—" }}
                </strong>

              </div>

              <div class="activity-note">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9"/>
                  <path d="M12 11v6M12 7v1"/>
                </svg>

                Información obtenida de los registros
                de la plataforma.

              </div>

            </section>

          </div>

        </template>

        <!-- CATEGORÍAS -->

        <template v-else-if="section === 'categories'">

          <form
            class="eh-panel category-form"
            @submit.prevent="submitCategory"
          >

            <div class="section-heading">
              <h2>Gestionar categoría</h2>

              <p>
                Agrega una categoría nueva o
                modifica una existente.
              </p>
            </div>

            <div class="eh-grid-2">

              <div class="eh-field">
                <label for="slug">
                  Código de categoría
                </label>

                <input
                  id="slug"
                  v-model.trim="slug"
                  placeholder="cine"
                  required
                />
              </div>

              <div class="eh-field">
                <label for="name">Nombre</label>

                <input
                  id="name"
                  v-model.trim="name"
                  maxlength="60"
                  required
                />
              </div>

            </div>

            <button
              class="eh-btn"
              :disabled="busy"
            >
              Guardar categoría
            </button>

          </form>

          <ul class="rows">

            <li
              v-for="(label, key) in categories"
              :key="key"
              class="eh-panel row"
            >
              <div>
                <strong>{{ label }}</strong>
                <p>{{ key }}</p>
              </div>

              <button
                class="eh-btn eh-btn-light"
                :disabled="busy"
                @click="editCategory(key)"
              >
                Editar
              </button>

            </li>

          </ul>

        </template>

        <!-- LISTADOS ADMINISTRATIVOS -->

        <template v-else>

          <div
            v-if="!items.length && !busy && !error"
            class="empty-state"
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
                <path :d="icons[section]"/>
              </svg>
            </div>

            <h3>No hay registros</h3>

            <p>
              No hay registros disponibles
              en esta sección.
            </p>

          </div>

          <ul class="rows">

            <li
              v-for="item in items"
              :key="item._id || item.id"
              class="eh-panel row"
            >

              <!-- USUARIOS Y ORGANIZADORES -->

              <template
                v-if="
                  section === 'users' ||
                  section === 'organizers'
                "
              >

                <div class="user-info">

                  <div class="user-avatar">
                    {{
                      item.name?.charAt(0).toUpperCase()
                      || "U"
                    }}
                  </div>

                  <div class="user-details">

                    <strong>{{ item.name }}</strong>

                    <p>{{ item.email }}</p>

                    <span
                      class="account-status"
                      :class="
                        item.isActive
                          ? 'enabled'
                          : 'disabled'
                      "
                    >
                      {{
                        item.isActive
                          ? "Cuenta activa"
                          : "Cuenta inactiva"
                      }}
                    </span>

                  </div>

                </div>

                <div class="actions">

                  <select
                    :aria-label="'Rol de ' + item.name"
                    :value="item.role"
                    :disabled="
                      busy ||
                      item._id === authState.user?.id
                    "
                    @change="changeRole(item, $event)"
                  >

                    <option
                      v-for="(label, key) in roles"
                      :key="key"
                      :value="key"
                    >
                      {{ label }}
                    </option>

                  </select>

                  <button
                    class="eh-btn eh-btn-light"
                    :disabled="
                      busy ||
                      item._id === authState.user?.id
                    "
                    @click="
                      changeUser(
                        item,
                        'isActive',
                        !item.isActive
                      )
                    "
                  >
                    {{
                      item.isActive
                        ? "Desactivar"
                        : "Activar"
                    }}
                  </button>

                </div>

              </template>

              <!-- EVENTOS -->

              <template v-else-if="section === 'events'">

                <div class="record-info">

                  <router-link :to="'/events/' + item._id">
                    {{ item.title }}
                  </router-link>

                  <p>
                    {{ STATUS_NAMES[item.status] }}
                    · {{ formatDate(item.date) }}
                    · {{ item.organizer?.name }}
                  </p>

                  <p>
                    {{ categories[item.category] || item.category }}
                    · {{ item.reservedSeats || 0 }}
                    / {{ item.capacity }} cupos
                  </p>

                </div>

                <button
                  v-if="item.status !== 'cancelled'"
                  class="eh-btn eh-btn-danger"
                  :disabled="busy"
                  @click="
                    manage(
                      '¿Cancelar este evento?',
                      () => cancelEvent(item._id)
                    )
                  "
                >
                  Cancelar evento
                </button>

              </template>

              <!-- RESERVAS -->

              <template
                v-else-if="section === 'reservations'"
              >

                <div class="record-info">

                  <strong>
                    {{ item.event?.title || item.eventTitle }}
                  </strong>

                  <p>
                    {{ item.attendeeName }}
                    · {{ item.quantity }} entrada(s)
                  </p>

                  <p>{{ formatDate(item.createdAt) }}</p>

                  <span
                    class="account-status"
                    :class="
                      item.status === 'confirmed' &&
                      item.event?.status === 'published'
                        ? 'enabled'
                        : 'disabled'
                    "
                  >
                    {{
                      item.status === "confirmed" &&
                      item.event?.status === "published"
                        ? "Confirmada"
                        : "Cancelada"
                    }}
                  </span>

                </div>

                <button
                  v-if="
                    item.status === 'confirmed' &&
                    (
                      item.event?.status === 'cancelled' ||
                      new Date(item.event?.date) > new Date()
                    )
                  "
                  class="eh-btn eh-btn-danger"
                  :disabled="busy"
                  @click="
                    manage(
                      '¿Cancelar esta reserva?',
                      () => cancelReservation(item._id)
                    )
                  "
                >
                  Cancelar reserva
                </button>

              </template>

              <!-- MODERACIÓN -->

              <template v-else>

                <div class="record-info">

                  <strong>{{ item.user?.name }}</strong>

                  <p>
                    {{ item.rating }}/5
                    · {{ item.event?.title }}
                  </p>

                  <p class="comment-text">
                    {{ item.text }}
                  </p>

                </div>

                <button
                  class="eh-btn eh-btn-danger"
                  :disabled="busy"
                  @click="
                    manage(
                      '¿Eliminar este comentario?',
                      () => deleteComment(item._id)
                    )
                  "
                >
                  Eliminar comentario
                </button>

              </template>

            </li>

          </ul>

          <!-- PAGINACIÓN -->

          <nav
            v-if="pages > 1"
            class="pagination"
            aria-label="Páginas de resultados"
          >

            <button
              class="eh-btn eh-btn-light"
              :disabled="busy || page <= 1"
              @click="run(() => load(page - 1))"
            >
              Anterior
            </button>

            <span>
              Página {{ page }} de {{ pages }}
            </span>

            <button
              class="eh-btn eh-btn-light"
              :disabled="busy || page >= pages"
              @click="run(() => load(page + 1))"
            >
              Siguiente
            </button>

          </nav>

        </template>

      </section>

    </div>

  </main>
</template>

<style scoped>

/* =====================================
   DISTRIBUCIÓN GENERAL
===================================== */

.admin-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.admin-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  min-height: calc(100vh - 73px);
  max-width: 1800px;
  margin: 0 auto;
}

.admin-content {
  min-width: 0;
  padding: 28px 32px 45px;
}

/* =====================================
   MENÚ LATERAL
===================================== */

.admin-sidebar {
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
  letter-spacing: -0.5px;
  margin: 9px 0 5px;
}

.sidebar-heading p {
  color: var(--eh-muted);
  font-size: 12px;
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.nav-label {
  padding: 0 12px;
  margin: 0 0 8px;
}

.admin-nav button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--eh-muted);
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  padding: 13px 12px;
  border-radius: 8px;
  transition: background 0.2s, color 0.2s;
}

.admin-nav button svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
}

.admin-nav button:hover {
  background: var(--eh-hover);
  color: var(--eh-primary-text);
}

.admin-nav button.active {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.admin-nav button.active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 4px;
  background: var(--eh-primary);
}

.admin-nav button:disabled {
  opacity: 0.65;
  cursor: wait;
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

.separator {
  opacity: 0.6;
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

.refresh-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-banner-border);
  border-radius: 8px;
  padding: 9px 13px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 20px;
}

.refresh-button svg {
  width: 15px;
  height: 15px;
}

.refresh-button:hover:not(:disabled) {
  background: var(--eh-primary-soft);
}

.refresh-button:disabled {
  opacity: 0.6;
}

/* =====================================
   ENCABEZADOS
===================================== */

.admin-heading {
  margin-bottom: 26px;
}

.admin-heading h1 {
  margin: 10px 0;
}

.admin-heading p,
.section-heading p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h2 {
  color: var(--eh-heading);
  font-size: 18px;
  letter-spacing: -0.3px;
  margin-bottom: 6px;
}

/* =====================================
   TARJETAS DE ESTADÍSTICAS
===================================== */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin: 0 0 25px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 145px;
  padding: 19px;
  border-radius: 13px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--eh-shadow-lg);
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stat-top dt {
  color: var(--eh-muted);
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 10px;
  flex-shrink: 0;
}

.stat-icon svg {
  width: 20px;
  height: 20px;
}

.stat-icon.blue {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.stat-icon.purple {
  background: var(--eh-purple-bg);
  color: var(--eh-purple-text);
}

.stat-icon.green {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.stat-icon.orange {
  background: var(--eh-warning-bg);
  color: var(--eh-warning-text);
}

.stat-card dd {
  color: var(--eh-heading);
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -1px;
  margin: 13px 0 6px;
  overflow-wrap: anywhere;
}

.stat-card small {
  color: var(--eh-muted);
  font-size: 11px;
  margin-top: auto;
}

/* =====================================
   GRÁFICO
===================================== */

.dashboard-grid {
  display: grid;
  grid-template-columns:
    minmax(0, 1.5fr)
    minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.chart-panel,
.activity-panel {
  min-width: 0;
  padding: 23px;
  border-radius: 14px;
}

.chart-svg {
  display: block;
  width: 100%;
  height: auto;
  margin-top: 12px;
}

.axis-text {
  fill: var(--eh-muted);
  font-size: 11px;
  font-family: inherit;
}

.chart-number {
  fill: var(--eh-heading);
  font-size: 12px;
  font-weight: 700;
}

.chart-bar.blue {
  fill: #60a5fa;
}

.chart-bar.purple {
  fill: #a78bfa;
}

.chart-bar.green {
  fill: #34d399;
}

.chart-bar.orange {
  fill: #fbbf24;
}

.chart-footer {
  border-top: 1px solid var(--eh-border);
  padding-top: 14px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
}

.chart-empty {
  color: var(--eh-muted);
  padding: 40px 0;
  text-align: center;
  font-size: 13px;
}

/* =====================================
   ACTIVIDAD
===================================== */

.activity-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 17px 0;
  border-bottom: 1px solid var(--eh-border);
}

.activity-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 10px;
  flex-shrink: 0;
}

.activity-icon svg {
  width: 19px;
  height: 19px;
}

.activity-row span {
  color: var(--eh-text);
  font-size: 13px;
  line-height: 1.5;
  flex: 1;
}

.activity-row strong {
  color: var(--eh-heading);
  font-size: 21px;
}

.activity-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 13px;
  margin-top: 20px;
  border-radius: 9px;
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
}

.activity-note svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

/* =====================================
   LISTADOS
===================================== */

.rows {
  display: grid;
  gap: 12px;
  list-style: none;
  padding: 0;
  margin: 20px 0;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  padding: 20px;
  border-radius: 12px;
}

.row strong {
  color: var(--eh-heading);
  font-size: 14px;
}

.row p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
  margin: 6px 0;
  overflow-wrap: anywhere;
}

.row a {
  color: var(--eh-primary-text);
  font-weight: 600;
}

.record-info {
  flex: 1;
  min-width: 0;
}

.actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

/* =====================================
   USUARIOS
===================================== */

.user-info {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
}

.user-details {
  min-width: 0;
}

.user-avatar {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  font-size: 17px;
  font-weight: 700;
  flex-shrink: 0;
}

.account-status {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.account-status.enabled {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.account-status.disabled {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

select {
  background: var(--eh-surface);
  color: var(--eh-text);
  padding: 10px 13px;
  border: 1px solid var(--eh-input-border);
  border-radius: 8px;
  font-size: 13px;
  max-width: 100%;
}

select:focus {
  outline: 2px solid var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =====================================
   CATEGORÍAS Y MODERACIÓN
===================================== */

.category-form {
  padding: 24px;
}

.comment-text {
  background: var(--eh-surface-secondary);
  padding: 12px;
  border-radius: 8px;
  margin-top: 12px !important;
  overflow-wrap: anywhere;
}

/* =====================================
   ESTADOS VACÍOS
===================================== */

.empty-state {
  text-align: center;
  background: var(--eh-surface);
  border: 1px dashed var(--eh-input-border);
  border-radius: 14px;
  padding: 55px 20px;
}

.empty-icon {
  display: inline-grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 17px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.empty-icon svg {
  width: 30px;
  height: 30px;
}

.empty-state h3 {
  color: var(--eh-heading);
  font-size: 18px;
  margin: 18px 0 8px;
}

.empty-state p {
  color: var(--eh-muted);
  font-size: 13px;
}

/* =====================================
   PAGINACIÓN Y CARGA
===================================== */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 25px;
}

.pagination span {
  color: var(--eh-muted);
  font-size: 13px;
}

.loading-message {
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

/* =====================================
   RESPONSIVE
===================================== */

@media (max-width: 1250px) {

  .admin-layout {
    grid-template-columns: 215px minmax(0, 1fr);
  }

  .admin-content {
    padding: 24px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

}

@media (max-width: 1050px) {

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 800px) {

  .admin-layout {
    grid-template-columns: 1fr;
  }

  .admin-sidebar {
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

  .admin-nav {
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

  .admin-content {
    padding: 20px 16px 35px;
  }

  .welcome-banner {
    padding: 22px;
  }

  .welcome-art {
    max-width: 30%;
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

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 13px;
    min-height: 125px;
  }

  .stat-top dt {
    font-size: 11px;
  }

  .stat-icon {
    width: 30px;
    height: 30px;
  }

  .stat-icon svg {
    width: 16px;
    height: 16px;
  }

  .stat-card dd {
    font-size: 27px;
  }

  .chart-panel,
  .activity-panel {
    padding: 16px;
  }

  .admin-nav button {
    font-size: 12px;
    gap: 8px;
  }

  .row {
    flex-direction: column;
    align-items: stretch;
  }

  .actions {
    flex-direction: column;
    align-items: stretch;
  }

  .actions select,
  .actions button {
    width: 100%;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

  .stat-card,
  .admin-nav button {
    transition: none;
  }

  .stat-card:hover {
    transform: none;
  }

}

</style>
