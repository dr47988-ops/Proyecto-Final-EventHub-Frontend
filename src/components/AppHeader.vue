<script setup>
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { authState, logoutSession } from "../services/authService";
import { ensureSession } from "../services/api";
import { loadCategories } from "../services/categoryService";

const router = useRouter();

const user = computed(() => authState.user);
const isOrganizer = computed(() =>
  ["organizer", "admin"].includes(user.value?.role)
);

onMounted(() => {
  ensureSession();
  loadCategories().catch(() => {});
});

const logout = async () => {
  await logoutSession();
  router.replace("/login");
};
</script>

<template>
  <header class="eh-header">
    <div class="eh-header-content">
      <router-link to="/events" class="eh-logo">✦ EventHub</router-link>

      <nav class="eh-nav">
        <router-link to="/events">Eventos</router-link>
        <router-link v-if="isOrganizer" to="/organizer">Panel del organizador</router-link>
        <router-link v-if="user" to="/reservations">Mis reservas</router-link>
        <router-link v-if="isOrganizer" to="/tickets/verify">Verificar entrada</router-link>
        <router-link v-if="user?.role === 'admin'" to="/admin">Administración</router-link>
        <router-link v-if="user" to="/dashboard">Mi cuenta</router-link>
      </nav>

      <div class="eh-session">
        <template v-if="user">
          <span>{{ user.name }}</span>
          <button class="eh-btn eh-btn-light eh-btn-small" @click="logout">
            Cerrar sesión
          </button>
        </template>
        <router-link v-else to="/login" class="eh-btn eh-btn-light eh-btn-small">
          Iniciar sesión
        </router-link>
      </div>
    </div>
  </header>
</template>

<style scoped>
.eh-header {
  background: linear-gradient(110deg, #0f172a, #1e3a8a);
  color: #fff;
  padding: 16px 24px;
}

.eh-header-content {
  max-width: 1150px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.eh-logo {
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

.eh-nav {
  display: flex;
  gap: 12px 18px;
  flex: 1;
  flex-wrap: wrap;
}

.eh-nav a {
  color: #cbd5e1;
  font-weight: 600;
}

.eh-nav a.router-link-active {
  color: #fff;
}

.eh-session {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
