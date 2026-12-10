
<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import { authState, logoutSession } from "../services/authService";

const router = useRouter();
const cerrandoSesion = ref(false);
const errorLogout = ref("");

const usuario = computed(() => authState.user);

const nombreRol = computed(() => {
  const roles = {
    attendee: "Asistente",
    organizer: "Organizador",
    admin: "Administrador"
  };

  return roles[usuario.value?.role] || "Usuario";
});

const iniciales = computed(() => {
  const nombre = usuario.value?.name || "Usuario";

  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palabra => palabra.charAt(0))
    .join("")
    .toUpperCase() || "U";
});

const icons = {
  user: "M20 21v-2a7 7 0 0 0-7-7h-2a7 7 0 0 0-7 7v2 M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z M9 12l2 2 4-4",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  arrow: "M9 18l6-6-6-6",
  logout: "M10 17l5-5-5-5 M15 12H3 M15 3h6v18h-6",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M8 12l3 3 5-6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2"
};

const accesos = computed(() => {
  const items = [
    {
      title: "Explorar eventos",
      description: "Descubre los próximos eventos.",
      route: "/events",
      icon: "calendar"
    },
    {
      title: "Mis reservas",
      description: "Consulta tus reservas y entradas digitales.",
      route: "/reservations",
      icon: "ticket"
    }
  ];

  if (
    usuario.value?.role === "organizer" ||
    usuario.value?.role === "admin"
  ) {
    items.push({
      title: "Panel del organizador",
      description: "Gestiona tus eventos y estadísticas.",
      route: "/organizer",
      icon: "dashboard"
    });
  }

  if (usuario.value?.role === "admin") {
    items.push({
      title: "Administración",
      description: "Gestiona los recursos de la plataforma.",
      route: "/admin",
      icon: "shield"
    });
  }

  return items;
});

const cerrarSesion = async () => {
  if (cerrandoSesion.value) return;

  cerrandoSesion.value = true;
  errorLogout.value = "";

  try {
    const resultado = await logoutSession();

    if (resultado) {
      await router.replace("/login");
    } else {
      errorLogout.value =
        "No se pudo cerrar la sesión. Inténtalo nuevamente.";
    }
  } catch (error) {
    errorLogout.value =
      "Ocurrió un error al cerrar la sesión.";
  } finally {
    cerrandoSesion.value = false;
  }
};
</script>

<template>
  <main class="eh-page account-page">

    <AppHeader />

    <div class="eh-container account-container">

      <!-- NAVEGACIÓN -->

      <nav class="breadcrumb" aria-label="Navegación">
        <router-link to="/events">EventHub</router-link>
        <span>/</span>
        <span>Mi cuenta</span>
      </nav>

      <!-- BANNER PRINCIPAL -->

      <section class="welcome-banner">

        <div>
          <span class="welcome-label">
            MI ESPACIO PERSONAL
          </span>

          <h1>Mi cuenta</h1>

          <p>
            Consulta tu perfil y administra tu
            experiencia en EventHub.
          </p>
        </div>

        <div class="banner-illustration">
          <svg viewBox="0 0 160 130" fill="none"
            aria-hidden="true">

            <circle cx="80" cy="65" r="59"
              fill="currentColor" opacity=".06"/>

            <rect x="25" y="23" width="110"
              height="85" rx="12"
              fill="var(--eh-surface)"
              stroke="currentColor" stroke-width="1.5"/>

            <circle cx="55" cy="53" r="12"
              fill="currentColor" opacity=".18"/>

            <circle cx="55" cy="49" r="7"
              fill="currentColor" opacity=".7"/>

            <path d="M40 75a15 15 0 0 1 30 0"
              fill="currentColor" opacity=".7"/>

            <path d="M83 44h35 M83 55h25 M83 66h30 M42 89h75"
              stroke="currentColor" stroke-width="3"
              stroke-linecap="round" opacity=".45"/>

            <circle cx="128" cy="101" r="17"
              fill="var(--eh-primary)"/>

            <path d="m120 101 6 6 10-12"
              stroke="white" stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"/>
          </svg>
        </div>

      </section>

      <!-- PERFIL -->

      <section class="eh-panel profile-card">

        <div class="profile-avatar">
          {{ iniciales }}
        </div>

        <div class="profile-info">

          <h2>{{ usuario?.name || "Usuario" }}</h2>

          <p>{{ usuario?.email || "Correo no disponible" }}</p>

          <span class="role-badge">
            {{ nombreRol }}
          </span>

        </div>

        <div v-if="usuario" class="profile-status"
          :class="usuario.isEmailVerified ? 'verified' : 'pending'">

          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="1.7"
            stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true">

            <path :d="usuario.isEmailVerified
              ? icons.shield : icons.clock"/>
          </svg>

          <span>
            {{ usuario.isEmailVerified
              ? "Correo verificado"
              : "Verificación pendiente" }}
          </span>

        </div>

      </section>

      <!-- INFORMACIÓN PERSONAL Y SEGURIDAD -->

      <section class="information-grid">

        <article class="eh-panel information-card">

          <div class="card-heading">

            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.user"/>
              </svg>
            </div>

            <div>
              <h2>Información personal</h2>
              <p>Datos asociados a tu perfil.</p>
            </div>

          </div>

          <div class="information-row">
            <span>Nombre completo</span>
            <strong>
              {{ usuario?.name || "No disponible" }}
            </strong>
          </div>

          <div class="information-row">
            <span>Correo electrónico</span>
            <strong>
              {{ usuario?.email || "No disponible" }}
            </strong>
          </div>

        </article>

        <article class="eh-panel information-card">

          <div class="card-heading">

            <div class="card-icon">
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.shield"/>
              </svg>
            </div>

            <div>
              <h2>Seguridad y acceso</h2>
              <p>Información de autenticación.</p>
            </div>

          </div>

          <div class="information-row">
            <span>Rol de usuario</span>
            <strong>{{ nombreRol }}</strong>
          </div>

          <div class="information-row">

            <span>Estado del correo</span>

            <strong v-if="usuario"
              class="email-status"
              :class="usuario.isEmailVerified
                ? 'verified' : 'pending'">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">

                <path :d="usuario.isEmailVerified
                  ? icons.check : icons.clock"/>
              </svg>

              {{ usuario.isEmailVerified
                ? "Verificado"
                : "Pendiente de verificación" }}

            </strong>

            <strong v-else>No disponible</strong>

          </div>

        </article>

      </section>

      <!-- ACCESOS RÁPIDOS -->

      <section class="quick-section">

        <div class="section-heading">
          <h2>Accesos rápidos</h2>
          <p>
            Accede fácilmente a las funciones
            disponibles para tu cuenta.
          </p>
        </div>

        <div class="quick-grid">

          <router-link
            v-for="item in accesos"
            :key="item.route"
            :to="item.route"
            class="quick-card">

            <div class="quick-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons[item.icon]"/>
              </svg>

            </div>

            <div class="quick-content">
              <h3>{{ item.title }}</h3>
              <p>{{ item.description }}</p>
            </div>

            <svg class="quick-arrow"
              viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true">
              <path :d="icons.arrow"/>
            </svg>

          </router-link>

        </div>

      </section>

      <!-- SESIÓN -->

      <section class="session-section">

        <div class="section-heading">
          <h2>Sesión de usuario</h2>
          <p>Administra tu sesión actual.</p>
        </div>

        <p v-if="errorLogout"
          class="eh-error logout-error"
          role="alert">
          {{ errorLogout }}
        </p>

        <article class="eh-panel session-card">

          <div class="session-info">

            <div class="session-icon">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.logout"/>
              </svg>

            </div>

            <div>
              <h3>Cerrar sesión</h3>
              <p>
                Finaliza tu sesión actual de forma segura.
              </p>
            </div>

          </div>

          <button
            class="eh-btn eh-btn-danger logout-button"
            type="button"
            :disabled="cerrandoSesion"
            @click="cerrarSesion">

            {{ cerrandoSesion
              ? "Cerrando sesión..."
              : "Cerrar sesión" }}

          </button>

        </article>

      </section>

      <footer class="account-footer">
        EventHub · Tu espacio personal
      </footer>

    </div>

  </main>
</template>

<style scoped>

/* PÁGINA */

.account-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.account-container {
  max-width: 1150px;
  padding: 28px 28px 40px;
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
  padding: 28px 30px;
  margin-bottom: 24px;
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
  font-size: clamp(27px, 4vw, 35px);
  letter-spacing: -.8px;
}

.welcome-banner p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

.banner-illustration {
  width: 145px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.banner-illustration svg {
  display: block;
  width: 100%;
}

/* PERFIL */

.profile-card {
  display: flex;
  align-items: center;
  gap: 23px;
  padding: 28px;
  margin-bottom: 24px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 14px;
  box-shadow: var(--eh-shadow);
}

.profile-avatar {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border: 3px solid var(--eh-banner-border);
  border-radius: 50%;
  font-size: 30px;
  font-weight: 750;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-info h2 {
  margin-bottom: 7px;
  color: var(--eh-heading);
  font-size: 23px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.profile-info p {
  margin-bottom: 11px;
  color: var(--eh-muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.role-badge {
  display: inline-flex;
  padding: 6px 12px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
}

.profile-status {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 650;
}

.profile-status svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.profile-status.verified {
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
}

.profile-status.pending {
  background: var(--eh-warning-bg);
  color: var(--eh-warning-text);
}

/* INFORMACIÓN PERSONAL */

.information-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  margin-bottom: 32px;
}

.information-card {
  min-width: 0;
  padding: 24px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 13px;
  box-shadow: var(--eh-shadow);
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--eh-border);
}

.card-icon {
  display: grid;
  place-items: center;
  width: 45px;
  height: 45px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 11px;
}

.card-icon svg {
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
  line-height: 1.5;
}

.information-row {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 18px 0;
  border-bottom: 1px solid var(--eh-border);
}

.information-row:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.information-row > span {
  color: var(--eh-muted);
  font-size: 12px;
}

.information-row strong {
  color: var(--eh-text);
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.email-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.email-status svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

.email-status.verified {
  color: var(--eh-success-text);
}

.email-status.pending {
  color: var(--eh-warning-text);
}

/* ENCABEZADOS DE SECCIONES */

.section-heading {
  margin-bottom: 17px;
}

.section-heading h2 {
  color: var(--eh-heading);
  font-size: 20px;
  letter-spacing: -.3px;
}

.section-heading p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* ACCESOS RÁPIDOS */

.quick-section {
  margin-bottom: 32px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  padding: 20px;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  box-shadow: var(--eh-shadow);
  transition:
    border-color .2s,
    transform .2s,
    box-shadow .2s;
}

.quick-card:hover {
  transform: translateY(-3px);
  border-color: var(--eh-primary);
  box-shadow: var(--eh-shadow-lg);
}

.quick-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 10px;
}

.quick-icon svg {
  width: 23px;
  height: 23px;
}

.quick-content {
  flex: 1;
  min-width: 0;
}

.quick-content h3 {
  color: var(--eh-heading);
  font-size: 14px;
  line-height: 1.5;
}

.quick-content p {
  margin-top: 5px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

.quick-arrow {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  color: var(--eh-muted);
}

.quick-card:hover .quick-arrow {
  color: var(--eh-primary-text);
}

/* CERRAR SESIÓN */

.session-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  box-shadow: var(--eh-shadow);
}

.session-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.session-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
  border-radius: 10px;
}

.session-icon svg {
  width: 23px;
  height: 23px;
}

.session-info h3 {
  color: var(--eh-heading);
  font-size: 15px;
}

.session-info p {
  margin-top: 6px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

.logout-button {
  flex-shrink: 0;
  font-size: 12px;
}

.logout-error {
  margin-bottom: 16px;
}

/* PIE DE PÁGINA */

.account-footer {
  padding-top: 30px;
  color: var(--eh-muted);
  font-size: 11px;
  text-align: center;
}

/* RESPONSIVE */

@media (max-width: 800px) {

  .account-container {
    padding: 22px 20px 35px;
  }

  .profile-card {
    flex-wrap: wrap;
    padding: 23px;
  }

  .profile-status {
    margin-left: 0;
  }

  .information-grid {
    gap: 16px;
  }

  .information-card {
    padding: 20px;
  }

}

@media (max-width: 650px) {

  .information-grid,
  .quick-grid {
    grid-template-columns: 1fr;
  }

  .welcome-banner {
    padding: 23px;
  }

  .banner-illustration {
    width: 100px;
  }

  .profile-avatar {
    width: 65px;
    height: 65px;
    font-size: 24px;
  }

  .profile-info h2 {
    font-size: 19px;
  }

  .profile-card {
    gap: 16px;
  }

  .session-card {
    flex-direction: column;
    align-items: stretch;
  }

  .logout-button {
    width: 100%;
  }

}

@media (max-width: 420px) {

  .account-container {
    padding: 18px 14px 30px;
  }

  .banner-illustration {
    display: none;
  }

  .profile-card {
    padding: 18px;
  }

  .profile-avatar {
    width: 55px;
    height: 55px;
    font-size: 20px;
  }

  .profile-info h2 {
    font-size: 17px;
  }

  .quick-card {
    padding: 16px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .quick-card {
    transition: none;
  }

  .quick-card:hover {
    transform: none;
  }

}

</style>
