
<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import {
  createReport,
  getReportDownload,
  getReports
} from "../services/reportService";
import { formatDate } from "../utils/format";

const reports = ref([]);

const form = reactive({
  format: "pdf",
  from: "",
  to: ""
});

const generating = ref(false);
const downloading = ref("");
const loading = ref(true);
const error = ref("");
const success = ref("");

const SOURCES = {
  manual: "Manual",
  scheduled: "Automático"
};

const icons = {
  file: "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8",
  csv: "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8v6H8z M12 12v6 M8 15h8",
  cloud: "M6 18a5 5 0 1 1 1-10 7 7 0 0 1 13 3 3.5 3.5 0 0 1-1 7z",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 14-2l1 6 M4 12l1 6a8 8 0 0 0 14-2",
  check: "M5 12l4 4L19 6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  plus: "M12 5v14 M5 12h14",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1"
};

const formats = [
  {
    value: "pdf",
    title: "Documento PDF",
    description: "Ideal para presentar e imprimir informes.",
    icon: "file"
  },
  {
    value: "csv",
    title: "Archivo CSV",
    description: "Compatible con Excel y hojas de cálculo.",
    icon: "csv"
  }
];

const indicators = computed(() => [
  {
    label: "Total de reportes",
    value: reports.value.length,
    icon: "file",
    color: "blue"
  },
  {
    label: "Reportes manuales",
    value: reports.value.filter(
      report => report.source === "manual"
    ).length,
    icon: "check",
    color: "green"
  },
  {
    label: "Reportes automáticos",
    value: reports.value.filter(
      report => report.source === "scheduled"
    ).length,
    icon: "clock",
    color: "purple"
  }
]);

const formatSize = (bytes) => {
  if (bytes == null || !Number.isFinite(Number(bytes))) {
    return "—";
  }

  if (Number(bytes) === 0) return "0 KB";

  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const formatPeriod = (report) => {
  const day = (value) =>
    new Date(value).toLocaleDateString("es-CR", {
      timeZone: "UTC"
    });

  if (!report.from && !report.to) return "Todos";

  return `${report.from ? day(report.from) : "…"} – ${
    report.to ? day(report.to) : "…"
  }`;
};

const load = async () => {
  loading.value = true;
  error.value = "";

  try {
    const data = await getReports();
    reports.value = data.reports || [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const generate = async () => {
  if (generating.value || loading.value) return;

  error.value = "";
  success.value = "";

  if (
    form.from &&
    form.to &&
    form.from > form.to
  ) {
    error.value =
      "La fecha final no puede ser anterior a la fecha inicial.";

    return;
  }

  generating.value = true;

  try {
    const { report } = await createReport({
      format: form.format,
      from: form.from || undefined,
      to: form.to
        ? `${form.to}T23:59:59.999Z`
        : undefined
    });

    reports.value.unshift(report);

    success.value =
      `Reporte ${report.format.toUpperCase()} generado con ${report.events} evento(s).`;

  } catch (err) {
    error.value = err.message;
  } finally {
    generating.value = false;
  }
};

const download = async (report) => {
  if (downloading.value) return;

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
  <div class="reports-container">

    <!-- INDICADORES -->

    <div class="report-stats">

      <article
        v-for="item in indicators"
        :key="item.label"
        class="eh-panel stat-card"
      >

        <div class="stat-top">

          <span>{{ item.label }}</span>

          <div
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
              <path :d="icons[item.icon]"/>
            </svg>
          </div>

        </div>

        <strong>
          {{ loading ? "—" : item.value }}
        </strong>

        <small>Documentos registrados</small>

      </article>

    </div>

    <!-- GENERADOR DE REPORTES -->

    <section class="eh-panel generator">

      <div class="section-header">

        <div class="header-icon">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.file"/>
          </svg>

        </div>

        <div>

          <span class="eyebrow">
            INFORMES Y DOCUMENTOS
          </span>

          <h2>Generar nuevo reporte</h2>

          <p>
            Selecciona el formato y el periodo
            que deseas consultar.
          </p>

        </div>

      </div>

      <form @submit.prevent="generate">

        <!-- FORMATOS -->

        <fieldset
          class="format-fieldset"
          :disabled="generating"
        >

          <legend>Formato del documento</legend>

          <div class="format-grid">

            <label
              v-for="item in formats"
              :key="item.value"
              class="format-card"
              :class="{
                selected: form.format === item.value
              }"
            >

              <input
                v-model="form.format"
                type="radio"
                name="report-format"
                :value="item.value"
              />

              <div
                class="format-icon"
                :class="item.value"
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
                  <path :d="icons[item.icon]"/>
                </svg>

                <span>
                  {{ item.value.toUpperCase() }}
                </span>

              </div>

              <div class="format-description">

                <strong>{{ item.title }}</strong>

                <p>{{ item.description }}</p>

              </div>

              <div
                class="radio-indicator"
                aria-hidden="true"
              >

                <svg
                  v-if="form.format === item.value"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path :d="icons.check"/>
                </svg>

              </div>

            </label>

          </div>

        </fieldset>

        <!-- FECHAS -->

        <div class="period-heading">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.calendar"/>
          </svg>

          <h3>Periodo del reporte</h3>

        </div>

        <div class="date-grid">

          <div class="eh-field">

            <label for="report-from">
              Fecha inicial
            </label>

            <input
              id="report-from"
              v-model="form.from"
              type="date"
              :max="form.to || undefined"
              :disabled="generating"
            />

            <small>Opcional</small>

          </div>

          <div class="eh-field">

            <label for="report-to">
              Fecha final
            </label>

            <input
              id="report-to"
              v-model="form.to"
              type="date"
              :min="form.from || undefined"
              :disabled="generating"
            />

            <small>Opcional</small>

          </div>

        </div>

        <div class="date-hint">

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

          <span>
            Si no seleccionas fechas, se incluirán
            todos los eventos.
          </span>

        </div>

        <div class="form-actions">

          <button
            type="button"
            class="eh-btn eh-btn-light"
            :disabled="generating"
            @click="form.from = ''; form.to = ''"
          >
            Limpiar fechas
          </button>

          <button
            type="submit"
            class="eh-btn generate-button"
            :disabled="generating || loading"
          >

            <span
              v-if="generating"
              class="spinner"
              aria-hidden="true"
            ></span>

            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path :d="icons.plus"/>
            </svg>

            {{
              generating
                ? "Generando reporte..."
                : "Generar reporte " + form.format.toUpperCase()
            }}

          </button>

        </div>

      </form>

      <!-- MENSAJES -->

      <p
        v-if="error"
        class="eh-error feedback"
        role="alert"
      >
        {{ error }}
      </p>

      <p
        v-if="success"
        class="eh-success feedback"
        role="status"
      >
        {{ success }}
      </p>

    </section>

    <!-- INFORMACIÓN DE AWS -->

    <section class="cloud-info">

      <div class="cloud-icon">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path :d="icons.cloud"/>
        </svg>

      </div>

      <div class="cloud-description">

        <h3>Reportes en la nube</h3>

        <p>
          Los reportes se generan mediante AWS Lambda
          y se almacenan en Amazon S3.
          También se crea un reporte automático cada día.
        </p>

        <div class="cloud-services">

          <span>AWS Lambda</span>
          <span>Amazon S3</span>
          <span>Generación automática</span>

        </div>

      </div>

    </section>

    <!-- HISTORIAL -->

    <section class="eh-panel history-panel">

      <div class="history-heading">

        <div>

          <h2>Historial de reportes</h2>

          <p>
            Consulta y descarga los documentos
            generados anteriormente.
          </p>

        </div>

        <button
          type="button"
          class="eh-btn eh-btn-light refresh-button"
          :disabled="loading || generating"
          @click="load"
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
        class="loading-state"
        role="status"
      >

        <span class="spinner blue-spinner"></span>

        Cargando reportes…

      </div>

      <!-- SIN REPORTES -->

      <div
        v-else-if="!reports.length && !error"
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
            <path :d="icons.file"/>
          </svg>

        </div>

        <h3>Todavía no hay reportes</h3>

        <p>
          Genera tu primer reporte para consultar
          la información de tus eventos.
        </p>

      </div>

      <!-- TABLA -->

      <div
        v-else-if="reports.length"
        class="table-scroll"
      >

        <table>

          <thead>

            <tr>
              <th>Documento</th>
              <th>Generado</th>
              <th>Origen</th>
              <th>Periodo</th>
              <th>Eventos</th>
              <th>Tamaño</th>
              <th>Acciones</th>
            </tr>

          </thead>

          <tbody>

            <tr
              v-for="report in reports"
              :key="report._id"
            >

              <td>

                <div class="document-cell">

                  <div
                    class="document-icon"
                    :class="report.format"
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
                      <path
                        :d="
                          icons[
                            report.format === 'csv'
                              ? 'csv'
                              : 'file'
                          ]
                        "
                      />
                    </svg>

                  </div>

                  <div>

                    <strong>
                      Reporte {{ report.format.toUpperCase() }}
                    </strong>

                    <small>
                      Informe de eventos
                    </small>

                  </div>

                </div>

              </td>

              <td>
                {{ formatDate(report.createdAt) }}
              </td>

              <td>

                <span
                  class="source-badge"
                  :class="report.source"
                >

                  {{
                    SOURCES[report.source] || report.source
                  }}

                </span>

              </td>

              <td>{{ formatPeriod(report) }}</td>

              <td class="event-count">
                {{ report.events }}
              </td>

              <td>{{ formatSize(report.size) }}</td>

              <td>

                <button
                  type="button"
                  class="eh-btn eh-btn-light download-button"
                  :disabled="Boolean(downloading)"
                  @click="download(report)"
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
                    <path :d="icons.download"/>
                  </svg>

                  {{
                    downloading === report._id
                      ? "Descargando..."
                      : "Descargar"
                  }}

                </button>

              </td>

            </tr>

          </tbody>

        </table>

      </div>

      <div
        v-if="!loading && reports.length"
        class="table-footer"
      >
        {{ reports.length }} reporte(s) disponible(s)
      </div>

    </section>

  </div>
</template>

<style scoped>

/* CONTENEDOR */

.reports-container {
  display: grid;
  gap: 24px;
  min-width: 0;
  color: var(--eh-text);
}

/* INDICADORES */

.report-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px;
  border-radius: 13px;
  transition: transform .2s, box-shadow .2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--eh-shadow-lg);
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.stat-top span {
  color: var(--eh-muted);
  font-size: 13px;
  font-weight: 600;
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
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

.stat-icon.green {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.stat-icon.purple {
  background: var(--eh-purple-bg);
  color: var(--eh-purple-text);
}

.stat-card > strong {
  color: var(--eh-heading);
  font-size: 32px;
  margin: 12px 0 6px;
  letter-spacing: -1px;
}

.stat-card > small {
  color: var(--eh-muted);
  font-size: 11px;
}

/* GENERADOR */

.generator,
.history-panel {
  min-width: 0;
  padding: 26px;
  border-radius: 14px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 28px;
}

.header-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 13px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.header-icon svg {
  width: 27px;
  height: 27px;
}

.eyebrow {
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.section-header h2,
.history-heading h2 {
  color: var(--eh-heading);
  font-size: 21px;
  letter-spacing: -.4px;
  margin: 7px 0;
}

.section-header p,
.history-heading p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* SELECCIÓN DE FORMATOS */

.format-fieldset {
  border: none;
  padding: 0;
  margin: 0 0 28px;
  min-width: 0;
}

.format-fieldset legend {
  color: var(--eh-heading);
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 14px;
}

.format-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.format-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  min-width: 0;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  cursor: pointer;
  transition: background .2s, border-color .2s;
}

.format-card:hover {
  border-color: var(--eh-primary);
}

.format-card.selected {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

.format-card:focus-within {
  outline: 2px solid var(--eh-primary);
  outline-offset: 3px;
}

.format-card input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.format-fieldset:disabled .format-card {
  cursor: wait;
  opacity: .7;
}

.format-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 53px;
  height: 64px;
  border-radius: 10px;
  flex-shrink: 0;
}

.format-icon svg {
  width: 27px;
  height: 27px;
}

.format-icon span {
  font-size: 10px;
  font-weight: 800;
}

.format-icon.pdf,
.document-icon.pdf {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

.format-icon.csv,
.document-icon.csv {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.format-description {
  flex: 1;
  min-width: 0;
}

.format-description strong {
  display: block;
  color: var(--eh-heading);
  font-size: 14px;
  margin-bottom: 7px;
}

.format-description p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

.radio-indicator {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 1px solid var(--eh-input-border);
  border-radius: 50%;
  background: var(--eh-surface);
  flex-shrink: 0;
}

.selected .radio-indicator {
  background: var(--eh-primary);
  color: #ffffff;
  border-color: var(--eh-primary);
}

.radio-indicator svg {
  width: 13px;
  height: 13px;
}

/* FECHAS */

.period-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 16px;
}

.period-heading svg {
  width: 19px;
  height: 19px;
  color: var(--eh-primary-text);
}

.period-heading h3 {
  color: var(--eh-heading);
  font-size: 14px;
  font-weight: 600;
}

.date-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.date-grid .eh-field {
  min-width: 0;
  margin: 0;
}

.date-grid label {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
}

.date-grid input {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 10px 13px;
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  background: var(--eh-surface);
  color: var(--eh-text);
  font-size: 14px;
}

.date-grid input:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.date-grid small {
  color: var(--eh-muted);
  font-size: 11px;
}

.date-hint {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  background: var(--eh-surface-secondary);
  border-radius: 8px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
  margin-top: 18px;
}

.date-hint svg {
  width: 16px;
  height: 16px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

/* BOTONES */

.form-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 22px;
  margin-top: 22px;
  border-top: 1px solid var(--eh-border);
}

.generate-button,
.refresh-button,
.download-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.generate-button svg,
.refresh-button svg,
.download-button svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.feedback {
  margin-top: 18px;
}

/* INFORMACIÓN AWS */

.cloud-info {
  display: flex;
  align-items: flex-start;
  gap: 17px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 13px;
  padding: 22px;
}

.cloud-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.cloud-icon svg {
  width: 27px;
  height: 27px;
}

.cloud-description {
  flex: 1;
  min-width: 0;
}

.cloud-description h3 {
  color: var(--eh-heading);
  font-size: 15px;
  margin-bottom: 7px;
}

.cloud-description p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.7;
}

.cloud-services {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.cloud-services span {
  padding: 6px 10px;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-banner-border);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

/* HISTORIAL */

.history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 22px;
}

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
  padding: 15px 13px;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid var(--eh-border);
}

th {
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .5px;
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

.document-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.document-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 40px;
  border-radius: 8px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.document-icon svg {
  width: 20px;
  height: 20px;
}

.document-cell strong {
  display: block;
  color: var(--eh-heading);
  font-size: 13px;
}

.document-cell small {
  display: block;
  color: var(--eh-muted);
  font-size: 11px;
  margin-top: 4px;
}

.event-count {
  font-weight: 700;
  color: var(--eh-heading);
}

.source-badge {
  display: inline-flex;
  padding: 6px 10px;
  border-radius: 20px;
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  font-size: 11px;
  font-weight: 600;
}

.source-badge.manual {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.source-badge.scheduled {
  background: var(--eh-purple-bg);
  color: var(--eh-purple-text);
}

.download-button {
  padding: 8px 12px;
  font-size: 12px;
  border-radius: 8px;
}

.table-footer {
  color: var(--eh-muted);
  font-size: 12px;
  padding-top: 15px;
}

/* ESTADO VACÍO */

.empty-state {
  text-align: center;
  padding: 45px 20px;
  background: var(--eh-surface-secondary);
  border: 1px dashed var(--eh-input-border);
  border-radius: 12px;
}

.empty-icon {
  display: inline-grid;
  place-items: center;
  width: 64px;
  height: 64px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 16px;
}

.empty-icon svg {
  width: 31px;
  height: 31px;
}

.empty-state h3 {
  color: var(--eh-heading);
  font-size: 17px;
  margin: 18px 0 8px;
}

.empty-state p {
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* CARGA */

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  padding: 24px;
  border-radius: 10px;
  font-size: 13px;
}

.spinner {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(255,255,255,.4);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin .8s linear infinite;
  flex-shrink: 0;
}

.blue-spinner {
  border-color: var(--eh-border);
  border-top-color: var(--eh-primary-text);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* RESPONSIVE */

@media (max-width: 1150px) {

  .format-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 650px) {

  .reports-container {
    gap: 18px;
  }

  .report-stats {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .stat-card {
    padding: 16px;
  }

  .generator,
  .history-panel {
    padding: 18px;
  }

  .section-header h2,
  .history-heading h2 {
    font-size: 18px;
  }

  .header-icon {
    width: 42px;
    height: 42px;
  }

  .header-icon svg {
    width: 22px;
    height: 22px;
  }

  .date-grid {
    grid-template-columns: 1fr;
  }

  .format-card {
    padding: 14px;
    gap: 10px;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .cloud-info {
    padding: 16px;
    gap: 12px;
  }

  .cloud-icon {
    width: 38px;
    height: 38px;
  }

  .cloud-icon svg {
    width: 22px;
    height: 22px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

  .stat-card,
  .format-card {
    transition: none;
  }

  .stat-card:hover {
    transform: none;
  }

}

</style>
