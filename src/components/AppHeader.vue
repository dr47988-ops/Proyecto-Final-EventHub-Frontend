
<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { authState, logoutSession } from "../services/authService";
import { ensureSession } from "../services/api";
import { loadCategories } from "../services/categoryService";
import { theme, setTheme } from "../services/themeService";

const router = useRouter();

const menuOpen = ref(false);
const profileOpen = ref(false);

const user = computed(() => authState.user);

const isOrganizer = computed(() =>
  ["organizer", "admin"].includes(user.value?.role)
);

const roles = {
  admin: "Administrador",
  organizer: "Organizador",
  attendee: "Asistente"
};

const roleName = computed(() =>
  roles[user.value?.role] || "Usuario"
);

const initials = computed(() => {
  return (user.value?.name || "Usuario")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("");
});

onMounted(() => {
  ensureSession();
  loadCategories().catch(() => {});
});

const logout = async () => {
  profileOpen.value = false;
  await logoutSession();
  router.replace("/login");
};
</script>

<template>
  <header class="eh-header">

    <div class="eh-header-content">

      <!-- LOGOTIPO -->

      <router-link to="/events" class="eh-logo">

        <span class="logo-icon">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="3"/>
            <path d="M16 3v4M8 3v4M3 10h18"/>
            <path d="m9 15 2 2 4-4"/>
          </svg>
        </span>

        <span>Event<span class="logo-accent">Hub</span></span>

      </router-link>

      <!-- MENÚ RESPONSIVE -->

      <button
        class="mobile-toggle"
        type="button"
        aria-label="Abrir menú de navegación"
        :aria-expanded="menuOpen"
        aria-controls="main-navigation"
        @click="menuOpen = !menuOpen"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path v-if="!menuOpen" d="M4 6h16M4 12h16M4 18h16"/>
          <path v-else d="m6 6 12 12M18 6 6 18"/>
        </svg>
      </button>

      <!-- NAVEGACIÓN PRINCIPAL -->

      <nav
        id="main-navigation"
        class="eh-nav"
        :class="{ open: menuOpen }"
        aria-label="Navegación principal"
        @click="menuOpen = false"
      >

        <router-link to="/events">
          Eventos
        </router-link>

        <router-link
          v-if="isOrganizer"
          to="/organizer"
        >
          Organizador
        </router-link>

        <router-link
          v-if="user"
          to="/reservations"
        >
          Mis reservas
        </router-link>

        <router-link
          v-if="isOrganizer"
          to="/tickets/verify"
        >
          Verificar entrada
        </router-link>

        <router-link
          v-if="user?.role === 'admin'"
          to="/admin"
        >
          Administración
        </router-link>

      </nav>

      <!-- CONTROLES DEL ENCABEZADO -->

      <div class="header-actions">

        <!-- MODO CLARO Y OSCURO -->

        <div
          class="theme-switch"
          role="group"
          aria-label="Tema de apariencia"
        >

          <button
            type="button"
            :class="{ selected: theme === 'light' }"
            :aria-pressed="theme === 'light'"
            aria-label="Modo claro"
            title="Modo claro"
            @click="setTheme('light')"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>
              <path d="m4.9 4.9 1.4 1.4m11.4 11.4 1.4 1.4"/>
              <path d="m19.1 4.9-1.4 1.4M6.3 17.7l-1.4 1.4"/>
            </svg>

            <span>Claro</span>
          </button>

          <button
            type="button"
            :class="{ selected: theme === 'dark' }"
            :aria-pressed="theme === 'dark'"
            aria-label="Modo oscuro"
            title="Modo oscuro"
            @click="setTheme('dark')"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1
                9 9 0 1 0 20.9 13.35Z"/>
            </svg>

            <span>Oscuro</span>
          </button>

        </div>

        <!-- PERFIL -->

        <div
          v-if="user"
          class="profile"
          @keydown.esc="profileOpen = false"
          @focusout="
            !$event.currentTarget.contains($event.relatedTarget)
              && (profileOpen = false)
          "
        >

          <button
            class="profile-button"
            type="button"
            :aria-expanded="profileOpen"
            aria-controls="profile-menu"
            @click="profileOpen = !profileOpen"
          >

            <span class="avatar">
              {{ initials }}
            </span>

            <span class="profile-info">

              <strong :title="user.name">
                {{ user.name }}
              </strong>

              <small>{{ roleName }}</small>

            </span>

            <svg
              class="profile-chevron"
              :class="{ rotated: profileOpen }"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6"/>
            </svg>

          </button>

          <!-- MENÚ DESPLEGABLE -->

          <div
            v-if="profileOpen"
            id="profile-menu"
            class="profile-dropdown"
          >

            <div class="dropdown-heading">

              <span class="avatar large">
                {{ initials }}
              </span>

              <div class="dropdown-user">
                <strong>{{ user.name }}</strong>
                <small>{{ user.email }}</small>
                <span class="role-badge">
                  {{ roleName }}
                </span>
              </div>

            </div>

            <div class="dropdown-divider"></div>

            <router-link
              to="/dashboard"
              class="dropdown-item"
              @click="profileOpen = false"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4"/>
                <path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/>
              </svg>

              Mi cuenta
            </router-link>

            <div class="dropdown-divider"></div>

            <button
              class="dropdown-item logout-button"
              type="button"
              @click="logout"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M10 17l5-5-5-5M15 12H3"/>
                <path d="M15 3h4a2 2 0 0 1 2 2v14
                  a2 2 0 0 1-2 2h-4"/>
              </svg>

              Cerrar sesión
            </button>

          </div>

        </div>

        <router-link
          v-else
          to="/login"
          class="eh-btn eh-btn-small"
        >
          Iniciar sesión
        </router-link>

      </div>

    </div>

  </header>
</template>

<style scoped>

/* =====================================
   ENCABEZADO PRINCIPAL
===================================== */

.eh-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--eh-surface);
  color: var(--eh-text);
  border-bottom: 1px solid var(--eh-border);
  padding: 12px 28px;
}

.eh-header-content {
  max-width: 1600px;
  min-height: 48px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 26px;
}

/* =====================================
   LOGOTIPO
===================================== */

.eh-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--eh-heading);
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -0.8px;
  white-space: nowrap;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 39px;
  height: 39px;
  border-radius: 11px;
  background: var(--eh-primary);
  color: #ffffff;
}

.logo-accent {
  color: var(--eh-primary-text);
}

/* =====================================
   NAVEGACIÓN
===================================== */

.eh-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 4px;
}

.eh-nav a {
  color: var(--eh-muted);
  font-size: 13px;
  font-weight: 600;
  padding: 11px 12px;
  border-radius: 8px;
  white-space: nowrap;
  transition: background-color 0.2s ease,
              color 0.2s ease;
}

.eh-nav a:hover {
  color: var(--eh-primary-text);
  background: var(--eh-hover);
}

.eh-nav a.router-link-active {
  color: var(--eh-primary-text);
  background: var(--eh-primary-soft);
}

/* =====================================
   CONTROLES
===================================== */

.header-actions {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-left: auto;
}

/* =====================================
   SELECTOR DE TEMA
===================================== */

.theme-switch {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 30px;
}

.theme-switch button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 11px;
  border: 0;
  border-radius: 24px;
  background: transparent;
  color: var(--eh-muted);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.theme-switch button.selected {
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  box-shadow: var(--eh-shadow);
}

.theme-switch button:hover {
  color: var(--eh-primary-text);
}

/* =====================================
   PERFIL
===================================== */

.profile {
  position: relative;
  padding-left: 18px;
  border-left: 1px solid var(--eh-border);
}

.profile-button {
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  color: var(--eh-text);
  padding: 4px;
  border-radius: 10px;
}

.profile-button:hover {
  background: var(--eh-hover);
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 39px;
  height: 39px;
  border-radius: 50%;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  font-size: 14px;
  font-weight: 700;
}

.profile-info {
  display: flex;
  flex-direction: column;
  text-align: left;
  gap: 3px;
  max-width: 150px;
  min-width: 0;
}

.profile-info strong {
  font-size: 12px;
  color: var(--eh-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-info small {
  color: var(--eh-muted);
  font-size: 11px;
}

.profile-chevron {
  color: var(--eh-muted);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.profile-chevron.rotated {
  transform: rotate(180deg);
}

/* =====================================
   MENÚ DESPLEGABLE DEL PERFIL
===================================== */

.profile-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 15px);
  width: 290px;
  max-width: calc(100vw - 24px);
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 15px;
  padding: 8px;
  box-shadow: var(--eh-shadow-lg);
  z-index: 110;
}

.dropdown-heading {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 10px;
}

.avatar.large {
  width: 45px;
  height: 45px;
  font-size: 17px;
}

.dropdown-user {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.dropdown-user strong {
  color: var(--eh-heading);
  font-size: 14px;
  overflow-wrap: anywhere;
}

.dropdown-user small {
  color: var(--eh-muted);
  font-size: 11px;
  overflow-wrap: anywhere;
}

.role-badge {
  align-self: flex-start;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  padding: 4px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
}

.dropdown-divider {
  height: 1px;
  background: var(--eh-border);
  margin: 5px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 12px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
}

.dropdown-item:hover {
  background: var(--eh-hover);
  color: var(--eh-primary-text);
}

.logout-button {
  color: var(--eh-danger-text);
}

.logout-button:hover {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

/* =====================================
   MENÚ PARA PANTALLAS PEQUEÑAS
===================================== */

.mobile-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-border);
  border-radius: 9px;
}

/* =====================================
   RESPONSIVE
===================================== */

@media (max-width: 1350px) {

  .eh-header-content {
    gap: 15px;
  }

  .eh-nav a {
    padding: 10px 8px;
    font-size: 12px;
  }

  .header-actions {
    gap: 12px;
  }

  .theme-switch button span {
    display: none;
  }

  .profile-info {
    max-width: 110px;
  }

}

@media (max-width: 1100px) {

  .eh-header-content {
    flex-wrap: wrap;
  }

  .mobile-toggle {
    display: flex;
    margin-left: auto;
  }

  .header-actions {
    margin-left: 0;
  }

  .eh-nav {
    display: none;
    flex-basis: 100%;
    order: 4;
    flex-direction: column;
    align-items: stretch;
    padding-top: 12px;
    border-top: 1px solid var(--eh-border);
  }

  .eh-nav.open {
    display: flex;
  }

  .eh-nav a {
    font-size: 14px;
    padding: 12px;
  }

}

@media (max-width: 600px) {

  .eh-header {
    padding: 10px 14px;
  }

  .eh-header-content {
    gap: 8px;
  }

  .eh-logo {
    font-size: 19px;
    gap: 7px;
  }

  .logo-icon {
    width: 32px;
    height: 32px;
    border-radius: 9px;
  }

  .logo-icon svg {
    width: 19px;
    height: 19px;
  }

  .header-actions {
    gap: 8px;
  }

  .theme-switch button {
    padding: 7px;
  }

  .profile {
    padding-left: 8px;
  }

  .profile-info {
    display: none;
  }

  .avatar {
    width: 32px;
    height: 32px;
    font-size: 12px;
  }

  .profile-chevron {
    display: none;
  }

  .mobile-toggle {
    width: 32px;
    height: 32px;
  }

}

@media (prefers-reduced-motion: reduce) {
  .eh-nav a,
  .profile-chevron {
    transition: none;
  }
}

</style>
