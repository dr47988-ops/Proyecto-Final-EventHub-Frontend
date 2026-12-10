
<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { theme, setTheme } from "../services/themeService";

const route = useRoute();

const token = computed(() =>
  typeof route.query.token === "string" ? route.query.token : ""
);

const password = ref("");
const confirmarPassword = ref("");
const mostrarPassword = ref(false);
const error = ref("");
const exito = ref("");
const cargando = ref(false);

const longitudValida = computed(() =>
  password.value.length >= 8 && password.value.length <= 72
);

const coinciden = computed(() =>
  confirmarPassword.value.length > 0 &&
  password.value === confirmarPassword.value
);

const formularioValido = computed(() =>
  Boolean(token.value) && longitudValida.value && coinciden.value
);

const icons = {
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15l3 3 5-5",
  lock: "M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z",
  check: "M5 12l4 4L19 6",
  circle: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  back: "M19 12H5 M11 6l-6 6 6 6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  eyeOff: "M3 3l18 18 M10.6 10.7a2 2 0 0 0 2.7 2.7 M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3 3.9 M6.2 6.2C3.5 8.5 2 12 2 12s3.5 7 10 7a11 11 0 0 0 5.1-1.3",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 7v6 M12 17v.1"
};

const cambiarPassword = async () => {
  if (cargando.value || exito.value) return;

  error.value = "";
  exito.value = "";

  if (!token.value) {
    error.value = "El enlace de recuperación no es válido.";
    return;
  }

  if (!longitudValida.value) {
    error.value = "La contraseña debe tener entre 8 y 72 caracteres.";
    return;
  }

  if (!coinciden.value) {
    error.value = "Las contraseñas no coinciden.";
    return;
  }

  cargando.value = true;

  try {
    const respuesta = await fetch(
      "/api/auth/reset-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          token: token.value,
          password: password.value
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      error.value =
        datos.message ||
        datos.error ||
        "No se pudo cambiar la contraseña.";
      return;
    }

    exito.value = "Tu contraseña se cambió correctamente.";
    password.value = "";
    confirmarPassword.value = "";
    mostrarPassword.value = false;

  } catch (err) {
    error.value = "No se pudo conectar con el servidor.";
  } finally {
    cargando.value = false;
  }
};
</script>

<template>
  <main class="reset-page">

    <!-- ENCABEZADO -->

    <header class="auth-header">
      <router-link to="/events" class="brand">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path :d="icons.calendar"/>
          </svg>
        </div>

        <span>Event<span class="brand-accent">Hub</span></span>
      </router-link>

      <div class="header-actions">
        <router-link to="/events" class="explore-link">
          Explorar eventos
        </router-link>

        <div class="theme-switch" aria-label="Tema de apariencia">
          <button
            type="button"
            :class="{ active: theme === 'light' }"
            :aria-pressed="theme === 'light'"
            aria-label="Modo claro"
            title="Modo claro"
            @click="setTheme('light')"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.sun"/>
            </svg>
          </button>

          <button
            type="button"
            :class="{ active: theme === 'dark' }"
            :aria-pressed="theme === 'dark'"
            aria-label="Modo oscuro"
            title="Modo oscuro"
            @click="setTheme('dark')"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.moon"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div class="auth-layout">

      <!-- PANEL IZQUIERDO -->

      <section class="welcome-panel">
        <div class="decorative-circle circle-one"></div>
        <div class="decorative-circle circle-two"></div>

        <div class="welcome-content">
          <span class="eyebrow">SEGURIDAD DE TU CUENTA</span>

          <h1>
            Un nuevo comienzo
            <span>te está esperando.</span>
          </h1>

          <p class="welcome-description">
            Protege tu cuenta con una nueva contraseña
            y continúa descubriendo experiencias
            inolvidables en EventHub.
          </p>

          <!-- ILUSTRACIÓN -->

          <div class="illustration">
            <svg viewBox="0 0 440 280" aria-hidden="true">
              <circle cx="220" cy="140" r="125"
                fill="currentColor" stroke="none" opacity=".06"/>

              <circle cx="220" cy="140" r="110"
                stroke-dasharray="6 8" opacity=".2"/>

              <!-- TARJETA -->

              <rect x="85" y="35" width="270" height="210"
                rx="20" fill="var(--eh-surface)"
                stroke="var(--eh-border)"/>

              <circle cx="220" cy="90" r="34"
                fill="var(--eh-primary-soft)" stroke="none"/>

              <!-- CANDADO -->

              <rect x="203" y="86" width="34" height="27"
                rx="5" fill="var(--eh-primary)" stroke="none"/>

              <path d="M209 86V76a11 11 0 0 1 22 0v10"
                stroke="var(--eh-primary)" stroke-width="4"/>

              <circle cx="220" cy="97" r="3"
                fill="white" stroke="none"/>

              <path d="M220 99v6" stroke="white"/>

              <!-- CAMPOS -->

              <rect x="115" y="143" width="210" height="30"
                rx="7" fill="var(--eh-surface-secondary)"
                stroke="var(--eh-border)"/>

              <rect x="115" y="184" width="210" height="30"
                rx="7" fill="var(--eh-surface-secondary)"
                stroke="var(--eh-border)"/>

              <g fill="currentColor" stroke="none" opacity=".65">
                <circle v-for="n in 8" :key="'a' + n"
                  :cx="124 + n * 15" cy="158" r="3.5"/>

                <circle v-for="n in 8" :key="'b' + n"
                  :cx="124 + n * 15" cy="199" r="3.5"/>
              </g>

              <!-- ESCUDO -->

              <path d="M350 160l43 15v27c0 24-23 41-43 51
                -20-10-43-27-43-51v-27z"
                fill="var(--eh-primary)"
                stroke="var(--eh-surface)" stroke-width="5"/>

              <path d="m332 203 12 12 24-28"
                stroke="white" stroke-width="5"/>

              <path d="M52 62v20 M42 72h20" opacity=".4"/>
              <circle cx="390" cy="65" r="6" opacity=".3"/>
              <circle cx="48" cy="210" r="5" opacity=".3"/>
            </svg>
          </div>

          <div class="features">
            <div class="feature">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.shield"/>
                </svg>
              </div>
              <div>
                <strong>Protege tu información personal</strong>
                <p>Utiliza una contraseña única para tu cuenta.</p>
              </div>
            </div>

            <div class="feature">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.lock"/>
                </svg>
              </div>
              <div>
                <strong>Recupera el acceso a tu cuenta</strong>
                <p>Establece una nueva contraseña.</p>
              </div>
            </div>

            <div class="feature">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.calendar"/>
                </svg>
              </div>
              <div>
                <strong>Sigue disfrutando de tus eventos</strong>
                <p>Vuelve a descubrir nuevas experiencias.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- PANEL DERECHO -->

      <section class="reset-panel">
        <div class="reset-content">

          <router-link to="/login" class="back-link">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path :d="icons.back"/>
            </svg>
            Volver a iniciar sesión
          </router-link>

          <!-- CONTRASEÑA CAMBIADA -->

          <div v-if="exito" class="success-state" role="status">
            <div class="success-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.check"/>
              </svg>
            </div>

            <span class="eyebrow">PROCESO COMPLETADO</span>

            <h2>¡Contraseña actualizada!</h2>

            <p>{{ exito }}</p>

            <p>
              Ya puedes iniciar sesión utilizando
              tu nueva contraseña.
            </p>

            <router-link to="/login" class="primary-button">
              Iniciar sesión
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.arrow"/>
              </svg>
            </router-link>
          </div>

          <template v-else>

            <div class="reset-heading">
              <div class="reset-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.lock"/>
                </svg>
              </div>

              <span class="eyebrow">RESTABLECER CONTRASEÑA</span>

              <h2>Crea una nueva contraseña</h2>

              <p>
                Ingresa y confirma tu nueva contraseña
                para recuperar el acceso a tu cuenta.
              </p>
            </div>

            <!-- ENLACE INVÁLIDO -->

            <div v-if="!token" class="invalid-state">
              <div class="error-message" role="alert">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.alert"/>
                </svg>

                <div>
                  <strong>Enlace no válido</strong>
                  <p>
                    El enlace no contiene un token
                    de recuperación válido.
                  </p>
                </div>
              </div>

              <router-link
                to="/forgot-password"
                class="primary-button"
              >
                Solicitar un nuevo enlace
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.arrow"/>
                </svg>
              </router-link>
            </div>

            <!-- FORMULARIO -->

            <form v-else class="reset-form"
              @submit.prevent="cambiarPassword">

              <div class="field">
                <label for="password">Nueva contraseña</label>

                <div class="input-wrapper">
                  <svg class="input-icon"
                    viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="icons.lock"/>
                  </svg>

                  <input
                    id="password"
                    v-model="password"
                    :type="mostrarPassword ? 'text' : 'password'"
                    placeholder="Entre 8 y 72 caracteres"
                    autocomplete="new-password"
                    minlength="8"
                    maxlength="72"
                    :disabled="cargando"
                    required
                  />

                  <button
                    class="visibility-button"
                    type="button"
                    :aria-label="mostrarPassword
                      ? 'Ocultar contraseñas'
                      : 'Mostrar contraseñas'"
                    :aria-pressed="mostrarPassword"
                    @click="mostrarPassword = !mostrarPassword"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path :d="mostrarPassword
                        ? icons.eye : icons.eyeOff"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="field">
                <label for="confirmar">Confirmar contraseña</label>

                <div class="input-wrapper">
                  <svg class="input-icon"
                    viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="icons.lock"/>
                  </svg>

                  <input
                    id="confirmar"
                    v-model="confirmarPassword"
                    :type="mostrarPassword ? 'text' : 'password'"
                    placeholder="Repite tu contraseña"
                    autocomplete="new-password"
                    minlength="8"
                    maxlength="72"
                    :disabled="cargando"
                    required
                  />

                  <button
                    class="visibility-button"
                    type="button"
                    :aria-label="mostrarPassword
                      ? 'Ocultar contraseñas'
                      : 'Mostrar contraseñas'"
                    :aria-pressed="mostrarPassword"
                    @click="mostrarPassword = !mostrarPassword"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path :d="mostrarPassword
                        ? icons.eye : icons.eyeOff"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- REQUISITOS -->

              <div class="requirements">
                <strong>Requisitos de la contraseña</strong>

                <div class="requirement"
                  :class="{ valid: longitudValida }">

                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="longitudValida
                      ? icons.check : icons.circle"/>
                  </svg>

                  Entre 8 y 72 caracteres
                </div>

                <div class="requirement"
                  :class="{ valid: coinciden }">

                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path :d="coinciden
                      ? icons.check : icons.circle"/>
                  </svg>

                  Ambas contraseñas coinciden
                </div>
              </div>

              <div v-if="error" class="error-message" role="alert">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.alert"/>
                </svg>
                <span>{{ error }}</span>
              </div>

              <button
                type="submit"
                class="primary-button"
                :disabled="cargando || !formularioValido"
              >
                <span v-if="cargando" class="spinner"></span>

                {{ cargando
                  ? "Guardando contraseña..."
                  : "Cambiar contraseña" }}

                <svg v-if="!cargando"
                  viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.arrow"/>
                </svg>
              </button>
            </form>

            <div class="security-note">
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.shield"/>
                </svg>
              </div>

              <div>
                <strong>Tu seguridad es importante</strong>
                <p>
                  Evita utilizar contraseñas que ya uses
                  en otras plataformas. No compartas
                  tu enlace de recuperación.
                </p>
              </div>
            </div>

            <div class="login-section">
              <router-link to="/forgot-password">
                Solicitar otro enlace de recuperación
              </router-link>
            </div>

          </template>
        </div>
      </section>
    </div>

    <!-- PIE DE PÁGINA -->

    <footer class="auth-footer">
      <span>© {{ new Date().getFullYear() }} EventHub.</span>
      <span>Tu próxima experiencia comienza aquí.</span>
    </footer>

  </main>
</template>

<style scoped>
.reset-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

/* ENCABEZADO */

.auth-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 73px;
  padding: 15px 40px;
  background: var(--eh-surface);
  border-bottom: 1px solid var(--eh-border);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--eh-heading);
  font-size: 25px;
  font-weight: 750;
  letter-spacing: -.8px;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: var(--eh-primary);
  color: white;
}

.brand-icon svg {
  width: 25px;
  height: 25px;
}

.brand-accent {
  color: var(--eh-primary-text);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 23px;
}

.explore-link {
  color: var(--eh-muted);
  font-size: 13px;
  font-weight: 600;
}

.explore-link:hover {
  color: var(--eh-primary-text);
}

.theme-switch {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 9px;
}

.theme-switch button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 32px;
  background: transparent;
  color: var(--eh-muted);
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.theme-switch button.active {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

/* DISTRIBUCIÓN */

.auth-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  flex: 1;
}

.welcome-panel,
.reset-panel {
  min-width: 0;
}

/* PANEL IZQUIERDO */

.welcome-panel {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 50px clamp(28px, 5vw, 85px);
  background: linear-gradient(
    145deg, var(--eh-banner), var(--eh-bg)
  );
  border-right: 1px solid var(--eh-border);
}

.decorative-circle {
  position: absolute;
  z-index: -1;
  border: 1px solid var(--eh-banner-border);
  border-radius: 50%;
  pointer-events: none;
}

.circle-one {
  width: 480px;
  height: 480px;
  top: -240px;
  right: -150px;
}

.circle-two {
  width: 600px;
  height: 600px;
  bottom: -350px;
  left: -260px;
}

.welcome-content {
  width: 100%;
  max-width: 550px;
}

.eyebrow {
  display: block;
  margin-bottom: 14px;
  color: var(--eh-primary-text);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 1.5px;
}

.welcome-content h1 {
  color: var(--eh-heading);
  font-size: clamp(34px, 4vw, 54px);
  line-height: 1.15;
  letter-spacing: -1.8px;
}

.welcome-content h1 span {
  display: block;
  color: var(--eh-primary-text);
}

.welcome-description {
  max-width: 450px;
  margin-top: 20px;
  color: var(--eh-muted);
  font-size: 15px;
  line-height: 1.8;
}

.illustration {
  width: 100%;
  max-width: 420px;
  margin: 15px auto;
  color: var(--eh-primary-text);
}

.illustration svg {
  display: block;
  width: 100%;
  height: auto;
}

.features {
  display: grid;
  gap: 16px;
}

.feature {
  display: flex;
  align-items: center;
  gap: 13px;
}

.feature-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
}

.feature strong,
.security-note strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.feature p,
.security-note p {
  margin-top: 4px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* PANEL DERECHO */

.reset-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 45px clamp(24px, 5vw, 80px);
  background: var(--eh-surface);
}

.reset-content {
  width: 100%;
  max-width: 410px;
  min-width: 0;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 30px;
  color: var(--eh-muted);
  font-size: 12px;
  font-weight: 600;
}

.back-link:hover {
  color: var(--eh-primary-text);
}

.back-link svg {
  width: 17px;
  height: 17px;
}

.reset-heading {
  margin-bottom: 26px;
}

.reset-icon {
  display: grid;
  place-items: center;
  width: 55px;
  height: 55px;
  margin-bottom: 20px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 13px;
}

.reset-icon svg {
  width: 29px;
  height: 29px;
}

.reset-heading h2,
.success-state h2 {
  margin-bottom: 12px;
  color: var(--eh-heading);
  font-size: clamp(26px, 3vw, 34px);
  letter-spacing: -.9px;
  line-height: 1.25;
}

.reset-heading p,
.success-state p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.8;
}

/* FORMULARIO */

.reset-form {
  display: grid;
  gap: 18px;
}

.field {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.field label {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 650;
}

.input-wrapper {
  position: relative;
  min-width: 0;
}

.input-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  color: var(--eh-muted);
  transform: translateY(-50%);
  pointer-events: none;
}

.input-wrapper input {
  width: 100%;
  min-width: 0;
  min-height: 48px;
  padding: 12px 45px 12px 43px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  font-size: 14px;
}

.input-wrapper input::placeholder {
  color: var(--eh-muted);
}

.input-wrapper input:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.input-wrapper input:disabled {
  opacity: .65;
}

.visibility-button {
  position: absolute;
  top: 50%;
  right: 8px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  transform: translateY(-50%);
  background: transparent;
  color: var(--eh-muted);
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.visibility-button:hover {
  background: var(--eh-hover);
  color: var(--eh-primary-text);
}

/* REQUISITOS */

.requirements {
  display: grid;
  gap: 10px;
  padding: 15px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 9px;
}

.requirements > strong {
  margin-bottom: 3px;
  color: var(--eh-heading);
  font-size: 12px;
}

.requirement {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--eh-muted);
  font-size: 12px;
}

.requirement svg {
  width: 17px;
  height: 17px;
}

.requirement.valid {
  color: var(--eh-success-text);
  font-weight: 600;
}

/* MENSAJES */

.error-message {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border: 1px solid var(--eh-danger-border);
  border-radius: 9px;
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.error-message strong {
  display: block;
  margin-bottom: 4px;
  font-size: 13px;
}

.invalid-state {
  display: grid;
  gap: 18px;
}

/* BOTONES */

.primary-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 13px 16px;
  background: var(--eh-primary);
  color: white;
  border: none;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  text-align: center;
  transition: background .2s;
}

.primary-button:hover:not(:disabled) {
  background: var(--eh-primary-hover);
}

.primary-button:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.primary-button svg {
  width: 19px;
  height: 19px;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255,255,255,.35);
  border-top-color: white;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* SEGURIDAD */

.security-note {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 24px;
  padding: 16px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
}

.security-note .feature-icon {
  width: 35px;
  height: 35px;
  background: var(--eh-primary-soft);
  border: none;
}

.login-section {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
}

.login-section a {
  color: var(--eh-primary-text);
  font-weight: 600;
}

.login-section a:hover {
  text-decoration: underline;
}

/* CONTRASEÑA ACTUALIZADA */

.success-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 25px 0;
}

.success-icon {
  display: grid;
  place-items: center;
  width: 86px;
  height: 86px;
  margin-bottom: 26px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border: 1px solid var(--eh-success-border);
  border-radius: 50%;
}

.success-icon svg {
  width: 43px;
  height: 43px;
  stroke-width: 2.5;
}

.success-state p {
  margin-bottom: 12px;
}

.success-state .primary-button {
  margin-top: 20px;
}

/* PIE DE PÁGINA */

.auth-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px 40px;
  background: var(--eh-surface);
  color: var(--eh-muted);
  border-top: 1px solid var(--eh-border);
  font-size: 11px;
}

/* DISEÑO RESPONSIVE */

@media (max-width: 950px) {
  .welcome-panel,
  .reset-panel {
    padding: 35px 28px;
  }

  .welcome-content h1 {
    font-size: 38px;
  }
}

@media (max-width: 720px) {
  .auth-header {
    min-height: 65px;
    padding: 12px 20px;
  }

  .auth-layout {
    grid-template-columns: 1fr;
  }

  .welcome-panel {
    padding: 30px 25px;
    border-right: none;
    border-bottom: 1px solid var(--eh-border);
  }

  .welcome-content {
    max-width: 410px;
  }

  .welcome-content h1 {
    font-size: 32px;
  }

  .welcome-description {
    margin-top: 12px;
    font-size: 14px;
  }

  .illustration,
  .features {
    display: none;
  }

  .reset-panel {
    padding: 35px 25px;
  }

  .auth-footer {
    justify-content: center;
    padding: 18px 20px;
    text-align: center;
  }
}

@media (max-width: 420px) {
  .auth-header {
    padding: 12px 15px;
  }

  .brand {
    font-size: 22px;
  }

  .brand-icon {
    width: 35px;
    height: 35px;
  }

  .explore-link {
    display: none;
  }

  .welcome-panel {
    padding: 25px 20px;
  }

  .welcome-content h1 {
    font-size: 29px;
  }

  .reset-panel {
    padding: 30px 20px;
  }

  .input-wrapper input {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }

  .primary-button {
    transition: none;
  }
}
</style>
