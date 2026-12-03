<script setup>
import { formatDate, formatPrice } from "../utils/format";
import { categories } from "../services/categoryService";

defineProps({
  event: { type: Object, required: true }
});
</script>

<template>
  <router-link :to="`/events/${event._id}`" class="event-card">
    <div
      class="event-image"
      :style="event.imageUrl ? { backgroundImage: `url(${event.imageUrl})` } : {}"
    ></div>

    <div class="event-body">
      <span class="eh-chip">{{ categories[event.category] || event.category }}</span>
      <h3>{{ event.title }}</h3>
      <p class="event-info">📅 {{ formatDate(event.date) }}</p>
      <p class="event-info">📍 {{ event.city }}</p>
      <strong class="event-price">{{ formatPrice(event.price) }}</strong>
    </div>
  </router-link>
</template>

<style scoped>
.event-card {
  display: block;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;
}

.event-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 30px rgba(37, 99, 235, 0.15);
}

.event-image {
  height: 150px;
  background: linear-gradient(135deg, #bfdbfe, #818cf8);
  background-size: cover;
  background-position: center;
}

.event-body { padding: 16px; }
.event-body h3 { margin: 10px 0; font-size: 18px; }
.event-info { color: #64748b; font-size: 14px; margin-bottom: 4px; }
.event-price { display: block; margin-top: 10px; color: #1e3a8a; font-size: 17px; }
</style>
