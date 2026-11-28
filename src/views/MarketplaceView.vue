<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { useClientStore } from '../stores/client'
import { ALL_CAR_MAKES } from '../data/carCatalog'
import { formatNumberInput, parseNumberInput } from '../utils/currency'
import CarCard from '../components/CarCard.vue'
import { Search, MapPin, SlidersHorizontal, ArrowUpDown, RefreshCw, Heart } from '@lucide/vue'

const route = useRoute()
const router = useRouter()
const carsStore = useCarsStore()
const client = useClientStore()

// Filter states
const search = ref('')
const selectedMake = ref('')
const selectedCategory = ref('')
const selectedLocation = ref('')
const minPrice = ref('')
const maxPrice = ref('')
const selectedTransmission = ref('')
const selectedCondition = ref('')
const sortBy = ref('recent') // recent, price-asc, price-desc, year-desc
const onlySaved = ref(false)

// Unique makes and locations for dropdowns
const uniqueMakes = computed(() => {
  const makes = carsStore.cars.map(car => car.make)
  return [...new Set([...ALL_CAR_MAKES, ...makes])].sort((a, b) => a.localeCompare(b))
})

const uniqueLocations = computed(() => {
  const locations = carsStore.cars.map(car => car.location)
  return [...new Set(locations)]
})

const uniqueCategories = ['SUV', 'Sedan', 'Pickup', 'Coupe', 'Cabriolet', 'Híbrido', 'Eléctrico', 'Minivan']

const typeAliasMap = {
  Hybrid: 'Híbrido',
  Electric: 'Eléctrico',
  Convertible: 'Cabriolet'
}

// Initialize filters from query params
const initFilters = () => {
  search.value = route.query.search || ''
  selectedMake.value = route.query.make || ''
  const rawCat = route.query.category || route.query.type || ''
  selectedCategory.value = typeAliasMap[rawCat] || rawCat
  selectedLocation.value = route.query.location || ''
  maxPrice.value = route.query.maxPrice || ''
  selectedCondition.value = route.query.condition || ''
  onlySaved.value = route.query.filter === 'saved'
  if (search.value) {
    client.trackActivity({ searchQuery: search.value })
  }
}

onMounted(() => {
  carsStore.fetchCars()
  initFilters()
})

// Watch route changes (e.g. clicking favorites link in header)
watch(() => route.query, () => {
  initFilters()
})

// Reset all filters
const resetFilters = () => {
  search.value = ''
  selectedMake.value = ''
  selectedCategory.value = ''
  selectedLocation.value = ''
  minPrice.value = ''
  maxPrice.value = ''
  selectedTransmission.value = ''
  selectedCondition.value = ''
  onlySaved.value = false
  sortBy.value = 'recent'
  router.replace({ path: '/cars', query: {} })
}

// Filtered and sorted cars list
const filteredCars = computed(() => {
  let list = carsStore.cars.filter(car => car.active !== false)

  // Filter by favorites only
  if (onlySaved.value) {
    list = list.filter(car => carsStore.favorites.includes(car.id))
  }

  // Filter by category
  if (selectedCategory.value) {
    list = list.filter(car => (car.category || 'Sedan').toLowerCase() === selectedCategory.value.toLowerCase())
  }

  // Filter by search keyword
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(car => 
      car.title.toLowerCase().includes(q) ||
      car.make.toLowerCase().includes(q) ||
      car.model.toLowerCase().includes(q) ||
      car.description.toLowerCase().includes(q)
    )
  }

  // Filter by make
  if (selectedMake.value) {
    list = list.filter(car => car.make === selectedMake.value)
  }

  // Filter by location
  if (selectedLocation.value) {
    list = list.filter(car => car.location === selectedLocation.value)
  }

  // Filter by transmission
  if (selectedTransmission.value) {
    list = list.filter(car => car.transmission === selectedTransmission.value)
  }

  // Filter by condition
  if (selectedCondition.value) {
    list = list.filter(car => car.condition === selectedCondition.value)
  }

  // Filter by min price
  if (minPrice.value) {
    list = list.filter(car => car.price >= Number(minPrice.value))
  }

  // Filter by max price
  if (maxPrice.value) {
    list = list.filter(car => car.price <= Number(maxPrice.value))
  }

  // Sorting
  if (sortBy.value === 'price-asc') {
    list.sort((a, b) => a.price - b.price)
  } else if (sortBy.value === 'price-desc') {
    list.sort((a, b) => b.price - a.price)
  } else if (sortBy.value === 'year-desc') {
    list.sort((a, b) => b.year - a.year)
  } else {
    // default/recent (we just keep array order, or sort by id desc)
    list.sort((a, b) => Number(b.id) - Number(a.id))
  }

  return list
})
</script>

<template>
  <div class="marketplace-page container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 v-if="onlySaved">As Suas Viaturas Guardadas</h1>
        <h1 v-else>Catálogo de Viaturas</h1>
        <p v-if="onlySaved">Gerencie a lista de viaturas que guardou como favoritas.</p>
        <p v-else>Encontre e compre carros novos ou usados de Moçambique.</p>
      </div>

      <!-- Sorting Selector -->
      <div class="sorting-wrapper">
        <ArrowUpDown :size="16" class="sort-icon" />
        <select v-model="sortBy" class="form-control sort-select" id="sort-by-select">
          <option value="recent">Mais Recentes</option>
          <option value="price-asc">Preço: Baixo para Alto</option>
          <option value="price-desc">Preço: Alto para Baixo</option>
          <option value="year-desc">Ano: Mais Novo</option>
        </select>
      </div>
    </div>

    <!-- Marketplace Layout -->
    <div class="marketplace-layout">
      <!-- Sidebar Filters -->
      <aside class="filters-sidebar">
        <div class="sidebar-header">
          <div class="header-title">
            <SlidersHorizontal :size="18" />
            <h3>Filtros</h3>
          </div>
          <button @click="resetFilters" class="btn-reset" title="Limpar Filtros" id="reset-filters-btn">
            <RefreshCw :size="14" />
            <span>Limpar</span>
          </button>
        </div>

        <!-- Filter Fields -->
        <div class="filter-box">
          <!-- Favorites Only Toggle inside filter -->
          <div class="form-group toggle-group">
            <label class="toggle-label" for="only-saved-checkbox">
              <input type="checkbox" v-model="onlySaved" id="only-saved-checkbox" />
              <div class="checkbox-custom">
                <Heart :size="14" class="heart-check" />
              </div>
              <span>Apenas Favoritos</span>
            </label>
          </div>

          <!-- Keyword Search -->
          <div class="form-group">
            <label class="form-label" for="filter-search-input">Pesquisa</label>
            <div class="input-with-icon">
              <Search :size="16" class="field-icon" />
              <input type="text" v-model="search" placeholder="Marca, modelo..." class="form-control input-pad" id="filter-search-input" />
            </div>
          </div>

          <!-- Category -->
          <div class="form-group">
            <label class="form-label" for="filter-category-select">Categoria</label>
            <select v-model="selectedCategory" class="form-control" id="filter-category-select">
              <option value="">Todas as Categorias</option>
              <option v-for="cat in uniqueCategories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>

          <!-- Brand/Make -->
          <div class="form-group">
            <label class="form-label" for="filter-make-select">Marca</label>
            <select v-model="selectedMake" class="form-control" id="filter-make-select">
              <option value="">Todas as Marcas</option>
              <option v-for="make in uniqueMakes" :key="make" :value="make">{{ make }}</option>
            </select>
          </div>

          <!-- Location -->
          <div class="form-group">
            <label class="form-label" for="filter-location-select">Província / Cidade</label>
            <div class="input-with-icon">
              <MapPin :size="16" class="field-icon" />
              <select v-model="selectedLocation" class="form-control input-pad" id="filter-location-select">
                <option value="">Todo o País</option>
                <option v-for="loc in uniqueLocations" :key="loc" :value="loc">{{ loc }}</option>
              </select>
            </div>
          </div>

          <!-- Price Range -->
          <div class="form-group">
            <label class="form-label">Preço (MT)</label>
            <div class="price-inputs">
              <input
                type="text"
                inputmode="numeric"
                :value="formatNumberInput(minPrice)"
                @input="minPrice = parseNumberInput($event.target.value)"
                placeholder="Mínimo"
                class="form-control"
                id="filter-min-price-input"
              />
              <span class="range-dash">-</span>
              <input
                type="text"
                inputmode="numeric"
                :value="formatNumberInput(maxPrice)"
                @input="maxPrice = parseNumberInput($event.target.value)"
                placeholder="Máximo"
                class="form-control"
                id="filter-max-price-input"
              />
            </div>
          </div>

          <!-- Transmission -->
          <div class="form-group">
            <label class="form-label" for="filter-transmission-select">Transmissão</label>
            <select v-model="selectedTransmission" class="form-control" id="filter-transmission-select">
              <option value="">Todas</option>
              <option value="Automática">Automática</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          <!-- Condition -->
          <div class="form-group">
            <label class="form-label" for="filter-condition-select">Estado da Viatura</label>
            <select v-model="selectedCondition" class="form-control" id="filter-condition-select">
              <option value="">Todos</option>
              <option value="Importado Recém-chegado">Importado Recém-chegado</option>
              <option value="Usado de Moçambique">Usado de Moçambique</option>
              <option value="Novo">Novo</option>
            </select>
          </div>
        </div>
      </aside>

      <!-- Cars Grid Area -->
      <main class="catalog-main">
        <!-- Search Results Count -->
        <div class="results-bar">
          <p>
            Mostrando <strong class="highlight-count">{{ filteredCars.length }}</strong> viaturas encontradas.
          </p>
        </div>

        <!-- Empty State -->
        <div v-if="filteredCars.length === 0" class="card empty-state" id="empty-state-view">
          <SlidersHorizontal :size="48" class="empty-icon" />
          <h2>Nenhum veículo encontrado</h2>
          <p>Experimente alterar os seus filtros de pesquisa ou limpe tudo para recomeçar.</p>
          <button @click="resetFilters" class="btn btn-primary btn-empty-reset" id="empty-state-reset-btn">
            Limpar Filtros
          </button>
        </div>

        <!-- Grid -->
        <div v-else class="catalog-grid">
          <div v-for="car in filteredCars" :key="car.id" class="grid-item">
            <CarCard :car="car" />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.marketplace-page {
  padding: 40px 24px 80px 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 40px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 24px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
}

.page-header h1 {
  font-size: 2.25rem;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.sorting-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  padding: 4px 12px;
  border-radius: var(--radius-md);
  width: 250px;
}

@media (max-width: 768px) {
  .sorting-wrapper {
    width: 100%;
  }
}

.sort-icon {
  color: var(--primary);
  flex-shrink: 0;
}

.sort-select {
  border: none;
  background: none;
  padding: 8px 0;
}

.sort-select:focus {
  box-shadow: none;
}

/* Layout Grid */
.marketplace-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 32px;
}

@media (max-width: 968px) {
  .marketplace-layout {
    grid-template-columns: 1fr;
  }
}

/* Sidebar Filters */
.filters-sidebar {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
  height: fit-content;
  align-self: start;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 16px;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
}

.btn-reset {
  background: none;
  border: none;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.btn-reset:hover {
  color: var(--primary);
}

.filter-box {
  display: flex;
  flex-direction: column;
}

.input-with-icon {
  position: relative;
  width: 100%;
}

.field-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.input-pad {
  padding-left: 38px;
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.range-dash {
  color: var(--text-muted);
}

/* Toggle Checkbox style */
.toggle-group {
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 16px;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
}

.toggle-label input {
  display: none;
}

.checkbox-custom {
  width: 22px;
  height: 22px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  color: transparent;
}

.toggle-label:hover .checkbox-custom {
  border-color: var(--primary);
}

.toggle-label input:checked + .checkbox-custom {
  background-color: var(--primary-light);
  border-color: var(--primary);
  color: var(--primary);
}

.toggle-label input:checked + .checkbox-custom .heart-check {
  fill: var(--primary);
}

/* Catalog Grid */
.catalog-main {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.results-bar {
  background-color: rgba(18, 24, 38, 0.5);
  border: 1px solid var(--border-color);
  padding: 12px 20px;
  border-radius: var(--radius-md);
  font-size: 0.95rem;
}

.highlight-count {
  color: var(--primary);
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

@media (max-width: 640px) {
  .catalog-grid {
    grid-template-columns: 1fr;
  }
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 40px;
  gap: 16px;
}

.empty-icon {
  color: var(--text-muted);
}

.btn-empty-reset {
  margin-top: 10px;
}
</style>
