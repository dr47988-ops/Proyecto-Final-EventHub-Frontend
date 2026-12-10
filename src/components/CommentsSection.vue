
<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { authState } from "../services/authService";
import {
  createComment,
  deleteComment,
  getComments,
  updateComment
} from "../services/eventService";

const props = defineProps({
  eventId: {
    type: String,
    required: true
  },
  organizerId: {
    type: String,
    default: ""
  }
});

const route = useRoute();

const comments = ref([]);
const average = ref(0);
const total = ref(0);
const page = ref(1);
const pages = ref(1);

const loading = ref(true);
const saving = ref(false);
const deletingId = ref(null);

const error = ref("");
const message = ref("");

const rating = ref(5);
const hoverRating = ref(0);
const text = ref("");
const editingId = ref(null);
const formElement = ref(null);

const icons = {
  message: "M21 11a8 8 0 0 1-8 8H7l-5 3 2-6a8 8 0 1 1 17-5z",
  edit: "M12 20H4v-8L15 1l8 8z M13 3l8 8",
  trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1",
  send: "M22 2 9 15 M22 2l-7 20-6-7-7-6z",
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6"
};

const ratingLabels = {
  1: "Muy malo",
  2: "Malo",
  3: "Regular",
  4: "Muy bueno",
  5: "Excelente"
};

const user = computed(() => authState.user);

const isOrganizer = computed(() =>
  Boolean(
    user.value &&
    user.value.id === props.organizerId
  )
);

const myComment = computed(() =>
  user.value
    ? comments.value.find(
        comment => comment.user?._id === user.value.id
      )
    : undefined
);

const showForm = computed(() =>
  user.value &&
  !isOrganizer.value &&
  (!myComment.value || editingId.value)
);

const busy = computed(() =>
  loading.value ||
  saving.value ||
  deletingId.value !== null
);

const displayRating = computed(() =>
  hoverRating.value || rating.value
);

const formattedAverage = computed(() =>
  Number(average.value || 0).toFixed(1)
);

const validForm = computed(() =>
  Number.isInteger(rating.value) &&
  rating.value >= 1 &&
  rating.value <= 5 &&
  text.value.trim().length > 0 &&
  text.value.length <= 500
);

const stars = (value) => {
  const number = Math.max(
    0,
    Math.min(5, Math.round(Number(value) || 0))
  );

  return "★".repeat(number) +
    "☆".repeat(5 - number);
};

const initials = (name) =>
  (name || "Usuario")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("") || "U";

const isOwner = (comment) =>
  Boolean(
    user.value &&
    comment.user?._id === user.value.id
  );

const load = async () => {
  loading.value = true;

  try {
    const data = await getComments(
      props.eventId,
      page.value
    );

    comments.value = data.comments;
    average.value = data.average;
    total.value = data.total;
    pages.value = data.pages;

    // Regresar a la página anterior si quedó vacía.
    if (!comments.value.length && page.value > 1) {
      page.value--;
      await load();
    }

  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  rating.value = 5;
  hoverRating.value = 0;
  text.value = "";
  editingId.value = null;
};

const save = async () => {
  if (
    busy.value ||
    !showForm.value ||
    !validForm.value
  ) return;

  error.value = "";
  message.value = "";
  saving.value = true;

  try {
    const data = {
      rating: rating.value,
      text: text.value.trim()
    };

    if (editingId.value) {

      await updateComment(
        editingId.value,
        data
      );

      message.value = "Comentario actualizado.";

    } else {

      await createComment(
        props.eventId,
        data
      );

      message.value = "Comentario publicado.";
      page.value = 1;

    }

    resetForm();

    await load();

  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
};

const startEdit = (comment) => {
  if (busy.value || !isOwner(comment)) return;

  error.value = "";
  message.value = "";

  editingId.value = comment._id;
  rating.value = comment.rating;
  text.value = comment.text;

  requestAnimationFrame(() => {
    formElement.value?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
};

const remove = async (comment) => {
  if (busy.value) return;

  if (
    !isOwner(comment) &&
    user.value?.role !== "admin"
  ) return;

  if (
    !window.confirm(
      "¿Seguro que deseas eliminar este comentario?"
    )
  ) return;

  error.value = "";
  message.value = "";
  deletingId.value = comment._id;

  try {
    await deleteComment(comment._id);

    if (editingId.value === comment._id) {
      resetForm();
    }

    message.value = "Comentario eliminado.";

    await load();

  } catch (err) {
    error.value = err.message;
  } finally {
    deletingId.value = null;
  }
};

const goTo = (newPage) => {
  if (
    busy.value ||
    newPage < 1 ||
    newPage > pages.value
  ) return;

  page.value = newPage;
  error.value = "";

  load();
};

onMounted(load);
</script>

<template>
  <section class="eh-panel comments">

    <!-- ENCABEZADO -->

    <div class="comments-heading">

      <div class="heading-icon">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path :d="icons.message"/>
        </svg>

      </div>

      <div>

        <h2>Comentarios y valoraciones</h2>

        <p>
          Conoce las experiencias de otros asistentes.
        </p>

      </div>

    </div>

    <!-- CALIFICACIÓN PROMEDIO -->

    <div class="rating-summary">

      <div class="average-number">

        <strong>{{ formattedAverage }}</strong>

        <span>/ 5</span>

      </div>

      <div class="average-details">

        <span
          class="stars average-stars"
          :aria-label="`${formattedAverage} de 5 estrellas`"
        >
          {{ stars(average) }}
        </span>

        <strong>Calificación promedio</strong>

        <p>
          {{ total }}
          {{ total === 1 ? "comentario" : "comentarios" }}
        </p>

      </div>

    </div>

    <!-- MENSAJES -->

    <p
      v-if="error"
      class="eh-error feedback"
      role="alert"
    >
      {{ error }}
    </p>

    <p
      v-if="message"
      class="eh-success feedback"
      role="status"
    >
      {{ message }}
    </p>

    <!-- FORMULARIO -->

    <form
      v-if="showForm && !loading"
      ref="formElement"
      class="comment-form"
      @submit.prevent="save"
    >

      <div class="form-heading">

        <h3>
          {{
            editingId
              ? "Editar tu comentario"
              : "Comparte tu experiencia"
          }}
        </h3>

        <p>
          {{
            editingId
              ? "Actualiza tu opinión sobre este evento."
              : "Tu opinión ayuda a otros usuarios."
          }}
        </p>

      </div>

      <!-- ESTRELLAS INTERACTIVAS -->

      <fieldset class="rating-field">

        <legend>
          ¿Cómo calificarías este evento?
        </legend>

        <div
          class="rating-selector"
          @mouseleave="hoverRating = 0"
        >

          <label
            v-for="number in 5"
            :key="number"
            class="star-option"
            :class="{
              selected: number <= displayRating
            }"
            @mouseenter="hoverRating = number"
          >

            <input
              v-model.number="rating"
              type="radio"
              :name="`rating-${eventId}`"
              :value="number"
              :aria-label="`${number} estrellas`"
              :disabled="busy"
            />

            <svg
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1z"
              />
            </svg>

          </label>

          <span class="rating-label">
            {{ ratingLabels[displayRating] }}
          </span>

        </div>

      </fieldset>

      <!-- COMENTARIO -->

      <div class="eh-field comment-field">

        <label :for="`comment-${eventId}`">
          Tu comentario
        </label>

        <textarea
          :id="`comment-${eventId}`"
          v-model="text"
          maxlength="500"
          rows="4"
          placeholder="Cuéntanos cómo fue tu experiencia..."
          required
          :disabled="busy"
        ></textarea>

        <div class="character-counter">

          <span>
            Comparte una opinión respetuosa.
          </span>

          <span
            :class="{
              'limit-reached': text.length >= 500
            }"
          >
            {{ text.length }}/500
          </span>

        </div>

      </div>

      <!-- ACCIONES DEL FORMULARIO -->

      <div class="form-actions">

        <button
          v-if="editingId"
          type="button"
          class="eh-btn eh-btn-light"
          :disabled="busy"
          @click="resetForm"
        >
          Cancelar
        </button>

        <button
          type="submit"
          class="eh-btn publish-button"
          :disabled="busy || !validForm"
        >

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.send"/>
          </svg>

          {{
            saving
              ? "Guardando..."
              : editingId
                ? "Guardar cambios"
                : "Publicar comentario"
          }}

        </button>

      </div>

    </form>

    <!-- USUARIO SIN SESIÓN -->

    <div
      v-else-if="!user && !loading"
      class="comment-notice"
    >

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path :d="icons.info"/>
      </svg>

      <div>

        <strong>Participa en la conversación</strong>

        <p>

          <router-link
            :to="{
              path: '/login',
              query: {
                redirect: route.fullPath
              }
            }"
          >
            Inicia sesión
          </router-link>

          para compartir tu experiencia.

        </p>

      </div>

    </div>

    <!-- RESTRICCIÓN DEL ORGANIZADOR -->

    <div
      v-else-if="isOrganizer && !loading"
      class="comment-notice"
    >

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path :d="icons.info"/>
      </svg>

      <div>

        <strong>Información para el organizador</strong>

        <p>
          No puedes comentar tu propio evento,
          pero puedes consultar las opiniones
          de los usuarios.
        </p>

      </div>

    </div>

    <!-- COMENTARIO EXISTENTE -->

    <div
      v-else-if="myComment && !loading"
      class="comment-notice"
    >

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path :d="icons.info"/>
      </svg>

      <div>

        <strong>Ya compartiste tu experiencia</strong>

        <p>
          Puedes editar o eliminar tu comentario
          desde la lista de opiniones.
        </p>

      </div>

    </div>

    <!-- LISTA DE COMENTARIOS -->

    <div class="reviews-heading">

      <h3>Opiniones de los asistentes</h3>

      <span>{{ total }}</span>

    </div>

    <!-- CARGANDO -->

    <div
      v-if="loading"
      class="loading-state"
      role="status"
    >

      <span class="spinner"></span>

      Cargando comentarios...

    </div>

    <template v-else>

      <!-- SIN COMENTARIOS -->

      <div
        v-if="!comments.length && !error"
        class="empty-comments"
      >

        <div class="empty-icon">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.message"/>
          </svg>

        </div>

        <h3>Aún no hay comentarios</h3>

        <p>
          Las opiniones sobre este evento
          aparecerán aquí.
        </p>

      </div>

      <!-- COMENTARIOS INDIVIDUALES -->

      <div class="comments-list">

        <article
          v-for="comment in comments"
          :key="comment._id"
          class="comment-card"
          :class="{
            'own-comment': isOwner(comment)
          }"
        >

          <div class="comment-head">

            <div class="comment-user">

              <div class="user-avatar">
                {{ initials(comment.user?.name) }}
              </div>

              <div class="user-details">

                <div class="user-name">

                  <strong>
                    {{ comment.user?.name || "Usuario" }}
                  </strong>

                  <span
                    v-if="isOwner(comment)"
                    class="own-label"
                  >
                    Tú
                  </span>

                </div>

                <small>Usuario de EventHub</small>

              </div>

            </div>

            <div class="comment-rating">

              <span
                class="stars"
                :aria-label="`${comment.rating} de 5 estrellas`"
              >
                {{ stars(comment.rating) }}
              </span>

              <small>
                {{ comment.rating }}/5
              </small>

            </div>

          </div>

          <p class="comment-text">
            {{ comment.text }}
          </p>

          <!-- EDITAR Y ELIMINAR -->

          <div
            v-if="
              isOwner(comment) ||
              user?.role === 'admin'
            "
            class="comment-actions"
          >

            <button
              v-if="isOwner(comment)"
              type="button"
              class="action-button edit-button"
              :disabled="busy"
              @click="startEdit(comment)"
            >

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.edit"/>
              </svg>

              Editar

            </button>

            <button
              type="button"
              class="action-button delete-button"
              :disabled="busy"
              @click="remove(comment)"
            >

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="icons.trash"/>
              </svg>

              {{
                deletingId === comment._id
                  ? "Eliminando..."
                  : "Eliminar"
              }}

            </button>

          </div>

        </article>

      </div>

      <!-- PAGINACIÓN -->

      <nav
        v-if="pages > 1"
        class="pagination"
        aria-label="Paginación de comentarios"
      >

        <button
          type="button"
          class="eh-btn eh-btn-light eh-btn-small"
          :disabled="page <= 1 || busy"
          @click="goTo(page - 1)"
        >

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.left"/>
          </svg>

          Anterior

        </button>

        <span>
          Página {{ page }} de {{ pages }}
        </span>

        <button
          type="button"
          class="eh-btn eh-btn-light eh-btn-small"
          :disabled="page >= pages || busy"
          @click="goTo(page + 1)"
        >

          Siguiente

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="icons.right"/>
          </svg>

        </button>

      </nav>

    </template>

  </section>
</template>

<style scoped>

/* CONTENEDOR PRINCIPAL */

.comments {
  min-width: 0;
  padding: 28px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 15px;
  box-shadow: var(--eh-shadow);
  color: var(--eh-text);
}

/* ENCABEZADO */

.comments-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 25px;
}

.heading-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 12px;
}

.heading-icon svg {
  width: 25px;
  height: 25px;
}

.comments-heading h2 {
  color: var(--eh-heading);
  font-size: 21px;
  letter-spacing: -.4px;
}

.comments-heading p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.6;
}

/* CALIFICACIÓN PROMEDIO */

.rating-summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
  padding: 23px;
  margin-bottom: 25px;
  background: var(--eh-surface-secondary);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
}

.average-number {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.average-number strong {
  color: var(--eh-heading);
  font-size: 48px;
  font-weight: 750;
  letter-spacing: -2px;
  line-height: 1;
}

.average-number > span {
  color: var(--eh-muted);
  font-size: 15px;
}

.average-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stars {
  color: #f59e0b;
  font-size: 18px;
  letter-spacing: 2px;
  white-space: nowrap;
}

.average-stars {
  font-size: 25px;
}

.average-details strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.average-details p {
  color: var(--eh-muted);
  font-size: 12px;
}

/* MENSAJES */

.feedback {
  margin-bottom: 20px;
}

/* FORMULARIO */

.comment-form {
  padding: 24px;
  margin-bottom: 28px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 12px;
  scroll-margin-top: 100px;
}

.form-heading {
  margin-bottom: 22px;
}

.form-heading h3 {
  color: var(--eh-heading);
  font-size: 17px;
}

.form-heading p {
  margin-top: 7px;
  color: var(--eh-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* ESTRELLAS INTERACTIVAS */

.rating-field {
  border: none;
  padding: 0;
  margin: 0 0 23px;
  min-width: 0;
}

.rating-field legend {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
}

.rating-selector {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.star-option {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px;
  color: var(--eh-muted);
  cursor: pointer;
}

.star-option input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.star-option svg {
  width: 32px;
  height: 32px;
  fill: transparent;
  transition: transform .15s, fill .15s;
}

.star-option.selected {
  color: #f59e0b;
}

.star-option.selected svg {
  fill: #f59e0b;
}

.star-option:hover svg {
  transform: scale(1.12);
}

.star-option:focus-within {
  outline: 2px solid var(--eh-primary);
  border-radius: 5px;
}

.star-option:has(input:disabled) {
  cursor: not-allowed;
  opacity: .65;
}

.rating-label {
  margin-left: 10px;
  color: var(--eh-muted);
  font-size: 12px;
  font-weight: 600;
}

/* CAMPO DE TEXTO */

.comment-field {
  margin-bottom: 18px;
}

.comment-field label {
  color: var(--eh-text);
  font-size: 13px;
  font-weight: 600;
}

.comment-field textarea {
  display: block;
  width: 100%;
  min-height: 120px;
  padding: 14px;
  resize: vertical;
  background: var(--eh-surface-secondary);
  color: var(--eh-text);
  border: 1px solid var(--eh-input-border);
  border-radius: 9px;
  font-size: 14px;
  line-height: 1.7;
}

.comment-field textarea::placeholder {
  color: var(--eh-muted);
}

.comment-field textarea:focus {
  border-color: var(--eh-primary);
  outline: 2px solid var(--eh-primary-soft);
}

.character-counter {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  color: var(--eh-muted);
  font-size: 11px;
}

.limit-reached {
  color: var(--eh-danger-text);
  font-weight: 700;
}

/* BOTONES DEL FORMULARIO */

.form-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
}

.publish-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
}

.publish-button svg {
  width: 17px;
  height: 17px;
}

/* AVISOS */

.comment-notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 17px;
  margin-bottom: 25px;
  background: var(--eh-banner);
  border: 1px solid var(--eh-banner-border);
  border-radius: 10px;
}

.comment-notice > svg {
  width: 20px;
  height: 20px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.comment-notice strong {
  color: var(--eh-heading);
  font-size: 13px;
}

.comment-notice p {
  margin-top: 6px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.7;
}

.comment-notice a {
  color: var(--eh-primary-text);
  font-weight: 700;
}

.comment-notice a:hover {
  text-decoration: underline;
}

/* ENCABEZADO DE OPINIONES */

.reviews-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 25px 0 18px;
}

.reviews-heading h3 {
  color: var(--eh-heading);
  font-size: 17px;
}

.reviews-heading > span {
  display: grid;
  place-items: center;
  min-width: 25px;
  height: 25px;
  padding: 0 8px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

/* LISTA DE COMENTARIOS */

.comments-list {
  display: grid;
  gap: 15px;
}

.comment-card {
  padding: 20px;
  background: var(--eh-surface);
  border: 1px solid var(--eh-border);
  border-radius: 11px;
}

.comment-card.own-comment {
  border-color: var(--eh-banner-border);
}

.comment-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 17px;
}

/* USUARIO */

.comment-user {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.user-avatar {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 50%;
  font-size: 14px;
  font-weight: 700;
}

.user-details {
  min-width: 0;
}

.user-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
}

.user-name strong {
  color: var(--eh-heading);
  font-size: 14px;
  overflow-wrap: anywhere;
}

.user-details small {
  display: block;
  margin-top: 5px;
  color: var(--eh-muted);
  font-size: 11px;
}

.own-label {
  padding: 3px 7px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

/* CALIFICACIÓN INDIVIDUAL */

.comment-rating {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.comment-rating small {
  color: var(--eh-muted);
  font-size: 11px;
}

/* TEXTO DEL COMENTARIO */

.comment-text {
  color: var(--eh-text);
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* ACCIONES */

.comment-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 15px;
  margin-top: 16px;
  border-top: 1px solid var(--eh-border);
}

.action-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  transition: background .2s;
}

.action-button svg {
  width: 15px;
  height: 15px;
}

.edit-button {
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
}

.edit-button:hover:not(:disabled) {
  border-color: var(--eh-primary);
}

.delete-button {
  background: var(--eh-danger-bg);
  color: var(--eh-danger-text);
}

.delete-button:hover:not(:disabled) {
  border-color: var(--eh-danger-text);
}

.action-button:disabled {
  opacity: .5;
  cursor: not-allowed;
}

/* ESTADO VACÍO */

.empty-comments {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 210px;
  padding: 30px 20px;
  background: var(--eh-surface-secondary);
  border: 1px dashed var(--eh-border);
  border-radius: 11px;
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  margin-bottom: 16px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 17px;
}

.empty-icon svg {
  width: 30px;
  height: 30px;
}

.empty-comments h3 {
  color: var(--eh-heading);
  font-size: 16px;
}

.empty-comments p {
  max-width: 350px;
  margin-top: 9px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.7;
}

/* CARGANDO */

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 120px;
  color: var(--eh-muted);
  font-size: 13px;
}

.spinner {
  width: 19px;
  height: 19px;
  border: 2px solid var(--eh-border);
  border-top-color: var(--eh-primary);
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* PAGINACIÓN */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 25px;
}

.pagination > span {
  color: var(--eh-muted);
  font-size: 12px;
}

.pagination button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pagination svg {
  width: 15px;
  height: 15px;
}

/* RESPONSIVE */

@media (max-width: 600px) {

  .comments {
    padding: 18px;
  }

  .comments-heading {
    align-items: flex-start;
  }

  .comments-heading h2 {
    font-size: 18px;
  }

  .heading-icon {
    width: 40px;
    height: 40px;
  }

  .heading-icon svg {
    width: 21px;
    height: 21px;
  }

  .rating-summary {
    padding: 18px;
    gap: 15px;
  }

  .average-number strong {
    font-size: 38px;
  }

  .average-stars {
    font-size: 21px;
  }

  .comment-form {
    padding: 17px;
  }

  .star-option svg {
    width: 28px;
    height: 28px;
  }

  .rating-label {
    margin-left: 5px;
  }

  .form-actions .eh-btn {
    width: 100%;
  }

  .comment-card {
    padding: 16px;
  }

  .comment-rating {
    align-items: flex-start;
  }

  .comment-head {
    gap: 12px;
  }

  .pagination {
    gap: 8px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .spinner {
    animation: none;
  }

  .star-option svg,
  .action-button {
    transition: none;
  }

  .star-option:hover svg {
    transform: none;
  }

}

</style>
