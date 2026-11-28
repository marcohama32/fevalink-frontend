<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { useUIStore } from '../stores/ui'
import { apiFetch } from '../services/api'
import { DEFAULT_CAR_FEATURES } from '../data/carCatalog'
import { extractCarId, getCarPath } from '../utils/carUrl'
import CarCard from '../components/CarCard.vue'
import {
  Heart, BarChart3, Phone, MessageCircle,
  ArrowLeft, ShieldCheck, MapPin, ShoppingCart, ChevronLeft, ChevronRight, CalendarDays, Gauge, Fuel
} from '@lucide/vue'

const route  = useRoute()
const router = useRouter()
const carsStore = useCarsStore()
const auth = useAuthStore()
const client = useClientStore()
const ui = useUIStore()

const carId = computed(() => extractCarId(route.params.slug || route.params.id))
const fetchedCar = ref(null)
const detailLoading = ref(false)
const car = computed(() => carsStore.cars.find(c => String(c.id) === String(carId.value)) || fetchedCar.value)
watch(car, (loaded) => {
  if (loaded) {
    const target = getCarPath(loaded)
    if (route.path !== target) router.replace(target)
  }
}, { immediate: true })
watch(carId, async (id) => {
  fetchedCar.value = null
  if (carsStore.cars.some(c => String(c.id) === String(id))) return
  detailLoading.value = true
  try {
    const data = await apiFetch(`/cars/${encodeURIComponent(id)}`)
    if (String(id) === String(carId.value)) fetchedCar.value = data.car || null
  } catch {
    // The not-found state below also covers a temporarily unavailable API.
  } finally {
    detailLoading.value = false
  }
}, { immediate: true })
const cartFeedback = ref(false)
const showBuyModal = ref(false)
const buyPaymentMethod = ref('Reserva / Transferência')
const buyNotes = ref('')
const buyLoading = ref(false)
const buyError = ref('')
const buyOrderId = ref(null)

const openBuyModal = () => {
  if (!auth.isAuthenticated) {
    ui.openLogin()
    return
  }
  buyError.value = ''
  buyOrderId.value = null
  showBuyModal.value = true
}

const confirmDirectPurchase = async () => {
  if (!car.value) return
  buyError.value = ''
  buyLoading.value = true
  try {
    const orderId = await client.checkout(buyPaymentMethod.value, buyNotes.value, car.value.id)
    buyOrderId.value = orderId
    buyNotes.value = ''
  } catch (err) {
    buyError.value = err.message || 'Não foi possível concluir o pedido.'
  } finally {
    buyLoading.value = false
  }
}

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
watch(carId, () => { activeThumb.value = 0 })
const changeImage = (step) => { activeThumb.value = (activeThumb.value + step + thumbs.value.length) % thumbs.value.length }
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
      ['Garantia',     s.value.warranty || 'A confirmar com o vendedor'],
      ['Documentação', s.value.documentation || 'A confirmar com o vendedor'],
    ]
  }
] : [])
</script>

<template>
  <div class="car-details-root">
  <!-- ─── NOT FOUND ─────────────────────────────────────────── -->
  <div v-if="detailLoading && !car" class="not-found-page">
    <h2>A carregar viatura...</h2>
  </div>
  <div v-else-if="!car" class="not-found-page">
    <h2>Viatura não encontrada</h2>
    <p>O veículo que procura não existe ou já foi vendido.</p>
    <RouterLink to="/cars" class="btn btn-primary" id="not-found-back-catalog-btn">
      Ir para o Catálogo
    </RouterLink>
  </div>

  <template v-else>
    <!-- ─── PAGE HEADER ──────────────────────────────────────── -->
    <div class="details-hero-banner">
      <div class="hero-content container">
        <div class="hero-left">
          <span class="hero-eyebrow">VIATURA À VENDA · {{ car.location }}</span>
          <h1 class="hero-title">{{ car.title }}</h1>
          <p class="hero-subtitle"><MapPin :size="15" /> {{ car.location }}, Moçambique <span>·</span> Ref. #{{ car.id }}</p>
        </div>
        <nav class="hero-breadcrumb">
          <RouterLink to="/cars" class="bc-link"><ArrowLeft :size="16" /> Voltar ao catálogo</RouterLink>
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
            <span class="image-counter">{{ activeThumb + 1 }} / {{ thumbs.length }}</span>
            <button v-if="thumbs.length > 1" class="gallery-arrow gallery-prev" @click="changeImage(-1)" aria-label="Fotografia anterior"><ChevronLeft :size="20" /></button>
            <button v-if="thumbs.length > 1" class="gallery-arrow gallery-next" @click="changeImage(1)" aria-label="Fotografia seguinte"><ChevronRight :size="20" /></button>
          </div>
          <div class="thumb-strip">
            <button
              v-for="(t, i) in thumbs"
              :key="i"
              class="thumb-btn"
              :class="{ active: activeThumb === i }"
              @click="activeThumb = i"
              :aria-label="'Mostrar fotografia ' + (i + 1)"
            >
              <img :src="t" :alt="'Vista ' + (i+1)" class="thumb-img" />
            </button>
          </div>
        </div>

        <!-- RIGHT: title / rating / price / actions -->
        <div class="info-col">
          <!-- Price -->
          <div class="price-block">
            <span class="price-kicker">PREÇO ANUNCIADO</span>
            <span class="price-main">{{ formatPrice(car.price) }}</span>
            <span class="price-note">Confirme disponibilidade e condições com o vendedor.</span>
          </div>

          <!-- Key Highlights -->
          <div class="highlights-grid">
            <div class="hl-item"><CalendarDays :size="19" /><span>Ano</span><strong>{{ car.year || '—' }}</strong></div>
            <div class="hl-item"><Gauge :size="19" /><span>Quilometragem</span><strong>{{ formatMileage(car.mileage) || '—' }}</strong></div>
            <div class="hl-item"><Fuel :size="19" /><span>Combustível</span><strong>{{ car.fuel || '—' }}</strong></div>
            <div class="hl-item"><ShieldCheck :size="19" /><span>Transmissão</span><strong>{{ car.transmission || '—' }}</strong></div>
          </div>

          <!-- CTA Buttons (2x2 Grid) -->
          <div class="cta-buttons">
            <button @click="openBuyModal" class="btn btn-primary btn-cta" id="details-buy-btn">
              Reservar esta viatura
            </button>
            <button @click="addToCart" class="btn btn-cta btn-cart-outline" id="details-cart-btn">
              <ShoppingCart :size="17" />
              {{ cartFeedback ? 'Adicionado!' : (isInCart ? 'No Carrinho' : 'Adicionar ao Carrinho') }}
            </button>
            <a :href="whatsappUrl" target="_blank" rel="noopener" class="btn btn-cta btn-whatsapp" id="details-whatsapp-btn">
              <MessageCircle :size="17" />
              WhatsApp
            </a>
            <a :href="'tel:' + car.sellerPhone" class="btn btn-cta btn-call-outline" id="details-phone-btn">
              <Phone :size="17" />
              {{ car.sellerPhone }}
            </a>
          </div>

          <!-- Seller -->
          <div class="seller-row">
            <div class="seller-avatar">{{ car.sellerName?.charAt(0) }}</div>
            <div>
              <span class="seller-name">{{ car.sellerName }}</span>
              <span class="seller-tag">Vendedor da viatura</span>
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

      <section v-if="car.description" class="description-section">
        <span class="section-eyebrow">SOBRE A VIATURA</span>
        <h2>Descrição</h2>
        <p>{{ car.description }}</p>
      </section>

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

  <!-- Quick Purchase Modal -->
  <div v-if="showBuyModal && car" class="buy-backdrop" @click.self="showBuyModal = false">
    <div class="buy-modal">
      <div class="buy-head">
        <h3>Comprar / Reservar Viatura</h3>
        <button type="button" class="buy-close" @click="showBuyModal = false">×</button>
      </div>

      <div v-if="buyOrderId" class="buy-success">
        <h4>Pedido #{{ buyOrderId }} registado!</h4>
        <p>Enviámos a confirmação para o seu email. Pode acompanhar o estado na sua área de cliente.</p>
        <div class="buy-actions">
          <button type="button" class="btn btn-outline" @click="showBuyModal = false">Fechar</button>
          <RouterLink to="/minha-conta" class="btn btn-primary">Ver Minhas Compras</RouterLink>
        </div>
      </div>

      <form v-else @submit.prevent="confirmDirectPurchase" class="buy-form">
        <div class="buy-car-row">
          <img :src="car.image" :alt="car.title" />
          <div>
            <strong>{{ car.title }}</strong>
            <span>{{ formatPrice(car.price) }}</span>
          </div>
        </div>
        <p v-if="buyError" class="buy-error">{{ buyError }}</p>
        <label>Método de Pagamento
          <select v-model="buyPaymentMethod">
            <option>Reserva / Transferência</option>
            <option>Financiamento Bancário</option>
            <option>Pagamento Presencial</option>
          </select>
        </label>
        <label>Observações (opcional)
          <textarea v-model="buyNotes" rows="2" placeholder="Ex: Pretendo agendar entrega/test-drive..."></textarea>
        </label>
        <div class="buy-actions">
          <button type="button" class="btn btn-outline" @click="showBuyModal = false">Cancelar</button>
          <button type="submit" class="btn btn-primary" :disabled="buyLoading">
            {{ buyLoading ? 'A processar...' : 'Confirmar Compra / Reserva' }}
          </button>
        </div>
      </form>
    </div>
  </div>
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
.buy-backdrop { position: fixed; inset: 0; background: rgba(7, 19, 41, 0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 999; }
.buy-modal { background: #fff; border-radius: 16px; width: 100%; max-width: 460px; padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.22); }
.buy-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.buy-close { background: #f1f5f9; border: 0; width: 32px; height: 32px; border-radius: 8px; font-size: 18px; cursor: pointer; }
.buy-car-row { display: flex; align-items: center; gap: 12px; background: #f8fafc; padding: 10px 12px; border-radius: 10px; margin-bottom: 12px; }
.buy-car-row img { width: 72px; height: 48px; object-fit: contain; }
.buy-car-row strong { display: block; color: var(--text-dark); font-size: 0.94rem; }
.buy-car-row span { color: var(--primary); font-weight: 700; font-size: 0.9rem; }
.buy-form { display: flex; flex-direction: column; gap: 12px; }
.buy-form label { display: flex; flex-direction: column; gap: 4px; font-size: 0.84rem; font-weight: 600; color: var(--text-secondary); }
.buy-form select, .buy-form textarea { padding: 9px 12px; border: 1px solid var(--border-color); border-radius: 8px; font: inherit; color: var(--text-dark); }
.buy-error { background: #fee2e2; color: #b91c1c; padding: 8px 12px; border-radius: 8px; font-size: 0.84rem; font-weight: 600; }
.buy-success { text-align: center; display: flex; flex-direction: column; gap: 10px; }
.buy-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }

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

/* Highlights grid */
.highlights-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
@media (max-width: 520px) { .highlights-grid { grid-template-columns: repeat(2, 1fr); } }
.hl-item {
  background: #f6f9fe;
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 8px 12px;
}
.hl-item span { display: block; font-size: 0.72rem; color: var(--text-secondary); }
.hl-item strong { font-size: 0.88rem; color: var(--text-dark); }

/* CTA buttons (2x2 clean grid) */
.cta-buttons { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
@media (max-width: 480px) { .cta-buttons { grid-template-columns: 1fr; } }
.btn-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  text-decoration: none;
  border: 1.5px solid transparent;
  transition: all 0.2s ease;
}
.btn-cart-outline {
  border-color: var(--secondary);
  color: var(--secondary);
  background: #fff;
}
.btn-cart-outline:hover { background: var(--secondary); color: #fff; }
.btn-whatsapp {
  border-color: #16a34a;
  color: #16a34a;
  background: #f0fdf4;
}
.btn-whatsapp:hover { background: #16a34a; color: #fff; }
.btn-call-outline {
  border-color: var(--border-color);
  color: var(--text-dark);
  background: #fff;
}
.btn-call-outline:hover { border-color: var(--text-dark); background: #f8fafc; }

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

/* Detail page layout */
.car-details-root { background: #f6f9fe; }
.car-details-root .details-hero-banner { height: auto; min-height: 0; padding: 34px 0 30px; background: linear-gradient(120deg, #e9f2ff, #f8fbff 72%, #fff5e9); border-bottom: 1px solid #deebf8; }
.hero-content { align-items: flex-end; gap: 20px; }
.hero-eyebrow { color: #0757cb; font-weight: 800; letter-spacing: .13em; margin-bottom: 10px; }
.hero-title { color: #10213e; font-size: clamp(1.8rem, 3vw, 2.65rem); letter-spacing: -.035em; line-height: 1.1; max-width: 760px; }
.hero-subtitle { color: #5a6f8e; display: flex; align-items: center; gap: 7px; margin-top: 12px; font-size: .9rem; }
.hero-subtitle span { padding: 0 4px; }
.hero-breadcrumb { flex-shrink: 0; }
.bc-link { color: #0757cb; display: inline-flex; align-items: center; gap: 8px; font-weight: 700; background: white; padding: 11px 15px; border: 1px solid #dbe8f8; border-radius: 11px; }
.bc-link:hover { color: #f5820b; border-color: #f8d4a8; }
.details-main { padding-top: 34px; }
.details-top-grid { grid-template-columns: minmax(0, 1.25fr) minmax(340px, .75fr); gap: 30px; margin-bottom: 32px; }
.main-image-box { height: clamp(360px, 40vw, 540px); border-radius: 22px; background: radial-gradient(circle at 50% 55%, #fff 0%, #e7f0fc 100%); border: 1px solid #dfeaf7; box-shadow: 0 20px 46px rgba(21,64,125,.08); }
.main-img { width: 91%; height: 88%; object-fit: contain; mix-blend-mode: normal; filter: drop-shadow(0 20px 22px rgba(16,33,62,.16)); }
.condition-badge { top: 20px; left: 20px; padding: 8px 13px; background: #0757cb; letter-spacing: 0; text-transform: none; font-size: .76rem; }
.image-counter { position: absolute; right: 20px; bottom: 20px; background: rgba(16,33,62,.8); color: #fff; border-radius: 999px; padding: 7px 12px; font-size: .76rem; font-weight: 700; }
.gallery-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%; background: white; border: 1px solid #dce6f3; box-shadow: 0 6px 16px rgba(16,33,62,.12); display: grid; place-items: center; color: #10213e; cursor: pointer; }
.gallery-prev { left: 16px; } .gallery-next { right: 16px; }
.gallery-arrow:hover { color: #0757cb; }
.thumb-btn { width: 88px; height: 66px; background: #fff; border: 2px solid #dce6f3; border-radius: 12px; }
.thumb-btn.active { border-color: #0757cb; box-shadow: 0 0 0 3px rgba(7,87,203,.12); }
.thumb-img { mix-blend-mode: normal; }
.info-col { background: white; border: 1px solid #dfe9f6; border-radius: 22px; padding: 27px; box-shadow: 0 20px 46px rgba(21,64,125,.07); gap: 20px; }
.price-block { background: #f3f8ff; border: 1px solid #e0edfd; border-radius: 16px; padding: 20px 22px; }
.price-kicker { font-size: .7rem; font-weight: 800; color: #537092; letter-spacing: .13em; }
.price-main { color: #10213e; font-size: clamp(2rem, 3vw, 2.7rem); line-height: 1.12; margin: 6px 0; }
.price-note { color: #687e99; line-height: 1.4; }
.highlights-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
.hl-item { display: grid; grid-template-columns: 24px 1fr; align-items: center; column-gap: 10px; padding: 12px 13px; border-radius: 12px; }
.hl-item svg { grid-row: 1 / span 2; color: #0757cb; }
.hl-item span { font-size: .7rem; }
.hl-item strong { font-size: .88rem; }
.cta-buttons { gap: 9px; }
.cta-buttons .btn-primary { grid-column: 1 / -1; background: #f5820b; font-size: .97rem; min-height: 50px; }
.btn-cta { min-height: 44px; border-radius: 11px; }
.seller-row { padding: 15px; border-radius: 14px; border-color: #e1eaf5; }
.seller-tag { color: #687e99; }
.description-section, .tabs-block { background: #fff; border: 1px solid #dfe9f6; border-radius: 20px; padding: 28px 32px; box-shadow: 0 12px 30px rgba(21,64,125,.05); }
.description-section { margin-bottom: 24px; }
.section-eyebrow { color: #0757cb; font-size: .7rem; font-weight: 800; letter-spacing: .13em; }
.description-section h2 { font-size: 1.35rem; margin: 7px 0 10px; }
.description-section p { color: #536783; line-height: 1.75; max-width: 900px; }
.tabs-block { margin-bottom: 42px; }
.similar-section { border-top-color: #dce6f3; }
@media (max-width: 960px) { .details-top-grid { grid-template-columns: 1fr; } }
@media (max-width: 620px) {
  .hero-content { align-items: flex-start; flex-direction: column; }
  .details-main { padding: 20px 16px 60px; }
  .main-image-box { height: 310px; }
  .info-col, .description-section, .tabs-block { padding: 20px; }
  .highlights-grid { grid-template-columns: repeat(2, 1fr); }
  .cta-buttons { grid-template-columns: 1fr 1fr; }
  .cta-buttons .btn-primary, .cta-buttons .btn-whatsapp { grid-column: 1 / -1; }
  .tabs-nav { overflow-x: auto; white-space: nowrap; }
  .tab-btn { padding-right: 0; margin-right: 24px; }
  .features-grid { grid-template-columns: 1fr; }
  .feature-row, .features-grid .feature-row:nth-child(even) { padding: 12px 0; }
}
</style>
