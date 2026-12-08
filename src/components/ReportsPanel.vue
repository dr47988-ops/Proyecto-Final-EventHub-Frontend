<script setup>
import { onMounted, reactive, ref } from "vue";
import { createReport, getReportDownload, getReports } from "../services/reportService";
import { formatDate } from "../utils/format";

const reports = ref([]);
const form = reactive({ format: "pdf", from: "", to: "" });
const generating = ref(false);
const downloading = ref("");
const error = ref("");
const success = ref("");

const SOURCES = { manual: "Manual", scheduled: "Automático" };

const formatSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const formatPeriod = (report) => {
  const day = (value) => new Date(value).toLocaleDateString("es-CR", { timeZone: "UTC" });
  if (!report.from && !report.to) return "Todos";
  return `${report.from ? day(report.from) : "…"} – ${report.to ? day(report.to) : "…"}`;
};

const load = async () => {
  try {
    reports.value = (await getReports()).reports;
  } catch (err) {
    error.value = err.message;
  }
};

const generate = async () => {
  error.value = "";
  success.value = "";
  generating.value = true;

  try {
    const { report } = await createReport({
      format: form.format,
      from: form.from || undefined,
      to: form.to ? `${form.to}T23:59:59.999Z` : undefined
    });
    reports.value.unshift(report);
    success.value = `Reporte ${report.format.toUpperCase()} generado con ${report.events} evento(s).`;
  } catch (err) {
    error.value = err.message;
  } finally {
    generating.value = false;
  }
};

const download = async (report) => {
  error.value = "";
  downloading.value = report._id;
  try {
    const { url } = await getReportDownload(report._id);
    window.location.assign(url);
  } catch (err) {
    error.value = err.message;
  } finally {
    downloading.value = "";
  }
};

onMounted(load);
</script>

<template>
  <section class="eh-panel reports-panel">
    <h2>Reportes</h2>
    <p class="hint">
      Se generan con una función serverless de AWS (Lambda) y se guardan en S3.
      También se crea un reporte automático cada día.
    </p>

    <form class="report-form" @submit.prevent="generate">
      <div class="eh-field">
        <label for="report-format">Formato</label>
        <select id="report-format" v-model="form.format">
          <option value="pdf">PDF</option>
          <option value="csv">CSV (Excel)</option>
        </select>
      </div>
      <div class="eh-field">
        <label for="report-from">Eventos desde (opcional)</label>
        <input id="report-from" v-model="form.from" type="date" />
      </div>
      <div class="eh-field">
        <label for="report-to">Hasta (opcional)</label>
        <input id="report-to" v-model="form.to" type="date" :min="form.from || undefined" />
      </div>
      <button class="eh-btn" type="submit" :disabled="generating">
        {{ generating ? "Generando..." : "Generar reporte" }}
      </button>
    </form>

    <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
    <p v-if="success" class="eh-success" role="status">{{ success }}</p>

    <p v-if="!reports.length" class="eh-empty">Todavía no hay reportes.</p>

    <div v-else class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Generado</th>
            <th>Formato</th>
            <th>Origen</th>
            <th>Periodo</th>
            <th>Eventos</th>
            <th>Tamaño</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="report in reports" :key="report._id">
            <td>{{ formatDate(report.createdAt) }}</td>
            <td>{{ report.format.toUpperCase() }}</td>
            <td>{{ SOURCES[report.source] || report.source }}</td>
            <td>{{ formatPeriod(report) }}</td>
            <td>{{ report.events }}</td>
            <td>{{ formatSize(report.size) }}</td>
            <td>
              <button
                class="eh-btn eh-btn-light eh-btn-small"
                type="button"
                :disabled="downloading === report._id"
                @click="download(report)"
              >
                {{ downloading === report._id ? "..." : "Descargar" }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.reports-panel { margin-bottom: 24px; }
.reports-panel h2 { margin-bottom: 6px; font-size: 20px; }
.hint { color: #64748b; font-size: 14px; margin-bottom: 16px; }
.report-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
  gap: 12px;
  align-items: end;
  margin-bottom: 16px;
}
.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
th { color: #64748b; font-size: 12px; text-transform: uppercase; }

@media (max-width: 760px) {
  .report-form { grid-template-columns: 1fr; }
}
</style>
