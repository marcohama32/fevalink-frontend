<script setup>
import { useCarsStore } from '../stores/cars'
import { RouterLink } from 'vue-router'
import { Trash2, MessageCircle, Phone, ArrowLeftRight, HelpCircle } from '@lucide/vue'

const carsStore = useCarsStore()

const formatPrice = (value) => {
  return new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 }).format(value).replace('MTN', 'MT')
}

const formatMileage = (value) => {
  return new Intl.NumberFormat('pt-MZ').format(value) + ' km'
}

const removeItem = (car) => {
  carsStore.toggleCompare(car)
}

const getWhatsappUrl = (car) => {
  const text = encodeURIComponent(`Olá! Vi o anúncio do carro "${car.title}" (${formatPrice(car.price)}) no portal myfeva e gostaria de falar consigo sobre ele.`)
  return `https://wa.me/${car.sellerWhatsapp}?text=${text}`
}
</script>

<template>
  <div class="compare-page container">
    <!-- Header -->
    <div class="page-header">
      <h1>Comparador de Viaturas</h1>
      <p>Compare especificações técnicas, preços e detalhes de até 3 viaturas lado a lado.</p>
    </div>

    <!-- Empty State -->
    <div v-if="carsStore.compareList.length === 0" class="card empty-compare" id="compare-empty-view">
      <ArrowLeftRight :size="48" class="empty-icon" />
      <h2>Nenhum veículo selecionado</h2>
      <p>Navegue pelo catálogo e clique no botão "Comparar" nas viaturas que lhe interessam.</p>
      <RouterLink to="/cars" class="btn btn-primary" id="compare-empty-catalog-link">
        Ir para o Catálogo
      </RouterLink>
    </div>

    <!-- Comparison Table -->
    <div v-else class="compare-content animate-fade-in" id="compare-table-view">
      <div class="table-responsive">
        <table class="compare-table">
          <thead>
            <tr>
              <th class="spec-label-header">Especificação</th>
              <th v-for="car in carsStore.compareList" :key="car.id" class="car-header-cell">
                <div class="compare-card">
                  <button class="remove-btn" @click="removeItem(car)" title="Remover da comparação" :id="'remove-compare-btn-' + car.id">
                    <Trash2 :size="16" />
                  </button>
                  <img :src="car.image" :alt="car.title" class="compare-img" />
                  <h3 class="compare-title">{{ car.title }}</h3>
                  <span class="compare-price">{{ formatPrice(car.price) }}</span>
                </div>
              </th>
              <!-- Placeholders for remaining slots if less than 3 -->
              <th v-for="n in (3 - carsStore.compareList.length)" :key="'placeholder-' + n" class="placeholder-cell">
                <div class="placeholder-box">
                  <HelpCircle :size="24" />
                  <p>Adicione outro veículo</p>
                  <RouterLink to="/cars" class="btn btn-outline btn-sm-add" :id="'add-compare-slot-link-' + n">Adicionar</RouterLink>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- Year -->
            <tr>
              <td class="row-label">Ano</td>
              <td v-for="car in carsStore.compareList" :key="'year-' + car.id" class="row-value">{{ car.year }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'year-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Mileage -->
            <tr>
              <td class="row-label">Quilometragem</td>
              <td v-for="car in carsStore.compareList" :key="'mileage-' + car.id" class="row-value">{{ formatMileage(car.mileage) }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'mileage-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Transmission -->
            <tr>
              <td class="row-label">Transmissão</td>
              <td v-for="car in carsStore.compareList" :key="'trans-' + car.id" class="row-value">
                <span class="badge badge-secondary">{{ car.transmission }}</span>
              </td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'trans-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Fuel -->
            <tr>
              <td class="row-label">Combustível</td>
              <td v-for="car in carsStore.compareList" :key="'fuel-' + car.id" class="row-value">{{ car.fuel }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'fuel-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Engine -->
            <tr>
              <td class="row-label">Motor</td>
              <td v-for="car in carsStore.compareList" :key="'engine-' + car.id" class="row-value">{{ car.engine }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'engine-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Steering -->
            <tr>
              <td class="row-label">Lado do Volante</td>
              <td v-for="car in carsStore.compareList" :key="'steer-' + car.id" class="row-value">{{ car.steering }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'steer-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Color -->
            <tr>
              <td class="row-label">Cor Exterior</td>
              <td v-for="car in carsStore.compareList" :key="'color-' + car.id" class="row-value">{{ car.color }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'color-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Location -->
            <tr>
              <td class="row-label">Localização</td>
              <td v-for="car in carsStore.compareList" :key="'loc-' + car.id" class="row-value">{{ car.location }}</td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'loc-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Condition -->
            <tr>
              <td class="row-label">Estado</td>
              <td v-for="car in carsStore.compareList" :key="'cond-' + car.id" class="row-value">
                <span class="badge badge-primary">{{ car.condition }}</span>
              </td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'cond-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>

            <!-- Actions -->
            <tr class="actions-row">
              <td class="row-label">Contactar</td>
              <td v-for="car in carsStore.compareList" :key="'actions-' + car.id" class="row-value">
                <div class="table-actions-cell">
                  <a :href="getWhatsappUrl(car)" target="_blank" rel="noopener" class="btn whatsapp-btn btn-sm" :id="'compare-whatsapp-btn-' + car.id">
                    <MessageCircle :size="16" />
                    <span>WhatsApp</span>
                  </a>
                  <a :href="'tel:' + car.sellerPhone" class="btn btn-secondary btn-sm" :id="'compare-phone-btn-' + car.id">
                    <Phone :size="16" />
                    <span>Ligar</span>
                  </a>
                </div>
              </td>
              <td v-for="n in (3 - carsStore.compareList.length)" :key="'actions-ph-' + n" class="row-value placeholder-text">-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.compare-page {
  padding: 40px 24px 80px 24px;
}

.page-header {
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 24px;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 2.25rem;
  color: var(--text-dark);
  margin-bottom: 8px;
}

/* Empty Compare State */
.empty-compare {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 80px 40px;
  gap: 20px;
}

.empty-icon {
  color: var(--text-muted);
}

/* Compare Content Table */
.compare-content {
  margin-top: 20px;
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  background-color: var(--bg-secondary);
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.compare-table th, .compare-table td {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
}

.compare-table th:last-child, .compare-table td:last-child {
  border-right: none;
}

.compare-table tr:last-child td {
  border-bottom: none;
}

.spec-label-header {
  background-color: var(--bg-tertiary);
  color: var(--text-muted);
  font-family: var(--font-heading);
  font-weight: 700;
  width: 200px;
  vertical-align: middle;
}

.car-header-cell {
  width: calc((100% - 200px) / 3);
  background-color: var(--bg-secondary);
  position: relative;
  vertical-align: top;
}

.compare-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.compare-img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.compare-title {
  color: white;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.4;
  height: 2.8rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.compare-price {
  color: var(--primary);
  font-weight: 800;
  font-size: 1.2rem;
  font-family: var(--font-heading);
}

.remove-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: var(--danger);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.remove-btn:hover {
  background-color: var(--danger);
  color: white;
  transform: scale(1.1);
}

/* Placeholders for empty slots */
.placeholder-cell {
  background-color: rgba(18, 24, 38, 0.3);
  vertical-align: middle;
  text-align: center;
}

.placeholder-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--text-muted);
}

.placeholder-box p {
  font-size: 0.85rem;
  font-weight: 500;
}

.btn-sm-add {
  padding: 6px 14px;
  font-size: 0.8rem;
}

/* Rows styling */
.row-label {
  font-weight: 600;
  color: var(--text-secondary);
  background-color: var(--bg-tertiary);
  font-size: 0.9rem;
}

.row-value {
  color: white;
  font-weight: 600;
  font-size: 0.95rem;
}

.placeholder-text {
  color: var(--text-muted);
  font-weight: 400;
  text-align: center;
}

.table-actions-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn-sm {
  padding: 8px 12px;
  font-size: 0.8rem;
}

.whatsapp-btn {
  background-color: #25d366;
  color: white;
  border: none;
}

.whatsapp-btn:hover {
  background-color: #20ba56;
}

.actions-row td {
  vertical-align: middle;
}
</style>
