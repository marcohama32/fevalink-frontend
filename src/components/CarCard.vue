<script setup>
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { getCarPath } from '../utils/carUrl'
import { Heart, Calendar, Gauge, MapPin, BarChart3 } from '@lucide/vue'

const props = defineProps({
  car: {
    type: Object,
    required: true
  }
})

const carsStore = useCarsStore()
const auth = useAuthStore()
const client = useClientStore()
const router = useRouter()

const formatPrice = (value) => {
  return new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 }).format(value).replace('MTN', 'MT')
}

const formatMileage = (value) => {
  return new Intl.NumberFormat('pt-MZ').format(value) + ' km'
}

const isFavorite = computed(() => {
  return carsStore.favorites.includes(props.car.id)
})

const isCompared = computed(() => {
  return carsStore.compareList.some(c => c.id === props.car.id)
})

const toggleFav = (e) => {
  e.stopPropagation()
  e.preventDefault()
  carsStore.toggleFavorite(props.car.id)
  if (auth.isAuthenticated) {
    client.toggleFavoriteApi(props.car.id).catch(() => {})
  }
}

const toggleComp = (e) => {
  e.stopPropagation()
  e.preventDefault()
  carsStore.toggleCompare(props.car)
}

const navigateToDetails = () => {
  router.push(getCarPath(props.car))
}
</script>

<template>
  <div class="card car-card card-hover" @click="navigateToDetails" :id="'car-card-' + car.id">
    <!-- Image Wrapper with Price Overlay & Fav Button -->
    <div class="card-image-container">
      <img :src="car.image" :alt="car.title" class="car-image" loading="lazy" />
      <div class="card-image-overlay">
        <!-- Favorite heart trigger -->
        <button class="fav-btn" @click="toggleFav" :class="{ active: isFavorite }" :title="isFavorite ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'" :id="'fav-btn-' + car.id">
          <Heart :size="16" :class="{ filled: isFavorite }" />
        </button>

        <!-- Compare trigger -->
        <button class="compare-badge-btn" @click="toggleComp" :class="{ active: isCompared }" :title="isCompared ? 'Remover da comparação' : 'Comparar viatura'" :id="'compare-badge-btn-' + car.id">
          <BarChart3 :size="14" />
        </button>

        <span class="badge badge-primary condition-tag">{{ car.condition }}</span>
      </div>

      <!-- Slanted White Price Tag (Bottom Right) -->
      <div class="price-slanted-tag">
        <span class="price-tag-text">{{ formatPrice(car.price) }}</span>
      </div>
    </div>

    <!-- Card Body -->
    <div class="card-body">
      <h3 class="car-title">{{ car.title }}</h3>
      <p class="car-subtitle">{{ car.engine }} / {{ car.fuel }} / {{ car.location }}</p>
      
      <!-- Specifications Bottom Strip -->
      <div class="specs-footer-strip">
        <div class="footer-spec-item">
          <!-- Odometer Icon (Gauge) -->
          <Gauge :size="16" class="footer-spec-icon" />
          <span class="footer-spec-text">{{ formatMileage(car.mileage) }}</span>
        </div>
        <div class="footer-spec-item border-x">
          <!-- Fuel Pump Icon/Text representation -->
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" class="footer-spec-icon">
            <path d="M3 22V2h10v20H3zM13 5h4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-4M9 6h2v4H9z"></path>
          </svg>
          <span class="footer-spec-text">{{ car.fuel }}</span>
        </div>
        <div class="footer-spec-item">
          <!-- Transmission Icon / Gear Shifter representation -->
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" class="footer-spec-icon">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M12 2v20M2 12h20"></path>
          </svg>
          <span class="footer-spec-text">{{ car.transmission }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.car-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
  background-color: var(--bg-white);
  border: 1px solid var(--border-card);
}

.card-image-container {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  background-color: #eef4fc;
}

.car-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.car-card:hover .car-image {
  transform: scale(1.06);
}

.card-image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 2;
}

.condition-tag {
  font-size: 0.65rem;
  font-weight: 700;
  border-radius: var(--radius-sm);
  background-color: var(--primary);
  color: white;
}

.fav-btn {
  background-color: white;
  border: none;
  color: var(--text-secondary);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.08);
  transition: all var(--transition-fast);
}

.fav-btn:hover {
  color: var(--danger);
  transform: scale(1.05);
}

.fav-btn.active {
  background-color: var(--danger);
  color: white;
}

.fav-btn .filled {
  fill: currentColor;
}

.compare-badge-btn {
  position: absolute;
  top: 50px;
  left: 12px;
  background-color: white;
  border: none;
  color: var(--text-secondary);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.08);
  transition: all var(--transition-fast);
}

.compare-badge-btn:hover, .compare-badge-btn.active {
  color: var(--primary);
}

.compare-badge-btn.active {
  background-color: var(--primary);
  color: white;
}

/* Slanted Price Tag bottom right */
.price-slanted-tag {
  position: absolute;
  bottom: 0;
  right: 0;
  background-color: white;
  padding: 8px 20px 8px 30px;
  clip-path: polygon(15px 0, 100% 0, 100% 100%, 0 100%);
  z-index: 3;
  box-shadow: -2px -2px 10px rgba(0,0,0,0.05);
}

.price-tag-text {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.15rem;
  color: var(--text-dark);
}

/* Card Body styling */
.card-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.car-title {
  font-size: 1.15rem;
  font-weight: 750;
  color: var(--text-dark);
  margin-bottom: 6px;
  line-height: 1.3;
}

.car-subtitle {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

/* Specs strip bottom */
.specs-footer-strip {
  display: flex;
  border-top: 1px solid var(--border-color);
  margin-top: auto;
  padding-top: 16px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  background-color: #f7faff;
  margin-left: -20px;
  margin-right: -20px;
  margin-bottom: -20px;
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
}

.footer-spec-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 6px;
  gap: 6px;
}

.border-x {
  border-left: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
}

.footer-spec-icon {
  color: var(--primary);
}

.footer-spec-text {
  font-weight: 600;
  color: var(--text-dark);
  white-space: nowrap;
}
</style>
