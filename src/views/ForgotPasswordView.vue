
<script setup>
import { ref } from "vue";
import { theme, setTheme } from "../services/themeService";

const email = ref("");
const error = ref("");
const exito = ref("");
const cargando = ref(false);

const icons = {
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15l3 3 5-5",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  lock: "M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  back: "M19 12H5 M11 6l-6 6 6 6",
  check: "M5 12l4 4L19 6",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 7v6 M12 17v.1"
};

const steps = [
  {
    icon: "mail",
    title: "Ingresa tu correo",
    description: "Utiliza el correo asociado a tu cuenta."
  },
  {
    icon: "shield",
    title: "Revisa tu bandeja de entrada",
    description: "Sigue las instrucciones del enlace de recuperación."
  },
  {
    icon: "lock",
    title: "Crea una nueva contraseña",
    description: "Recupera el acceso a tu cuenta."
  }
];

const recuperarPassword = async () => {
  if (cargando.value) return;

  error.value = "";
  exito.value = "";

  if (!email.value.trim()) {
    error.value = "Ingresa tu correo electrónico.";
    return;
  }

  cargando.value = true;

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/forgot-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.value.trim()
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      error.value =
        datos.message ||
        "No se pudo procesar la solicitud.";
      return;
    }

    exito.value =
      datos.message ||
      "Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.";

    email.value = "";

  } catch (err) {
    error.value =
      "No se pudo conectar con el servidor. Inténtalo más tarde.";
  } finally {
    cargando.value = false;
  }
};
</script>

<template>
  <main class="recovery-page">

    <!-- ENCABEZADO -->

    <header class="auth-header">
      <router-link to="/events" class="brand">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">
            <path :d="icons.calendar"/>
          </svg>
        </div>

        <span>
          Event<span class="brand-accent">Hub</span>
        </span>
      </router-link>

      <div class="header-actions">
        <router-link to="/events" class="explore-link">
          Explorar eventos
        </router-link>

        <div class="theme-switch"
          aria-label="Tema de apariencia">

          <button type="button"
            :class="{ active: theme === 'light' }"
            :aria-pressed="theme === 'light'"
            aria-label="Modo claro"
            title="Modo claro"
            @click="setTheme('light')">

            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.7"
              stroke-linecap="round"
              aria-hidden="true">
              <path :d="icons.sun"/>
            </svg>
          </button>

          <button type="button"
            :class="{ active: theme === 'dark' }"
            :aria-pressed="theme === 'dark'"
            aria-label="Modo oscuro"
            title="Modo oscuro"
            @click="setTheme('dark')">

            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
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

          <span class="welcome-label">
            RECUPERACIÓN DE CUENTA
          </span>

          <h1>
            Siempre hay una forma
            <span>de volver a conectar.</span>
          </h1>

          <p class="welcome-description">
            Recupera el acceso a tu cuenta y continúa
            disfrutando de todas las experiencias
            que EventHub tiene para ti.
          </p>

          <!-- ILUSTRACIÓN DE SEGURIDAD -->

          <div class="welcome-illustration">
            <svg viewBox="0 0 440 270" fill="none"
              aria-hidden="true">

              <circle cx="220" cy="135" r="120"
                fill="currentColor" opacity=".06"/>

              <circle cx="220" cy="135" r="102"
                stroke="currentColor"
                opacity=".15"
                stroke-dasharray="6 8"/>

              <!-- VENTANA -->

              <rect x="65" y="45"
                width="280" height="180" rx="18"
                fill="var(--eh-surface)"
                stroke="var(--eh-border)"
                stroke-width="1.5"/>

              <path d="M65 80h280"
                stroke="var(--eh-border)"
                stroke-width="1.5"/>

              <circle cx="85" cy="63" r="4"
                fill="currentColor" opacity=".4"/>

              <circle cx="100" cy="63" r="4"
                fill="currentColor" opacity=".25"/>

              <circle cx="115" cy="63" r="4"
                fill="currentColor" opacity=".15"/>

              <!-- CORREO -->

              <rect x="91" y="104"
                width="130" height="88" rx="10"
                fill="var(--eh-primary-soft)"
                stroke="currentColor"
                stroke-width="1.5"/>

              <path d="m92 110 64 48 64-48"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round"/>

              <path d="m93 185 45-40 M219 185l-45-40"
                stroke="currentColor"
                stroke-width="1.5"
                opacity=".5"/>

              <!-- LÍNEAS -->

              <rect x="240" y="112"
                width="80" height="8" rx="4"
                fill="currentColor" opacity=".25"/>

              <rect x="240" y="130"
                width="62" height="6" rx="3"
                fill="currentColor" opacity=".15"/>

              <rect x="240" y="146"
                width="72" height="6" rx="3"
                fill="currentColor" opacity=".15"/>

              <!-- ESCUDO -->

              <path d="M310 142
                L366 161
                V195
                C366 225 338 244 310 256
                C282 244 254 225 254 195
                V161 Z"
                fill="var(--eh-primary)"
                stroke="var(--eh-surface)"
                stroke-width="5"/>

              <rect x="290" y="184"
                width="40" height="31" rx="6"
                fill="white"/>

              <path d="M297 184v-10
                a13 13 0 0 1 26 0v10"
                stroke="white"
                stroke-width="5"
                stroke-linecap="round"/>

              <circle cx="310" cy="196" r="4"
                fill="var(--eh-primary)"/>

              <path d="M310 198v8"
                stroke="var(--eh-primary)"
                stroke-width="3"
                stroke-linecap="round"/>

              <!-- DECORACIÓN -->

              <circle cx="360" cy="65" r="21"
                fill="var(--eh-primary-soft)"/>

              <path d="m351 65 6 6 12-14"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"/>

              <circle cx="38" cy="140" r="6"
                fill="currentColor" opacity=".3"/>

              <circle cx="400" cy="120" r="5"
                fill="currentColor" opacity=".2"/>

              <path d="M42 65v18 M33 74h18"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                opacity=".4"/>
            </svg>
          </div>

          <!-- PASOS DE RECUPERACIÓN -->

          <div class="recovery-steps">

            <article v-for="(step, index) in steps"
              :key="step.title"
              class="step">

              <div class="step-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons[step.icon]"/>
                </svg>
              </div>

              <div class="step-content">
                <strong>
                  {{ index + 1 }}. {{ step.title }}
                </strong>

                <p>{{ step.description }}</p>
              </div>

            </article>
          </div>

        </div>
      </section>

      <!-- PANEL DERECHO -->

      <section class="recovery-panel">
        <div class="recovery-card">

          <router-link to="/login" class="back-link">
            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <path :d="icons.back"/>
            </svg>

            Volver a iniciar sesión
          </router-link>

          <div class="recovery-heading">

            <div class="recovery-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.lock"/>
              </svg>
            </div>

            <span class="recovery-label">
              RECUPERA TU ACCESO
            </span>

            <h2>¿Olvidaste tu contraseña?</h2>

            <p>
              Ingresa tu correo electrónico y te enviaremos
              un enlace para crear una nueva contraseña
              si tienes una cuenta registrada.
            </p>
          </div>

          <!-- FORMULARIO -->

          <form class="recovery-form"
            @submit.prevent="recuperarPassword">

            <div class="field">
              <label for="email">
                Correo electrónico
              </label>

              <div class="input-wrapper">

                <svg class="input-icon"
                  viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.mail"/>
                </svg>

                <input
                  id="email"
                  v-model="email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  autocomplete="email"
                  :disabled="cargando"
                  required
                />
              </div>
            </div>

            <!-- ERROR -->

            <div v-if="error"
              class="feedback error-message"
              role="alert">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                aria-hidden="true">
                <path :d="icons.alert"/>
              </svg>

              <span>{{ error }}</span>
            </div>

            <!-- SOLICITUD PROCESADA -->

            <div v-if="exito"
              class="feedback success-message"
              role="status">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.check"/>
              </svg>

              <div>
                <strong>Solicitud procesada</strong>
                <p>{{ exito }}</p>
              </div>
            </div>

            <button type="submit"
              class="recovery-button"
              :disabled="cargando">

              <span v-if="cargando"
                class="spinner">
              </span>

              {{ cargando
                ? "Enviando solicitud..."
                : "Enviar enlace de recuperación" }}

              <svg v-if="!cargando"
                viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.arrow"/>
              </svg>
            </button>

          </form>

          <!-- INFORMACIÓN -->

          <div class="information-box">

            <div class="information-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.mail"/>
              </svg>
            </div>

            <div>
              <strong>¿No encuentras el correo?</strong>

              <p>
                Revisa tu bandeja de correo no deseado
                o spam y comprueba que hayas escrito
                correctamente tu dirección.
              </p>
            </div>
          </div>

          <div class="login-section">
            <p>¿Recordaste tu contraseña?</p>

            <router-link to="/login" class="login-link">
              Iniciar sesión

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.arrow"/>
              </svg>
            </router-link>
          </div>

          <div class="security-note">

            <svg viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <path :d="icons.shield"/>
            </svg>

            <span>
              No compartas tu enlace de recuperación.
            </span>
          </div>

        </div>
      </section>

    </div>

    <!-- PIE DE PÁGINA -->

    <footer class="auth-footer">
      <span>
        © {{ new Date().getFullYear() }} EventHub.
      </span>

      <span>
        Tu próxima experiencia comienza aquí.
      </span>
    </footer>

  </main>
</template>

<style scoped>
.recovery-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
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
  background: var(--eh-primary);
  color: white;
  border-radius: 11px;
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

/* SELECTOR DE TEMA */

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

.theme-switch svg {
  width: 19px;
  height: 19px;
}

/* DISTRIBUCIÓN */

.auth-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  flex: 1;
}

.welcome-panel,
.recovery-panel {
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
    145deg,
    var(--eh-banner),
    var(--eh-bg)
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

.welcome-label {
  display: block;
  margin-bottom: 18px;
  color: var(--eh-primary-text);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 2px;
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

.welcome-illustration {
  width: 100%;
  max-width: 420px;
  margin: 15px auto;
  color: var(--eh-primary-text);
}

.welcome-illustration svg {
  display: block;
  width: 100%;
}

/* PASOS DE RECUPERACIÓN */

.recovery-steps {
  display: grid;
  gap: 16px;
}

.step {
  display: flex;
  align-items: center;
  gap: 13px;
}

.step-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
  box-shadow: var(--eh-shadow);
}

.step-icon svg {
  width: 22px;
  height: 22px;
}

.step-content strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.step-content p {
  margin-top: 4px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.5;
}

/* PANEL DERECHO */

.recovery-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 45px clamp(24px, 5vw, 80px);
  background: var(--eh-surface);
}

.recovery-card {
  width: 100%;
  max-width: 410px;
  min-width: 0;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 32px;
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

.recovery-heading {
  margin-bottom: 26px;
}

.recovery-icon {
  display: grid;
  place-items: center;
  width: 55px;
  height: 55px;
  margin-bottom: 20px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 13px;
}

.recovery-icon svg {
  width: 29px;
  height: 29px;
}

.recovery-label {
  display: block;
  margin-bottom: 10px;
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.5px;
}

.recovery-heading h2 {
  margin-bottom: 12px;
  color: var(--eh-heading);
  font-size: clamp(26px, 3vw, 34px);
  letter-spacing: -.9px;
  line-height: 1.25;
}

.recovery-heading p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.8;
}

/* FORMULARIO */

.recovery-form {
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
  width: 20px;
  height: 20px;
  color: var(--eh-muted);
  transform: translateY(-50%);
  pointer-events: none;
}

.input-wrapper input {
  width: 100%;
  min-width: 0;
  min-height: 48px;
  padding: 12px 14px 12px 43px;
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
  cursor: not-allowed;
}

/* MENSAJES */

.feedback {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 12px;
  line-height: 1.7;
}

.feedback svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.feedback strong {
  display: block;
  margin-bottom: 4px;
  font-size: 13px;
}

.error-message {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border-color: var(--eh-danger-border);
}

.success-message {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-color: var(--eh-success-border);
}

/* BOTÓN PRINCIPAL */

.recovery-button {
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
  transition: background .2s;
}

.recovery-button:hover:not(:disabled) {
  background: var(--eh-primary-hover);
}

.recovery-button:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.recovery-button svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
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
  to {
    transform: rotate(360deg);
  }
}

/* INFORMACIÓN */

.information-box {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 24px;
  padding: 16px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
}

.information-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 8px;
}

.information-icon svg {
  width: 18px;
  height: 18px;
}

.information-box strong {
  color: var(--eh-heading);
  font-size: 12px;
}

.information-box p {
  margin-top: 6px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

/* INICIAR SESIÓN */

.login-section {
  display: grid;
  gap: 12px;
  margin-top: 25px;
  text-align: center;
}

.login-section p {
  color: var(--eh-muted);
  font-size: 13px;
}

.login-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 43px;
  padding: 11px 15px;
  background: var(--eh-surface-secondary);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 650;
}

.login-link:hover {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

.login-link svg {
  width: 17px;
  height: 17px;
}

.security-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
}

.security-note svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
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

/* TABLETAS */

@media (max-width: 950px) {
  .welcome-panel {
    padding: 35px 28px;
  }

  .welcome-content h1 {
    font-size: 38px;
  }

  .recovery-panel {
    padding: 35px 28px;
  }
}

/* CELULARES */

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

  .welcome-label {
    margin-bottom: 12px;
  }

  .welcome-description {
    margin-top: 12px;
    font-size: 14px;
  }

  .welcome-illustration,
  .recovery-steps {
    display: none;
  }

  .recovery-panel {
    padding: 35px 25px;
  }

  .back-link {
    margin-bottom: 24px;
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

  .recovery-panel {
    padding: 30px 20px;
  }

  .input-wrapper input {
    font-size: 16px;
  }

  .recovery-heading h2 {
    font-size: 27px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }

  .recovery-button {
    transition: none;
  }
}
</style>
