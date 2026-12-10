
<script setup>
import { computed, ref } from "vue";
import jsQR from "jsqr";
import AppHeader from "../components/AppHeader.vue";
import { verifyTicket } from "../services/reservationService";

const code = ref("");
const error = ref("");
const result = ref(null);
const busy = ref(false);
const reading = ref(false);
const imageName = ref("");
const qrRead = ref(false);
const fileInput = ref(null);

const icons = {
  qr: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M21 14v7h-7",
  scan: "M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M3 12h18",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 12l3 3 5-6",
  error: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9l6 6 M15 9l-6 6",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z M9 12l2 2 4-4",
  user: "M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2 M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  refresh: "M20 7v5h-5 M4 17v-5h5 M5 8a8 8 0 0 1 13-3l2 3 M4 16l2 3a8 8 0 0 0 13-3",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1"
};

const canSubmit = computed(() =>
  !busy.value && Boolean(code.value.trim())
);

const reset = () => {
  if (busy.value) return;

  code.value = "";
  error.value = "";
  result.value = null;
  imageName.value = "";
  qrRead.value = false;

  if (fileInput.value) {
    fileInput.value.value = "";
  }
};

const onCodeInput = () => {
  qrRead.value = false;
  imageName.value = "";
  error.value = "";
  result.value = null;
};

// LEER CÓDIGO QR DESDE UNA IMAGEN

const readImage = async ({ target }) => {
  if (busy.value) return;

  const file = target.files?.[0];

  if (!file) return;

  busy.value = true;
  reading.value = true;
  error.value = "";
  result.value = null;
  code.value = "";
  qrRead.value = false;
  imageName.value = file.name;

  try {
    if (!file.type.startsWith("image/")) {
      throw new Error(
        "Selecciona un archivo de imagen válido."
      );
    }

    const bitmap = await createImageBitmap(file);

    try {
      const canvas = document.createElement("canvas");

      const scale = Math.min(
        1,
        1600 / Math.max(bitmap.width, bitmap.height)
      );

      canvas.width = Math.max(
        1,
        Math.round(bitmap.width * scale)
      );

      canvas.height = Math.max(
        1,
        Math.round(bitmap.height * scale)
      );

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error(
          "No se pudo procesar la imagen."
        );
      }

      context.drawImage(
        bitmap,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const pixels = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const qr = jsQR(
        pixels.data,
        pixels.width,
        pixels.height
      );

      if (!qr) {
        throw new Error(
          "No se pudo leer un QR en la imagen. Intenta con una imagen más clara."
        );
      }

      if (!qr.data.trim() || qr.data.trim().length > 36) {
        throw new Error(
          "El código QR no tiene un formato de entrada válido."
        );
      }

      code.value = qr.data.trim();
      qrRead.value = true;

    } finally {
      bitmap.close();
    }

  } catch (err) {
    error.value = err.message;
  } finally {
    target.value = "";
    busy.value = false;
    reading.value = false;
  }
};

// VERIFICAR ENTRADA

const submit = async () => {
  if (!canSubmit.value) return;

  busy.value = true;
  error.value = "";
  result.value = null;

  try {
    const data = await verifyTicket(
      code.value.trim().toLowerCase()
    );

    result.value = data.ticket;
    code.value = "";
    qrRead.value = false;
    imageName.value = "";

  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};
</script>

<template>
  <main class="eh-page verification-page">

    <AppHeader />

    <div class="eh-container verification-container">

      <!-- NAVEGACIÓN -->

      <nav class="breadcrumb" aria-label="Navegación">
        <router-link to="/organizer">
          Organizador
        </router-link>
        <span>/</span>
        <span>Verificación de entradas</span>
      </nav>

      <!-- BANNER PRINCIPAL -->

      <section class="welcome-banner">

        <div>
          <span class="welcome-label">
            CONTROL DE ACCESO
          </span>

          <h1>Verificación de entradas</h1>

          <p>
            Valida las entradas digitales y controla
            el ingreso de los asistentes a tus eventos.
          </p>
        </div>

        <div class="banner-illustration">

          <svg viewBox="0 0 130 110" fill="none"
            aria-hidden="true">

            <circle cx="65" cy="55" r="52"
              fill="currentColor" opacity=".07"/>

            <rect x="27" y="17" width="76" height="76"
              rx="12" fill="var(--eh-surface)"
              stroke="currentColor" stroke-width="1.5"/>

            <g stroke="currentColor" stroke-width="3">
              <rect x="39" y="29" width="19" height="19" rx="2"/>
              <rect x="72" y="29" width="19" height="19" rx="2"/>
              <rect x="39" y="62" width="19" height="19" rx="2"/>
            </g>

            <g fill="currentColor">
              <rect x="45" y="35" width="7" height="7"/>
              <rect x="78" y="35" width="7" height="7"/>
              <rect x="45" y="68" width="7" height="7"/>
              <rect x="72" y="62" width="8" height="8"/>
              <rect x="83" y="73" width="8" height="8"/>
            </g>

            <path d="M20 55h90"
              stroke="var(--eh-primary)"
              stroke-width="3"
              stroke-linecap="round"/>

            <circle cx="105" cy="87" r="17"
              fill="var(--eh-primary)"/>

            <path d="m97 87 6 6 10-12"
              stroke="white" stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"/>

          </svg>

        </div>

      </section>

      <!-- ÁREA PRINCIPAL -->

      <div class="verification-grid">

        <!-- FORMULARIO -->

        <section class="eh-panel verification-card">

          <div class="card-heading">

            <div class="heading-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.scan"/>
              </svg>
            </div>

            <div>
              <h2>Validar entrada</h2>
              <p>Selecciona un método de verificación.</p>
            </div>

          </div>

          <form class="verification-form"
            @submit.prevent="submit">

            <div class="field-group">

              <label class="field-label" for="ticket-image">
                Cargar código QR
              </label>

              <input
                id="ticket-image"
                ref="fileInput"
                class="file-input"
                type="file"
                accept="image/*"
                :disabled="busy"
                @change="readImage"
              />

              <label
                for="ticket-image"
                class="upload-area"
                :class="{
                  'upload-disabled': busy,
                  'upload-success': qrRead
                }">

                <div class="upload-icon">

                  <span v-if="reading" class="spinner"></span>

                  <svg v-else
                    viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">

                    <path :d="qrRead ? icons.check : icons.qr"/>

                  </svg>

                </div>

                <strong>
                  {{
                    reading
                      ? "Leyendo código QR..."
                      : qrRead
                        ? "Código QR detectado"
                        : "Seleccionar imagen"
                  }}
                </strong>

                <span>
                  {{
                    qrRead
                      ? "El código está listo para verificar."
                      : "Carga una imagen que contenga la entrada digital."
                  }}
                </span>

                <small v-if="imageName">
                  {{ imageName }}
                </small>

                <small v-else>
                  Selecciona una imagen desde tu dispositivo.
                </small>

              </label>

            </div>

            <!-- SEPARADOR -->

            <div class="form-divider">
              <span></span>
              <small>O introduce el código manualmente</small>
              <span></span>
            </div>

            <!-- CÓDIGO MANUAL -->

            <div class="eh-field code-field">

              <label for="ticket-code">
                Código de entrada
              </label>

              <div class="code-input-wrapper">

                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.ticket"/>
                </svg>

                <input
                  id="ticket-code"
                  v-model.trim="code"
                  type="text"
                  maxlength="36"
                  placeholder="Introduce el código de la entrada"
                  autocomplete="off"
                  spellcheck="false"
                  required
                  :disabled="busy"
                  @input="onCodeInput"
                />

              </div>

              <div class="field-footer">
                <span>Código único de la entrada digital.</span>
                <span>{{ code.length }}/36</span>
              </div>

            </div>

            <div v-if="qrRead"
              class="qr-notice"
              role="status">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.check"/>
              </svg>

              Código leído correctamente. Confirma
              la entrada para registrar su uso.

            </div>

            <!-- BOTONES -->

            <div class="form-actions">

              <button
                class="eh-btn verify-button"
                type="submit"
                :disabled="!canSubmit">

                <span v-if="busy && !reading"
                  class="button-spinner"></span>

                <svg v-else
                  viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.check"/>
                </svg>

                {{
                  reading
                    ? "Leyendo imagen..."
                    : busy
                      ? "Verificando..."
                      : "Confirmar entrada"
                }}

              </button>

              <button
                type="button"
                class="eh-btn eh-btn-light reset-button"
                :disabled="busy"
                @click="reset">

                Limpiar

              </button>

            </div>

            <p class="confirmation-hint">
              Al confirmar una entrada válida, se
              registrará como utilizada.
            </p>

          </form>

        </section>

        <!-- RESULTADO -->

        <section class="eh-panel result-card"
          aria-label="Resultado de verificación">

          <div class="card-heading">

            <div class="heading-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.shield"/>
              </svg>

            </div>

            <div>
              <h2>Resultado de verificación</h2>
              <p>Estado de la entrada consultada.</p>
            </div>

          </div>

          <!-- PROCESANDO -->

          <div v-if="busy"
            class="result-content"
            role="status">

            <div class="result-icon waiting-icon">
              <span class="large-spinner"></span>
            </div>

            <h3>
              {{
                reading
                  ? "Leyendo código QR"
                  : "Verificando entrada"
              }}
            </h3>

            <p>Espera un momento mientras procesamos la información.</p>

          </div>

          <!-- ENTRADA ACEPTADA -->

          <div v-else-if="result"
            class="result-content success-result"
            role="status">

            <div class="result-icon success-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.check"/>
              </svg>

            </div>

            <h3>¡Entrada aceptada!</h3>

            <p>
              La entrada ha sido validada correctamente.
            </p>

            <span class="result-badge">
              Acceso autorizado
            </span>

            <div class="ticket-details">

              <div class="ticket-detail">

                <div class="detail-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.user"/>
                  </svg>

                </div>

                <div>
                  <span>Nombre del asistente</span>
                  <strong>{{ result.attendeeName }}</strong>
                </div>

              </div>

              <div class="ticket-detail">

                <div class="detail-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.calendar"/>
                  </svg>

                </div>

                <div>
                  <span>Evento</span>
                  <strong>{{ result.eventTitle }}</strong>
                </div>

              </div>

              <div class="ticket-detail">

                <div class="detail-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.ticket"/>
                  </svg>

                </div>

                <div>
                  <span>Estado de la entrada</span>
                  <strong class="used-status">
                    Registrada como utilizada
                  </strong>
                </div>

              </div>

            </div>

            <button
              type="button"
              class="eh-btn next-button"
              @click="reset">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.refresh"/>
              </svg>

              Verificar otra entrada

            </button>

          </div>

          <!-- ERROR -->

          <div v-else-if="error"
            class="result-content error-result"
            role="alert">

            <div class="result-icon error-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.error"/>
              </svg>

            </div>

            <h3>No se pudo verificar</h3>

            <p>
              No se ha confirmado el acceso.
            </p>

            <div class="error-message">
              {{ error }}
            </div>

            <button
              type="button"
              class="eh-btn eh-btn-light next-button"
              @click="reset">

              Intentar nuevamente

            </button>

          </div>

          <!-- QR LEÍDO -->

          <div v-else-if="qrRead"
            class="result-content"
            role="status">

            <div class="result-icon waiting-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.qr"/>
              </svg>

            </div>

            <h3>Código QR detectado</h3>

            <p>
              Presiona Confirmar entrada para validar
              el código con el sistema.
            </p>

          </div>

          <!-- ESTADO INICIAL -->

          <div v-else class="result-content">

            <div class="result-icon waiting-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.scan"/>
              </svg>

            </div>

            <h3>Esperando verificación</h3>

            <p>
              Carga una imagen QR o introduce el código
              de una entrada para consultar su validez.
            </p>

            <span class="waiting-label">
              <span class="status-dot"></span>
              Listo para verificar
            </span>

          </div>

        </section>

      </div>

      <!-- INFORMACIÓN -->

      <section class="security-notice">

        <div class="security-icon">

          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">
            <path :d="icons.shield"/>
          </svg>

        </div>

        <div>
          <h3>Control de acceso seguro</h3>

          <p>
            La validación se realiza mediante el servicio
            de verificación de EventHub. Una entrada
            aceptada se registra como utilizada.
            Verifica únicamente las entradas de los
            asistentes que estén ingresando al evento.
          </p>
        </div>

      </section>

      <!-- INSTRUCCIONES -->

      <section class="instructions-section">

        <h2>¿Cómo verificar una entrada?</h2>

        <div class="instructions-grid">

          <article class="eh-panel instruction-card">

            <span class="step-number">01</span>

            <h3>Obtén el código</h3>

            <p>
              Solicita al asistente su entrada digital
              o una imagen de su código QR.
            </p>

          </article>

          <article class="eh-panel instruction-card">

            <span class="step-number">02</span>

            <h3>Verifica la entrada</h3>

            <p>
              Carga la imagen o escribe el código
              y presiona Confirmar entrada.
            </p>

          </article>

          <article class="eh-panel instruction-card">

            <span class="step-number">03</span>

            <h3>Autoriza el ingreso</h3>

            <p>
              Permite el acceso únicamente cuando
              el sistema muestre una entrada aceptada.
            </p>

          </article>

        </div>

      </section>

    </div>

  </main>
</template>

<style scoped>
.verification-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.verification-container {
  max-width: 1200px;
  padding: 28px 28px 45px;
}

/* NAVEGACIÓN */

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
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
  padding: 28px 30px;
  margin-bottom: 25px;
  background: linear-gradient(
    120deg,
    var(--eh-banner),
    var(--eh-surface)
  );
  border: 1px solid var(--eh-banner-border);
  border-radius: 15px;
}

.welcome-label {
  display: block;
  margin-bottom: 10px;
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.5px;
}

.welcome-banner h1 {
  margin-bottom: 10px;
  color: var(--eh-heading);
  font-size: clamp(26px, 4vw, 35px);
  letter-spacing: -.8px;
}

.welcome-banner p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

.banner-illustration {
  width: 135px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.banner-illustration svg {
  display: block;
  width: 100%;
}

/* DISTRIBUCIÓN PRINCIPAL */

.verification-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: stretch;
}

.verification-card,
.result-card {
  min-width: 0;
  padding: 0;
  overflow: hidden;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 14px;
  box-shadow: var(--eh-shadow);
}

.result-card {
  display: flex;
  flex-direction: column;
}

/* ENCABEZADOS */

.card-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 22px;
  border-bottom: 1px solid var(--eh-border);
}

.heading-icon {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 11px;
}

.heading-icon svg {
  width: 24px;
  height: 24px;
}

.card-heading h2 {
  color: var(--eh-heading);
  font-size: 17px;
  line-height: 1.4;
}

.card-heading p {
  margin-top: 5px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* FORMULARIO */

.verification-form {
  display: grid;
  gap: 23px;
  padding: 24px;
}

.field-group {
  display: grid;
  gap: 11px;
}

.field-label,
.code-field label {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 650;
}

.file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.file-input:focus-visible + .upload-area {
  outline: 2px solid var(--eh-primary);
  outline-offset: 3px;
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 210px;
  padding: 22px;
  background: var(--eh-surface-secondary);
  border: 2px dashed var(--eh-input-border);
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: background .2s, border-color .2s;
}

.upload-area:hover {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

.upload-icon {
  display: grid;
  place-items: center;
  width: 65px;
  height: 65px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 15px;
}

.upload-icon svg {
  width: 35px;
  height: 35px;
}

.upload-area strong {
  color: var(--eh-heading);
  font-size: 14px;
}

.upload-area span,
.upload-area small {
  color: var(--eh-muted);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.upload-area span {
  font-size: 12px;
}

.upload-area small {
  font-size: 11px;
}

.upload-disabled {
  opacity: .65;
  pointer-events: none;
  cursor: not-allowed;
}

.upload-success {
  border-color: var(--eh-success-text);
}

.upload-success .upload-icon {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

/* SEPARADOR */

.form-divider {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-divider span {
  flex: 1;
  height: 1px;
  background: var(--eh-border);
}

.form-divider small {
  color: var(--eh-muted);
  font-size: 11px;
  text-align: center;
}

/* CÓDIGO MANUAL */

.code-field {
  display: grid;
  gap: 10px;
  margin: 0;
}

.code-input-wrapper {
  position: relative;
}

.code-input-wrapper > svg {
  position: absolute;
  top: 50%;
  left: 13px;
  width: 19px;
  height: 19px;
  transform: translateY(-50%);
  color: var(--eh-muted);
  pointer-events: none;
}

.code-input-wrapper input {
  width: 100%;
  min-height: 48px;
  padding: 12px 13px 12px 42px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  font-size: 13px;
}

.code-input-wrapper input::placeholder {
  color: var(--eh-muted);
}

.code-input-wrapper input:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.field-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--eh-muted);
  font-size: 11px;
}

.qr-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border: 1px solid var(--eh-success-border);
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.7;
}

.qr-notice svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

/* BOTONES */

.form-actions {
  display: flex;
  gap: 12px;
}

.verify-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 9px;
  min-height: 46px;
}

.verify-button svg,
.next-button svg {
  width: 19px;
  height: 19px;
}

.reset-button {
  min-width: 90px;
}

.confirmation-hint {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
}

/* RESULTADOS */

.result-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  min-height: 380px;
  padding: 30px 24px;
  text-align: center;
}

.result-icon {
  display: grid;
  place-items: center;
  width: 100px;
  height: 100px;
  margin-bottom: 5px;
  border-radius: 50%;
}

.result-icon svg {
  width: 52px;
  height: 52px;
}

.waiting-icon {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.success-icon {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.error-icon {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

.result-content h3 {
  color: var(--eh-heading);
  font-size: 23px;
  letter-spacing: -.4px;
}

.result-content > p {
  max-width: 310px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.8;
}

.success-result h3 {
  color: var(--eh-success-text);
}

.error-result h3 {
  color: var(--eh-danger-text);
}

.waiting-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px;
  background: var(--eh-surface-secondary);
  color: var(--eh-muted);
  border: 1px solid var(--eh-border);
  border-radius: 20px;
  font-size: 11px;
}

.status-dot {
  width: 7px;
  height: 7px;
  background: var(--eh-primary);
  border-radius: 50%;
}

.result-badge {
  padding: 7px 13px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
}

/* DETALLES DE ENTRADA */

.ticket-details {
  width: 100%;
  margin-top: 5px;
  padding: 4px 17px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
  text-align: left;
}

.ticket-detail {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--eh-border);
}

.ticket-detail:last-child {
  border-bottom: none;
}

.detail-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 8px;
}

.detail-icon svg {
  width: 19px;
  height: 19px;
}

.ticket-detail > div:last-child {
  display: grid;
  gap: 5px;
  min-width: 0;
}

.ticket-detail span {
  color: var(--eh-muted);
  font-size: 11px;
}

.ticket-detail strong {
  color: var(--eh-text);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.ticket-detail .used-status {
  color: var(--eh-success-text);
}

.next-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  margin-top: 5px;
}

.error-message {
  width: 100%;
  padding: 16px;
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border: 1px solid var(--eh-danger-border);
  border-radius: 9px;
  font-size: 13px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

/* INFORMACIÓN DE SEGURIDAD */

.security-notice {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 22px;
  margin-top: 24px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 12px;
}

.security-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 10px;
}

.security-icon svg {
  width: 25px;
  height: 25px;
}

.security-notice h3 {
  color: var(--eh-heading);
  font-size: 14px;
}

.security-notice p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.8;
}

/* INSTRUCCIONES */

.instructions-section {
  margin-top: 30px;
}

.instructions-section > h2 {
  margin-bottom: 17px;
  color: var(--eh-heading);
  font-size: 20px;
}

.instructions-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
}

.instruction-card {
  display: grid;
  align-content: start;
  gap: 12px;
  padding: 22px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  box-shadow: var(--eh-shadow);
}

.step-number {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 9px;
  font-size: 14px;
  font-weight: 750;
}

.instruction-card h3 {
  color: var(--eh-heading);
  font-size: 14px;
}

.instruction-card p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.8;
}

/* INDICADORES DE CARGA */

.spinner,
.large-spinner,
.button-spinner {
  display: block;
  width: 27px;
  height: 27px;
  border: 3px solid var(--eh-border);
  border-top-color: var(--eh-primary);
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

.large-spinner {
  width: 43px;
  height: 43px;
}

.button-spinner {
  width: 18px;
  height: 18px;
  border-width: 2px;
  border-color: rgba(255,255,255,.35);
  border-top-color: #fff;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* RESPONSIVE */

@media (max-width: 850px) {
  .verification-grid {
    grid-template-columns: 1fr;
  }

  .result-content {
    min-height: 300px;
  }

  .instructions-grid {
    gap: 12px;
  }

  .instruction-card {
    padding: 17px;
  }
}

@media (max-width: 600px) {
  .verification-container {
    padding: 20px 15px 35px;
  }

  .welcome-banner {
    padding: 23px;
  }

  .banner-illustration {
    width: 85px;
  }

  .instructions-grid {
    grid-template-columns: 1fr;
  }

  .verification-form,
  .card-heading {
    padding: 18px;
  }

  .result-content {
    padding: 25px 18px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
  }

  .security-notice {
    padding: 17px;
  }
}

@media (max-width: 420px) {
  .banner-illustration {
    display: none;
  }

  .upload-area {
    padding: 18px 12px;
  }

  .form-divider {
    gap: 7px;
  }

  .form-divider small {
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner,
  .large-spinner,
  .button-spinner {
    animation: none;
  }

  .upload-area {
    transition: none;
  }
}
</style>
