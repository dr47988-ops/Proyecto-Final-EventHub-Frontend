
<script setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref
} from "vue";

import { useRoute, useRouter } from "vue-router";
import AppHeader from "../components/AppHeader.vue";

import {
  createEvent,
  getEvent,
  updateEvent
} from "../services/eventService";

import { categories } from "../services/categoryService";

import {
  uploadEventImage,
  validateImage
} from "../services/uploadService";

import {
  formatDate,
  formatPrice
} from "../utils/format";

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
const loading = ref(isEditing.value);
const loadFailed = ref(false);
const uploading = ref(false);

const imageFile = ref(null);
const imagePreview = ref("");
const removeImage = ref(false);
const fileInput = ref(null);

const icons = {
  document: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8",
  calendar: "M3 5h18v16H3z M16 3v4 M8 3v4 M3 10h18",
  location: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  ticket: "M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M13 5v3 M13 11v2 M13 16v3",
  image: "M3 3h18v18H3z M8 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M3 18l6-6 4 4 3-3 5 5",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5",
  users: "M16 21v-2a6 6 0 0 0-6-6H8a6 6 0 0 0-6 6v2 M13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M22 21v-2a6 6 0 0 0-4-5.7 M17 2a4 4 0 0 1 0 8",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1",
  save: "M3 3h15l3 3v15H3z M7 3v6h10V3 M7 21V13h10v8",
  close: "M6 6l12 12 M18 6L6 18",
  back: "M19 12H5 M12 19l-7-7 7-7",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0"
};

const categoryName = computed(() =>
  categories[form.category] ||
  form.category ||
  "Categoría"
);

const previewDate = computed(() => {
  if (!form.date) return "Fecha por definir";

  const date = new Date(form.date);

  return Number.isNaN(date.getTime())
    ? "Fecha por definir"
    : formatDate(date.toISOString());
});

const previewPrice = computed(() =>
  Number(form.price) === 0
    ? "Gratis"
    : formatPrice(Number(form.price))
);

const invalidEndDate = computed(() =>
  Boolean(
    form.date &&
    form.endDate &&
    new Date(form.endDate) <= new Date(form.date)
  )
);

const imageSize = computed(() =>
  imageFile.value
    ? (imageFile.value.size / 1024 / 1024).toFixed(2)
    : ""
);

// LIBERAR VISTA PREVIA

const releasePreview = () => {
  if (imagePreview.value.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview.value);
  }
};

// SELECCIONAR IMAGEN

const selectImage = (e) => {
  if (saving.value) return;

  const file = e.target.files?.[0];

  if (!file) return;

  const problem = validateImage(file);

  if (problem) {
    error.value = problem;
    e.target.value = "";
    return;
  }

  error.value = "";

  releasePreview();

  imageFile.value = file;
  imagePreview.value = URL.createObjectURL(file);
  removeImage.value = false;
};

// QUITAR IMAGEN

const clearImage = () => {
  if (saving.value) return;

  releasePreview();

  imageFile.value = null;
  imagePreview.value = "";
  removeImage.value = true;

  if (fileInput.value) {
    fileInput.value.value = "";
  }
};

onBeforeUnmount(releasePreview);

// CONVERTIR FECHAS

const toInputDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Date(
    date.getTime() -
    date.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);
};

// CARGAR EVENTO PARA EDITAR

const loadEvent = async () => {
  if (!isEditing.value) return;

  loading.value = true;
  loadFailed.value = false;
  error.value = "";

  try {
    const { event } = await getEvent(eventId);

    Object.assign(form, event, {
      date: toInputDate(event.date),
      endDate: toInputDate(event.endDate)
    });

    releasePreview();

    imagePreview.value = event.imageUrl || "";

  } catch (err) {
    error.value = err.message;
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
};

onMounted(loadEvent);

// VALIDAR FORMULARIO

const validateForm = () => {
  if (!form.title.trim()) {
    return "Ingresa el título del evento.";
  }

  if (form.title.length > 120) {
    return "El título no puede superar 120 caracteres.";
  }

  if (!form.description.trim()) {
    return "Ingresa la descripción del evento.";
  }

  if (form.description.length > 2000) {
    return "La descripción no puede superar 2000 caracteres.";
  }

  if (!form.category) {
    return "Selecciona una categoría.";
  }

  if (
    !form.date ||
    Number.isNaN(new Date(form.date).getTime())
  ) {
    return "Selecciona una fecha de inicio válida.";
  }

  if (
    form.endDate &&
    Number.isNaN(new Date(form.endDate).getTime())
  ) {
    return "Selecciona una fecha de finalización válida.";
  }

  if (invalidEndDate.value) {
    return "La fecha de finalización debe ser posterior a la fecha de inicio.";
  }

  if (!form.city.trim()) {
    return "Ingresa la ciudad del evento.";
  }

  if (!form.address.trim()) {
    return "Ingresa la dirección del evento.";
  }

  if (
    form.price === "" ||
    !Number.isFinite(Number(form.price)) ||
    Number(form.price) < 0
  ) {
    return "El precio debe ser mayor o igual a cero.";
  }

  if (
    !Number.isInteger(Number(form.capacity)) ||
    Number(form.capacity) < 1
  ) {
    return "La capacidad debe ser un número entero mayor a cero.";
  }

  return "";
};

// GUARDAR EVENTO

const save = async () => {
  if (
    saving.value ||
    loading.value ||
    loadFailed.value
  ) return;

  error.value = validateForm();

  if (error.value) return;

  saving.value = true;

  try {
    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      date: new Date(form.date).toISOString(),
      endDate: form.endDate
        ? new Date(form.endDate).toISOString()
        : null,
      city: form.city.trim(),
      address: form.address.trim(),
      price: Number(form.price),
      capacity: Number(form.capacity)
    };

    // Mantener la integración original con AWS S3.

    if (imageFile.value) {
      uploading.value = true;

      data.imageKey = await uploadEventImage(
        imageFile.value
      );

      uploading.value = false;

    } else if (removeImage.value) {
      data.imageKey = "";
      data.imageUrl = "";
    }

    const result = isEditing.value
      ? await updateEvent(eventId, data)
      : await createEvent(data);

    await router.push(
      `/events/${result.event._id}`
    );

  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
    uploading.value = false;
  }
};
</script>

<template>
  <main class="eh-page event-form-page">

    <AppHeader />

    <div class="eh-container form-container">

      <!-- NAVEGACIÓN -->

      <nav class="breadcrumb" aria-label="Navegación">

        <router-link to="/organizer">
          Organizador
        </router-link>

        <span>/</span>

        <span>
          {{ isEditing ? "Editar evento" : "Nuevo evento" }}
        </span>

      </nav>

      <!-- ENCABEZADO -->

      <section class="welcome-banner">

        <div>

          <span class="welcome-label">
            GESTIÓN DE EVENTOS
          </span>

          <h1>
            {{ isEditing
              ? "Editar evento"
              : "Crear nuevo evento" }}
          </h1>

          <p>
            {{ isEditing
              ? "Actualiza la información y los detalles de tu evento."
              : "Completa la información para crear una nueva experiencia." }}
          </p>

        </div>

        <div class="banner-icon">

          <svg viewBox="0 0 100 100" fill="none"
            aria-hidden="true">

            <circle cx="50" cy="50" r="46"
              fill="currentColor" opacity=".07"/>

            <rect x="19" y="22" width="62" height="62"
              rx="9" fill="var(--eh-surface)"
              stroke="currentColor" stroke-width="1.5"/>

            <path d="M19 39h62 M34 16v13 M66 16v13"
              stroke="currentColor" stroke-width="3"
              stroke-linecap="round"/>

            <rect x="29" y="49" width="12" height="10"
              rx="2" fill="currentColor" opacity=".3"/>

            <rect x="45" y="49" width="12" height="10"
              rx="2" fill="currentColor" opacity=".3"/>

            <rect x="29" y="65" width="12" height="10"
              rx="2" fill="currentColor" opacity=".3"/>

            <circle cx="75" cy="77" r="17"
              fill="var(--eh-primary)"/>

            <path d="M75 69v16 M67 77h16"
              stroke="white" stroke-width="2.5"
              stroke-linecap="round"/>

          </svg>

        </div>

      </section>

      <!-- ERRORES -->

      <p v-if="error"
        class="eh-error feedback"
        role="alert">
        {{ error }}
      </p>

      <!-- CARGANDO -->

      <div v-if="loading"
        class="eh-panel loading-state"
        role="status">

        <span class="spinner"></span>
        Cargando información del evento...

      </div>

      <div v-else-if="loadFailed"
        class="eh-panel loading-state">

        <p>No se pudo cargar el evento.</p>

        <button type="button"
          class="eh-btn"
          @click="loadEvent">
          Reintentar
        </button>

        <router-link to="/organizer"
          class="eh-btn eh-btn-light">
          Volver al panel
        </router-link>

      </div>

      <!-- FORMULARIO -->

      <form v-else @submit.prevent="save">

        <div class="form-layout">

          <div class="main-column">

            <!-- INFORMACIÓN GENERAL -->

            <section class="eh-panel form-section">

              <div class="section-heading">

                <div class="section-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.document"/>
                  </svg>

                </div>

                <div>
                  <h2>Información general</h2>
                  <p>Describe los aspectos principales del evento.</p>
                </div>

              </div>

              <div class="section-fields">

                <div class="eh-field">

                  <label for="title">
                    Título del evento
                    <span class="required">*</span>
                  </label>

                  <input
                    id="title"
                    v-model="form.title"
                    type="text"
                    maxlength="120"
                    placeholder="Ej. Festival de música 2027"
                    :disabled="saving"
                    required
                  />

                  <div class="field-footer">
                    <span>Utiliza un nombre claro y atractivo.</span>
                    <span>{{ form.title.length }}/120</span>
                  </div>

                </div>

                <div class="eh-field">

                  <label for="description">
                    Descripción
                    <span class="required">*</span>
                  </label>

                  <textarea
                    id="description"
                    v-model="form.description"
                    maxlength="2000"
                    rows="6"
                    placeholder="Cuéntales a los asistentes qué pueden esperar de tu evento..."
                    :disabled="saving"
                    required
                  ></textarea>

                  <div class="field-footer">
                    <span>Incluye los detalles más importantes.</span>
                    <span>{{ form.description.length }}/2000</span>
                  </div>

                </div>

                <div class="eh-field">

                  <label for="category">
                    Categoría
                    <span class="required">*</span>
                  </label>

                  <select
                    id="category"
                    v-model="form.category"
                    :disabled="saving"
                    required>

                    <option
                      v-for="(name, key) in categories"
                      :key="key"
                      :value="key">
                      {{ name }}
                    </option>

                  </select>

                </div>

              </div>

            </section>

            <!-- FECHA Y UBICACIÓN -->

            <section class="eh-panel form-section">

              <div class="section-heading">

                <div class="section-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.calendar"/>
                  </svg>

                </div>

                <div>
                  <h2>Fecha y ubicación</h2>
                  <p>Indica cuándo y dónde se realizará.</p>
                </div>

              </div>

              <div class="section-fields">

                <div class="fields-grid">

                  <div class="eh-field">

                    <label for="date">
                      Fecha y hora de inicio
                      <span class="required">*</span>
                    </label>

                    <input
                      id="date"
                      v-model="form.date"
                      type="datetime-local"
                      :disabled="saving"
                      required
                    />

                  </div>

                  <div class="eh-field">

                    <label for="endDate">
                      Fecha y hora de fin
                      <span class="optional">(Opcional)</span>
                    </label>

                    <input
                      id="endDate"
                      v-model="form.endDate"
                      type="datetime-local"
                      :min="form.date || undefined"
                      :disabled="saving"
                      :class="{ 'invalid-field': invalidEndDate }"
                    />

                    <small v-if="invalidEndDate"
                      class="field-error">
                      Debe ser posterior al inicio.
                    </small>

                  </div>

                </div>

                <div class="eh-field">

                  <label for="city">
                    Ciudad
                    <span class="required">*</span>
                  </label>

                  <input
                    id="city"
                    v-model="form.city"
                    type="text"
                    placeholder="Ej. Ciudad Quesada"
                    :disabled="saving"
                    required
                  />

                </div>

                <div class="eh-field">

                  <label for="address">
                    Dirección
                    <span class="required">*</span>
                  </label>

                  <input
                    id="address"
                    v-model="form.address"
                    type="text"
                    placeholder="Nombre del lugar y dirección exacta"
                    :disabled="saving"
                    required
                  />

                </div>

              </div>

            </section>

            <!-- ENTRADAS -->

            <section class="eh-panel form-section">

              <div class="section-heading">

                <div class="section-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.ticket"/>
                  </svg>

                </div>

                <div>
                  <h2>Entradas y capacidad</h2>
                  <p>Define el precio y la cantidad de asistentes.</p>
                </div>

              </div>

              <div class="section-fields">

                <div class="fields-grid">

                  <div class="eh-field">

                    <label for="price">
                      Precio por entrada (₡)
                      <span class="required">*</span>
                    </label>

                    <input
                      id="price"
                      v-model.number="form.price"
                      type="number"
                      min="0"
                      step="1"
                      :disabled="saving"
                      required
                    />

                    <small class="field-hint">
                      Ingresa 0 si el evento es gratuito.
                    </small>

                  </div>

                  <div class="eh-field">

                    <label for="capacity">
                      Capacidad máxima
                      <span class="required">*</span>
                    </label>

                    <input
                      id="capacity"
                      v-model.number="form.capacity"
                      type="number"
                      min="1"
                      step="1"
                      :disabled="saving"
                      required
                    />

                    <small class="field-hint">
                      Número máximo de asistentes.
                    </small>

                  </div>

                </div>

                <div class="capacity-notice">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    aria-hidden="true">
                    <path :d="icons.info"/>
                  </svg>

                  <p>
                    La capacidad determina la cantidad máxima
                    de entradas que podrán reservar los usuarios.
                  </p>

                </div>

              </div>

            </section>

          </div>

          <!-- COLUMNA DERECHA -->

          <aside class="side-column">

            <!-- IMAGEN -->

            <section class="eh-panel form-section">

              <div class="section-heading">

                <div class="section-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.image"/>
                  </svg>

                </div>

                <div>
                  <h2>Imagen del evento</h2>
                  <p>Agrega una portada atractiva.</p>
                </div>

              </div>

              <div class="image-content">

                <input
                  id="image"
                  ref="fileInput"
                  class="file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="saving"
                  @change="selectImage"
                />

                <div v-if="imagePreview"
                  class="image-preview">

                  <img
                    :src="imagePreview"
                    alt="Vista previa de la imagen del evento"
                  />

                  <div class="image-information">

                    <strong>
                      {{ imageFile?.name || "Imagen actual" }}
                    </strong>

                    <small v-if="imageSize">
                      {{ imageSize }} MB
                    </small>

                  </div>

                  <div class="image-actions">

                    <label
                      for="image"
                      class="eh-btn eh-btn-light eh-btn-small"
                      :class="{ 'disabled-label': saving }">
                      Cambiar
                    </label>

                    <button
                      type="button"
                      class="eh-btn eh-btn-danger eh-btn-small"
                      :disabled="saving"
                      @click="clearImage">
                      Quitar
                    </button>

                  </div>

                </div>

                <label v-else
                  for="image"
                  class="upload-area"
                  :class="{ 'disabled-label': saving }">

                  <div class="upload-icon">

                    <svg viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true">
                      <path :d="icons.upload"/>
                    </svg>

                  </div>

                  <strong>Seleccionar imagen</strong>

                  <span>
                    Haz clic para elegir un archivo.
                  </span>

                  <small>
                    JPG, PNG o WEBP · Máximo 5 MB
                  </small>

                </label>

                <p class="image-hint">
                  Recomendamos una imagen horizontal
                  para una mejor presentación.
                </p>

              </div>

            </section>

            <!-- VISTA PREVIA EN TIEMPO REAL -->

            <section class="eh-panel form-section">

              <div class="section-heading">

                <div class="section-icon">

                  <svg viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true">
                    <path :d="icons.eye"/>
                  </svg>

                </div>

                <div>
                  <h2>Vista previa</h2>
                  <p>Así se presentará tu evento.</p>
                </div>

              </div>

              <div class="preview-wrapper">

                <article class="preview-card">

                  <div class="preview-image">

                    <img v-if="imagePreview"
                      :src="imagePreview"
                      alt="Portada del evento"/>

                    <svg v-else
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true">
                      <path :d="icons.image"/>
                    </svg>

                  </div>

                  <div class="preview-body">

                    <span class="preview-category">
                      {{ categoryName }}
                    </span>

                    <h3>
                      {{ form.title || "Título de tu evento" }}
                    </h3>

                    <p class="preview-description">
                      {{ form.description ||
                        "Aquí aparecerá la descripción de tu evento." }}
                    </p>

                    <div class="preview-detail">

                      <svg viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="1.7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true">
                        <path :d="icons.calendar"/>
                      </svg>

                      <span>{{ previewDate }}</span>

                    </div>

                    <div class="preview-detail">

                      <svg viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="1.7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true">
                        <path :d="icons.location"/>
                      </svg>

                      <span>
                        {{ form.city || "Ciudad por definir" }}
                      </span>

                    </div>

                    <div class="preview-detail">

                      <svg viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="1.7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true">
                        <path :d="icons.users"/>
                      </svg>

                      <span>
                        {{ form.capacity || 0 }} personas
                      </span>

                    </div>

                    <div class="preview-price">

                      <span>Precio por entrada</span>

                      <strong>{{ previewPrice }}</strong>

                    </div>

                  </div>

                </article>

              </div>

            </section>

            <!-- INFORMACIÓN DEL BORRADOR -->

            <div v-if="!isEditing"
              class="draft-notice">

              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                aria-hidden="true">
                <path :d="icons.info"/>
              </svg>

              <div>

                <strong>Estado inicial: Borrador</strong>

                <p>
                  El evento se creará como borrador.
                  Podrás publicarlo desde su detalle
                  cuando esté listo.
                </p>

              </div>

            </div>

          </aside>

        </div>

        <!-- ACCIONES FINALES -->

        <div class="eh-panel form-actions">

          <div class="actions-information">

            <strong>
              {{ isEditing
                ? "Guardar modificaciones"
                : "Finalizar creación" }}
            </strong>

            <p>
              Los campos marcados con * son obligatorios.
            </p>

          </div>

          <div class="action-buttons">

            <router-link
              v-if="!saving"
              :to="isEditing
                ? `/events/${eventId}`
                : '/organizer'"
              class="eh-btn eh-btn-light">

              Cancelar

            </router-link>

            <button
              type="submit"
              class="eh-btn save-button"
              :disabled="saving || invalidEndDate">

              <span v-if="saving"
                class="button-spinner">
              </span>

              <svg v-else
                viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">
                <path :d="icons.save"/>
              </svg>

              {{
                uploading
                  ? "Subiendo imagen..."
                  : saving
                    ? "Guardando..."
                    : isEditing
                      ? "Guardar cambios"
                      : "Guardar evento"
              }}

            </button>

          </div>

        </div>

      </form>

    </div>

  </main>
</template>

<style scoped>

/* PÁGINA PRINCIPAL */

.event-form-page {
  min-height: 100vh;
  background: var(--eh-bg);
  color: var(--eh-text);
}

.form-container {
  max-width: 1300px;
  padding: 28px 28px 45px;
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
  font-size: clamp(27px, 4vw, 35px);
  letter-spacing: -.8px;
}

.welcome-banner p {
  color: var(--eh-muted);
  font-size: 14px;
  line-height: 1.7;
}

.banner-icon {
  width: 115px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.banner-icon svg {
  display: block;
  width: 100%;
}

.feedback {
  margin-bottom: 22px;
}

/* DISTRIBUCIÓN DEL FORMULARIO */

.form-layout {
  display: grid;
  grid-template-columns:
    minmax(0, 1.8fr)
    minmax(280px, 1fr);
  align-items: start;
  gap: 24px;
}

.main-column,
.side-column {
  display: grid;
  gap: 22px;
  min-width: 0;
}

/* SECCIONES */

.form-section {
  min-width: 0;
  padding: 0;
  overflow: hidden;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 13px;
  box-shadow: var(--eh-shadow);
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 22px;
  border-bottom: 1px solid var(--eh-border);
}

.section-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 11px;
}

.section-icon svg {
  width: 23px;
  height: 23px;
}

.section-heading h2 {
  color: var(--eh-heading);
  font-size: 17px;
  line-height: 1.4;
}

.section-heading p {
  margin-top: 5px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* CAMPOS */

.section-fields {
  display: grid;
  gap: 22px;
  padding: 24px;
}

.section-fields .eh-field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  margin: 0;
}

.eh-field label {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
}

.required {
  margin-left: 2px;
  color: var(--eh-danger-text);
}

.optional {
  color: var(--eh-muted);
  font-size: 10px;
  font-weight: 400;
}

.eh-field input,
.eh-field textarea,
.eh-field select {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 11px 13px;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 8px;
  font-size: 13px;
  transition: border-color .2s;
}

.eh-field textarea {
  min-height: 150px;
  line-height: 1.7;
  resize: vertical;
}

.eh-field input::placeholder,
.eh-field textarea::placeholder {
  color: var(--eh-muted);
}

.eh-field input:focus,
.eh-field textarea:focus,
.eh-field select:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.eh-field input:disabled,
.eh-field textarea:disabled,
.eh-field select:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.fields-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 17px;
}

.field-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--eh-muted);
  font-size: 11px;
}

.field-hint {
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.6;
}

.eh-field .invalid-field {
  border-color: var(--eh-danger-text);
}

.field-error {
  color: var(--eh-danger-text);
  font-size: 11px;
}

/* AVISO DE CAPACIDAD */

.capacity-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 8px;
}

.capacity-notice svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.capacity-notice p {
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

/* CARGA DE IMAGEN */

.image-content {
  padding: 20px;
}

.file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.file-input:focus-visible ~ .upload-area,
.file-input:focus-visible ~ .image-preview {
  outline: 2px solid var(--eh-primary);
  outline-offset: 3px;
}

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 190px;
  padding: 20px 12px;
  background: var(--eh-surface-secondary);
  border: 2px dashed var(--eh-input-border);
  border-radius: 11px;
  text-align: center;
  cursor: pointer;
  transition:
    background .2s,
    border-color .2s;
}

.upload-area:hover {
  background: var(--eh-primary-soft);
  border-color: var(--eh-primary);
}

.upload-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 13px;
}

.upload-icon svg {
  width: 28px;
  height: 28px;
}

.upload-area strong {
  color: var(--eh-heading);
  font-size: 14px;
}

.upload-area span {
  color: var(--eh-muted);
  font-size: 12px;
}

.upload-area small {
  color: var(--eh-muted);
  font-size: 10px;
}

.image-preview {
  overflow: hidden;
  border: 1px solid var(--eh-border);
  border-radius: 10px;
}

.image-preview > img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.image-information {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
}

.image-information strong {
  color: var(--eh-text);
  font-size: 12px;
  overflow-wrap: anywhere;
}

.image-information small {
  color: var(--eh-muted);
  font-size: 11px;
}

.image-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  padding: 0 14px 14px;
}

.image-actions label {
  cursor: pointer;
}

.disabled-label {
  opacity: .5;
  pointer-events: none;
  cursor: not-allowed;
}

.image-hint {
  margin-top: 13px;
  color: var(--eh-muted);
  font-size: 11px;
  line-height: 1.7;
}

/* VISTA PREVIA */

.preview-wrapper {
  padding: 20px;
}

.preview-card {
  overflow: hidden;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 11px;
}

.preview-image {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  background: linear-gradient(
    135deg,
    var(--eh-primary-soft),
    var(--eh-banner)
  );
  color: var(--eh-primary-text);
  overflow: hidden;
}

.preview-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-image svg {
  width: 48px;
  height: 48px;
  opacity: .65;
}

.preview-body {
  display: grid;
  gap: 13px;
  padding: 18px;
}

.preview-category {
  width: fit-content;
  padding: 5px 9px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

.preview-body h3 {
  color: var(--eh-heading);
  font-size: 18px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.preview-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.preview-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

.preview-detail svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.preview-detail span {
  overflow-wrap: anywhere;
}

.preview-price {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding-top: 15px;
  margin-top: 3px;
  border-top: 1px solid var(--eh-border);
}

.preview-price span {
  color: var(--eh-muted);
  font-size: 11px;
}

.preview-price strong {
  color: var(--eh-primary-text);
  font-size: 23px;
  font-weight: 750;
}

/* BORRADOR */

.draft-notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 11px;
}

.draft-notice > svg {
  width: 21px;
  height: 21px;
  flex-shrink: 0;
  color: var(--eh-primary-text);
}

.draft-notice strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.draft-notice p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.7;
}

/* ACCIONES FINALES */

.form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  padding: 23px;
  margin-top: 25px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 13px;
  box-shadow: var(--eh-shadow);
}

.actions-information strong {
  color: var(--eh-heading);
  font-size: 14px;
}

.actions-information p {
  margin-top: 6px;
  color: var(--eh-muted);
  font-size: 12px;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.save-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-width: 160px;
}

.save-button svg {
  width: 18px;
  height: 18px;
}

/* CARGANDO */

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
  min-height: 180px;
  color: var(--eh-muted);
  font-size: 14px;
}

.spinner,
.button-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--eh-border);
  border-top-color: var(--eh-primary);
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

.button-spinner {
  width: 17px;
  height: 17px;
  border-color: rgba(255,255,255,.35);
  border-top-color: #ffffff;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* RESPONSIVE */

@media (max-width: 1000px) {

  .form-layout {
    grid-template-columns:
      minmax(0, 1.4fr)
      minmax(260px, 1fr);
    gap: 18px;
  }

  .section-fields {
    padding: 20px;
  }

  .fields-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 800px) {

  .form-container {
    padding: 22px 20px 35px;
  }

  .form-layout {
    grid-template-columns: 1fr;
  }

  .fields-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .preview-wrapper {
    max-width: 450px;
    margin: 0 auto;
    width: 100%;
  }

}

@media (max-width: 500px) {

  .form-container {
    padding: 18px 14px 30px;
  }

  .welcome-banner {
    padding: 22px;
  }

  .banner-icon {
    display: none;
  }

  .section-heading {
    padding: 18px;
  }

  .section-heading h2 {
    font-size: 16px;
  }

  .section-fields {
    padding: 18px;
  }

  .fields-grid {
    grid-template-columns: 1fr;
  }

  .form-actions {
    padding: 18px;
  }

  .action-buttons {
    width: 100%;
  }

  .action-buttons .eh-btn {
    width: 100%;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner,
  .button-spinner {
    animation: none;
  }

  .upload-area,
  .eh-field input,
  .eh-field textarea,
  .eh-field select {
    transition: none;
  }

}

</style>
