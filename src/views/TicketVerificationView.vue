<script setup>
import { ref } from "vue";
import jsQR from "jsqr";
import AppHeader from "../components/AppHeader.vue";
import { verifyTicket } from "../services/reservationService";

const code = ref("");
const error = ref("");
const result = ref(null);
const busy = ref(false);

const readImage = async ({ target }) => {
  const file = target.files[0];
  if (!file) return;

  busy.value = true;
  error.value = "";
  result.value = null;
  code.value = "";
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const qr = jsQR(pixels.data, pixels.width, pixels.height);
      if (!qr) throw new Error("No se pudo leer un QR en la imagen");
      code.value = qr.data;
    } finally {
      bitmap.close();
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    target.value = "";
    busy.value = false;
  }
};

const submit = async () => {
  busy.value = true;
  error.value = "";
  result.value = null;
  try {
    const data = await verifyTicket(code.value.trim().toLowerCase());
    result.value = data.ticket;
    code.value = "";
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
};
</script>

<template>
  <main class="eh-page">
    <AppHeader />
    <div class="eh-container">
      <h1 class="eh-title">Verificar entrada</h1>
      <p class="eh-subtitle">Al confirmar la entrada, se registra como utilizada.</p>
      <form class="eh-panel" @submit.prevent="submit">
        <p v-if="error" class="eh-error" role="alert">{{ error }}</p>
        <p v-if="result" class="eh-success" role="status">
          Entrada aceptada para {{ result.attendeeName }} · {{ result.eventTitle }}
        </p>
        <div class="eh-field">
          <label for="ticket-image">Imagen del QR</label>
          <input id="ticket-image" type="file" accept="image/*" :disabled="busy" @change="readImage" />
        </div>
        <div class="eh-field">
          <label for="ticket-code">Código de entrada</label>
          <input id="ticket-code" v-model.trim="code" maxlength="36" required :disabled="busy" />
        </div>
        <button class="eh-btn" :disabled="busy || !code">Confirmar entrada</button>
      </form>
    </div>
  </main>
</template>
