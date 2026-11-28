<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { apiFetch } from '../services/api'
import { ALL_CAR_MAKES } from '../data/carCatalog'
import { getCarPath } from '../utils/carUrl'
import {
  Trash2, MessageCircle, Phone, ArrowLeftRight, Plus,
  Search, X, Check, Award, Eye, Sparkles
} from '@lucide/vue'

const carsStore = useCarsStore()

const showPicker = ref(false)
const pickerSearch = ref('')
const pickerMake = ref('')
const pickerCars = ref([])
const pickerLoading = ref(false)
const pickerLimit = ref(12)
const onlyDifferences = ref(false)

let searchTimer = null
const loadPickerCars = async () => {
  pickerLoading.value = true
  try {
    const params = new URLSearchParams()
    params.set('limit', String(pickerLimit.value))
    if (pickerSearch.value.trim()) params.set('search', pickerSearch.value.trim())
    if (pickerMake.value) params.set('make', pickerMake.value)
    const data = await apiFetch(`/cars?${params.toString()}`)
    pickerCars.value = Array.isArray(data?.cars) ? data.cars : []
  } catch {
    pickerCars.value = carsStore.cars.slice(0, pickerLimit.value)
  } finally {
    pickerLoading.value = false
  }
}

watch(showPicker, (open) => {
  if (open) {
    pickerLimit.value = 12
    loadPickerCars()
  }
})

watch(pickerMake, () => {
  pickerLimit.value = 12
  if (showPicker.value) loadPickerCars()
})

watch(pickerSearch, () => {
  pickerLimit.value = 12
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (showPicker.value) loadPickerCars()
  }, 300)
})

const loadMorePicker = () => {
  pickerLimit.value += 12
  loadPickerCars()
}

onMounted(() => {
  carsStore.fetchCars()
})

const formatPrice = (value) =>
  new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 })
    .format(Number(value || 0))
    .replace('MTN', 'MT')

const formatMileage = (value) =>
  new Intl.NumberFormat('pt-MZ').format(Number(value || 0)) + ' km'

const getWhatsappUrl = (car) => {
  const text = encodeURIComponent(
    `Olá! Vi o anúncio do carro "${car.title}" (${formatPrice(car.price)}) no portal myfeva e gostaria de falar consigo sobre ele.`
  )
  return `https://wa.me/${car.sellerWhatsapp}?text=${text}`
}

const availableCarsForPicker = computed(() => {
  const selectedIds = new Set(carsStore.compareList.map((c) => c.id))
  return pickerCars.value.filter((c) => !selectedIds.has(c.id))
})

const selectCarToCompare = (car) => {
  carsStore.toggleCompare(car)
  if (carsStore.compareList.length >= 3) {
    showPicker.value = false
  }
}

// Best-value highlights when comparing 2+ cars
const bestPrice = computed(() => {
  if (carsStore.compareList.length < 2) return null
  return Math.min(...carsStore.compareList.map((c) => Number(c.price || 0)))
})

const newestYear = computed(() => {
  if (carsStore.compareList.length < 2) return null
  return Math.max(...carsStore.compareList.map((c) => Number(c.year || 0)))
})

const lowestMileage = computed(() => {
  if (carsStore.compareList.length < 2) return null
  return Math.min(...carsStore.compareList.map((c) => Number(c.mileage || 0)))
})

const specSections = computed(() => {
  const list = carsStore.compareList
  const sections = [
    {
      title: 'Visão Geral',
      rows: [
        { label: 'Categoria', get: (c) => c.category || 'Sedan' },
        { label: 'Ano', get: (c) => c.year, highlight: (c) => newestYear.value && Number(c.year) === newestYear.value ? 'Mais recente' : '' },
        { label: 'Quilometragem', get: (c) => formatMileage(c.mileage), highlight: (c) => lowestMileage.value !== null && Number(c.mileage) === lowestMileage.value ? 'Menos km' : '' },
        { label: 'Condição', get: (c) => c.condition || 'N/D' },
        { label: 'Localização', get: (c) => c.location || 'N/D' }
      ]
    },
    {
      title: 'Motor & Desempenho',
      rows: [
        { label: 'Motor', get: (c) => c.engine || 'N/D' },
        { label: 'Cilindrada', get: (c) => c.specs?.displacement || 'N/D' },
        { label: 'Potência Máx.', get: (c) => c.specs?.power || 'N/D' },
        { label: 'Transmissão', get: (c) => c.transmission || 'N/D' },
        { label: 'Combustível', get: (c) => c.fuel || 'N/D' },
        { label: 'Tracção', get: (c) => c.specs?.drive || 'N/D' },
        { label: 'Volante', get: (c) => c.steering || 'N/D' }
      ]
    },
    {
      title: 'Dimensões & Garantia',
      rows: [
        { label: 'Cor Exterior', get: (c) => c.color || 'N/D' },
        { label: 'Lugares', get: (c) => c.specs?.seats || '5' },
        { label: 'Porta-bagagens', get: (c) => c.specs?.trunk || 'N/D' },
        { label: 'Garantia', get: (c) => c.specs?.warranty || '6 meses' }
      ]
    }
  ]

  if (!onlyDifferences.value || list.length < 2) return sections

  return sections
    .map((sec) => ({
      ...sec,
      rows: sec.rows.filter((row) => new Set(list.map((c) => String(row.get(c)))).size > 1)
    }))
    .filter((sec) => sec.rows.length > 0)
})

const allFeaturesUnion = computed(() => {
  const set = new Set()
  carsStore.compareList.forEach((c) => {
    if (Array.isArray(c.features)) c.features.forEach((f) => set.add(f))
  })
  return [...set]
})
</script>

<template>
  <div class="compare-root">
    <!-- Hero Header -->
    <div class="cmp-hero">
      <div class="container cmp-hero-row">
        <div>
          <span class="cmp-eyebrow"><Sparkles :size="14" /> Comparação Lado a Lado</span>
          <h1>Comparador de Viaturas</h1>
          <p>Compare especificações, preços, equipamentos e encontre a melhor escolha até 3 viaturas.</p>
        </div>
        <div class="cmp-hero-actions">
          <span class="cmp-count-pill">{{ carsStore.compareList.length }} / 3 selecionadas</span>
          <button
            v-if="carsStore.compareList.length < 3"
            class="btn btn-primary"
            @click="showPicker = true"
          >
            <Plus :size="16" /> Adicionar Viatura
          </button>
          <button
            v-if="carsStore.compareList.length > 0"
            class="btn-clear-cmp"
            @click="carsStore.clearCompare()"
          >
            <Trash2 :size="15" /> Limpar
          </button>
        </div>
      </div>
    </div>

    <div class="container cmp-body">
      <!-- Empty State -->
      <div v-if="carsStore.compareList.length === 0" class="cmp-empty-card" id="compare-empty-view">
        <div class="cmp-empty-icon"><ArrowLeftRight :size="36" /></div>
        <h2>Comece a sua comparação</h2>
        <p>Selecione até 3 viaturas diretamente aqui ou a partir do catálogo para comparar especificações e preços.</p>
        <div class="cmp-empty-actions">
          <button class="btn btn-primary" @click="showPicker = true">
            <Plus :size="17" /> Escolher Viaturas Agora
          </button>
          <RouterLink to="/cars" class="btn btn-outline" id="compare-empty-catalog-link">
            Explorar Catálogo
          </RouterLink>
        </div>
      </div>

      <!-- Comparison Matrix -->
      <div v-else class="cmp-matrix-wrap" id="compare-table-view">
        <div v-if="carsStore.compareList.length >= 2" class="cmp-toolbar">
          <label class="diff-toggle">
            <input type="checkbox" v-model="onlyDifferences" />
            <span>Mostrar apenas diferenças</span>
          </label>
          <span class="cmp-tip"><Award :size="15" /> Os melhores valores são destacados automaticamente</span>
        </div>

        <div class="cmp-scroll">
          <table class="cmp-table">
            <thead>
              <tr>
                <th class="cmp-corner">Especificação</th>
                <th v-for="car in carsStore.compareList" :key="car.id" class="cmp-car-col">
                  <div class="cmp-car-card">
                    <button
                      class="cmp-remove-btn"
                      @click="carsStore.toggleCompare(car)"
                      title="Remover"
                      :id="'remove-compare-btn-' + car.id"
                    >
                      <X :size="15" />
                    </button>
                    <RouterLink :to="getCarPath(car)" class="cmp-car-link">
                      <img :src="car.image" :alt="car.title" />
                      <h3>{{ car.title }}</h3>
                    </RouterLink>
                    <div class="cmp-price-wrap">
                      <strong class="cmp-price">{{ formatPrice(car.price) }}</strong>
                      <span v-if="bestPrice !== null && Number(car.price) === bestPrice" class="win-badge">
                        Melhor Preço
                      </span>
                    </div>
                  </div>
                </th>
                <th v-for="n in (3 - carsStore.compareList.length)" :key="'ph-' + n" class="cmp-ph-col">
                  <button class="cmp-add-slot" @click="showPicker = true" :id="'add-compare-slot-link-' + n">
                    <Plus :size="24" />
                    <strong>Adicionar Viatura</strong>
                    <small>Escolher do stock</small>
                  </button>
                </th>
              </tr>
            </thead>

            <tbody>
              <template v-for="sec in specSections" :key="sec.title">
                <tr class="cmp-section-row">
                  <td colspan="4">{{ sec.title }}</td>
                </tr>
                <tr v-for="row in sec.rows" :key="row.label">
                  <td class="cmp-label">{{ row.label }}</td>
                  <td v-for="car in carsStore.compareList" :key="row.label + '-' + car.id" class="cmp-val">
                    <span>{{ row.get(car) }}</span>
                    <span v-if="row.highlight && row.highlight(car)" class="win-pill">
                      {{ row.highlight(car) }}
                    </span>
                  </td>
                  <td v-for="n in (3 - carsStore.compareList.length)" :key="row.label + '-ph-' + n" class="cmp-val cmp-muted">—</td>
                </tr>
              </template>

              <!-- Features comparison -->
              <template v-if="allFeaturesUnion.length > 0 && !onlyDifferences">
                <tr class="cmp-section-row">
                  <td colspan="4">Equipamentos &amp; Características</td>
                </tr>
                <tr v-for="feat in allFeaturesUnion" :key="feat">
                  <td class="cmp-label">{{ feat }}</td>
                  <td v-for="car in carsStore.compareList" :key="feat + '-' + car.id" class="cmp-val">
                    <span v-if="(car.features || []).includes(feat)" class="feat-yes"><Check :size="16" /></span>
                    <span v-else class="cmp-muted">—</span>
                  </td>
                  <td v-for="n in (3 - carsStore.compareList.length)" :key="feat + '-ph-' + n" class="cmp-val cmp-muted">—</td>
                </tr>
              </template>

              <!-- Actions row -->
              <tr class="cmp-actions-row">
                <td class="cmp-label">Ações</td>
                <td v-for="car in carsStore.compareList" :key="'act-' + car.id" class="cmp-val">
                  <div class="cmp-btn-stack">
                    <RouterLink :to="getCarPath(car)" class="btn btn-primary btn-xs">
                      <Eye :size="14" /> Ver Detalhes
                    </RouterLink>
                    <a :href="getWhatsappUrl(car)" target="_blank" rel="noopener" class="btn btn-wa btn-xs" :id="'compare-whatsapp-btn-' + car.id">
                      <MessageCircle :size="14" /> WhatsApp
                    </a>
                    <a :href="'tel:' + car.sellerPhone" class="btn btn-outline btn-xs" :id="'compare-phone-btn-' + car.id">
                      <Phone :size="14" /> Ligar
                    </a>
                  </div>
                </td>
                <td v-for="n in (3 - carsStore.compareList.length)" :key="'act-ph-' + n" class="cmp-val cmp-muted">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal: Car Picker -->
    <div v-if="showPicker" class="picker-backdrop" @click.self="showPicker = false">
      <div class="picker-modal">
        <div class="picker-head">
          <h3>Selecionar Viatura para Comparar ({{ carsStore.compareList.length }}/3)</h3>
          <button class="picker-close" @click="showPicker = false"><X :size="18" /></button>
        </div>
        <div class="picker-filters">
          <div class="picker-search">
            <Search :size="16" />
            <input v-model="pickerSearch" placeholder="Pesquisar por marca, modelo ou título..." />
          </div>
          <select v-model="pickerMake" class="picker-make-select">
            <option value="">Todas as Marcas</option>
            <option v-for="m in ALL_CAR_MAKES" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
        <div class="picker-list">
          <p v-if="pickerLoading" class="picker-empty">A procurar viaturas...</p>
          <p v-else-if="availableCarsForPicker.length === 0" class="picker-empty">
            Nenhuma viatura encontrada. Refine a marca ou pesquisa.
          </p>
          <button
            v-for="car in availableCarsForPicker"
            :key="car.id"
            class="picker-item"
            @click="selectCarToCompare(car)"
          >
            <img :src="car.image" :alt="car.title" />
            <div class="picker-item-info">
              <strong>{{ car.title }}</strong>
              <small>{{ car.year }} · {{ formatMileage(car.mileage) }} · {{ car.location }}</small>
            </div>
            <span class="picker-item-price">{{ formatPrice(car.price) }}</span>
            <span class="picker-add-tag"><Plus :size="15" /></span>
          </button>
          <button
            v-if="!pickerLoading && pickerCars.length >= pickerLimit"
            class="btn btn-outline btn-xs"
            style="margin-top:6px;align-self:center;"
            @click="loadMorePicker"
          >
            Carregar mais viaturas
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.compare-root { min-height: 80vh; background: var(--bg-main); padding-bottom: 72px; }
.cmp-hero { background: linear-gradient(115deg, #081a38, #103e83); color: #fff; padding: 42px 0; }
.cmp-hero-row { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.cmp-eyebrow { display: inline-flex; align-items: center; gap: 6px; color: var(--primary); font-weight: 700; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; }
.cmp-hero h1 { color: #fff; font-size: 2rem; margin: 6px 0 4px; }
.cmp-hero p { color: #a7b4cc; font-size: 0.94rem; }
.cmp-hero-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.cmp-count-pill { background: rgba(255,255,255,0.12); color: #fff; padding: 8px 14px; border-radius: 999px; font-weight: 700; font-size: 0.84rem; }
.btn-clear-cmp { display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.24); color: #fff; padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 600; }
.btn-clear-cmp:hover { background: rgba(239,68,68,0.28); }

.cmp-body { margin-top: 28px; }
.cmp-empty-card { background: #fff; border: 1px solid var(--border-card); border-radius: 20px; padding: 56px 24px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; box-shadow: var(--shadow-sm); }
.cmp-empty-icon { width: 72px; height: 72px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; }
.cmp-empty-card p { max-width: 480px; color: var(--text-secondary); }
.cmp-empty-actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 6px; }

.cmp-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.diff-toggle { display: inline-flex; align-items: center; gap: 8px; background: #fff; border: 1px solid var(--border-color); padding: 8px 14px; border-radius: 10px; font-weight: 600; font-size: 0.86rem; cursor: pointer; }
.cmp-tip { display: inline-flex; align-items: center; gap: 6px; font-size: 0.84rem; color: #059669; font-weight: 600; }

.cmp-scroll { background: #fff; border: 1px solid var(--border-card); border-radius: 18px; overflow-x: auto; box-shadow: var(--shadow-md); }
.cmp-table { width: 100%; border-collapse: collapse; min-width: 780px; }
.cmp-table th, .cmp-table td { border-bottom: 1px solid #eef2f8; border-right: 1px solid #eef2f8; padding: 14px 16px; vertical-align: middle; }
.cmp-table th:last-child, .cmp-table td:last-child { border-right: none; }
.cmp-corner { width: 200px; text-align: left; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-secondary); background: #f8fafc; }
.cmp-car-col, .cmp-ph-col { width: 26%; vertical-align: top; }

.cmp-car-card { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding-top: 6px; }
.cmp-remove-btn { position: absolute; top: 0; right: 0; width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--border-color); background: #fff; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.cmp-remove-btn:hover { background: #fee2e2; color: #dc2626; border-color: #fecaca; }
.cmp-car-link img { width: 170px; height: 110px; object-fit: contain; margin: 0 auto; }
.cmp-car-link h3 { font-size: 0.98rem; color: var(--text-dark); margin: 4px 0 0; }
.cmp-car-link:hover h3 { color: var(--primary); }
.cmp-price-wrap { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.cmp-price { font-family: var(--font-heading); font-size: 1.2rem; color: var(--primary); }
.win-badge { background: #d1fae5; color: #065f46; font-size: 0.72rem; font-weight: 800; padding: 2px 10px; border-radius: 999px; }

.cmp-add-slot { width: 100%; height: 185px; border: 2px dashed var(--border-color); border-radius: 14px; background: #f8fafc; color: var(--text-secondary); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; cursor: pointer; transition: all 0.2s; }
.cmp-add-slot:hover { border-color: var(--primary); color: var(--primary); background: #fff9f2; }
.cmp-add-slot strong { font-size: 0.92rem; }
.cmp-add-slot small { font-size: 0.78rem; }

.cmp-section-row td { background: #f1f5f9; font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-dark); padding: 10px 16px; }
.cmp-label { font-weight: 600; font-size: 0.88rem; color: var(--text-secondary); background: #fafcff; }
.cmp-val { text-align: center; font-size: 0.9rem; font-weight: 600; color: var(--text-dark); }
.cmp-muted { color: #94a3b8; }
.win-pill { display: inline-block; margin-left: 6px; background: #d1fae5; color: #065f46; font-size: 0.7rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; }
.feat-yes { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: #d1fae5; color: #059669; }

.cmp-btn-stack { display: flex; flex-direction: column; gap: 6px; }
.btn-xs { padding: 8px 12px; font-size: 0.82rem; justify-content: center; }
.btn-wa { background: #f0fdf4; border: 1px solid #16a34a; color: #16a34a; }
.btn-wa:hover { background: #16a34a; color: #fff; }

/* Picker Modal */
.picker-backdrop { position: fixed; inset: 0; background: rgba(7, 19, 41, 0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 999; }
.picker-modal { background: #fff; border-radius: 18px; width: 100%; max-width: 580px; max-height: 85vh; display: flex; flex-direction: column; padding: 22px; box-shadow: 0 24px 60px rgba(0,0,0,0.22); }
.picker-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.picker-close { background: #f1f5f9; border: 0; width: 32px; height: 32px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.picker-filters { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
.picker-search { flex: 1; min-width: 200px; display: flex; align-items: center; gap: 8px; border: 1px solid var(--border-color); border-radius: 10px; padding: 8px 12px; background: #f8fafc; }
.picker-make-select { border: 1px solid var(--border-color); border-radius: 10px; padding: 8px 12px; background: #fff; font: inherit; font-size: 0.88rem; }
.picker-search input { border: 0; background: transparent; outline: none; width: 100%; font: inherit; }
.picker-list { overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.picker-empty { text-align: center; padding: 24px; color: var(--text-secondary); }
.picker-item { display: flex; align-items: center; gap: 12px; border: 1px solid var(--border-card); background: #fff; border-radius: 12px; padding: 10px 12px; cursor: pointer; text-align: left; transition: all 0.15s; }
.picker-item:hover { border-color: var(--primary); background: #fff9f2; }
.picker-item img { width: 68px; height: 46px; object-fit: contain; flex-shrink: 0; }
.picker-item-info { flex: 1; }
.picker-item-info strong { display: block; font-size: 0.9rem; color: var(--text-dark); }
.picker-item-info small { color: var(--text-secondary); font-size: 0.78rem; }
.picker-item-price { font-weight: 700; color: var(--primary); font-size: 0.88rem; white-space: nowrap; }
.picker-add-tag { width: 28px; height: 28px; border-radius: 8px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; }
</style>
