<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { useUIStore } from '../stores/ui'
import { DEFAULT_CAR_FEATURES } from '../data/carCatalog'
import CarCard from '../components/CarCard.vue'
import {
  Heart, BarChart3, Phone, MessageCircle,
  ArrowLeft, ShieldCheck, MapPin, Star, ShoppingCart
} from '@lucide/vue'

const route  = useRoute()
const router = useRouter()
const carsStore = useCarsStore()
const auth = useAuthStore()
const client = useClientStore()
const ui = useUIStore()

const carId = computed(() => route.params.id)
const car   = computed(() => carsStore.cars.find(c => c.id === carId.value))
const cartFeedback = ref(false)

const recordView = () => {
  if (carId.value) client.trackActivity({ carId: carId.value })
}
onMounted(recordView)
watch(carId, recordView)

const isFavorite = computed(() => car.value ? carsStore.favorites.includes(car.value.id) : false)
const isCompared  = computed(() => car.value ? carsStore.compareList.some(c => c.id === car.value.id) : false)
const isInCart = computed(() => car.value ? client.cart.some(c => c.id === car.value.id) : false)

const toggleFav  = () => {
  if (!car.value) return
  carsStore.toggleFavorite(car.value.id)
  if (auth.isAuthenticated) client.toggleFavoriteApi(car.value.id).catch(() => {})
}
const toggleComp = () => car.value && carsStore.toggleCompare(car.value)

const addToCart = async () => {
  if (!car.value) return
  if (!auth.isAuthenticated) {
    ui.openLogin()
    return
  }
  try {
    await client.addToCart(car.value.id)
    cartFeedback.value = true
    setTimeout(() => { cartFeedback.value = false }, 2200)
  } catch (err) {
    alert(err.message || 'Não foi possível adicionar ao carrinho.')
  }
}

const formatPrice = (v) =>
  v ? new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 })
        .format(v).replace('MTN', 'MT') : ''

const formatMileage = (v) => v ? new Intl.NumberFormat('pt-MZ').format(v) + ' km' : ''

const similarCars = computed(() => car.value
  ? carsStore.cars.filter(c => c.id !== car.value.id).slice(0, 3)
  : [])

const whatsappUrl = computed(() => {
  if (!car.value) return ''
  const text = encodeURIComponent(
    `Olá! Vi o anúncio do carro "${car.value.title}" (${formatPrice(car.value.price)}) no portal myfeva e gostaria de obter mais informações.`
  )
  return `https://wa.me/${car.value.sellerWhatsapp}?text=${text}`
})

const thumbs = computed(() => {
  if (!car.value) return []
  if (Array.isArray(car.value.images) && car.value.images.length > 0) {
    return car.value.images
  }
  return [car.value.image]
})

const activeThumb = ref(0)
const activeTab   = ref('features') // 'features' | 'specs'

const topFeatures = computed(() => {
  if (car.value && Array.isArray(car.value.features) && car.value.features.length > 0) {
    return car.value.features
  }
  return DEFAULT_CAR_FEATURES.slice(0, 10)
})

const s = computed(() => car.value?.specs || {})

const specColumns = computed(() => car.value ? [
  {
    title: 'Motor & Transmissão',
    rows: [
      ['Tipo de Motor',    car.value.engine || 'N/D'],
      ['Cilindrada',       s.value.displacement || car.value.displacement || 'N/D'],
      ['Potência Máx.',   s.value.power || car.value.power || 'N/D'],
      ['Binário Máx.',    s.value.torque || car.value.torque || 'N/D'],
      ['Nº Cilindros',    s.value.cylinders || car.value.cylinders || 'N/D'],
      ['Transmissão',     car.value.transmission || 'Automática'],
      ['Caixa de Velocidades', s.value.gearbox || car.value.gearbox || 'N/D'],
      ['Tracção',         s.value.drive || car.value.drive || 'N/D'],
    ]
  },
  {
    title: 'Dimensões & Peso',
    rows: [
      ['Comprimento',     s.value.length || car.value.length || 'N/D'],
      ['Largura',         s.value.width  || car.value.width  || 'N/D'],
      ['Altura',          s.value.height || car.value.height || 'N/D'],
      ['Distância Eixos', s.value.wheelbase || car.value.wheelbase || 'N/D'],
      ['Peso em Ordem de Marcha', s.value.weight || car.value.weight || 'N/D'],
      ['Capacidade Reservatório', s.value.tankCapacity || car.value.tankCapacity || 'N/D'],
      ['Porta-bagagens',  s.value.trunk || car.value.trunk || 'N/D'],
      ['Lugares',         s.value.seats || car.value.seats || '5'],
    ]
  },
  {
    title: 'Segurança & Conforto',
    rows: [
      ['Ano',          car.value.year || 'N/D'],
      ['Quilometragem', formatMileage(car.value.mileage)],
      ['Cor',          car.value.color || 'N/D'],
      ['Combustível',  car.value.fuel || 'N/D'],
      ['Volante',      car.value.steering || 'N/D'],
      ['Condição',     car.value.condition || 'N/D'],
      ['Localização',  car.value.location + ', Moçambique'],
      ['Garantia',     s.value.warranty || '6 meses (peças mecânicas)'],
      ['Documentação', s.value.documentation || 'Completa & Verificada'],
    ]
  }
] : [])
</script>

<template>
  <div class="car-details-root">
  <!-- ─── NOT FOUND ─────────────────────────────────────────── -->
  <div v-if="!car" class="not-found-page">
    <h2>Viatura não encontrada</h2>
    <p>O veículo que procura não existe ou já foi vendido.</p>
    <RouterLink to="/cars" class="btn btn-primary" id="not-found-back-catalog-btn">
      Ir para o Catálogo
    </RouterLink>
  </div>

  <template v-else>
    <!-- ─── HERO BANNER ──────────────────────────────────────── -->
    <div class="details-hero-banner">
      <div class="hero-overlay"></div>
      <div class="hero-content container">
        <div class="hero-left">
          <span class="hero-eyebrow">Detalhe da Viatura</span>
          <h1 class="hero-title">{{ car.title }}</h1>
        </div>
        <nav class="hero-breadcrumb">
          <RouterLink to="/" class="bc-link">Início</RouterLink>
          <span class="bc-sep">»</span>
          <RouterLink to="/cars" class="bc-link">Viaturas</RouterLink>
          <span class="bc-sep">»</span>
          <span class="bc-current">{{ car.make }} {{ car.model }}</span>
        </nav>
      </div>
    </div>

    <!-- ─── MAIN CONTENT ─────────────────────────────────────── -->
    <div class="details-main container">

      <!-- TOP: Image left + Info right -->
      <div class="details-top-grid">

        <!-- LEFT: main image + thumbnails -->
        <div class="image-col">
          <div class="main-image-box">
            <img
              :src="thumbs[activeThumb]"
              :alt="car.title"
              class="main-img"
            />
            <span class="condition-badge">{{ car.condition }}</span>
          </div>
          <div class="thumb-strip">
            <button
              v-for="(t, i) in thumbs"
              :key="i"
              class="thumb-btn"
              :class="{ active: activeThumb === i }"
              @click="activeThumb = i"
            >
              <img :src="t" :alt="'Vista ' + (i+1)" class="thumb-img" />
            </button>
          </div>
        </div>

        <!-- RIGHT: title / rating / price / actions -->
        <div class="info-col">
          <h2 class="car-title">{{ car.title }}</h2>
          <p class="car-desc">{{ car.description }}</p>

          <!-- Stars -->
          <div class="rating-row">
            <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= 4 }">★</span>
            <span class="review-count">4.8 · 2.400 avaliações</span>
          </div>

          <!-- Price -->
          <div class="price-block">
            <span class="price-main">{{ formatPrice(car.price) }}</span>
            <span class="price-note">* Preço de parque certificado em Moçambique</span>
          </div>

          <!-- CTA Buttons -->
          <div class="cta-buttons">
            <button @click="addToCart" class="btn btn-primary btn-cta" id="details-cart-btn">
              <ShoppingCart :size="17" />
              {{ cartFeedback ? 'Adicionado!' : (isInCart ? 'No Carrinho' : 'Adicionar ao Carrinho') }}
            </button>
            <a :href="whatsappUrl" target="_blank" rel="noopener" class="btn btn-outline btn-cta" id="details-whatsapp-btn">
              <MessageCircle :size="17" />
              WhatsApp
            </a>
            <a :href="'tel:' + car.sellerPhone" class="btn btn-outline btn-cta" id="details-phone-btn">
              <Phone :size="17" />
              {{ car.sellerPhone }}
            </a>
          </div>

          <!-- Quick badges -->
          <div class="quick-badges">
            <span class="qb"><ShieldCheck :size="14" /> Documentação Verificada</span>
            <span class="qb"><MapPin :size="14" /> {{ car.location }}</span>
            <span class="qb">📅 {{ car.year }}</span>
            <span class="qb">⛽ {{ car.fuel }}</span>
          </div>

          <!-- Seller -->
          <div class="seller-row">
            <div class="seller-avatar">{{ car.sellerName?.charAt(0) }}</div>
            <div>
              <span class="seller-name">{{ car.sellerName }}</span>
              <span class="seller-tag">Vendedor Verificado myfeva</span>
            </div>
            <div class="seller-actions">
              <button class="icon-btn" :class="{ active: isFavorite }" @click="toggleFav" title="Guardar">
                <Heart :size="18" :class="{ filled: isFavorite }" />
              </button>
              <button class="icon-btn" :class="{ active: isCompared }" @click="toggleComp" title="Comparar">
                <BarChart3 :size="18" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── TABS ─────────────────────────────────────────── -->
      <div class="tabs-block">
        <div class="tabs-nav">
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'features' }"
            @click="activeTab = 'features'"
            id="tab-features"
          >
            Principais Características
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'specs' }"
            @click="activeTab = 'specs'"
            id="tab-specs"
          >
            Especificações Técnicas
          </button>
        </div>
        <div class="tab-divider"></div>

        <!-- Features tab -->
        <div v-if="activeTab === 'features'" class="features-grid">
          <div
            v-for="(feat, i) in topFeatures"
            :key="i"
            class="feature-row"
          >
            <span class="feat-text">{{ feat }}</span>
            <span class="feat-check">✓</span>
          </div>
        </div>

        <!-- Specs tab -->
        <div v-if="activeTab === 'specs'" class="specs-columns">
          <div v-for="col in specColumns" :key="col.title" class="spec-col">
            <h4 class="spec-col-title">{{ col.title }}</h4>
            <div class="spec-col-divider"></div>
            <div v-for="([label, value]) in col.rows" :key="label" class="spec-row">
              <span class="spec-label">{{ label }}</span>
              <span class="spec-value">{{ value }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── SIMILAR CARS ─────────────────────────────────── -->
      <section class="similar-section">
        <h2 class="similar-title">Viaturas Semelhantes</h2>
        <div class="similar-grid">
          <div v-for="sc in similarCars" :key="sc.id">
            <CarCard :car="sc" />
          </div>
        </div>
      </section>
    </div>
  </template>
  </div>
</template>

<style scoped>
/* ─── Not Found ─────────────────────────────────────────────── */
.not-found-page {
  padding: 100px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

/* ─── Hero Banner ───────────────────────────────────────────── */
.details-hero-banner {
  position: relative;
  height: 160px;
  background: url('/images/mercedes.png') center/cover no-repeat;
  display: flex;
  align-items: center;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: rgba(40, 30, 20, 0.62);
}
.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.hero-eyebrow {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--primary);
  margin-bottom: 4px;
}
.hero-title {
  font-family: var(--font-heading);
  font-size: 1.6rem;
  font-weight: 800;
  color: #fff;
  margin: 0;
}
.hero-breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.7);
}
.bc-link { color: rgba(255,255,255,0.7); text-decoration: none; }
.bc-link:hover { color: var(--primary); }
.bc-sep { opacity: 0.5; }
.bc-current { color: #fff; font-weight: 600; }

/* ─── Main Content ──────────────────────────────────────────── */
.details-main {
  padding: 48px 24px 80px;
}

/* ─── Top Grid: image | info ────────────────────────────────── */
.details-top-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 52px;
  align-items: start;
  margin-bottom: 56px;
}
@media (max-width: 860px) {
  .details-top-grid { grid-template-columns: 1fr; gap: 28px; }
}

/* Image column */
.image-col { display: flex; flex-direction: column; gap: 16px; }

.main-image-box {
  position: relative;
  background: #f5f5f5;
  border-radius: 12px;
  overflow: hidden;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.main-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}
.condition-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  background: var(--primary);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 999px;
}

/* Thumbnail strip */
.thumb-strip {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.thumb-btn {
  width: 72px;
  height: 54px;
  border-radius: 8px;
  border: 2px solid transparent;
  background: #f0f0f0;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
  transition: border-color 0.2s;
}
.thumb-btn.active { border-color: var(--primary); }
.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
}

/* Info column */
.info-col { display: flex; flex-direction: column; gap: 18px; }

.car-title {
  font-family: var(--font-heading);
  font-size: 1.65rem;
  font-weight: 800;
  color: var(--text-dark);
  line-height: 1.25;
  margin: 0;
}

.car-desc {
  font-size: 0.9rem;
  color: #888;
  line-height: 1.7;
  margin: 0;
}

/* Stars */
.rating-row {
  display: flex;
  align-items: center;
  gap: 3px;
}
.star { font-size: 1.25rem; color: #ddd; }
.star.filled { color: #f5a623; }
.review-count {
  margin-left: 8px;
  font-size: 0.82rem;
  color: #999;
}

/* Price */
.price-block { display: flex; flex-direction: column; gap: 4px; }
.price-main {
  font-family: var(--font-heading);
  font-size: 2rem;
  font-weight: 800;
  color: var(--primary);
}
.price-note { font-size: 0.78rem; color: #aaa; }

/* CTA buttons */
.cta-buttons { display: flex; flex-direction: column; gap: 10px; }
.btn-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 24px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.92rem;
  cursor: pointer;
  text-decoration: none;
  border: 2px solid transparent;
  transition: all 0.22s ease;
}
.btn-outline {
  border-color: var(--primary);
  color: var(--primary);
  background: transparent;
}
.btn-outline:hover { background: var(--primary); color: #fff; }

/* Quick badges */
.quick-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.qb {
  display: flex;
  align-items: center;
  gap: 5px;
  background: #f5f1ee;
  border-radius: 999px;
  padding: 5px 13px;
  font-size: 0.78rem;
  color: #555;
  font-weight: 600;
}

/* Seller row */
.seller-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border-radius: 10px;
  background: #f7faff;
  border: 1px solid #eee;
}
.seller-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, #f89c21 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.2rem;
  color: #fff;
  flex-shrink: 0;
}
.seller-name {
  display: block;
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--text-dark);
}
.seller-tag {
  display: block;
  font-size: 0.75rem;
  color: #999;
  margin-top: 1px;
}
.seller-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
.icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid #e5e5e5;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #888;
  transition: all 0.2s;
}
.icon-btn:hover, .icon-btn.active { border-color: var(--primary); color: var(--primary); background: #f1f7ff; }
.icon-btn .filled { fill: var(--primary); }

/* ─── Tabs ──────────────────────────────────────────────────── */
.tabs-block { margin-bottom: 60px; }

.tabs-nav {
  display: flex;
  gap: 0;
}
.tab-btn {
  background: none;
  border: none;
  font-family: var(--font-heading);
  font-size: 0.98rem;
  font-weight: 700;
  color: #999;
  cursor: pointer;
  padding: 12px 24px 12px 0;
  position: relative;
  margin-right: 28px;
  transition: color 0.2s;
}
.tab-btn::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  border-radius: 2px;
  background: transparent;
  transition: background 0.2s;
}
.tab-btn.active { color: var(--primary); }
.tab-btn.active::after { background: var(--primary); }

.tab-divider {
  height: 1px;
  background: #eee;
  margin-bottom: 36px;
}

/* Features grid — 2 columns */
.features-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}
@media (max-width: 600px) { .features-grid { grid-template-columns: 1fr; } }

.feature-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid #f0f0f0;
  padding-right: 40px;
}
.features-grid .feature-row:nth-child(even) { padding-right: 0; padding-left: 40px; }
.feat-text { font-size: 0.88rem; color: #555; }
.feat-check { color: var(--primary); font-weight: 700; font-size: 1.1rem; }

/* Specs — 3 columns */
.specs-columns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
}
@media (max-width: 860px) { .specs-columns { grid-template-columns: 1fr; gap: 28px; } }

.spec-col-title {
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 800;
  color: var(--text-dark);
  margin: 0 0 8px 0;
}
.spec-col-divider {
  height: 2px;
  background: var(--primary);
  width: 40px;
  border-radius: 2px;
  margin-bottom: 16px;
}
.spec-row {
  display: flex;
  justify-content: space-between;
  padding: 9px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
}
.spec-label {
  font-size: 0.82rem;
  color: var(--primary);
  font-weight: 500;
}
.spec-value {
  font-size: 0.82rem;
  color: #444;
  font-weight: 600;
  text-align: right;
}

/* ─── Similar Cars ──────────────────────────────────────────── */
.similar-section { border-top: 1px solid #eee; padding-top: 50px; }
.similar-title {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--text-dark);
  margin-bottom: 28px;
}
.similar-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}
@media (max-width: 768px) { .similar-grid { grid-template-columns: 1fr; } }
</style>
