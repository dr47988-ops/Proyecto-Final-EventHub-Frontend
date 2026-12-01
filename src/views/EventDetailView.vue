<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import CommentsSection from "../components/CommentsSection.vue";
import { authState } from "../services/authService";
import { ensureSession } from "../services/api";
import { cancelEvent, getEvent, publishEvent } from "../services/eventService";
import { CATEGORIES, STATUS_NAMES, formatDate, formatPrice } from "../utils/format";

const route = useRoute();

const event = ref(null);
const error = ref("");
const message = ref("");

const user = computed(() => authState.user);

// Solo el organizador del evento o un administrador pueden gestionarlo
const canManage = computed(
  () =>
    event.value &&
    user.value &&
    (user.value.role === "admin" || user.value.id === event.value.organizer?._id)
);

const load = async () => {
  try {
    // Recuperar la sesión primero para que el organizador pueda ver sus borradores
    await ensureSession();
    const data = await getEvent(route.params.id);
    event.value = data.event;
  } catch (err) {
    error.value = err.message;
  }
};

const changeStatus = async (action) => {
  error.value = "";
  message.value = "";

  if (action === "cancel" && !confirm("¿Seguro que quieres cancelar este evento?")) return;

  try {
    const data =
      action === "publish"
        ? await publishEvent(event.value._id)
        : await cancelEvent(event.value._id);

    event.value.status = data.event.status;
    message.value = data.message;
  } catch (err) {
    error.value = err.message;
  }
};

onMounted(load);
</script>

<template>
  <main class="eh-page">
    <AppHeader />

    <div class="eh-container">
      <router-link to="/events" class="back">← Volver a eventos</router-link>

      <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
      <p v-if="message" class="eh-success">{{ message }}</p>

      <template v-if="event">
        <section class="eh-panel detail">
          <div
            class="detail-image"
            :style="event.imageUrl ? { backgroundImage: `url(${event.imageUrl})` } : {}"
          ></div>

          <div class="detail-body">
            <div class="chips">
              <span class="eh-chip">{{ CATEGORIES[event.category] }}</span>
              <span class="eh-chip" :class="`eh-chip-${event.status}`">
                {{ STATUS_NAMES[event.status] }}
              </span>
            </div>

            <h1 class="eh-title">{{ event.title }}</h1>
            <p class="organizer">Organizado por {{ event.organizer?.name }}</p>

            <p class="description">{{ event.description }}</p>

            <ul class="data">
              <li>📅 <strong>Inicio:</strong> {{ formatDate(event.date) }}</li>
              <li v-if="event.endDate">🏁 <strong>Fin:</strong> {{ formatDate(event.endDate) }}</li>
              <li>📍 <strong>Lugar:</strong> {{ event.address }}, {{ event.city }}</li>
              <li>💵 <strong>Precio:</strong> {{ formatPrice(event.price) }}</li>
              <li>👥 <strong>Capacidad:</strong> {{ event.capacity }} personas</li>
            </ul>

            <div v-if="canManage" class="manage">
              <router-link
                v-if="event.status !== 'cancelled'"
                :to="`/organizer/events/${event._id}/edit`"
                class="eh-btn eh-btn-light"
              >
                Editar
              </router-link>

              <button
                v-if="event.status === 'draft'"
                class="eh-btn"
                @click="changeStatus('publish')"
              >
                Publicar
              </button>

              <button
                v-if="event.status !== 'cancelled'"
                class="eh-btn eh-btn-danger"
                @click="changeStatus('cancel')"
              >
                Cancelar evento
              </button>
            </div>
          </div>
        </section>

        <CommentsSection
          v-if="event.status !== 'draft'"
          :event-id="event._id"
          :organizer-id="event.organizer?._id"
        />
      </template>
    </div>
  </main>
</template>

<style scoped>
.back { display: inline-block; margin-bottom: 18px; color: #2563eb; font-weight: 700; }

.detail { padding: 0; overflow: hidden; margin-bottom: 24px; }

.detail-image {
  height: 260px;
  background: linear-gradient(135deg, #bfdbfe, #818cf8);
  background-size: cover;
  background-position: center;
}

.detail-body { padding: 28px; }
.chips { display: flex; gap: 8px; margin-bottom: 12px; }
.organizer { color: #64748b; margin-bottom: 16px; }
.description { line-height: 1.7; margin-bottom: 18px; white-space: pre-line; }
.data { list-style: none; display: grid; gap: 8px; }
.manage { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 24px; }
</style>
