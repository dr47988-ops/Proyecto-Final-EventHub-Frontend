
<script setup>
import { ref, watch } from "vue";
import { formatDate, formatPrice } from "../utils/format";
import { categories } from "../services/categoryService";

const props = defineProps({
  event: {
    type: Object,
    required: true
  }
});

const imageError = ref(false);

watch(
  () => props.event.imageUrl,
  () => {
    imageError.value = false;
  }
);
</script>

<template>
  <router-link
    :to="`/events/${event._id}`"
    class="event-card"
  >

    <!-- IMAGEN DEL EVENTO -->

    <div class="event-image">

      <img
        v-if="event.imageUrl && !imageError"
        :src="event.imageUrl"
        :alt="event.title"
        loading="lazy"
        @error="imageError = true"
      />

      <!-- IMAGEN PREDETERMINADA -->

      <div v-else class="image-placeholder">

        <div class="decorative-circle circle-one"></div>
        <div class="decorative-circle circle-two"></div>

        <div class="placeholder-icon">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.3"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="5"
              width="18"
              height="16"
              rx="3"
            />
            <path d="M16 3v4 M8 3v4 M3 10h18"/>
            <path d="m8 15 3 3 5-5"/>
          </svg>

        </div>

        <span>EventHub</span>

      </div>

      <!-- EVENTO GRATUITO -->

      <span
        v-if="event.price != null && Number(event.price) === 0"
        class="free-badge"
      >
        Entrada gratuita
      </span>

    </div>

    <!-- INFORMACIÓN -->

    <div class="event-body">

      <div class="category-row">

        <span class="event-category">

          {{
            categories[event.category] ||
            event.category ||
            "Evento"
          }}

        </span>

      </div>

      <h3 class="event-title">
        {{ event.title }}
      </h3>

      <div class="event-details">

        <!-- FECHA -->

        <div class="event-info">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="5"
              width="18"
              height="16"
              rx="2"
            />
            <path d="M16 3v4 M8 3v4 M3 10h18"/>
          </svg>

          <span>{{ formatDate(event.date) }}</span>

        </div>

        <!-- UBICACIÓN -->

        <div class="event-info">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"
            />
            <circle cx="12" cy="10" r="3"/>
          </svg>

          <span>
            {{ event.city || "Ubicación por confirmar" }}
          </span>

        </div>

      </div>

      <!-- PRECIO -->

      <div class="event-footer">

        <div class="price-section">

          <span class="price-label">
            Precio por entrada
          </span>

          <strong class="event-price">

            {{
              event.price != null &&
              Number(event.price) === 0
                ? "Gratis"
                : formatPrice(event.price)
            }}

          </strong>

        </div>

        <!-- ACCESO AL EVENTO -->

        <span class="view-button">

          Ver evento

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14 M12 5l7 7-7 7"/>
          </svg>

        </span>

      </div>

    </div>

  </router-link>
</template>

<style scoped>

/* =====================================
   TARJETA PRINCIPAL
===================================== */

.event-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  overflow: hidden;
  background: var(--eh-surface);
  color: var(--eh-text);
  border: 1px solid var(--eh-border);
  border-radius: 15px;
  box-shadow: var(--eh-shadow);
  text-decoration: none;
  transition:
    transform .25s ease,
    box-shadow .25s ease,
    border-color .25s ease;
}

.event-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--eh-shadow-lg);
  border-color: var(--eh-primary);
}

.event-card:focus-visible {
  outline: 3px solid var(--eh-primary);
  outline-offset: 4px;
}

/* =====================================
   IMAGEN
===================================== */

.event-image {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--eh-primary-soft);
}

.event-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .4s ease;
}

.event-card:hover .event-image img {
  transform: scale(1.05);
}

/* =====================================
   IMAGEN PREDETERMINADA
===================================== */

.image-placeholder {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--eh-banner),
    var(--eh-primary-soft)
  );
}

.placeholder-icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 75px;
  height: 75px;
  border-radius: 20px;
  background: var(--eh-surface);
  color: var(--eh-primary-text);
  box-shadow: var(--eh-shadow);
}

.placeholder-icon svg {
  width: 42px;
  height: 42px;
}

.image-placeholder > span {
  position: relative;
  z-index: 1;
  color: var(--eh-primary-text);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.decorative-circle {
  position: absolute;
  border: 1px solid var(--eh-primary);
  border-radius: 50%;
  opacity: .12;
  pointer-events: none;
}

.circle-one {
  width: 180px;
  height: 180px;
  top: -70px;
  right: -45px;
}

.circle-two {
  width: 230px;
  height: 230px;
  bottom: -140px;
  left: -55px;
}

/* =====================================
   EVENTO GRATUITO
===================================== */

.free-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  padding: 7px 11px;
  background: var(--eh-success-bg);
  color: var(--eh-success-text);
  border-radius: 7px;
  font-size: 10px;
  font-weight: 700;
  box-shadow: var(--eh-shadow);
}

/* =====================================
   CONTENIDO
===================================== */

.event-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 20px;
}

.category-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.event-category {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 6px 10px;
  background: var(--eh-primary-soft);
  color: var(--eh-primary-text);
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.event-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 48px;
  color: var(--eh-heading);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -.3px;
  margin: 0 0 15px;
  overflow-wrap: anywhere;
}

.event-card:hover .event-title {
  color: var(--eh-primary-text);
}

/* =====================================
   FECHA Y UBICACIÓN
===================================== */

.event-details {
  display: grid;
  gap: 11px;
  margin-bottom: 20px;
}

.event-info {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: var(--eh-muted);
  font-size: 13px;
  line-height: 1.5;
}

.event-info svg {
  width: 17px;
  height: 17px;
  margin-top: 1px;
  color: var(--eh-primary-text);
  flex-shrink: 0;
}

.event-info span {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* =====================================
   PRECIO Y BOTÓN
===================================== */

.event-footer {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding-top: 17px;
  margin-top: auto;
  border-top: 1px solid var(--eh-border);
}

.price-section {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.price-label {
  color: var(--eh-muted);
  font-size: 11px;
}

.event-price {
  color: var(--eh-primary-text);
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -.5px;
  overflow-wrap: anywhere;
}

.view-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 11px 15px;
  background: var(--eh-primary);
  color: #ffffff;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  transition: background .2s ease;
}

.view-button svg {
  width: 17px;
  height: 17px;
  transition: transform .2s ease;
}

.event-card:hover .view-button {
  background: var(--eh-primary-hover);
}

.event-card:hover .view-button svg {
  transform: translateX(4px);
}

/* =====================================
   RESPONSIVE
===================================== */

@media (max-width: 560px) {

  .event-body {
    padding: 18px;
  }

  .event-title {
    min-height: auto;
    font-size: 18px;
  }

  .event-price {
    font-size: 22px;
  }

  .event-image {
    aspect-ratio: 16 / 9;
  }

}

@media (prefers-reduced-motion: reduce) {

  .event-card,
  .event-image img,
  .view-button,
  .view-button svg {
    transition: none;
  }

  .event-card:hover,
  .event-card:hover .event-image img,
  .event-card:hover .view-button svg {
    transform: none;
  }

}

</style>
