
<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { theme, setTheme } from "../services/themeService";

const route = useRoute();

const cargando = ref(true);
const verificado = ref(false);
const mensaje = ref("");
const email = ref("");
const reenviando = ref(false);
const mensajeReenvio = ref("");
const errorReenvio = ref("");

const icons = {
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15l3 3 5-5",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  check: "M5 12l4 4L19 6",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 7v6 M12 17v.1",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8"
};

const features = [
  {
    icon: "shield",
    title: "Mantén tu cuenta segura",
    description: "Confirma tu dirección de correo electrónico."
  },
  {
    icon: "calendar",
    title: "Descubre eventos increíbles",
    description: "Encuentra experiencias que se adapten a tus intereses."
  },
  {
    icon: "users",
    title: "Conecta con nuevas experiencias",
    description: "Forma parte de la comunidad EventHub."
  }
];

const verificarCorreo = async () => {
  cargando.value = true;
  verificado.value = false;
  mensaje.value = "";

  const token = route.query.token;

  if (typeof token !== "string" || !token) {
    mensaje.value = "El enlace de verificación no es válido.";
    cargando.value = false;
    return;
  }

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/verify-email",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ token })
      }
    );

    const datos = await respuesta.json();

    if (respuesta.ok) {
      verificado.value = true;
      mensaje.value = "Tu correo se verificó correctamente.";
    } else {
      mensaje.value =
        datos.message ||
        datos.error ||
        "El enlace es inválido o ha expirado.";
    }
  } catch (error) {
    mensaje.value =
      "No se pudo conectar con el servidor. Inténtalo nuevamente.";
  } finally {
    cargando.value = false;
  }
};

const reenviarVerificacion = async () => {
  if (reenviando.value) return;

  mensajeReenvio.value = "";
  errorReenvio.value = "";

  const correo = email.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errorReenvio.value = "Ingresa un correo válido.";
    return;
  }

  reenviando.value = true;

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/resend-verification",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: correo })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      errorReenvio.value =
        datos.message || "No se pudo procesar la solicitud.";
      return;
    }

    mensajeReenvio.value =
      "Solicitud procesada. Revisa tu correo y la carpeta de spam. Si no recibes el enlace, inténtalo más tarde.";

  } catch (error) {
    errorReenvio.value =
      "No se pudo conectar con el servidor.";
  } finally {
    reenviando.value = false;
  }
};

onMounted(verificarCorreo);
</script>

<template>
  <main class="verification-page">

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

          <span class="eyebrow">VERIFICACIÓN DE CUENTA</span>

          <h1>
            Tu próxima experiencia
            <span>está por comenzar.</span>
          </h1>

          <p class="welcome-description">
            Estamos a un paso de completar tu registro.
            Verifica tu correo electrónico para disfrutar
            de todo lo que EventHub tiene para ti.
          </p>

          <!-- ILUSTRACIÓN -->

          <div class="illustration">
            <svg viewBox="0 0 440 280" aria-hidden="true">

              <circle cx="220" cy="140" r="125"
                fill="currentColor" stroke="none" opacity=".06"/>

              <circle cx="220" cy="140" r="110"
                stroke-dasharray="6 8" opacity=".2"/>

              <!-- VENTANA -->

              <rect x="65" y="42"
                width="300" height="195" rx="18"
                fill="var(--eh-surface)"
                stroke="var(--eh-border)"/>

              <path d="M65 80h300"
                stroke="var(--eh-border)"/>

              <g fill="currentColor" stroke="none">
                <circle cx="85" cy="61" r="4" opacity=".4"/>
                <circle cx="100" cy="61" r="4" opacity=".25"/>
                <circle cx="115" cy="61" r="4" opacity=".15"/>
              </g>

              <!-- SOBRE -->

              <rect x="105" y="107"
                width="220" height="115" rx="12"
                fill="var(--eh-primary-soft)"
                stroke="currentColor"/>

              <path d="M107 115l108 69 108-69"
                stroke-width="2.5"/>

              <path d="M107 215l72-54 M323 215l-72-54"
                opacity=".5"/>

              <!-- CONFIRMACIÓN -->

              <circle cx="328" cy="201" r="43"
                fill="var(--eh-primary)"
                stroke="var(--eh-surface)"
                stroke-width="6"/>

              <path d="m308 201 14 14 26-30"
                stroke="white"
                stroke-width="5"/>

              <!-- DECORACIÓN -->

              <circle cx="378" cy="68" r="6" opacity=".3"/>
              <circle cx="45" cy="210" r="5" opacity=".3"/>

              <path d="M45 62v20 M35 72h20" opacity=".4"/>
              <path d="M395 145v14 M388 152h14" opacity=".4"/>

            </svg>
          </div>

          <div class="features">
            <article
              v-for="feature in features"
              :key="feature.title"
              class="feature"
            >
              <div class="feature-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons[feature.icon]"/>
                </svg>
              </div>

              <div>
                <strong>{{ feature.title }}</strong>
                <p>{{ feature.description }}</p>
              </div>
            </article>
          </div>

        </div>
      </section>

      <!-- PANEL DERECHO -->

      <section class="verification-panel">
        <div class="verification-content">

          <!-- ESTADO DE CARGA -->

          <div
            v-if="cargando"
            class="status-content"
            role="status"
            aria-live="polite"
          >
            <div class="status-icon pending-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.mail"/>
              </svg>
              <span class="loading-ring"></span>
            </div>

            <span class="eyebrow">PROCESANDO SOLICITUD</span>

            <h2>Verificando tu correo...</h2>

            <p class="description">
              Espera un momento mientras confirmamos
              tu dirección de correo electrónico.
            </p>

            <div class="loading-bar" aria-hidden="true">
              <div class="loading-progress"></div>
            </div>

            <p class="loading-caption">
              Estamos preparando tu cuenta.
            </p>
          </div>

          <!-- VERIFICACIÓN EXITOSA -->

          <div
            v-else-if="verificado"
            class="status-content"
            role="status"
          >
            <div class="status-icon success-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.check"/>
              </svg>
            </div>

            <span class="eyebrow">VERIFICACIÓN COMPLETADA</span>

            <h2>¡Correo verificado!</h2>

            <p class="description">
              Tu cuenta está lista para comenzar
              a disfrutar de EventHub.
            </p>

            <div class="feedback success-message">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.check"/>
              </svg>

              <div>
                <strong>Cuenta verificada</strong>
                <p>{{ mensaje }}</p>
              </div>
            </div>

            <form
  class="help-box"
  style="display: grid; gap: 12px;"
  @submit.prevent="reenviarVerificacion">

  <strong>Solicitar un nuevo enlace</strong>

  <p>Ingresa el correo con el que registraste tu cuenta.</p>

  <input
    v-model="email"
    type="email"
    aria-label="Correo electrónico"
    placeholder="correo@ejemplo.com"
    autocomplete="email"
    :disabled="reenviando"
    style="
      width: 100%;
      padding: 12px;
      border: 1px solid var(--eh-border);
      border-radius: 8px;
      background: var(--eh-surface);
      color: var(--eh-text);
    "
    required
  />

  <button
    type="submit"
    class="action-button"
    :disabled="reenviando">

    {{ reenviando
      ? "Procesando solicitud..."
      : "Reenviar correo de verificación" }}

  </button>

  <p v-if="mensajeReenvio" role="status">
    {{ mensajeReenvio }}
  </p>

  <div v-if="errorReenvio"
    class="feedback error-message"
    role="alert">

    {{ errorReenvio }}

  </div>

</form>

          

            <router-link to="/login" class="action-button">
              Iniciar sesión

              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.arrow"/>
              </svg>
            </router-link>

            <router-link to="/events" class="secondary-button">
              Explorar eventos
            </router-link>

            <div class="security-note">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.shield"/>
              </svg>

              <span>Tu dirección de correo ha sido confirmada.</span>
            </div>
          </div>

          <!-- ERROR DE VERIFICACIÓN -->

          <div
            v-else
            class="status-content"
            role="alert"
          >
            <div class="status-icon error-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.alert"/>
              </svg>
            </div>

            <span class="eyebrow">VERIFICACIÓN DE CUENTA</span>

            <h2>No se pudo verificar</h2>

            <p class="description">
              No fue posible completar la verificación
              de tu correo electrónico.
            </p>

            <div class="feedback error-message">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.alert"/>
              </svg>

              <div>
                <strong>Verificación no completada</strong>
                <p>{{ mensaje }}</p>
              </div>
            </div>

            <div class="help-box">
              <div class="help-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path :d="icons.mail"/>
                </svg>
              </div>

              <div>
                <strong>¿Qué puedes hacer?</strong>

                <p>
                  Revisa el enlace que recibiste en tu correo
                  y comprueba que esté completo. Es posible
                  que haya expirado o que ya se haya utilizado.
                </p>
              </div>
            </div>

            <router-link to="/login" class="action-button">
              Volver al inicio de sesión

              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path :d="icons.arrow"/>
              </svg>
            </router-link>

            <router-link to="/events" class="secondary-button">
              Explorar eventos
            </router-link>
          </div>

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
.verification-page {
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

/* DISTRIBUCIÓN */

.auth-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  flex: 1;
}

.welcome-panel,
.verification-panel {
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

/* CARACTERÍSTICAS */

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
  box-shadow: var(--eh-shadow);
}

.feature strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.feature p {
  margin-top: 4px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* PANEL DERECHO */

.verification-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 45px clamp(24px, 5vw, 80px);
  background: var(--eh-surface);
}

.verification-content {
  width: 100%;
  max-width: 410px;
  min-width: 0;
}

.status-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-width: 0;
}

/* ICONOS DE ESTADO */

.status-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  margin-bottom: 26px;
  border: 1px solid transparent;
  border-radius: 50%;
}

.status-icon svg {
  width: 43px;
  height: 43px;
  stroke-width: 2;
}

.pending-icon {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.success-icon {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-color: var(--eh-success-border);
}

.error-icon {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border-color: var(--eh-danger-border);
}

.status-content h2 {
  margin-bottom: 14px;
  color: var(--eh-heading);
  font-size: clamp(26px, 3vw, 34px);
  letter-spacing: -.9px;
  line-height: 1.25;
}

.description {
  margin-bottom: 26px;
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.8;
}

/* MENSAJES */

.feedback {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  margin-bottom: 22px;
  padding: 16px;
  border: 1px solid transparent;
  border-radius: 10px;
  text-align: left;
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.feedback strong {
  display: block;
  margin-bottom: 5px;
  font-size: 13px;
}

.success-message {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-color: var(--eh-success-border);
}

.error-message {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border-color: var(--eh-danger-border);
}

/* BOTONES */

.action-button,
.secondary-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 13px 16px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 650;
  text-align: center;
  transition: background .2s;
}

.action-button {
  background: var(--eh-primary);
  color: white;
}

.action-button:hover {
  background: var(--eh-primary-hover);
}

.secondary-button {
  margin-top: 12px;
  background: var(--eh-surface-secondary);
  color: var(--eh-primary-text);
  border-color: var(--eh-border);
}

.secondary-button:hover {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

/* AYUDA */

.help-box {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  margin-bottom: 22px;
  padding: 16px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 10px;
  text-align: left;
}

.help-icon {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 8px;
}

.help-box strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.help-box p {
  margin-top: 5px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

.security-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
}

.security-note svg {
  width: 17px;
  height: 17px;
}

/* ANIMACIÓN DE CARGA */

.loading-ring {
  position: absolute;
  inset: -5px;
  border: 3px solid transparent;
  border-top-color: var(--eh-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-bar {
  width: 100%;
  height: 6px;
  margin-top: 8px;
  background: var(--eh-track);
  border-radius: 20px;
  overflow: hidden;
}

.loading-progress {
  width: 40%;
  height: 100%;
  background: var(--eh-primary);
  border-radius: 20px;
  animation: loading 1.5s ease-in-out infinite alternate;
}

.loading-caption {
  margin-top: 14px;
  color: var(--eh-muted);
  font-size: 12px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes loading {
  from { transform: translateX(0); }
  to { transform: translateX(150%); }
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
  .verification-panel {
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

  .verification-panel {
    padding: 45px 25px;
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

  .verification-panel {
    padding: 35px 20px;
  }

  .status-icon {
    width: 75px;
    height: 75px;
  }

  .status-icon svg {
    width: 36px;
    height: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-ring,
  .loading-progress {
    animation: none;
  }

  .action-button,
  .secondary-button {
    transition: none;
  }
}
</style>
