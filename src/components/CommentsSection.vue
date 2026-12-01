<script setup>
import { computed, onMounted, ref } from "vue";
import { authState } from "../services/authService";
import {
  createComment,
  deleteComment,
  getComments,
  updateComment
} from "../services/eventService";

const props = defineProps({
  eventId: { type: String, required: true },
  organizerId: { type: String, default: "" }
});

const comments = ref([]);
const average = ref(0);
const total = ref(0);
const page = ref(1);
const pages = ref(1);
const error = ref("");
const message = ref("");

// Formulario (sirve para crear y para editar)
const rating = ref(5);
const text = ref("");
const editingId = ref(null);
const saving = ref(false);

const user = computed(() => authState.user);
const isOrganizer = computed(() => user.value?.id === props.organizerId);
const myComment = computed(() =>
  comments.value.find((c) => c.user?._id === user.value?.id)
);

// Se muestra el formulario si hay sesión, no es el organizador
// y aún no tiene comentario (o está editando)
const showForm = computed(
  () => user.value && !isOrganizer.value && (!myComment.value || editingId.value)
);

const load = async () => {
  try {
    const data = await getComments(props.eventId, page.value);
    comments.value = data.comments;
    average.value = data.average;
    total.value = data.total;
    pages.value = data.pages;
  } catch (err) {
    error.value = err.message;
  }
};

const resetForm = () => {
  rating.value = 5;
  text.value = "";
  editingId.value = null;
};

const save = async () => {
  error.value = "";
  message.value = "";
  saving.value = true;

  try {
    const data = { rating: rating.value, text: text.value };

    if (editingId.value) {
      await updateComment(editingId.value, data);
      message.value = "Comentario actualizado.";
    } else {
      await createComment(props.eventId, data);
      message.value = "Comentario publicado.";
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
  editingId.value = comment._id;
  rating.value = comment.rating;
  text.value = comment.text;
};

const remove = async (comment) => {
  if (!confirm("¿Eliminar este comentario?")) return;

  error.value = "";

  try {
    await deleteComment(comment._id);
    await load();
  } catch (err) {
    error.value = err.message;
  }
};

const goTo = (newPage) => {
  page.value = newPage;
  load();
};

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

onMounted(load);
</script>

<template>
  <section class="eh-panel comments">
    <h2>Comentarios y calificaciones</h2>

    <p class="summary">
      <span class="stars">★</span>
      <strong>{{ average }}</strong> / 5 · {{ total }} comentario(s)
    </p>

    <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
    <p v-if="message" class="eh-success">{{ message }}</p>

    <form v-if="showForm" class="comment-form" @submit.prevent="save">
      <div class="eh-field">
        <label for="rating">Calificación</label>
        <select id="rating" v-model.number="rating">
          <option v-for="n in 5" :key="n" :value="n">{{ stars(n) }} ({{ n }})</option>
        </select>
      </div>

      <div class="eh-field">
        <label for="text">Tu comentario</label>
        <textarea id="text" v-model="text" maxlength="500" required></textarea>
      </div>

      <button class="eh-btn" type="submit" :disabled="saving">
        {{ editingId ? "Guardar cambios" : "Publicar comentario" }}
      </button>
      <button v-if="editingId" class="eh-btn eh-btn-light" type="button" @click="resetForm">
        Cancelar
      </button>
    </form>

    <p v-else-if="!user" class="hint">
      <router-link to="/login">Inicia sesión</router-link> para comentar.
    </p>
    <p v-else-if="isOrganizer" class="hint">
      El organizador no puede comentar su propio evento.
    </p>

    <p v-if="!comments.length" class="eh-empty">Aún no hay comentarios.</p>

    <article v-for="comment in comments" :key="comment._id" class="comment">
      <div class="comment-head">
        <strong>{{ comment.user?.name || "Usuario" }}</strong>
        <span class="stars">{{ stars(comment.rating) }}</span>
      </div>
      <p>{{ comment.text }}</p>

      <div v-if="comment.user?._id === user?.id" class="comment-actions">
        <button class="eh-btn eh-btn-light eh-btn-small" @click="startEdit(comment)">Editar</button>
        <button class="eh-btn eh-btn-danger eh-btn-small" @click="remove(comment)">Eliminar</button>
      </div>
      <div v-else-if="user?.role === 'admin'" class="comment-actions">
        <button class="eh-btn eh-btn-danger eh-btn-small" @click="remove(comment)">Eliminar</button>
      </div>
    </article>

    <div v-if="pages > 1" class="pagination">
      <button class="eh-btn eh-btn-light eh-btn-small" :disabled="page <= 1" @click="goTo(page - 1)">Anterior</button>
      <span>Página {{ page }} de {{ pages }}</span>
      <button class="eh-btn eh-btn-light eh-btn-small" :disabled="page >= pages" @click="goTo(page + 1)">Siguiente</button>
    </div>
  </section>
</template>

<style scoped>
.comments h2 { margin-bottom: 10px; }
.summary { margin-bottom: 18px; color: #475569; }
.stars { color: #f59e0b; letter-spacing: 2px; }
.comment-form { margin-bottom: 22px; }
.comment-form .eh-btn { margin-right: 8px; }
.hint { color: #64748b; margin-bottom: 18px; }

.comment {
  border-top: 1px solid #e2e8f0;
  padding: 14px 0;
}

.comment-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
.comment-actions { display: flex; gap: 8px; margin-top: 10px; }

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 16px;
}
</style>
