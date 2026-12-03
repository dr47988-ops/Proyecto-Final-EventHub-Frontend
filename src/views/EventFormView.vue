<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";
import { createEvent, getEvent, updateEvent } from "../services/eventService";
import { categories } from "../services/categoryService";

const route = useRoute();
const router = useRouter();

const eventId = route.params.id;
const isEditing = computed(() => Boolean(eventId));

const form = reactive({
  title: "",
  description: "",
  category: "music",
  date: "",
  endDate: "",
  city: "",
  address: "",
  imageUrl: "",
  price: 0,
  capacity: 50
});

const error = ref("");
const saving = ref(false);

// Convierte una fecha ISO al formato del input datetime-local
const toInputDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

onMounted(async () => {
  if (!isEditing.value) return;

  try {
    const { event } = await getEvent(eventId);

    Object.assign(form, event, {
      date: toInputDate(event.date),
      endDate: toInputDate(event.endDate)
    });
  } catch (err) {
    error.value = err.message;
  }
});

const save = async () => {
  error.value = "";
  saving.value = true;

  const data = {
    title: form.title,
    description: form.description,
    category: form.category,
    date: new Date(form.date).toISOString(),
    endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
    city: form.city,
    address: form.address,
    imageUrl: form.imageUrl,
    price: Number(form.price),
    capacity: Number(form.capacity)
  };

  try {
    const result = isEditing.value
      ? await updateEvent(eventId, data)
      : await createEvent(data);

    router.push(`/events/${result.event._id}`);
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <main class="eh-page">
    <AppHeader />

    <div class="eh-container form-container">
      <h1 class="eh-title">{{ isEditing ? "Editar evento" : "Nuevo evento" }}</h1>
      <p class="eh-subtitle" v-if="!isEditing">
        El evento se crea como borrador. Podrás publicarlo desde su detalle.
      </p>

      <form class="eh-panel" @submit.prevent="save">
        <p v-if="error" class="eh-error" role="alert">{{ error }}</p>

        <div class="eh-field">
          <label for="title">Título</label>
          <input id="title" v-model="form.title" type="text" maxlength="120" required />
        </div>

        <div class="eh-field">
          <label for="description">Descripción</label>
          <textarea id="description" v-model="form.description" maxlength="2000" required></textarea>
        </div>

        <div class="eh-grid-2">
          <div class="eh-field">
            <label for="category">Categoría</label>
            <select id="category" v-model="form.category">
              <option v-for="(name, key) in categories" :key="key" :value="key">{{ name }}</option>
            </select>
          </div>

          <div class="eh-field">
            <label for="imageUrl">URL de la imagen (opcional)</label>
            <input id="imageUrl" v-model="form.imageUrl" type="url" placeholder="https://..." />
          </div>

          <div class="eh-field">
            <label for="date">Fecha y hora de inicio</label>
            <input id="date" v-model="form.date" type="datetime-local" required />
          </div>

          <div class="eh-field">
            <label for="endDate">Fecha y hora de fin (opcional)</label>
            <input id="endDate" v-model="form.endDate" type="datetime-local" />
          </div>

          <div class="eh-field">
            <label for="city">Ciudad</label>
            <input id="city" v-model="form.city" type="text" required />
          </div>

          <div class="eh-field">
            <label for="address">Dirección</label>
            <input id="address" v-model="form.address" type="text" required />
          </div>

          <div class="eh-field">
            <label for="price">Precio (₡, 0 si es gratis)</label>
            <input id="price" v-model="form.price" type="number" min="0" required />
          </div>

          <div class="eh-field">
            <label for="capacity">Capacidad</label>
            <input id="capacity" v-model="form.capacity" type="number" min="1" required />
          </div>
        </div>

        <button class="eh-btn" type="submit" :disabled="saving">
          {{ saving ? "Guardando..." : "Guardar evento" }}
        </button>
      </form>
    </div>
  </main>
</template>

<style scoped>
.form-container { max-width: 820px; }
</style>
