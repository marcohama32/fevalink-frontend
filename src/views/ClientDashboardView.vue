<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { getCarPath } from '../utils/carUrl'
import { ShoppingCart, Package, TrendingUp, Heart, Trash2, CheckCircle2, Mail, MapPin, FileText, ExternalLink } from '@lucide/vue'

const auth = useAuthStore()
const client = useClientStore()

const activeTab = ref('cart') // 'cart' | 'orders' | 'top' | 'favorites'
const paymentMethod = ref('Reserva / Transferência')
const notes = ref('')
const checkoutLoading = ref(false)
const checkoutSuccess = ref('')
const nlToggling = ref(false)
const nlNotice = ref('')

const handleToggleNewsletter = async () => {
  nlToggling.value = true
  nlNotice.value = ''
  try {
    const res = await client.toggleNewsletter()
    nlNotice.value = res.message || ''
  } catch (err) {
    alert(err.message || 'Erro ao atualizar preferência da newsletter.')
  } finally {
    nlToggling.value = false
  }
}

const formatPrice = (v) =>
  new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 })
    .format(Number(v || 0))
    .replace('MTN', 'MT')

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const statusLabel = {
  pending: 'Pendente',
  confirmed: 'Confirmada',
  documentation: 'Documentação',
  in_transit: 'Em Trânsito',
  ready_for_pickup: 'Pronta p/ Levantamento',
  completed: 'Concluída',
  cancelled: 'Cancelada'
}

const trackingSteps = [
  { key: 'pending', label: 'Pedido' },
  { key: 'confirmed', label: 'Confirmado' },
  { key: 'documentation', label: 'Documentação' },
  { key: 'in_transit', label: 'Em Trânsito' },
  { key: 'ready_for_pickup', label: 'Pronto' },
  { key: 'completed', label: 'Concluído' }
]

const getStepIndex = (stage) => {
  const idx = trackingSteps.findIndex((s) => s.key === stage)
  return idx === -1 ? 0 : idx
}

const getMapsUrl = (geo) => {
  if (!geo) return ''
  if (geo.lat && geo.lng) return `https://www.google.com/maps?q=${geo.lat},${geo.lng}`
  if (geo.label) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(geo.label)}`
  return ''
}

const finalizeOrder = async () => {
  checkoutLoading.value = true
  checkoutSuccess.value = ''
  try {
    const orderId = await client.checkout(paymentMethod.value, notes.value)
    notes.value = ''
    checkoutSuccess.value = `Reserva/Compra #${orderId} registada com sucesso!`
    activeTab.value = 'orders'
  } catch (err) {
    alert(err.message || 'Erro ao finalizar compra.')
  } finally {
    checkoutLoading.value = false
  }
}

onMounted(() => {
  client.loadDashboard()
})
</script>

<template>
  <div class="client-page">
    <div class="client-hero">
      <div class="container">
        <span class="client-eyebrow">Área do Cliente</span>
        <h1>Olá, {{ auth.user?.name }}</h1>
        <p>Acompanhe o seu carrinho, últimas compras, favoritos e os carros que mais pesquisou.</p>
      </div>
    </div>

    <div class="container client-body">
      <div v-if="checkoutSuccess" class="success-banner">
        <CheckCircle2 :size="18" /> {{ checkoutSuccess }}
      </div>

      <div class="client-tabs">
        <button class="tab-btn" :class="{ active: activeTab === 'cart' }" @click="activeTab = 'cart'">
          <ShoppingCart :size="16" /> Carrinho ({{ client.cartCount }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'orders' }" @click="activeTab = 'orders'">
          <Package :size="16" /> Últimas Compras ({{ client.orders.length }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'top' }" @click="activeTab = 'top'">
          <TrendingUp :size="16" /> Top Carros Pesquisados ({{ client.topSearched.length }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'favorites' }" @click="activeTab = 'favorites'">
          <Heart :size="16" /> Favoritos ({{ client.favorites.length }})
        </button>
      </div>

      <!-- Carrinho -->
      <div v-if="activeTab === 'cart'" class="panel-card">
        <div v-if="client.cart.length === 0" class="empty-box">
          <ShoppingCart :size="40" />
          <h3>O seu carrinho está vazio</h3>
          <p>Explore o catálogo e adicione viaturas para reservar ou comprar.</p>
          <RouterLink to="/cars" class="btn btn-primary">Ver Catálogo</RouterLink>
        </div>

        <div v-else class="cart-layout">
          <div class="cart-list">
            <div v-for="car in client.cart" :key="car.id" class="cart-item">
              <img :src="car.image" :alt="car.title" />
              <div class="cart-info">
                <RouterLink :to="getCarPath(car)"><strong>{{ car.title }}</strong></RouterLink>
                <small>{{ car.year }} · {{ car.location }} · {{ car.transmission }}</small>
                <span class="price">{{ formatPrice(car.price) }}</span>
              </div>
              <button class="remove-btn" @click="client.removeFromCart(car.id)" title="Remover">
                <Trash2 :size="16" />
              </button>
            </div>
          </div>

          <div class="cart-summary">
            <h3>Resumo da Compra</h3>
            <div class="summary-row">
              <span>Viaturas selecionadas</span>
              <strong>{{ client.cartCount }}</strong>
            </div>
            <div class="summary-row total">
              <span>Total</span>
              <strong>{{ formatPrice(client.cartTotal) }}</strong>
            </div>

            <label class="field-label">Método de Pagamento</label>
            <select v-model="paymentMethod" class="field-input">
              <option>Reserva / Transferência</option>
              <option>Financiamento Bancário</option>
              <option>Pagamento Presencial</option>
            </select>

            <label class="field-label">Observações (opcional)</label>
            <textarea v-model="notes" rows="2" class="field-input" placeholder="Ex: Pretendo test-drive em Maputo..."></textarea>

            <button class="btn btn-primary full-btn" :disabled="checkoutLoading || !auth.isVerified" @click="finalizeOrder">
              {{ !auth.isVerified ? 'Verifique o email para finalizar' : (checkoutLoading ? 'A processar...' : 'Finalizar Compra / Reserva') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Últimas Compras -->
      <div v-else-if="activeTab === 'orders'" class="panel-card">
        <div v-if="client.orders.length === 0" class="empty-box">
          <Package :size="40" />
          <h3>Ainda não realizou compras</h3>
          <p>Quando finalizar uma compra ou reserva, o histórico aparecerá aqui.</p>
        </div>
        <div v-else class="orders-list">
          <div v-for="order in client.orders" :key="order.id" class="order-card">
            <div class="order-head">
              <div>
                <strong>Compra #{{ order.id }}</strong>
                <small>{{ formatDate(order.createdAt) }} · {{ order.paymentMethod }}</small>
              </div>
              <span class="status-pill" :class="`st-${order.status}`">{{ statusLabel[order.trackingStage || order.status] || order.status }}</span>
            </div>

            <!-- Timeline de Acompanhamento -->
            <div v-if="order.status !== 'cancelled'" class="order-timeline">
              <div
                v-for="(step, sIdx) in trackingSteps"
                :key="step.key"
                class="tl-step"
                :class="{ done: sIdx <= getStepIndex(order.trackingStage || order.status) }"
              >
                <span class="tl-dot"></span>
                <small>{{ step.label }}</small>
              </div>
            </div>

            <p v-if="order.trackingNotes" class="order-note">
              <strong>Atualização:</strong> {{ order.trackingNotes }}
            </p>

            <!-- Localização Geográfica da Viatura -->
            <div v-if="order.geoLocation && (order.geoLocation.label || (order.geoLocation.lat && order.geoLocation.lng))" class="order-geo">
              <div class="geo-row">
                <span><MapPin :size="15" /> <strong>Localização da Viatura:</strong> {{ order.geoLocation.label || `${order.geoLocation.lat}, ${order.geoLocation.lng}` }}</span>
                <a :href="getMapsUrl(order.geoLocation)" target="_blank" rel="noopener" class="geo-link">
                  Ver no Mapa <ExternalLink :size="13" />
                </a>
              </div>
            </div>

            <!-- Documentos da Compra -->
            <div v-if="order.documents && order.documents.length" class="order-docs">
              <strong><FileText :size="14" /> Documentos disponíveis:</strong>
              <div class="docs-list">
                <a
                  v-for="doc in order.documents"
                  :key="doc.id"
                  :href="doc.dataUrl"
                  :download="doc.name"
                  target="_blank"
                  rel="noopener"
                  class="doc-chip"
                >
                  <FileText :size="13" /> {{ doc.name }}
                </a>
              </div>
            </div>
            <div class="order-items">
              <div v-for="(item, idx) in order.items" :key="idx" class="order-item">
                <img :src="item.image" :alt="item.title" />
                <span>{{ item.title }}</span>
                <strong>{{ formatPrice(item.price) }}</strong>
              </div>
            </div>
            <div class="order-foot">
              <div>
                <span>Total: </span>
                <strong>{{ formatPrice(order.totalAmount) }}</strong>
              </div>
              <button
                v-if="order.status === 'pending' && auth.isVerified"
                class="btn-cancel-nl"
                style="padding: 6px 12px; font-size: 0.8rem;"
                @click="client.cancelOrder(order.id)"
              >
                Cancelar Pedido
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Carros Pesquisados -->
      <div v-else-if="activeTab === 'top'" class="panel-card">
        <div class="cars-grid">
          <RouterLink v-for="car in client.topSearched" :key="car.id" :to="getCarPath(car)" class="mini-card">
            <img :src="car.image" :alt="car.title" />
            <strong>{{ car.title }}</strong>
            <span class="price">{{ formatPrice(car.price) }}</span>
            <small>{{ car.views }} {{ car.views === 1 ? 'pesquisa/visita' : 'pesquisas/visitas' }}</small>
          </RouterLink>
        </div>
      </div>

      <!-- Favoritos -->
      <div v-else class="panel-card">
        <div v-if="client.favorites.length === 0" class="empty-box">
          <Heart :size="40" />
          <h3>Sem favoritos guardados</h3>
          <RouterLink to="/cars" class="btn btn-primary">Explorar Viaturas</RouterLink>
        </div>
        <div v-else class="cars-grid">
          <RouterLink v-for="car in client.favorites" :key="car.id" :to="getCarPath(car)" class="mini-card">
            <img :src="car.image" :alt="car.title" />
            <strong>{{ car.title }}</strong>
            <span class="price">{{ formatPrice(car.price) }}</span>
            <small>{{ car.location }} · {{ car.year }}</small>
          </RouterLink>
        </div>
      </div>

      <!-- Preferências de Newsletter -->
      <div class="panel-card newsletter-pref-card">
        <div class="nl-pref-info">
          <div class="nl-pref-icon"><Mail :size="20" /></div>
          <div>
            <strong>Newsletter myfeva</strong>
            <p>
              Estado para <strong>{{ auth.user?.email }}</strong>:
              <span :class="client.newsletterSubscribed ? 'nl-badge-on' : 'nl-badge-off'">
                {{ client.newsletterSubscribed ? 'Subscrito (a receber novidades)' : 'Subscrição cancelada' }}
              </span>
            </p>
            <small v-if="nlNotice" class="nl-notice">{{ nlNotice }}</small>
          </div>
        </div>
        <button
          class="btn"
          :class="client.newsletterSubscribed ? 'btn-cancel-nl' : 'btn-primary'"
          :disabled="nlToggling"
          @click="handleToggleNewsletter"
        >
          {{ nlToggling ? 'A atualizar...' : (client.newsletterSubscribed ? 'Cancelar Subscrição' : 'Ativar Newsletter') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.client-page { min-height: 80vh; background: var(--bg-main); padding-bottom: 64px; }
.client-hero { background: var(--bg-dark); color: #fff; padding: 36px 0; }
.client-hero h1 { color: #fff; font-size: 2rem; margin: 6px 0 4px; }
.client-hero p { color: #a7b4cc; }
.client-eyebrow { color: var(--primary); font-weight: 700; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.06em; }

.client-body { margin-top: 28px; }
.success-banner { display: flex; align-items: center; gap: 8px; background: #d1fae5; color: #065f46; padding: 12px 16px; border-radius: 10px; font-weight: 600; margin-bottom: 18px; }

.client-tabs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
.tab-btn { background: #fff; border: 1px solid var(--border-color); color: var(--text-secondary); padding: 10px 16px; border-radius: 10px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.tab-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }

.newsletter-pref-card { margin-top: 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.nl-pref-info { display: flex; align-items: center; gap: 14px; }
.nl-pref-icon { width: 42px; height: 42px; border-radius: 10px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.nl-pref-info p { margin: 2px 0 0; font-size: 0.88rem; }
.nl-badge-on { color: #059669; font-weight: 700; }
.nl-badge-off { color: var(--text-secondary); font-weight: 600; }
.nl-notice { display: block; color: var(--secondary); font-weight: 600; margin-top: 4px; }
.btn-cancel-nl { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; padding: 10px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; }
.btn-cancel-nl:hover { background: #fecaca; }
.order-timeline { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin: 12px 0; padding: 10px 8px; background: #f8fafc; border-radius: 10px; }
@media (max-width: 640px) { .order-timeline { grid-template-columns: repeat(3, 1fr); } }
.tl-step { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; opacity: 0.4; }
.tl-step.done { opacity: 1; }
.tl-dot { width: 12px; height: 12px; border-radius: 50%; background: #cbd5e1; border: 2px solid #fff; box-shadow: 0 0 0 1px #cbd5e1; }
.tl-step.done .tl-dot { background: var(--primary); box-shadow: 0 0 0 2px rgba(245,130,11,0.3); }
.tl-step small { font-size: 0.72rem; font-weight: 600; color: var(--text-dark); }
.order-note { font-size: 0.85rem; color: var(--text-dark); background: #fffbeb; border: 1px solid #fde68a; padding: 8px 12px; border-radius: 8px; margin: 8px 0; }
.order-geo { margin: 8px 0; padding: 10px 12px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; font-size: 0.85rem; }
.geo-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.geo-row span { display: inline-flex; align-items: center; gap: 6px; color: #1e3a8a; }
.geo-link { display: inline-flex; align-items: center; gap: 4px; color: var(--secondary); font-weight: 700; }
.order-docs { margin: 10px 0; font-size: 0.84rem; }
.order-docs strong { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.docs-list { display: flex; gap: 8px; flex-wrap: wrap; }
.doc-chip { display: inline-flex; align-items: center; gap: 5px; background: #f1f5f9; border: 1px solid var(--border-color); padding: 6px 10px; border-radius: 8px; font-weight: 600; font-size: 0.8rem; color: var(--text-dark); }
.doc-chip:hover { border-color: var(--primary); color: var(--primary); }

.panel-card { background: #fff; border: 1px solid var(--border-card); border-radius: 16px; padding: 24px; box-shadow: var(--shadow-sm); }
.empty-box { text-align: center; padding: 40px 16px; color: var(--text-secondary); display: flex; flex-direction: column; align-items: center; gap: 10px; }

.cart-layout { display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; }
@media (max-width: 900px) { .cart-layout { grid-template-columns: 1fr; } }
.cart-list { display: flex; flex-direction: column; gap: 12px; }
.cart-item { display: flex; align-items: center; gap: 14px; border: 1px solid var(--border-card); border-radius: 12px; padding: 12px; }
.cart-item img { width: 92px; height: 60px; object-fit: contain; }
.cart-info { flex: 1; }
.cart-info strong { display: block; color: var(--text-dark); }
.cart-info small { display: block; color: var(--text-secondary); font-size: 0.8rem; }
.price { color: var(--primary); font-weight: 700; }
.remove-btn { background: #fee2e2; color: #dc2626; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }

.cart-summary { background: #f8fafc; border: 1px solid var(--border-color); border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
.summary-row { display: flex; justify-content: space-between; font-size: 0.92rem; }
.summary-row.total { font-size: 1.15rem; padding-top: 8px; border-top: 1px solid var(--border-color); }
.field-label { font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); margin-top: 4px; }
.field-input { width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; background: #fff; font-family: inherit; }
.full-btn { width: 100%; margin-top: 8px; justify-content: center; }

.orders-list { display: flex; flex-direction: column; gap: 16px; }
.order-card { border: 1px solid var(--border-card); border-radius: 12px; padding: 16px; }
.order-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.order-head small { display: block; color: var(--text-secondary); }
.status-pill { padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
.st-pending { background: #fef3c7; color: #92400e; }
.st-confirmed { background: #dbeafe; color: #1e40af; }
.st-completed { background: #d1fae5; color: #065f46; }
.st-cancelled { background: #fee2e2; color: #991b1b; }
.order-items { display: flex; flex-direction: column; gap: 8px; border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; padding: 10px 0; }
.order-item { display: flex; align-items: center; gap: 10px; }
.order-item img { width: 54px; height: 36px; object-fit: contain; }
.order-item span { flex: 1; font-size: 0.9rem; }
.order-foot { display: flex; justify-content: space-between; margin-top: 10px; font-size: 1rem; }

.cars-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.mini-card { border: 1px solid var(--border-card); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 4px; transition: transform 0.15s; }
.mini-card:hover { transform: translateY(-2px); border-color: var(--primary); }
.mini-card img { width: 100%; height: 120px; object-fit: contain; margin-bottom: 6px; }
.mini-card small { color: var(--text-secondary); font-size: 0.78rem; }
</style>

