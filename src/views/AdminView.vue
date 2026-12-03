<script setup>
import { onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { apiFetch } from "../services/api";
import { authState } from "../services/authService";
import { categories, loadCategories, saveCategory } from "../services/categoryService";
import { cancelReservation } from "../services/reservationService";
import { cancelEvent, deleteComment } from "../services/eventService";
import { formatDate, STATUS_NAMES } from "../utils/format";

const sections = {
  stats: "Estadísticas", users: "Usuarios", organizers: "Organizadores",
  events: "Eventos", reservations: "Reservas", categories: "Categorías",
  comments: "Moderación"
};
const statLabels = {
  users: "Usuarios", organizers: "Organizadores", events: "Eventos",
  reservations: "Reservas registradas", comments: "Comentarios",
  tickets: "Entradas de reservas confirmadas", used: "Entradas utilizadas"
};
const roles = { attendee: "Asistente", organizer: "Organizador", admin: "Administrador" };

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

const load = async (target = 1) => {
  if (section.value === "categories") {
    await loadCategories();
  } else if (section.value === "stats") {
    stats.value = await apiFetch("/admin/stats");
  } else if (["users", "organizers"].includes(section.value)) {
    const { users } = await apiFetch("/admin/users");
    items.value = section.value === "organizers"
      ? users.filter((user) => user.role === "organizer")
      : users;
  } else {
    const data = await apiFetch("/admin/" + section.value + "?page=" + target);
    if (!data.items.length && target > 1) return load(target - 1);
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

const changeUser = (user, field, value) => run(async () => {
  const endpoint = field === "role" ? "role" : "status";
  const data = await apiFetch("/admin/users/" + user._id + "/" + endpoint, {
    method: "PATCH", body: { [field]: value }
  });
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
  const data = await saveCategory(slug.value, name.value);
  message.value = data.message;
  slug.value = "";
  name.value = "";
  await load();
});

onMounted(() => run(() => load()));
</script>

<template>
  <main class="eh-page">
    <AppHeader />
    <div class="eh-container">
      <h1 class="eh-title">Administración</h1>
      <nav class="actions tabs" aria-label="Secciones de administración">
        <button v-for="(label, key) in sections" :key="key" class="eh-btn"
          :class="{ 'eh-btn-light': section !== key }" :aria-pressed="section === key"
          :disabled="busy" @click="switchTo(key)">{{ label }}</button>
      </nav>
      <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
      <p v-if="message" class="eh-success" role="status">{{ message }}</p>
      <p v-if="busy" role="status">Cargando…</p>

      <dl v-if="section === 'stats'" class="stats">
        <div v-for="(label, key) in statLabels" :key="key" class="eh-panel">
          <dt>{{ label }}</dt><dd>{{ stats[key] ?? "—" }}</dd>
        </div>
      </dl>

      <template v-else-if="section === 'categories'">
        <form class="eh-panel" @submit.prevent="submitCategory">
          <div class="eh-grid-2">
            <div class="eh-field">
              <label for="slug">Código de categoría</label>
              <input id="slug" v-model.trim="slug" placeholder="cine" required />
            </div>
            <div class="eh-field">
              <label for="name">Nombre</label>
              <input id="name" v-model.trim="name" maxlength="60" required />
            </div>
          </div>
          <button class="eh-btn" :disabled="busy">Guardar categoría</button>
        </form>
        <ul class="rows">
          <li v-for="(label, key) in categories" :key="key" class="eh-panel row">
            <div><strong>{{ label }}</strong><p>{{ key }}</p></div>
            <button class="eh-btn eh-btn-light" :disabled="busy" @click="editCategory(key)">Editar</button>
          </li>
        </ul>
      </template>

      <template v-else>
        <p v-if="!items.length && !busy && !error" class="eh-empty">No hay registros en esta sección.</p>
        <ul class="rows">
          <li v-for="item in items" :key="item._id || item.id" class="eh-panel row">
            <template v-if="section === 'users' || section === 'organizers'">
              <div>
                <strong>{{ item.name }}</strong>
                <p>{{ item.email }} · {{ item.isActive ? "Cuenta activa" : "Cuenta inactiva" }}</p>
              </div>
              <div class="actions">
                <select :aria-label="'Rol de ' + item.name" :value="item.role"
                  :disabled="busy || item._id === authState.user?.id"
                  @change="changeRole(item, $event)">
                  <option v-for="(label, key) in roles" :key="key" :value="key">{{ label }}</option>
                </select>
                <button class="eh-btn eh-btn-light" :disabled="busy || item._id === authState.user?.id"
                  @click="changeUser(item, 'isActive', !item.isActive)">
                  {{ item.isActive ? "Desactivar" : "Activar" }}
                </button>
              </div>
            </template>

            <template v-else-if="section === 'events'">
              <div>
                <router-link :to="'/events/' + item._id">{{ item.title }}</router-link>
                <p>{{ STATUS_NAMES[item.status] }} · {{ formatDate(item.date) }} · {{ item.organizer?.name }}</p>
                <p>{{ categories[item.category] || item.category }} · {{ item.reservedSeats || 0 }} / {{ item.capacity }} cupos</p>
              </div>
              <button v-if="item.status !== 'cancelled'" class="eh-btn eh-btn-danger" :disabled="busy"
                @click="manage('¿Cancelar este evento?', () => cancelEvent(item._id))">Cancelar evento</button>
            </template>

            <template v-else-if="section === 'reservations'">
              <div>
                <strong>{{ item.event?.title || item.eventTitle }}</strong>
                <p>{{ item.attendeeName }} · {{ item.quantity }} entrada(s)</p>
                <p>{{ formatDate(item.createdAt) }} · {{ item.status === "confirmed" && item.event?.status === "published" ? "Confirmada" : "Cancelada" }}</p>
              </div>
              <button v-if="item.status === 'confirmed' && (item.event?.status === 'cancelled' || new Date(item.event?.date) > new Date())"
                class="eh-btn eh-btn-danger" :disabled="busy"
                @click="manage('¿Cancelar esta reserva?', () => cancelReservation(item._id))">Cancelar reserva</button>
            </template>

            <template v-else>
              <div>
                <strong>{{ item.user?.name }} · {{ item.rating }}/5 · {{ item.event?.title }}</strong>
                <p>{{ item.text }}</p>
              </div>
              <button class="eh-btn eh-btn-danger" :disabled="busy"
                @click="manage('¿Eliminar este comentario?', () => deleteComment(item._id))">Eliminar comentario</button>
            </template>
          </li>
        </ul>
        <nav v-if="pages > 1" class="actions" aria-label="Páginas de resultados">
          <button class="eh-btn eh-btn-light" :disabled="busy || page <= 1" @click="run(() => load(page - 1))">Anterior</button>
          <span>{{ page }} / {{ pages }}</span>
          <button class="eh-btn eh-btn-light" :disabled="busy || page >= pages" @click="run(() => load(page + 1))">Siguiente</button>
        </nav>
      </template>
    </div>
  </main>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.tabs { margin: 18px 0; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 14px; }
dd { font-size: 1.75rem; font-weight: bold; margin: 6px 0 0; }
.rows { display: grid; gap: 10px; list-style: none; padding: 0; margin: 16px 0; }
.row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
.row p { overflow-wrap: anywhere; }
select { padding: 8px; border: 1px solid #cbd5e1; border-radius: 8px; }
</style>
