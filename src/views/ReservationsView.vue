
<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import QRCode from "qrcode";
import AppHeader from "../components/AppHeader.vue";
import {
  cancelReservation,
  getReservations
} from "../services/reservationService";
import {
  formatDate,
  formatPrice
} from "../utils/format";

const route = useRoute();

const reservations = ref([]);
const selected = ref("");
const codes = ref([]);
const page = ref(1);
const pages = ref(0);

const error = ref("");

const message = ref(
  route.query.confirmed === "1"
    ? "Reserva confirmada. Ya puedes ver tus entradas."
    : ""
);

const busy = ref(false);
const loading = ref(true);
const processingId = ref("");

const icons = {
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  wallet: "M3 6h18v14H3z M3 6V3h15v3 M16 11h5v5h-5z",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 12l3 3 5-6",
  close: "M6 6l12 12 M18 6L6 18",
  arrow: "M5 12h14 M12 5l7 7-7 7",
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M21 14v7h-7",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1",
  user: "M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2 M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 9a8 8 0 0 1 15-2 M19 15a8 8 0 0 1-15 2"
};

const active = (reservation) =>
  reservation.status === "confirmed" &&
  reservation.event?.status === "published";

const getTickets = (reservation) =>
  reservation.tickets || [];

const canCancel = (reservation) =>
  active(reservation) &&
  new Date(reservation.event?.date) > new Date() &&
  !getTickets(reservation).some(
    ticket => ticket.usedAt
  );

const reservationTitle = (reservation) =>
  reservation.event?.title ||
  reservation.eventTitle ||
  "Evento";

const reservationDate = (reservation) =>
  reservation.event?.date ||
  reservation.eventDate;

const reservationReference = (reservation) =>
  String(reservation._id || "")
    .slice(-8)
    .toUpperCase();

const reservationTotal = (reservation) =>
  Number(reservation.quantity || 0) *
  Number(reservation.unitPrice || 0);

const usedTickets = (reservation) =>
  getTickets(reservation).filter(
    ticket => ticket.usedAt
  ).length;

// Indicadores de la página actual.

const confirmedCount = computed(() =>
  reservations.value.filter(active).length
);

const availableTickets = computed(() =>
  reservations.value
    .filter(active)
    .reduce(
      (sum, reservation) =>
        sum +
        getTickets(reservation).filter(
          ticket => !ticket.usedAt
        ).length,
      0
    )
);

const cancelledCount = computed(() =>
  reservations.value.filter(
    reservation => !active(reservation)
  ).length
);

// Cargar reservaciones.

const load = async (target = page.value) => {
  busy.value = true;
  loading.value = true;
  error.value = "";

  try {
    const data = await getReservations(target);

    reservations.value = data.reservations;
    page.value = data.page;
    pages.value = data.pages;

    selected.value = "";
    codes.value = [];

    if (
      !reservations.value.length &&
      target > 1
    ) {
      await load(target - 1);
    }

  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
    loading.value = false;
  }
};

// Generar los códigos QR de las entradas.

const showTickets = async (reservation) => {
  if (busy.value || !active(reservation)) return;

  if (selected.value === reservation._id) {
    selected.value = "";
    codes.value = [];
    return;
  }

  busy.value = true;
  processingId.value = reservation._id;
  error.value = "";

  try {
    const generatedCodes = await Promise.all(
      getTickets(reservation).map(ticket =>
        ticket.usedAt
          ? null
          : QRCode.toDataURL(ticket.code, {
              width: 240,
              margin: 3,
              color: {
                dark: "#000000",
                light: "#ffffff"
              }
            })
      )
    );

    codes.value = generatedCodes;
    selected.value = reservation._id;

  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
    processingId.value = "";
  }
};

// Cancelar una reserva.

const cancel = async (reservation) => {
  if (busy.value || !canCancel(reservation)) {
    return;
  }

  if (
    !window.confirm(
      "¿Cancelar la reserva y todas sus entradas?"
    )
  ) return;

  busy.value = true;
  processingId.value = reservation._id;
  error.value = "";
  message.value = "";

  try {
    const data = await cancelReservation(
      reservation._id
    );

    message.value = data.message;

    await load();

  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
    processingId.value = "";
  }
};

onMounted(() => load());
</script>

<template>
  <main class="eh-page reservations-page">

    <AppHeader />

    <div class="eh-container reservations-container">

      <!-- NAVEGACIÓN -->

      <nav
        class="breadcrumb"
        aria-label="Navegación"
      >
        <router-link to="/events">
          EventHub
        </router-link>

        <span>/</span>

        <span>Mis reservas</span>
      </nav>

      <!-- ENCABEZADO -->

      <section class="welcome-banner">

        <div class="welcome-content">

          <span class="welcome-label">
            MI ESPACIO
          </span>

          <h1>Mis reservas</h1>

          <p>
            Administra tus reservas y accede a tus
            entradas digitales desde un solo lugar.
          </p>

          <router-link
            to="/events"
            class="explore-link"
          >

            Explorar eventos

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

          </router-link>

        </div>

        <div class="banner-illustration">

          <svg
            viewBox="0 0 160 130"
            fill="none"
            aria-hidden="true"
          >

            <circle
              cx="80"
              cy="65"
              r="58"
              fill="currentColor"
              opacity=".06"
            />

            <g transform="rotate(-13 80 65)">

              <rect
                x="24"
                y="30"
                width="112"
                height="72"
                rx="12"
                fill="var(--eh-surface)"
                stroke="currentColor"
                stroke-width="1.5"
              />

              <path
                d="M105 31v70"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-dasharray="5 5"
              />

              <circle
                cx="24"
                cy="66"
                r="9"
                fill="var(--eh-banner)"
              />

              <circle
                cx="136"
                cy="66"
                r="9"
                fill="var(--eh-banner)"
              />

              <path
                d="m64 44 6 13 14 2-10 10 2 14-12-7-13 7 3-14-10-10 14-2z"
                fill="currentColor"
                opacity=".8"
              />

              <path
                d="M115 47v37 M120 47v37 M125 47v37"
                stroke="currentColor"
                stroke-width="2"
              />

            </g>

          </svg>

        </div>

      </section>

      <!-- MENSAJES -->

      <p
        v-if="message"
        class="eh-success feedback"
        role="status"
      >
        {{ message }}
      </p>

      <p
        v-if="error"
        class="eh-error feedback"
        role="alert"
      >
        {{ error }}
      </p>

      <!-- INDICADORES -->

      <div
        v-if="!loading && reservations.length"
        class="summary-section"
      >

        <div class="summary-grid">

          <article class="summary-card">

            <div class="summary-icon green-icon">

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

            </div>

            <div>
              <span>Reservas confirmadas</span>
              <strong>{{ confirmedCount }}</strong>
            </div>

          </article>

          <article class="summary-card">

            <div class="summary-icon blue-icon">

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

            </div>

            <div>
              <span>Entradas sin utilizar</span>
              <strong>{{ availableTickets }}</strong>
            </div>

          </article>

          <article class="summary-card">

            <div class="summary-icon red-icon">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.close"/>
              </svg>

            </div>

            <div>
              <span>Reservas canceladas</span>
              <strong>{{ cancelledCount }}</strong>
            </div>

          </article>

        </div>

        <p class="summary-note">
          Resumen de las reservas de esta página.
        </p>

      </div>

      <!-- ENCABEZADO DE LA LISTA -->

      <div class="list-heading">

        <div>

          <h2>Historial de reservas</h2>

          <p>
            Consulta el estado de tus reservas
            y tus entradas.
          </p>

        </div>

        <button
          type="button"
          class="eh-btn eh-btn-light refresh-button"
          :disabled="busy"
          @click="load()"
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

      <!-- CARGANDO -->

      <div
        v-if="loading"
        class="eh-panel loading-state"
        role="status"
      >

        <span class="spinner"></span>

        Cargando tus reservas...

      </div>

      <!-- SIN RESERVAS -->

      <div
        v-else-if="!reservations.length && !error"
        class="eh-panel empty-state"
      >

        <div class="empty-icon">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.3"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.ticket"/>
          </svg>

        </div>

        <h2>Todavía no tienes reservas</h2>

        <p>
          Descubre eventos interesantes y reserva
          tus primeras entradas con EventHub.
        </p>

        <router-link
          to="/events"
          class="eh-btn"
        >
          Explorar eventos
        </router-link>

      </div>

      <!-- LISTA DE RESERVACIONES -->

      <div
        v-if="!loading"
        class="reservations-list"
      >

        <article
          v-for="reservation in reservations"
          :key="reservation._id"
          class="eh-panel reservation-card"
        >

          <!-- ENCABEZADO DE LA RESERVA -->

          <div class="reservation-header">

            <div class="reservation-main">

              <div class="reservation-icon">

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

              <div class="reservation-name">

                <h3>
                  {{ reservationTitle(reservation) }}
                </h3>

                <p>
                  Reserva #{{ reservationReference(reservation) }}
                </p>

              </div>

            </div>

            <span
              class="status-badge"
              :class="
                active(reservation)
                  ? 'status-confirmed'
                  : 'status-cancelled'
              "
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
                <path
                  :d="
                    active(reservation)
                      ? icons.check
                      : icons.close
                  "
                />
              </svg>

              {{
                active(reservation)
                  ? "Confirmada"
                  : "Cancelada"
              }}

            </span>

          </div>

          <!-- INFORMACIÓN -->

          <div class="reservation-details">

            <div class="detail-item">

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

              <div>

                <span>Fecha del evento</span>

                <strong>
                  {{ formatDate(reservationDate(reservation)) }}
                </strong>

              </div>

            </div>

            <div class="detail-item">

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

              <div>

                <span>Cantidad de entradas</span>

                <strong>
                  {{ reservation.quantity }}
                  {{
                    reservation.quantity === 1
                      ? "entrada"
                      : "entradas"
                  }}
                </strong>

              </div>

            </div>

            <div class="detail-item">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.wallet"/>
              </svg>

              <div>

                <span>Total de la reserva</span>

                <strong class="total-price">
                  {{ formatPrice(reservationTotal(reservation)) }}
                </strong>

              </div>

            </div>

            <div class="detail-item">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.user"/>
              </svg>

              <div>

                <span>Titular de la reserva</span>

                <strong>
                  {{ reservation.attendeeName || "Usuario" }}
                </strong>

              </div>

            </div>

          </div>

          <!-- ACCIONES -->

          <div
            v-if="active(reservation)"
            class="reservation-actions"
          >

            <div class="usage-info">

              <span class="usage-dot"></span>

              {{ usedTickets(reservation) }}
              de {{ getTickets(reservation).length }}
              entradas utilizadas

            </div>

            <div class="action-buttons">

              <button
                type="button"
                class="eh-btn"
                :disabled="busy"
                @click="showTickets(reservation)"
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
                  <path :d="icons.qr"/>
                </svg>

                {{
                  processingId === reservation._id
                    ? "Procesando..."
                    : selected === reservation._id
                      ? "Ocultar entradas"
                      : "Ver entradas"
                }}

              </button>

              <button
                v-if="canCancel(reservation)"
                type="button"
                class="eh-btn eh-btn-danger"
                :disabled="busy"
                @click="cancel(reservation)"
              >

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path :d="icons.close"/>
                </svg>

                Cancelar reserva

              </button>

            </div>

          </div>

          <!-- RESERVA CANCELADA -->

          <div
            v-else
            class="cancelled-notice"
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

            Las entradas de esta reserva ya no
            se encuentran disponibles.

          </div>

          <!-- ENTRADAS DIGITALES -->

          <section
            v-if="
              active(reservation) &&
              selected === reservation._id
            "
            class="tickets-section"
          >

            <div class="tickets-heading">

              <h3>Tus entradas digitales</h3>

              <p>
                Presenta el código QR correspondiente
                al momento de ingresar al evento.
              </p>

            </div>

            <p
              v-if="!getTickets(reservation).length"
              class="eh-empty"
            >
              No hay entradas disponibles para mostrar.
            </p>

            <div class="tickets-grid">

              <figure
                v-for="(ticket, index) in getTickets(reservation)"
                :key="ticket.code"
                class="digital-ticket"
                :class="{
                  'used-ticket': ticket.usedAt
                }"
              >

                <!-- ENCABEZADO DE LA ENTRADA -->

                <div class="ticket-header">

                  <div class="ticket-brand">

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

                    EventHub

                  </div>

                  <span>
                    ENTRADA
                    {{ String(index + 1).padStart(2, "0") }}
                  </span>

                </div>

                <!-- INFORMACIÓN -->

                <div class="ticket-body">

                  <figcaption>

                    <h4>
                      {{ reservationTitle(reservation) }}
                    </h4>

                    <p>
                      {{ reservation.attendeeName }}
                    </p>

                  </figcaption>

                  <span class="ticket-date">
                    {{ formatDate(reservationDate(reservation)) }}
                  </span>

                  <!-- ENTRADA UTILIZADA -->

                  <div
                    v-if="ticket.usedAt"
                    class="used-state"
                  >

                    <div class="used-icon">

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path :d="icons.check"/>
                      </svg>

                    </div>

                    <strong>Entrada utilizada</strong>

                    <p>
                      {{ formatDate(ticket.usedAt) }}
                    </p>

                  </div>

                  <!-- QR REAL -->

                  <template v-else>

                    <div class="qr-container">

                      <img
                        :src="codes[index]"
                        width="200"
                        height="200"
                        :alt="`QR de la entrada ${index + 1}`"
                      />

                    </div>

                    <span class="ticket-code-label">
                      Código de entrada
                    </span>

                    <code class="ticket-code">
                      {{ ticket.code }}
                    </code>

                    <span class="ticket-available">

                      <span></span>

                      Sin utilizar

                    </span>

                  </template>

                </div>

                <!-- SEPARACIÓN TIPO BOLETO -->

                <div class="ticket-divider"></div>

                <div class="ticket-footer">

                  {{
                    ticket.usedAt
                      ? "Acceso registrado"
                      : "Presenta esta entrada al ingresar"
                  }}

                </div>

              </figure>

            </div>

            <!-- AVISO DE SEGURIDAD -->

            <div class="ticket-notice">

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

              <p>
                Cada código QR corresponde a una
                entrada individual. Evita compartirlo
                con personas desconocidas.
              </p>

            </div>

          </section>

        </article>

      </div>

      <!-- PAGINACIÓN -->

      <nav
        v-if="pages > 1 && !loading"
        class="pagination"
        aria-label="Páginas de reservas"
      >

        <button
          type="button"
          class="eh-btn eh-btn-light"
          :disabled="busy || page <= 1"
          @click="load(page - 1)"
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

          Anterior

        </button>

        <span>
          Página {{ page }} de {{ pages }}
        </span>

        <button
          type="button"
          class="eh-btn eh-btn-light"
          :disabled="busy || page >= pages"
          @click="load(page + 1)"
        >

          Siguiente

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

    </div>

  </main>
</template>

<style scoped>

/* PÁGINA PRINCIPAL */

.reservations-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.reservations-container {
  max-width: 1250px;
  padding: 28px 28px 50px;
}

/* NAVEGACIÓN */

.breadcrumb {
  display: flex;
  align-items: center;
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

/* BANNER */

.welcome-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
  padding: 30px;
  margin-bottom: 25px;
  background: linear-gradient(
    120deg,
    var(--eh-banner),
    var(--eh-surface)
  );
  border: 1px solid var(--eh-banner-border);
  border-radius: 15px;
}

.welcome-content {
  min-width: 0;
}

.welcome-label {
  display: block;
  margin-bottom: 10px;
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.6px;
}

.welcome-content h1 {
  margin-bottom: 10px;
  color: var(--eh-heading);
  font-size: clamp(27px, 4vw, 35px);
  letter-spacing: -.8px;
}

.welcome-content p {
  max-width: 550px;
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

.explore-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 17px;
  color: var(--eh-primary-text);
  font-size: 13px;
  font-weight: 650;
}

.explore-link:hover {
  text-decoration: underline;
}

.explore-link svg {
  width: 17px;
  height: 17px;
}

.banner-illustration {
  width: 160px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.banner-illustration svg {
  display: block;
  width: 100%;
}

/* MENSAJES */

.feedback {
  margin-bottom: 20px;
}

/* INDICADORES */

.summary-section {
  margin-bottom: 30px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  padding: 20px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  box-shadow: var(--eh-shadow);
}

.summary-icon {
  display: grid;
  place-items: center;
  width: 47px;
  height: 47px;
  border-radius: 11px;
  flex-shrink: 0;
}

.summary-icon svg {
  width: 24px;
  height: 24px;
}

.green-icon {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.blue-icon {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.red-icon {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

.summary-card > div:last-child {
  min-width: 0;
}

.summary-card span {
  display: block;
  margin-bottom: 7px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.5;
}

.summary-card strong {
  display: block;
  color: var(--eh-heading);
  font-size: 28px;
  line-height: 1;
}

.summary-note {
  margin-top: 10px;
  color: var(--eh-muted);
  font-size: 11px;
}

/* ENCABEZADO DEL HISTORIAL */

.list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
}

.list-heading h2 {
  color: var(--eh-heading);
  font-size: 21px;
  letter-spacing: -.3px;
}

.list-heading p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

.refresh-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.refresh-button svg {
  width: 16px;
  height: 16px;
}

/* LISTA DE RESERVAS */

.reservations-list {
  display: grid;
  gap: 20px;
}

.reservation-card {
  min-width: 0;
  padding: 25px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 14px;
  box-shadow: var(--eh-shadow);
}

.reservation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--eh-border);
}

.reservation-main {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
}

.reservation-icon {
  display: grid;
  place-items: center;
  width: 53px;
  height: 53px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 12px;
  flex-shrink: 0;
}

.reservation-icon svg {
  width: 28px;
  height: 28px;
}

.reservation-name {
  min-width: 0;
}

.reservation-name h3 {
  color: var(--eh-heading);
  font-size: 19px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.reservation-name p {
  margin-top: 6px;
  color: var(--eh-muted);
  font-size: 11px;
  letter-spacing: .3px;
}

/* ESTADO */

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.status-badge svg {
  width: 15px;
  height: 15px;
}

.status-confirmed {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.status-cancelled {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

/* INFORMACIÓN DE LA RESERVA */

.reservation-details {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  padding: 24px 0;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.detail-item > svg {
  width: 19px;
  height: 19px;
  margin-top: 2px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.detail-item > div {
  min-width: 0;
}

.detail-item span {
  display: block;
  margin-bottom: 7px;
  color: var(--eh-muted);
  font-size: 11px;
}

.detail-item strong {
  display: block;
  color: var(--eh-text);
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.detail-item .total-price {
  color: var(--eh-primary-text);
  font-size: 17px;
  font-weight: 750;
}

/* ACCIONES */

.reservation-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  padding-top: 20px;
  border-top: 1px solid var(--eh-border);
}

.usage-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--eh-muted);
  font-size: 12px;
}

.usage-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--eh-primary);
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.action-buttons .eh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
}

.action-buttons svg {
  width: 17px;
  height: 17px;
}

/* AVISO DE CANCELACIÓN */

.cancelled-notice {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

.cancelled-notice svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

/* SECCIÓN DE ENTRADAS */

.tickets-section {
  margin-top: 25px;
  padding: 25px;
  background: var(--eh-bg);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
}

.tickets-heading {
  margin-bottom: 23px;
}

.tickets-heading h3 {
  color: var(--eh-heading);
  font-size: 18px;
}

.tickets-heading p {
  margin-top: 8px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

.tickets-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(min(100%, 240px), 1fr)
  );
  gap: 20px;
}

/* ENTRADA DIGITAL */

.digital-ticket {
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 13px;
  box-shadow: var(--eh-shadow);
}

.ticket-header {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 18px 20px;
  background: #2563eb;
  color: #ffffff;
}

.ticket-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 18px;
  font-weight: 750;
  letter-spacing: -.4px;
}

.ticket-brand svg {
  width: 23px;
  height: 23px;
}

.ticket-header > span {
  color: #dbeafe;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.5px;
}

.ticket-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 23px 18px;
  text-align: center;
}

.ticket-body figcaption {
  width: 100%;
}

.ticket-body h4 {
  color: var(--eh-heading);
  font-size: 16px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.ticket-body figcaption p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 12px;
  overflow-wrap: anywhere;
}

.ticket-date {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
}

/* CÓDIGO QR */

.qr-container {
  display: grid;
  place-items: center;
  width: 100%;
  max-width: 216px;
  padding: 8px;
  margin: 7px 0;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.qr-container img {
  display: block;
  width: 100%;
  max-width: 200px;
  height: auto;
  aspect-ratio: 1;
}

.ticket-code-label {
  color: var(--eh-muted);
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .7px;
}

.ticket-code {
  display: block;
  width: 100%;
  padding: 9px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-border);
  border-radius: 6px;
  font-size: 11px;
  overflow-wrap: anywhere;
  white-space: normal;
  user-select: all;
}

.ticket-available {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  margin-top: 5px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 650;
}

.ticket-available > span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

/* ENTRADA UTILIZADA */

.used-ticket .ticket-header {
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  border-bottom: 1px solid var(--eh-border);
}

.used-ticket .ticket-header > span {
  color: var(--eh-muted);
}

.used-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 230px;
  width: 100%;
}

.used-icon {
  display: grid;
  place-items: center;
  width: 70px;
  height: 70px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-radius: 50%;
}

.used-icon svg {
  width: 37px;
  height: 37px;
}

.used-state strong {
  color: var(--eh-heading);
  font-size: 15px;
}

.used-state p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* SEPARACIÓN TIPO BOLETO */

.ticket-divider {
  position: relative;
  height: 1px;
  margin: 0 14px;
  border-top: 1px dashed var(--eh-input-border);
}

.ticket-divider::before,
.ticket-divider::after {
  position: absolute;
  top: -10px;
  width: 20px;
  height: 20px;
  content: "";
  background: var(--eh-bg);
  border-radius: 50%;
}

.ticket-divider::before {
  left: -25px;
}

.ticket-divider::after {
  right: -25px;
}

.ticket-footer {
  padding: 18px 12px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
  text-align: center;
}

/* AVISO DE SEGURIDAD */

.ticket-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 15px;
  margin-top: 22px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 9px;
}

.ticket-notice svg {
  width: 19px;
  height: 19px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.ticket-notice p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

/* ESTADO VACÍO */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 17px;
  min-height: 330px;
  padding: 40px 25px;
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 85px;
  height: 85px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 23px;
}

.empty-icon svg {
  width: 43px;
  height: 43px;
}

.empty-state h2 {
  color: var(--eh-heading);
  font-size: 21px;
}

.empty-state p {
  max-width: 390px;
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

/* CARGANDO */

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 170px;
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
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* PAGINACIÓN */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 17px;
  margin-top: 28px;
}

.pagination > span {
  color: var(--eh-muted);
  font-size: 12px;
}

.pagination button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.pagination svg {
  width: 16px;
  height: 16px;
}

/* RESPONSIVE */

@media (max-width: 950px) {

  .reservation-details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .summary-card {
    padding: 16px;
    gap: 10px;
  }

  .summary-icon {
    width: 39px;
    height: 39px;
  }

  .summary-icon svg {
    width: 20px;
    height: 20px;
  }

}

@media (max-width: 700px) {

  .reservations-container {
    padding: 22px 18px 35px;
  }

  .welcome-banner {
    padding: 23px;
  }

  .banner-illustration {
    width: 100px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .reservation-card {
    padding: 20px;
  }

  .reservation-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .tickets-section {
    padding: 18px;
  }

}

@media (max-width: 480px) {

  .reservations-container {
    padding: 18px 14px 30px;
  }

  .welcome-banner {
    padding: 20px;
  }

  .banner-illustration {
    display: none;
  }

  .reservation-card {
    padding: 17px;
  }

  .reservation-icon {
    width: 42px;
    height: 42px;
  }

  .reservation-icon svg {
    width: 22px;
    height: 22px;
  }

  .reservation-name h3 {
    font-size: 16px;
  }

  .reservation-details {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .action-buttons {
    width: 100%;
  }

  .action-buttons .eh-btn {
    width: 100%;
  }

  .tickets-section {
    padding: 13px;
  }

  .tickets-grid {
    grid-template-columns: 1fr;
  }

  .pagination {
    gap: 9px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

}

</style>
