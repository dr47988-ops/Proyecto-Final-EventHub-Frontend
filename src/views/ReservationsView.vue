<script setup>
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import QRCode from "qrcode";
import AppHeader from "../components/AppHeader.vue";
import { cancelReservation, getReservations } from "../services/reservationService";
import { formatDate, formatPrice } from "../utils/format";

const route = useRoute();
const reservations = ref([]);
const selected = ref("");
const codes = ref([]);
const page = ref(1);
const pages = ref(0);
const error = ref("");
const message = ref(route.query.confirmed === "1" ? "Reserva confirmada. Ya puedes ver tus entradas." : "");
const busy = ref(false);

const active = (reservation) =>
  reservation.status === "confirmed" && reservation.event?.status === "published";

const load = async (target = page.value) => {
  busy.value = true;
  error.value = "";
  try {
    const data = await getReservations(target);
    reservations.value = data.reservations;
    page.value = data.page;
    pages.value = data.pages;
    selected.value = "";
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};

const showTickets = async (reservation) => {
  if (selected.value === reservation._id) {
    selected.value = "";
    return;
  }
  busy.value = true;
  error.value = "";
  try {
    codes.value = await Promise.all(reservation.tickets.map((ticket) =>
      ticket.usedAt ? null : QRCode.toDataURL(ticket.code, { width: 200 })
    ));
    selected.value = reservation._id;
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};

const cancel = async (reservation) => {
  if (!window.confirm("¿Cancelar la reserva y todas sus entradas?")) return;
  busy.value = true;
  error.value = "";
  message.value = "";
  try {
    const data = await cancelReservation(reservation._id);
    message.value = data.message;
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};

onMounted(() => load());
</script>

<template>
  <main class="eh-page">
    <AppHeader />
    <div class="eh-container">
      <h1 class="eh-title">Mis reservas</h1>
      <p v-if="message" class="eh-success" role="status">{{ message }}</p>
      <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
      <p v-if="busy" role="status">Cargando…</p>
      <p v-else-if="!reservations.length && !error" class="eh-empty">Todavía no tienes reservas.</p>

      <article v-for="reservation in reservations" :key="reservation._id" class="eh-panel reservation">
        <h2>{{ reservation.event?.title || reservation.eventTitle }}</h2>
        <p>{{ formatDate(reservation.event?.date || reservation.eventDate) }}</p>
        <p>{{ reservation.quantity }} entrada(s) · {{ formatPrice(reservation.quantity * reservation.unitPrice) }}</p>
        <p class="eh-chip" :class="active(reservation) ? 'eh-chip-published' : 'eh-chip-cancelled'">
          {{ active(reservation) ? "Confirmada" : "Cancelada" }}
        </p>
        <div v-if="active(reservation)" class="actions">
          <button class="eh-btn" :disabled="busy" @click="showTickets(reservation)">
            {{ selected === reservation._id ? "Ocultar entradas" : "Ver entradas" }}
          </button>
          <button
            v-if="new Date(reservation.event.date) > new Date() && !reservation.tickets.some(ticket => ticket.usedAt)"
            class="eh-btn eh-btn-danger" :disabled="busy" @click="cancel(reservation)"
          >Cancelar reserva</button>
        </div>
        <div v-if="active(reservation) && selected === reservation._id" class="tickets">
          <figure v-for="(ticket, index) in reservation.tickets" :key="ticket.code">
            <figcaption>Entrada {{ index + 1 }} · {{ reservation.attendeeName }}</figcaption>
            <p v-if="ticket.usedAt">Usada el {{ formatDate(ticket.usedAt) }}</p>
            <template v-else>
              <img :src="codes[index]" width="200" height="200" :alt="'QR de la entrada ' + (index + 1)" />
              <code>{{ ticket.code }}</code>
            </template>
          </figure>
        </div>
      </article>

      <nav v-if="pages > 1" class="actions" aria-label="Páginas de reservas">
        <button class="eh-btn eh-btn-light" :disabled="busy || page <= 1" @click="load(page - 1)">Anterior</button>
        <span>{{ page }} / {{ pages }}</span>
        <button class="eh-btn eh-btn-light" :disabled="busy || page >= pages" @click="load(page + 1)">Siguiente</button>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.reservation { margin-top: 16px; display: grid; gap: 8px; justify-items: start; width: 100%; }
.actions, .tickets { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px; }
figure { margin: 0; display: grid; max-width: 100%; gap: 4px; }
code { overflow-wrap: anywhere; }
</style>
