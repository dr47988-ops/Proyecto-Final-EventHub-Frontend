
<script setup>
import {
  computed,
  ref,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch
} from "vue";
import { useRouter } from "vue-router";
import { setSession } from "../services/authService";
import { theme, setTheme } from "../services/themeService";

const router = useRouter();

const nombre = ref("");
const email = ref("");
const password = ref("");
const confirmarPassword = ref("");

const error = ref("");
const exito = ref("");
const googleError = ref("");
const correoEnviado = ref(false);
const cargando = ref(false);
const cargandoGoogle = ref(false);
const correoRegistrado = ref("");
const reenviando = ref(false);
const mensajeReenvio = ref("");
const errorReenvio = ref("");

const mostrarPassword = ref(false);
const mostrarConfirmacion = ref(false);

const googleButton = ref(null);
const googleDisponible = ref(false);
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const ocupado = computed(() =>
  cargando.value ||
  cargandoGoogle.value ||
  reenviando.value
);

let activo = true;

const icons = {
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18 M8 15l3 3 5-5",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-3a8 8 0 0 1 16 0v3",
  userPlus: "M16 21v-2a6 6 0 0 0-12 0v2 M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M19 8v6 M16 11h6",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  lock: "M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  eyeOff: "M3 3l18 18 M10 10a3 3 0 0 0 4 4 M6 6C3 8 2 12 2 12s4 7 10 7c2 0 4-1 5-2 M10 5h2c6 0 10 7 10 7s-1 2-3 4",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  moon: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  check: "M5 12l4 4L19 6",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 7v6 M12 17v.1"
};

const features = [
  {
    icon: "calendar",
    title: "Descubre nuevas experiencias",
    description: "Encuentra eventos de tu interés."
  },
  {
    icon: "ticket",
    title: "Reserva tus entradas",
    description: "Accede a tus eventos con entradas digitales."
  },
  {
    icon: "dashboard",
    title: "Todo en un solo lugar",
    description: "Consulta y administra tus actividades."
  }
];

const longitudValida = computed(() =>
  password.value.length >= 8
);

const contrasenasCoinciden = computed(() =>
  confirmarPassword.value.length > 0 &&
  password.value === confirmarPassword.value
);

// REGISTRO CON CORREO Y CONTRASEÑA

const registrarUsuario = async () => {
  if (ocupado.value) return;

  error.value = "";
  exito.value = "";

  if (!nombre.value.trim() || !email.value.trim()) {
    error.value = "Completa todos los campos.";
    return;
  }

  if (password.value.length < 8) {
    error.value =
      "La contraseña debe tener al menos 8 caracteres.";
    return;
  }

  if (password.value !== confirmarPassword.value) {
    error.value = "Las contraseñas no coinciden.";
    return;
  }

  cargando.value = true;

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: nombre.value.trim(),
          email: email.value.trim(),
          password: password.value
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      error.value =
        datos.message ||
        datos.error ||
        "No se pudo completar el registro.";
      return;
    }

    correoEnviado.value = Boolean(
      datos.verificationEmailSent
    );

    correoRegistrado.value =
  datos.user?.email || email.value.trim();

mensajeReenvio.value = "";
errorReenvio.value = "";

    exito.value = correoEnviado.value
      ? "¡Cuenta creada correctamente! Revisa tu correo electrónico para verificar tu cuenta."
      : "Tu cuenta fue creada, pero no se pudo enviar el correo de verificación.";

    nombre.value = "";
    email.value = "";
    password.value = "";
    confirmarPassword.value = "";

    mostrarPassword.value = false;
    mostrarConfirmacion.value = false;

  } catch (err) {
    error.value =
      "No se pudo conectar con el servidor. Comprueba que el backend esté encendido.";
  } finally {
    cargando.value = false;
  }
};


// REENVIAR CORREO DE VERIFICACIÓN

const reenviarVerificacion = async () => {
  if (ocupado.value || !correoRegistrado.value) return;

  mensajeReenvio.value = "";
  errorReenvio.value = "";
  reenviando.value = true;

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/resend-verification",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: correoRegistrado.value
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      errorReenvio.value =
        datos.message ||
        "No se pudo procesar la solicitud.";

      return;
    }

    mensajeReenvio.value =
      "Solicitud procesada. Revisa tu bandeja de entrada y correo no deseado. Si no recibes el enlace, inténtalo más tarde.";

  } catch (err) {
    errorReenvio.value =
      "No se pudo conectar con el servidor.";
  } finally {
    reenviando.value = false;
  }
};


// REGISTRO CON GOOGLE

const registrarConGoogle = async (respuestaGoogle) => {
  if (ocupado.value || !activo) return;

  error.value = "";
  exito.value = "";
  googleError.value = "";

  if (!respuestaGoogle?.credential) {
    googleError.value =
      "Google no devolvió una credencial válida.";
    return;
  }

  cargandoGoogle.value = true;

  try {
    const respuesta = await fetch(
      "http://localhost:3000/api/auth/google",
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          credential: respuestaGoogle.credential
        })
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      googleError.value =
        datos.message ||
        datos.error ||
        "No se pudo completar el registro con Google.";
      return;
    }

    if (!datos.user || !datos.accessToken) {
      throw new Error(
        "Respuesta de autenticación incompleta"
      );
    }

    setSession(datos.user, datos.accessToken);

    await router.replace("/dashboard");

  } catch (err) {
    console.error("Error de registro con Google:", err);

    googleError.value =
      "No se pudo completar el acceso con Google. Inténtalo nuevamente.";
  } finally {
    cargandoGoogle.value = false;
  }
};

// CARGAR GOOGLE IDENTITY SERVICES

const cargarGoogle = () => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    const scriptExistente = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    const script =
      scriptExistente || document.createElement("script");

    const timeout = setTimeout(() => {
      reject(new Error("Google tardó demasiado en cargar."));
    }, 15000);

    script.addEventListener("load", () => {
      clearTimeout(timeout);
      resolve();
    }, { once: true });

    script.addEventListener("error", () => {
      clearTimeout(timeout);
      script.remove();
      reject(new Error("No se pudo cargar Google"));
    }, { once: true });

    if (!scriptExistente) {
      script.src =
        "https://accounts.google.com/gsi/client";

      script.async = true;
      script.defer = true;

      document.head.appendChild(script);
    }
  });
};

// BOTÓN OFICIAL DE GOOGLE

const renderGoogleButton = async () => {
  await nextTick();

  if (
    !activo ||
    !googleButton.value ||
    !window.google?.accounts?.id
  ) return;

  googleButton.value.replaceChildren();

  const width = Math.min(
    390,
    Math.floor(
      googleButton.value.getBoundingClientRect().width
    ) || 390
  );

  window.google.accounts.id.renderButton(
    googleButton.value,
    {
      theme: theme.value === "dark"
        ? "filled_black"
        : "outline",
      size: "large",
      shape: "rectangular",
      text: "signup_with",
      logo_alignment: "left",
      width
    }
  );
};

onMounted(async () => {
  if (!googleClientId) {
    googleError.value =
      "El registro con Google no está configurado.";
    return;
  }

  try {
    await cargarGoogle();

    if (!activo) return;

    await nextTick();

    if (!googleButton.value) return;

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: registrarConGoogle,
      ux_mode: "popup",
      auto_select: false
    });

    await renderGoogleButton();

    googleDisponible.value = true;

  } catch (err) {
    console.error("Error al cargar Google:", err);

    googleError.value =
      "No se pudo cargar el registro con Google.";
  }
});

watch(theme, async () => {
  if (googleDisponible.value) {
    await renderGoogleButton();
  }
});

onBeforeUnmount(() => {
  activo = false;

  if (window.google?.accounts?.id) {
    window.google.accounts.id.cancel();
  }
});
</script>

<template>
  <main class="register-page">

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

      <!-- PANEL DE BIENVENIDA -->

      <section class="welcome-panel">
        <div class="decorative-circle circle-one"></div>
        <div class="decorative-circle circle-two"></div>

        <div class="welcome-content">

          <span class="welcome-label">
            TU PLATAFORMA DE EVENTOS
          </span>

          <h1>
            Grandes momentos
            <span>comienzan contigo.</span>
          </h1>

          <p class="welcome-description">
            Crea tu cuenta y forma parte de una comunidad
            donde cada evento es una nueva oportunidad
            para vivir experiencias inolvidables.
          </p>

          <!-- ILUSTRACIÓN -->

          <div class="welcome-illustration">
            <svg viewBox="0 0 440 270" fill="none"
              aria-hidden="true">

              <circle cx="220" cy="135" r="120"
                fill="currentColor" opacity=".06"/>

              <circle cx="220" cy="135" r="95"
                stroke="currentColor" opacity=".12"
                stroke-dasharray="6 8"/>

              <rect x="65" y="38"
                width="250" height="192" rx="18"
                fill="var(--eh-surface)"
                stroke="var(--eh-border)"
                stroke-width="1.5"/>

              <path d="M65 88h250"
                stroke="var(--eh-border)"
                stroke-width="1.5"/>

              <rect x="105" y="25"
                width="11" height="32" rx="5"
                fill="var(--eh-primary)"/>

              <rect x="263" y="25"
                width="11" height="32" rx="5"
                fill="var(--eh-primary)"/>

              <rect x="86" y="61"
                width="92" height="8" rx="4"
                fill="currentColor" opacity=".3"/>

              <g v-for="n in 12" :key="n">
                <rect
                  :x="86 + ((n - 1) % 4) * 55"
                  :y="105 + Math.floor((n - 1) / 4) * 37"
                  width="42"
                  height="26"
                  rx="5"
                  :fill="n === 7
                    ? 'var(--eh-primary)'
                    : 'var(--eh-primary-soft)'"
                />
              </g>

              <path d="m209 154 5 5 10-12"
                stroke="white"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"/>

              <g transform="rotate(-12 315 190)">
                <rect x="242" y="151"
                  width="160" height="82" rx="12"
                  fill="var(--eh-primary)"/>

                <path d="M354 158v68"
                  stroke="white"
                  stroke-width="1.5"
                  stroke-dasharray="5 5"
                  opacity=".6"/>

                <circle cx="242" cy="192" r="8"
                  fill="var(--eh-banner)"/>

                <circle cx="402" cy="192" r="8"
                  fill="var(--eh-banner)"/>

                <path d="M263 173h69 M263 185h53 M263 209h60"
                  stroke="white"
                  stroke-width="5"
                  stroke-linecap="round"
                  opacity=".8"/>

                <g stroke="white" stroke-width="2">
                  <rect x="366" y="172" width="9" height="9"/>
                  <rect x="380" y="172" width="9" height="9"/>
                  <rect x="366" y="186" width="9" height="9"/>
                  <rect x="380" y="200" width="9" height="9"/>
                </g>
              </g>

              <circle cx="345" cy="58" r="22"
                fill="var(--eh-primary-soft)"/>

              <path d="m336 58 6 6 12-14"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"/>

              <circle cx="35" cy="150" r="5"
                fill="currentColor" opacity=".35"/>

              <circle cx="398" cy="105" r="7"
                fill="currentColor" opacity=".2"/>

              <path d="M40 75v18 M31 84h18"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                opacity=".4"/>
            </svg>
          </div>

          <!-- BENEFICIOS -->

          <div class="welcome-features">
            <article v-for="feature in features"
              :key="feature.title"
              class="feature">

              <div class="feature-icon">
                <svg viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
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

      <!-- PANEL DE REGISTRO -->

      <section class="register-panel">
        <div class="register-card">

          <div class="register-heading">
            <div class="register-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.userPlus"/>
              </svg>
            </div>

            <span class="register-label">
              ÚNETE A EVENTHUB
            </span>

            <h2>Crear una cuenta</h2>

            <p>
              Completa tus datos para comenzar.
            </p>
          </div>

          <!-- FORMULARIO -->

          <form class="register-form"
            @submit.prevent="registrarUsuario">

            <!-- NOMBRE -->

            <div class="field">
              <label for="nombre">Nombre completo</label>

              <div class="input-wrapper">
                <svg class="input-icon"
                  viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.user"/>
                </svg>

                <input
                  id="nombre"
                  v-model="nombre"
                  type="text"
                  placeholder="Tu nombre completo"
                  autocomplete="name"
                  :disabled="ocupado"
                  required
                />
              </div>
            </div>

            <!-- CORREO -->

            <div class="field">
              <label for="email">Correo electrónico</label>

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
                  :disabled="ocupado"
                  required
                />
              </div>
            </div>

            <!-- CONTRASEÑA -->

            <div class="field">
              <label for="password">Contraseña</label>

              <div class="input-wrapper password-wrapper">
                <svg class="input-icon"
                  viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.lock"/>
                </svg>

                <input
                  id="password"
                  v-model="password"
                  :type="mostrarPassword
                    ? 'text'
                    : 'password'"
                  placeholder="Mínimo 8 caracteres"
                  autocomplete="new-password"
                  minlength="8"
                  :disabled="ocupado"
                  required
                />

                <button type="button"
                  class="show-password"
                  :aria-label="mostrarPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'"
                  :aria-pressed="mostrarPassword"
                  :disabled="ocupado"
                  @click="mostrarPassword = !mostrarPassword">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="mostrarPassword
                      ? icons.eyeOff
                      : icons.eye"/>
                  </svg>
                </button>
              </div>

              <div class="password-hint"
                :class="{ valid: longitudValida }">

                <span class="validation-circle">
                  {{ longitudValida ? "✓" : "·" }}
                </span>

                Al menos 8 caracteres
              </div>
            </div>

            <!-- CONFIRMAR CONTRASEÑA -->

            <div class="field">
              <label for="confirmarPassword">
                Confirmar contraseña
              </label>

              <div class="input-wrapper password-wrapper">
                <svg class="input-icon"
                  viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true">
                  <path :d="icons.lock"/>
                </svg>

                <input
                  id="confirmarPassword"
                  v-model="confirmarPassword"
                  :type="mostrarConfirmacion
                    ? 'text'
                    : 'password'"
                  placeholder="Repite tu contraseña"
                  autocomplete="new-password"
                  :disabled="ocupado"
                  required
                />

                <button type="button"
                  class="show-password"
                  :aria-label="mostrarConfirmacion
                    ? 'Ocultar confirmación'
                    : 'Mostrar confirmación'"
                  :aria-pressed="mostrarConfirmacion"
                  :disabled="ocupado"
                  @click="mostrarConfirmacion = !mostrarConfirmacion">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="mostrarConfirmacion
                      ? icons.eyeOff
                      : icons.eye"/>
                  </svg>
                </button>
              </div>

              <div v-if="confirmarPassword"
                class="password-hint"
                :class="contrasenasCoinciden
                  ? 'valid'
                  : 'invalid'">

                <span class="validation-circle">
                  {{ contrasenasCoinciden ? "✓" : "!" }}
                </span>

                {{ contrasenasCoinciden
                  ? "Las contraseñas coinciden"
                  : "Las contraseñas no coinciden" }}
              </div>
            </div>

            <!-- MENSAJES -->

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

            <div v-if="exito"
              class="feedback"
              :class="correoEnviado
                ? 'success-message'
                : 'warning-message'"
              role="status">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="correoEnviado
                  ? icons.mail
                  : icons.alert"/>
              </svg>

              <span>{{ exito }}</span>
            </div>

            <!-- BOTÓN PRINCIPAL -->

            <button type="submit"
              class="register-button"
              :disabled="ocupado">

              <span v-if="cargando" class="spinner"></span>

              {{ cargando
                ? "Creando cuenta..."
                : "Crear cuenta" }}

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


<!-- REENVÍO DE VERIFICACIÓN -->

<div v-if="correoRegistrado"
  class="verification-section">

  <div class="verification-heading">
    <svg viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">

      <path :d="icons.mail"/>

    </svg>

    <strong>Verifica tu correo electrónico</strong>
  </div>

  <p>
    Correo registrado:
    <strong>{{ correoRegistrado }}</strong>
  </p>

  <p>
    Si no recibiste el enlace de verificación,
    puedes solicitar uno nuevo.
  </p>

  <button
    type="button"
    class="resend-button"
    :disabled="ocupado"
    @click="reenviarVerificacion">

    {{ reenviando
      ? "Procesando solicitud..."
      : "Reenviar correo de verificación" }}

  </button>

  <div v-if="mensajeReenvio"
    class="verification-message"
    role="status">

    {{ mensajeReenvio }}

  </div>

  <div v-if="errorReenvio"
    class="feedback error-message"
    role="alert">

    {{ errorReenvio }}

  </div>

  <router-link to="/login" class="login-link">
    Ir a iniciar sesión
  </router-link>

</div>


          <!-- GOOGLE -->

          <div class="separator">
            <span>O regístrate con</span>
          </div>

          <div class="google-section">

            <div ref="googleButton"
              class="google-button"
              :class="{ 'google-disabled': ocupado }"
              :inert="ocupado">
            </div>

            <p v-if="cargandoGoogle"
              class="google-loading"
              role="status">
              Conectando con Google...
            </p>

            <p v-else-if="!googleDisponible && !googleError"
              class="google-loading"
              role="status">
              Cargando Google...
            </p>

            <p v-if="googleError"
              class="google-error"
              role="alert">
              {{ googleError }}
            </p>
          </div>

          <!-- INICIAR SESIÓN -->

          <div class="login-section">
            <p>¿Ya tienes una cuenta?</p>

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
              Verifica tu correo para activar tu cuenta.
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
.register-page {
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
  color: #fff;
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
.register-panel {
  min-width: 0;
}

/* PANEL DE BIENVENIDA */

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

.welcome-features {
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

.feature-icon svg {
  width: 22px;
  height: 22px;
}

.feature strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.feature p {
  margin-top: 4px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.5;
}

/* PANEL DE REGISTRO */

.register-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px clamp(24px, 5vw, 80px);
  background: var(--eh-surface);
}

.register-card {
  width: 100%;
  max-width: 410px;
  min-width: 0;
}

.register-heading {
  margin-bottom: 24px;
}

.register-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 17px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 12px;
}

.register-icon svg {
  width: 26px;
  height: 26px;
}

.register-label {
  display: block;
  margin-bottom: 9px;
  color: var(--eh-primary-text);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1.5px;
}

.register-heading h2 {
  margin-bottom: 9px;
  color: var(--eh-heading);
  font-size: clamp(26px, 3vw, 34px);
  letter-spacing: -.9px;
  line-height: 1.25;
}

.register-heading p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

/* FORMULARIO */

.register-form {
  display: grid;
  gap: 17px;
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
  min-height: 47px;
  padding: 12px 14px 12px 43px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  font-size: 14px;
  transition: border-color .2s;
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

.password-wrapper input {
  padding-right: 48px;
}

.show-password {
  position: absolute;
  top: 50%;
  right: 12px;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  transform: translateY(-50%);
  background: transparent;
  color: var(--eh-muted);
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.show-password:hover {
  color: var(--eh-primary-text);
}

.show-password svg {
  width: 20px;
  height: 20px;
}

/* VALIDACIÓN DE CONTRASEÑAS */

.password-hint {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
}

.validation-circle {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
}

.password-hint.valid {
  color: var(--eh-success-text);
}

.valid .validation-circle {
  background: var(--eh-success-bg);
  border-color: var(--eh-success-border);
}

.password-hint.invalid {
  color: var(--eh-danger-text);
}

.invalid .validation-circle {
  background: var(--eh-danger-bg);
  border-color: var(--eh-danger-border);
}

/* MENSAJES */

.feedback {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.7;
}

.feedback svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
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

.warning-message {
  background: var(--eh-warning-bg);
  color: var(--eh-warning-text);
}

/* BOTÓN PRINCIPAL */

.register-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 13px 20px;
  background: var(--eh-primary);
  color: #fff;
  border: none;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 650;
  cursor: pointer;
  transition: background .2s;
}

.register-button:hover:not(:disabled) {
  background: var(--eh-primary-hover);
}

.register-button:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.register-button svg {
  width: 19px;
  height: 19px;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255,255,255,.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* GOOGLE */

.separator {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 22px 0 18px;
  color: var(--eh-muted);
  font-size: 12px;
}

.separator::before,
.separator::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--eh-border);
}

.google-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  min-width: 0;
}

.google-button {
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
}

.google-disabled {
  opacity: .6;
  pointer-events: none;
}

.google-loading {
  color: var(--eh-muted);
  font-size: 12px;
  text-align: center;
}

.google-error {
  color: var(--eh-danger-text);
  font-size: 12px;
  line-height: 1.6;
  text-align: center;
}

/* ENLACE DE INICIO DE SESIÓN */

.login-section {
  display: grid;
  gap: 12px;
  margin-top: 22px;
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
  margin-top: 20px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
}

.security-note svg {
  width: 16px;
  height: 16px;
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

  .register-panel {
    padding: 35px 28px;
  }

  .welcome-description {
    font-size: 14px;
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
  }

  .welcome-illustration,
  .welcome-features {
    display: none;
  }

  .register-panel {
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

  .register-panel {
    padding: 30px 20px;
  }

  .input-wrapper input {
    font-size: 16px;
  }

  .register-heading h2 {
    font-size: 27px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }

  .register-button,
  .input-wrapper input {
    transition: none;
  }
}


/* REENVÍO DE VERIFICACIÓN */

.verification-section {
  display: grid;
  gap: 12px;
  margin-top: 22px;
  padding: 18px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
}

.verification-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--eh-primary-text);
  font-size: 14px;
}

.verification-heading svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.verification-section p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.verification-section p strong {
  color: var(--eh-heading);
}

.resend-button {
  width: 100%;
  min-height: 43px;
  padding: 12px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.resend-button:hover:not(:disabled) {
  border-color: var(--eh-primary);
}

.resend-button:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.verification-message {
  padding: 12px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border: 1px solid var(--eh-border);
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.7;
}

</style>
