
<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import CommentsSection from "../components/CommentsSection.vue";
import { authState } from "../services/authService";
import { ensureSession } from "../services/api";
import {
  cancelEvent,
  getEvent,
  publishEvent
} from "../services/eventService";
import {
  STATUS_NAMES,
  formatDate,
  formatPrice
} from "../utils/format";
import { categories } from "../services/categoryService";
import { reserve } from "../services/reservationService";

const route = useRoute();
const router = useRouter();

const event = ref(null);
const quantity = ref(1);
const loading = ref(true);
const reserving = ref(false);
const managing = ref(false);
const imageError = ref(false);

const error = ref("");
const message = ref("");
const reservationError = ref("");

const user = computed(() => authState.user);

const icons = {
  back: "M19 12H5 M12 19l-7-7 7-7",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2",
  location: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8",
  user: "M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2 M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 12l3 3 5-6",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  edit: "M12 20H4V12L15 1l8 8z M13 3l8 8",
  settings: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1",
  close: "M6 6l12 12 M18 6L6 18",
  arrow: "M5 12h14 M12 5l7 7-7 7"
};

const available = computed(() =>
  Math.max(
    0,
    Number(event.value?.capacity ?? 0) -
      Number(event.value?.reservedSeats ?? 0)
  )
);

const maxQuantity = computed(() =>
  Math.min(available.value, 20)
);

const isFree = computed(() =>
  event.value?.price != null &&
  Number(event.value.price) === 0
);

const totalPrice = computed(() =>
  Number(quantity.value || 0) *
  Number(event.value?.price ?? 0)
);

const canBook = computed(() =>
  event.value &&
  event.value.status === "published" &&
  new Date(event.value.date) > new Date()
);

const validQuantity = computed(() =>
  Number.isInteger(quantity.value) &&
  quantity.value >= 1 &&
  quantity.value <= maxQuantity.value
);

// Solo el propietario del evento o un administrador
// pueden acceder a las opciones de gestión.

const canManage = computed(() =>
  event.value &&
  user.value &&
  (
    user.value.role === "admin" ||
    user.value.id === event.value.organizer?._id
  )
);

const eventDetails = computed(() => {
  if (!event.value) return [];

  const items = [
    {
      icon: "calendar",
      label: "Fecha de inicio",
      value: formatDate(event.value.date)
    }
  ];

  if (event.value.endDate) {
    items.push({
      icon: "clock",
      label: "Fecha de finalización",
      value: formatDate(event.value.endDate)
    });
  }

  items.push(
    {
      icon: "location",
      label: "Ubicación",
      value:
        [
          event.value.address,
          event.value.city
        ].filter(Boolean).join(", ") ||
        "Ubicación por confirmar"
    },
    {
      icon: "users",
      label: "Capacidad",
      value: `${event.value.capacity} personas`
    }
  );

  return items;
});

const bookingMessage = computed(() => {
  if (!event.value) return "";

  if (event.value.status === "cancelled") {
    return "Este evento ha sido cancelado.";
  }

  if (event.value.status === "draft") {
    return "Este evento todavía no ha sido publicado.";
  }

  if (!canBook.value) {
    return "El periodo de reservaciones ha finalizado.";
  }

  if (available.value === 0) {
    return "Todas las entradas se han reservado.";
  }

  return "";
});

const changeQuantity = (amount) => {
  if (reserving.value || maxQuantity.value < 1) return;

  quantity.value = Math.max(
    1,
    Math.min(
      maxQuantity.value,
      (Number(quantity.value) || 1) + amount
    )
  );
};

watch(maxQuantity, (maximum) => {
  quantity.value = Math.max(
    1,
    Math.min(
      Number(quantity.value) || 1,
      maximum
    )
  );
});

watch(
  () => event.value?.imageUrl,
  () => {
    imageError.value = false;
  }
);

const load = async () => {
  loading.value = true;
  error.value = "";

  try {
    await ensureSession();

    const data = await getEvent(route.params.id);

    event.value = data.event;

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const book = async () => {
  if (
    reserving.value ||
    managing.value ||
    !event.value ||
    !user.value ||
    !canBook.value
  ) return;

  reservationError.value = "";

  if (!validQuantity.value) {
    reservationError.value =
      `Selecciona entre 1 y ${maxQuantity.value} entradas.`;

    return;
  }

  reserving.value = true;

  try {
    await reserve(
      event.value._id,
      quantity.value
    );

    await router.push({
      path: "/reservations",
      query: {
        confirmed: "1"
      }
    });

  } catch (err) {
    reservationError.value = err.message;

    await load();

  } finally {
    reserving.value = false;
  }
};

const changeStatus = async (action) => {
  if (
    managing.value ||
    reserving.value ||
    !canManage.value
  ) return;

  if (
    action === "cancel" &&
    !window.confirm(
      "¿Seguro que quieres cancelar este evento?"
    )
  ) return;

  error.value = "";
  message.value = "";
  managing.value = true;

  try {
    const data =
      action === "publish"
        ? await publishEvent(event.value._id)
        : await cancelEvent(event.value._id);

    event.value.status = data.event.status;
    message.value = data.message;

  } catch (err) {
    error.value = err.message;
  } finally {
    managing.value = false;
  }
};

onMounted(load);

watch(
  () => route.params.id,
  () => {
    event.value = null;
    quantity.value = 1;
    reservationError.value = "";
    message.value = "";
    load();
  }
);
</script>

<template>
  <main class="eh-page detail-page">

    <AppHeader />

    <div class="eh-container detail-container">

      <!-- NAVEGACIÓN -->

      <nav
        class="breadcrumb"
        aria-label="Navegación"
      >

        <router-link to="/events">
          Eventos
        </router-link>

        <span>/</span>

        <span>
          {{ event?.title || "Detalle del evento" }}
        </span>

      </nav>

      <router-link
        to="/events"
        class="back-link"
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
          <path :d="icons.back"/>
        </svg>

        Volver a eventos

      </router-link>

      <!-- MENSAJES -->

      <p
        v-if="error"
        class="eh-error feedback"
        role="alert"
      >
        {{ error }}
      </p>

      <p
        v-if="message"
        class="eh-success feedback"
        role="status"
      >
        {{ message }}
      </p>

      <!-- CARGANDO -->

      <div
        v-if="loading && !event"
        class="eh-panel loading-state"
        role="status"
      >

        <span class="spinner"></span>

        Cargando información del evento...

      </div>

      <!-- EVENTO -->

      <template v-if="event">

        <!-- IMAGEN PRINCIPAL -->

        <section class="event-cover">

          <img
            v-if="event.imageUrl && !imageError"
            :src="event.imageUrl"
            :alt="event.title"
            @error="imageError = true"
          />

          <div
            v-else
            class="cover-placeholder"
          >

            <div class="cover-circle circle-one"></div>
            <div class="cover-circle circle-two"></div>

            <div class="cover-icon">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.calendar"/>
              </svg>

            </div>

            <strong>EventHub</strong>

            <span>
              Tu próxima experiencia
            </span>

          </div>

          <span
            v-if="isFree"
            class="cover-badge"
          >
            Entrada gratuita
          </span>

        </section>

        <!-- DISTRIBUCIÓN PRINCIPAL -->

        <div class="detail-layout">

          <!-- INFORMACIÓN DEL EVENTO -->

          <div class="event-content">

            <section class="event-heading">

              <div class="chips">

                <span class="category-chip">
                  {{
                    categories[event.category] ||
                    event.category ||
                    "Evento"
                  }}
                </span>

                <span
                  class="eh-chip"
                  :class="`eh-chip-${event.status}`"
                >
                  {{
                    STATUS_NAMES[event.status] ||
                    event.status
                  }}
                </span>

              </div>

              <h1>{{ event.title }}</h1>

              <div class="organizer">

                <div class="organizer-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.user"/>
                  </svg>

                </div>

                <div>

                  <small>Organizado por</small>

                  <strong>
                    {{
                      event.organizer?.name ||
                      "Organizador del evento"
                    }}
                  </strong>

                </div>

              </div>

            </section>

            <!-- DATOS DEL EVENTO -->

            <section class="eh-panel information-panel">

              <div class="section-heading">

                <h2>Información del evento</h2>

                <p>
                  Todo lo que necesitas saber antes
                  de asistir.
                </p>

              </div>

              <div class="information-grid">

                <article
                  v-for="item in eventDetails"
                  :key="item.label"
                  class="information-item"
                >

                  <div class="information-icon">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path :d="icons[item.icon]"/>
                    </svg>

                  </div>

                  <div class="information-text">

                    <span>{{ item.label }}</span>

                    <strong>{{ item.value }}</strong>

                  </div>

                </article>

              </div>

            </section>

            <!-- DESCRIPCIÓN -->

            <section class="eh-panel description-panel">

              <div class="section-heading">

                <h2>Acerca del evento</h2>

              </div>

              <p class="description">
                {{
                  event.description ||
                  "El organizador todavía no ha agregado una descripción."
                }}
              </p>

            </section>

            <!-- GESTIÓN DEL ORGANIZADOR -->

            <section
              v-if="canManage"
              class="eh-panel management-panel"
            >

              <div class="management-heading">

                <div class="information-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.settings"/>
                  </svg>

                </div>

                <div>

                  <h2>Gestionar evento</h2>

                  <p>
                    Opciones disponibles para el
                    organizador y administrador.
                  </p>

                </div>

              </div>

              <div class="management-actions">

                <router-link
                  v-if="event.status !== 'cancelled'"
                  :to="`/organizer/events/${event._id}/edit`"
                  class="eh-btn eh-btn-light"
                >

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.edit"/>
                  </svg>

                  Editar evento

                </router-link>

                <button
                  v-if="event.status === 'draft'"
                  type="button"
                  class="eh-btn"
                  :disabled="managing || reserving"
                  @click="changeStatus('publish')"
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
                    <path :d="icons.check"/>
                  </svg>

                  {{
                    managing
                      ? "Procesando..."
                      : "Publicar evento"
                  }}

                </button>

                <button
                  v-if="event.status !== 'cancelled'"
                  type="button"
                  class="eh-btn eh-btn-danger"
                  :disabled="managing || reserving"
                  @click="changeStatus('cancel')"
                >

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.close"/>
                  </svg>

                  Cancelar evento

                </button>

              </div>

              <p
                v-if="event.status === 'cancelled'"
                class="management-note"
              >
                Este evento se encuentra cancelado.
              </p>

            </section>

          </div>

          <!-- PANEL DE RESERVACIONES -->

          <aside class="booking-sidebar">

            <section class="eh-panel booking-panel">

              <div class="booking-heading">

                <div class="booking-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path :d="icons.ticket"/>
                  </svg>

                </div>

                <div>

                  <h2>Reserva tu entrada</h2>

                  <p>
                    Asegura tu lugar en el evento.
                  </p>

                </div>

              </div>

              <div class="price-block">

                <span>Precio por persona</span>

                <strong>
                  {{
                    isFree
                      ? "Gratis"
                      : formatPrice(event.price)
                  }}
                </strong>

              </div>

              <!-- DISPONIBILIDAD -->

              <div
                v-if="canBook && available > 0"
                class="availability"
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
                  <path :d="icons.check"/>
                </svg>

                {{ available }} cupos disponibles

              </div>

              <!-- RESERVACIÓN -->

              <template v-if="canBook && available > 0">

                <p
                  v-if="reservationError"
                  class="eh-error feedback"
                  role="alert"
                >
                  {{ reservationError }}
                </p>

                <form
                  v-if="user"
                  class="booking-form"
                  @submit.prevent="book"
                >

                  <label for="quantity">
                    Cantidad de entradas
                  </label>

                  <div class="quantity-control">

                    <button
                      type="button"
                      class="quantity-button"
                      aria-label="Disminuir cantidad"
                      :disabled="quantity <= 1 || reserving"
                      @click="changeQuantity(-1)"
                    >

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        aria-hidden="true"
                      >
                        <path :d="icons.minus"/>
                      </svg>

                    </button>

                    <input
                      id="quantity"
                      v-model.number="quantity"
                      type="number"
                      min="1"
                      :max="maxQuantity"
                      step="1"
                      required
                      :disabled="reserving"
                    />

                    <button
                      type="button"
                      class="quantity-button"
                      aria-label="Aumentar cantidad"
                      :disabled="
                        quantity >= maxQuantity ||
                        reserving
                      "
                      @click="changeQuantity(1)"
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

                    </button>

                  </div>

                  <small class="quantity-hint">
                    Máximo {{ maxQuantity }} entradas
                    por reserva.
                  </small>

                  <!-- RESUMEN -->

                  <div class="booking-summary">

                    <div class="summary-row">

                      <span>Precio unitario</span>

                      <strong>
                        {{ formatPrice(event.price) }}
                      </strong>

                    </div>

                    <div class="summary-row">

                      <span>Entradas</span>

                      <strong>{{ quantity || 0 }}</strong>

                    </div>

                    <div class="summary-total">

                      <span>Total de la reserva</span>

                      <strong>
                        {{ formatPrice(totalPrice) }}
                      </strong>

                    </div>

                  </div>

                  <button
                    type="submit"
                    class="eh-btn confirm-button"
                    :disabled="
                      reserving ||
                      managing ||
                      !validQuantity
                    "
                  >

                    <span
                      v-if="reserving"
                      class="spinner white-spinner"
                    ></span>

                    <svg
                      v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path :d="icons.ticket"/>
                    </svg>

                    {{
                      reserving
                        ? "Procesando reserva..."
                        : "Confirmar reserva"
                    }}

                  </button>

                </form>

                <!-- USUARIO SIN SESIÓN -->

                <div v-else class="login-booking">

                  <p>
                    Inicia sesión en tu cuenta para
                    reservar entradas a este evento.
                  </p>

                  <router-link
                    class="eh-btn confirm-button"
                    :to="{
                      path: '/login',
                      query: {
                        redirect: route.fullPath
                      }
                    }"
                  >

                    Iniciar sesión para reservar

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.7"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path :d="icons.arrow"/>
                    </svg>

                  </router-link>

                </div>

              </template>

              <!-- RESERVAS NO DISPONIBLES -->

              <div
                v-else
                class="unavailable-state"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path :d="icons.info"/>
                </svg>

                <div>

                  <strong>
                    Reservaciones no disponibles
                  </strong>

                  <p>{{ bookingMessage }}</p>

                </div>

              </div>

              <p
                v-if="
                  reservationError &&
                  (!canBook || available === 0)
                "
                class="eh-error feedback"
                role="alert"
              >
                {{ reservationError }}
              </p>

            </section>

            <!-- INFORMACIÓN ADICIONAL -->

            <section class="booking-help">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path :d="icons.info"/>
              </svg>

              <div>

                <strong>Información de tu reserva</strong>

                <p>
                  Una vez confirmada, podrás consultar
                  tus entradas desde la sección
                  Mis reservas.
                </p>

              </div>

            </section>

          </aside>

        </div>

        <!-- COMENTARIOS -->

        <div
          v-if="event.status !== 'draft'"
          class="comments-container"
        >

          <CommentsSection
            :key="event._id"
            :event-id="event._id"
            :organizer-id="event.organizer?._id"
          />

        </div>

      </template>

      <!-- ERROR AL CARGAR EL EVENTO -->

      <div
        v-if="!loading && !event"
        class="eh-panel empty-state"
      >

        <div class="information-icon">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path :d="icons.calendar"/>
          </svg>

        </div>

        <h2>No se pudo cargar el evento</h2>

        <p>
          Intenta nuevamente o regresa al catálogo.
        </p>

        <button
          type="button"
          class="eh-btn"
          @click="load"
        >
          Intentar nuevamente
        </button>

      </div>

    </div>

  </main>
</template>

<style scoped>

/* PÁGINA */

.detail-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.detail-container {
  max-width: 1250px;
  padding: 28px 28px 50px;
}

/* NAVEGACIÓN */

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-bottom: 20px;
  color: var(--eh-muted);
  font-size: 12px;
}

.breadcrumb a {
  color: var(--eh-primary-text);
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--eh-primary-text);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 20px;
}

.back-link svg {
  width: 17px;
  height: 17px;
}

.back-link:hover {
  text-decoration: underline;
}

/* IMAGEN PRINCIPAL */

.event-cover {
  position: relative;
  width: 100%;
  height: clamp(220px, 32vw, 380px);
  overflow: hidden;
  background: var(--eh-banner);
  border: 1px solid var(--eh-border);
  border-radius: 17px;
  margin-bottom: 30px;
}

.event-cover > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.cover-placeholder {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--eh-banner),
    var(--eh-primary-soft)
  );
}

.cover-icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 105px;
  height: 105px;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  border-radius: 26px;
  box-shadow: var(--eh-shadow);
}

.cover-icon svg {
  width: 58px;
  height: 58px;
}

.cover-placeholder strong {
  position: relative;
  z-index: 1;
  color: var(--eh-heading);
  font-size: 26px;
  letter-spacing: 2px;
}

.cover-placeholder > span {
  position: relative;
  z-index: 1;
  color: var(--eh-muted);
  font-size: 13px;
}

.cover-circle {
  position: absolute;
  border: 2px solid var(--eh-primary);
  border-radius: 50%;
  opacity: .1;
}

.circle-one {
  width: 420px;
  height: 420px;
  top: -200px;
  right: -90px;
}

.circle-two {
  width: 480px;
  height: 480px;
  bottom: -290px;
  left: -100px;
}

.cover-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 10px 15px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
}

/* DISTRIBUCIÓN */

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 350px;
  gap: 28px;
  align-items: start;
}

.event-content {
  display: grid;
  gap: 22px;
  min-width: 0;
}

/* ENCABEZADO DEL EVENTO */

.chips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-bottom: 17px;
}

.category-chip {
  display: inline-flex;
  padding: 7px 12px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
}

.event-heading h1 {
  color: var(--eh-heading);
  font-size: clamp(26px, 3.5vw, 39px);
  line-height: 1.2;
  letter-spacing: -1px;
  overflow-wrap: anywhere;
  margin-bottom: 22px;
}

.organizer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.organizer-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  border-radius: 50%;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.organizer-icon svg {
  width: 21px;
  height: 21px;
}

.organizer small {
  display: block;
  color: var(--eh-muted);
  font-size: 11px;
  margin-bottom: 5px;
}

.organizer strong {
  color: var(--eh-heading);
  font-size: 14px;
}

/* PANELES */

.information-panel,
.description-panel,
.management-panel,
.booking-panel {
  min-width: 0;
  padding: 25px;
  border: 1px solid var(--eh-border);
  border-radius: 14px;
  background: var(--eh-surface);
  box-shadow: var(--eh-shadow);
}

.section-heading {
  margin-bottom: 22px;
}

.section-heading h2,
.management-heading h2,
.booking-heading h2 {
  color: var(--eh-heading);
  font-size: 19px;
  letter-spacing: -.3px;
}

.section-heading p,
.management-heading p,
.booking-heading p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
  margin-top: 7px;
}

/* INFORMACIÓN */

.information-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 23px 18px;
}

.information-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.information-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 10px;
  flex-shrink: 0;
}

.information-icon svg {
  width: 21px;
  height: 21px;
}

.information-text {
  min-width: 0;
}

.information-text span {
  display: block;
  color: var(--eh-muted);
  font-size: 11px;
  margin: 2px 0 6px;
}

.information-text strong {
  display: block;
  color: var(--eh-text);
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

/* DESCRIPCIÓN */

.description {
  color: var(--eh-text);
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

/* GESTIÓN */

.management-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 22px;
}

.management-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.management-actions .eh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
}

.management-actions svg {
  width: 16px;
  height: 16px;
}

.management-note {
  color: var(--eh-muted);
  font-size: 13px;
}

/* PANEL DE RESERVACIONES */

.booking-sidebar {
  position: sticky;
  top: 95px;
  display: grid;
  gap: 16px;
  min-width: 0;
}

.booking-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.booking-icon {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  border-radius: 11px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.booking-icon svg {
  width: 25px;
  height: 25px;
}

.booking-heading h2 {
  font-size: 18px;
}

.price-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 17px;
}

.price-block > span {
  color: var(--eh-muted);
  font-size: 12px;
}

.price-block > strong {
  color: var(--eh-primary-text);
  font-size: 34px;
  font-weight: 750;
  letter-spacing: -1px;
  overflow-wrap: anywhere;
}

/* DISPONIBILIDAD */

.availability {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  margin-bottom: 22px;
  border-radius: 8px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  font-size: 12px;
  font-weight: 600;
}

.availability svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

/* CANTIDAD DE ENTRADAS */

.booking-form {
  display: grid;
  gap: 12px;
}

.booking-form > label {
  color: var(--eh-heading);
  font-size: 13px;
  font-weight: 600;
}

.quantity-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-input-border);
  border-radius: 10px;
}

.quantity-button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  transition: background .2s;
  flex-shrink: 0;
}

.quantity-button:hover:not(:disabled) {
  background: var(--eh-primary-soft);
}

.quantity-button:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.quantity-button svg {
  width: 18px;
  height: 18px;
}

.quantity-control input {
  flex: 1;
  width: 100%;
  min-width: 0;
  padding: 8px;
  border: none;
  background: transparent;
  color: var(--eh-heading);
  font-size: 19px;
  font-weight: 700;
  text-align: center;
  appearance: textfield;
  -moz-appearance: textfield;
}

.quantity-control input::-webkit-inner-spin-button,
.quantity-control input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.quantity-hint {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
}

/* RESUMEN */

.booking-summary {
  display: grid;
  gap: 14px;
  padding-top: 18px;
  margin-top: 5px;
  border-top: 1px solid var(--eh-border);
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
}

.summary-row span {
  color: var(--eh-muted);
}

.summary-row strong {
  color: var(--eh-text);
}

.summary-total {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 17px;
  margin-top: 3px;
  border-top: 1px solid var(--eh-border);
}

.summary-total span {
  color: var(--eh-muted);
  font-size: 12px;
}

.summary-total strong {
  color: var(--eh-heading);
  font-size: 29px;
  letter-spacing: -.5px;
  overflow-wrap: anywhere;
}

/* CONFIRMAR RESERVA */

.confirm-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 46px;
  padding: 13px 15px;
  margin-top: 8px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

.confirm-button svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.login-booking {
  display: grid;
  gap: 12px;
}

.login-booking p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.7;
}

/* RESERVACIONES NO DISPONIBLES */

.unavailable-state {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 15px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 9px;
}

.unavailable-state svg {
  width: 20px;
  height: 20px;
  color: var(--eh-muted);
  flex-shrink: 0;
}

.unavailable-state strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.unavailable-state p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
  margin-top: 7px;
}

/* INFORMACIÓN ADICIONAL */

.booking-help {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 11px;
}

.booking-help > svg {
  width: 20px;
  height: 20px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.booking-help strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.booking-help p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
  margin-top: 7px;
}

/* COMENTARIOS */

.comments-container {
  margin-top: 28px;
  min-width: 0;
}

/* MENSAJES Y CARGA */

.feedback {
  margin-bottom: 18px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 180px;
  color: var(--eh-muted);
  font-size: 14px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--eh-border);
  border-top-color: var(--eh-primary);
  border-radius: 50%;
  animation: spin .8s linear infinite;
  flex-shrink: 0;
}

.white-spinner {
  width: 16px;
  height: 16px;
  border-color: rgba(255, 255, 255, .4);
  border-top-color: #ffffff;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 45px 25px;
  text-align: center;
}

.empty-state h2 {
  color: var(--eh-heading);
  font-size: 20px;
}

.empty-state p {
  color: var(--eh-muted);
  font-size: 14px;
}

/* RESPONSIVE */

@media (max-width: 1000px) {

  .detail-layout {
    grid-template-columns: minmax(0, 1fr) 310px;
    gap: 20px;
  }

  .information-grid {
    grid-template-columns: 1fr;
  }

  .booking-panel {
    padding: 20px;
  }

}

@media (max-width: 760px) {

  .detail-container {
    padding: 22px 18px 35px;
  }

  .detail-layout {
    grid-template-columns: 1fr;
  }

  .booking-sidebar {
    position: static;
  }

  .information-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .event-cover {
    height: 250px;
    margin-bottom: 23px;
  }

}

@media (max-width: 500px) {

  .detail-container {
    padding: 20px 15px 30px;
  }

  .event-cover {
    height: 210px;
    border-radius: 12px;
  }

  .information-grid {
    grid-template-columns: 1fr;
  }

  .information-panel,
  .description-panel,
  .management-panel,
  .booking-panel {
    padding: 19px;
  }

  .management-actions {
    flex-direction: column;
  }

  .management-actions .eh-btn {
    width: 100%;
  }

  .event-heading h1 {
    font-size: 27px;
  }

  .cover-icon {
    width: 70px;
    height: 70px;
    border-radius: 17px;
  }

  .cover-icon svg {
    width: 39px;
    height: 39px;
  }

  .cover-placeholder strong {
    font-size: 20px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

  .quantity-button {
    transition: none;
  }

}

</style>
