<script setup>
import { onMounted, ref } from "vue";
import AppHeader from "../components/AppHeader.vue";
import ReportsPanel from "../components/ReportsPanel.vue";
import { getOrganizerStats } from "../services/eventService";
import { STATUS_NAMES, formatDate, formatPrice } from "../utils/format";

const stats = ref(null);
const error = ref("");

onMounted(async () => {
  try {
    stats.value = await getOrganizerStats();
  } catch (err) {
    error.value = err.message;
  }
});
</script>

<template>
  <main class="eh-page">
    <AppHeader />

    <div class="eh-container">
      <div class="top">
        <div>
          <h1 class="eh-title">Panel del organizador</h1>
          <p class="eh-subtitle">Resumen de tus eventos, reservas y ocupación.</p>
        </div>
        <router-link to="/organizer/events/new" class="eh-btn">+ Nuevo evento</router-link>
      </div>

      <p v-if="error" class="eh-error" role="alert">{{ error }}</p>

      <template v-if="stats">
        <!-- RESUMEN -->
        <section class="cards">
          <article class="eh-panel card">
            <span>Eventos</span>
            <strong>{{ stats.summary.totalEvents }}</strong>
            <small>
              {{ stats.summary.published }} publicados ·
              {{ stats.summary.draft }} borradores ·
              {{ stats.summary.cancelled }} cancelados
            </small>
          </article>

          <article class="eh-panel card">
            <span>Reservas</span>
            <strong>{{ stats.summary.reservations }}</strong>
            <small>{{ stats.summary.ticketsSold }} entradas vendidas</small>
          </article>

          <article class="eh-panel card">
            <span>Ocupación</span>
            <strong>{{ stats.summary.occupancy }}%</strong>
            <small>de la capacidad total</small>
          </article>

          <article class="eh-panel card">
            <span>Ingresos</span>
            <strong>{{ formatPrice(stats.summary.revenue) }}</strong>
            <small>Calificación media: {{ stats.summary.averageRating }} ★</small>
          </article>
        </section>

        <!-- GRÁFICO DE OCUPACIÓN -->
        <section class="eh-panel chart">
          <h2>Ocupación por evento</h2>

          <p v-if="!stats.events.length" class="eh-empty">Aún no has creado eventos.</p>

          <div v-for="event in stats.events" :key="event.id" class="bar-row">
            <span class="bar-label">{{ event.title }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: Math.min(event.occupancy, 100) + '%' }"></div>
            </div>
            <span class="bar-value">{{ event.occupancy }}%</span>
          </div>
        </section>

        <!-- TABLA -->
        <section class="eh-panel table-panel">
          <h2>Detalle de eventos</h2>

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
                <tr v-for="event in stats.events" :key="event.id">
                  <td><router-link :to="`/events/${event.id}`">{{ event.title }}</router-link></td>
                  <td>{{ formatDate(event.date) }}</td>
                  <td>
                    <span class="eh-chip" :class="`eh-chip-${event.status}`">
                      {{ STATUS_NAMES[event.status] }}
                    </span>
                  </td>
                  <td>{{ event.reservations }}</td>
                  <td>{{ event.ticketsSold }} / {{ event.capacity }}</td>
                  <td>{{ event.available }}</td>
                  <td>{{ formatPrice(event.revenue) }}</td>
                  <td>{{ event.commentsCount ? `${event.averageRating} ★ (${event.commentsCount})` : "—" }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <!-- REPORTES (Lambda + S3) -->
      <ReportsPanel />
    </div>
  </main>
</template>

<style scoped>
.top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.card { display: flex; flex-direction: column; gap: 6px; }
.card span { color: #64748b; font-size: 14px; }
.card strong { font-size: 28px; color: #1e3a8a; }
.card small { color: #64748b; }

.chart, .table-panel { margin-bottom: 24px; }
.chart h2, .table-panel h2 { margin-bottom: 16px; font-size: 20px; }

.bar-row {
  display: grid;
  grid-template-columns: 180px 1fr 56px;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.bar-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
.bar-track { background: #e2e8f0; border-radius: 999px; height: 14px; overflow: hidden; }
.bar-fill { height: 100%; background: linear-gradient(90deg, #3b82f6, #1e3a8a); border-radius: 999px; }
.bar-value { font-weight: 700; text-align: right; }

.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
th { color: #64748b; font-size: 12px; text-transform: uppercase; }
td a { color: #2563eb; font-weight: 700; }

@media (max-width: 900px) {
  .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 560px) {
  .cards { grid-template-columns: 1fr; }
  .bar-row { grid-template-columns: 1fr 44px; }
  .bar-label { grid-column: 1 / -1; }
}
</style>
