<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { apiFetch } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useCarsStore } from '../stores/cars'
import {
  Car, Users, ShoppingBag, DollarSign, Star, Trash2,
  RefreshCw, TrendingUp, PlusCircle, ShieldCheck
} from '@lucide/vue'

const auth = useAuthStore()
const carsStore = useCarsStore()

const loading = ref(true)
const error = ref('')
const activeTab = ref('cars') // 'cars' | 'orders' | 'users' | 'top'

const stats = ref({ totalCars: 0, totalClients: 0, totalOrders: 0, totalRevenue: 0 })
const cars = ref([])
const orders = ref([])
const users = ref([])
const topSearched = ref([])

const formatPrice = (v) =>
  new Intl.NumberFormat('pt-MZ', { style: 'currency', currency: 'MZN', minimumFractionDigits: 0 })
    .format(Number(v || 0))
    .replace('MTN', 'MT')

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const loadOverview = async () => {
  loading.value = true
  error.value = ''
  try {
    const data = await apiFetch('/admin/overview')
    stats.value = data.stats
    cars.value = data.cars || []
    orders.value = data.orders || []
    users.value = data.users || []
    topSearched.value = data.topSearched || []
  } catch (err) {
    error.value = err.message || 'Erro ao carregar painel administrativo.'
  } finally {
    loading.value = false
  }
}

const toggleFeatured = async (car) => {
  try {
    const data = await apiFetch(`/admin/cars/${car.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ featured: !car.featured })
    })
    car.featured = data.car.featured
    await carsStore.fetchCars()
  } catch (err) {
    alert(err.message)
  }
}

const deleteCar = async (car) => {
  if (!confirm(`Remover "${car.title}" do catálogo?`)) return
  try {
    await apiFetch(`/admin/cars/${car.id}`, { method: 'DELETE' })
    cars.value = cars.value.filter((c) => c.id !== car.id)
    stats.value.totalCars = Math.max(0, stats.value.totalCars - 1)
    await carsStore.fetchCars()
  } catch (err) {
    alert(err.message)
  }
}

const updateOrderStatus = async (order, status) => {
  try {
    await apiFetch(`/admin/orders/${order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
    order.status = status
  } catch (err) {
    alert(err.message)
  }
}

onMounted(loadOverview)
</script>

<template>
  <div class="admin-page">
    <div class="admin-hero">
      <div class="container admin-hero-row">
        <div>
          <span class="admin-badge"><ShieldCheck :size="14" /> Painel Administrativo</span>
          <h1>Gestão FevaLink / myfeva</h1>
          <p>Bem-vindo, {{ auth.user?.name }}. Controle viaturas, compras, clientes e tendências em tempo real.</p>
        </div>
        <div class="admin-hero-actions">
          <button class="btn btn-outline-light" @click="loadOverview" :disabled="loading">
            <RefreshCw :size="16" /> Atualizar
          </button>
          <RouterLink to="/sell" class="btn btn-primary">
            <PlusCircle :size="16" /> Nova Viatura
          </RouterLink>
        </div>
      </div>
    </div>

    <div class="container admin-body">
      <div v-if="error" class="admin-error">{{ error }}</div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon kpi-orange"><Car :size="22" /></div>
          <div>
            <span class="kpi-label">Viaturas em Stock</span>
            <strong class="kpi-val">{{ stats.totalCars }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-blue"><Users :size="22" /></div>
          <div>
            <span class="kpi-label">Clientes Registados</span>
            <strong class="kpi-val">{{ stats.totalClients }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-purple"><ShoppingBag :size="22" /></div>
          <div>
            <span class="kpi-label">Compras / Reservas</span>
            <strong class="kpi-val">{{ stats.totalOrders }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-green"><DollarSign :size="22" /></div>
          <div>
            <span class="kpi-label">Volume em Compras</span>
            <strong class="kpi-val">{{ formatPrice(stats.totalRevenue) }}</strong>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="admin-tabs">
        <button class="tab-btn" :class="{ active: activeTab === 'cars' }" @click="activeTab = 'cars'">
          Viaturas ({{ cars.length }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'orders' }" @click="activeTab = 'orders'">
          Compras ({{ orders.length }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'users' }" @click="activeTab = 'users'">
          Utilizadores ({{ users.length }})
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'top' }" @click="activeTab = 'top'">
          <TrendingUp :size="15" /> Top Pesquisados
        </button>
      </div>

      <!-- Tab: Cars -->
      <div v-if="activeTab === 'cars'" class="panel-card">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Viatura</th>
                <th>Ano</th>
                <th>Localização</th>
                <th>Preço</th>
                <th>Destaque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="car in cars" :key="car.id">
                <td class="car-cell">
                  <img :src="car.image" :alt="car.title" class="thumb" />
                  <div>
                    <strong>{{ car.title }}</strong>
                    <small>{{ car.make }} · {{ car.transmission }}</small>
                  </div>
                </td>
                <td>{{ car.year }}</td>
                <td>{{ car.location }}</td>
                <td><strong>{{ formatPrice(car.price) }}</strong></td>
                <td>
                  <button
                    class="pill-btn"
                    :class="{ 'is-featured': car.featured }"
                    @click="toggleFeatured(car)"
                  >
                    <Star :size="14" /> {{ car.featured ? 'Em Destaque' : 'Normal' }}
                  </button>
                </td>
                <td>
                  <button class="icon-danger" @click="deleteCar(car)" title="Apagar">
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Orders -->
      <div v-else-if="activeTab === 'orders'" class="panel-card">
        <p v-if="orders.length === 0" class="empty-msg">Ainda não existem compras registadas.</p>
        <div v-else class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Pagamento</th>
                <th>Total</th>
                <th>Data</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id">
                <td>#{{ order.id }}</td>
                <td>
                  <strong>{{ order.customerName }}</strong>
                  <small>{{ order.customerEmail }}</small>
                </td>
                <td>{{ order.paymentMethod }}</td>
                <td><strong>{{ formatPrice(order.totalAmount) }}</strong></td>
                <td>{{ formatDate(order.createdAt) }}</td>
                <td>
                  <select
                    class="status-select"
                    :value="order.status"
                    @change="updateOrderStatus(order, $event.target.value)"
                  >
                    <option value="pending">Pendente</option>
                    <option value="confirmed">Confirmada</option>
                    <option value="completed">Concluída</option>
                    <option value="cancelled">Cancelada</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Users -->
      <div v-else-if="activeTab === 'users'" class="panel-card">
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Perfil</th>
                <th>Registado em</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td><strong>{{ u.name }}</strong></td>
                <td>{{ u.email }}</td>
                <td>
                  <span class="role-badge" :class="u.role === 'admin' ? 'role-admin' : 'role-user'">
                    {{ u.role === 'admin' ? 'Administrador' : 'Cliente' }}
                  </span>
                </td>
                <td>{{ formatDate(u.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tab: Top Searched -->
      <div v-else class="panel-card">
        <p v-if="topSearched.length === 0" class="empty-msg">Ainda sem histórico de pesquisas/visualizações.</p>
        <div v-else class="top-grid">
          <RouterLink v-for="item in topSearched" :key="item.id" :to="`/car/${item.id}`" class="top-item">
            <img :src="item.image" :alt="item.title" />
            <div>
              <strong>{{ item.title }}</strong>
              <span>{{ formatPrice(item.price) }}</span>
              <small>{{ item.views }} visualizações/pesquisas</small>
            </div>
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-page { min-height: 80vh; background: var(--bg-main); padding-bottom: 64px; }
.admin-hero { background: var(--bg-dark); color: #fff; padding: 40px 0; }
.admin-hero h1 { color: #fff; font-size: 2rem; margin: 8px 0 4px; }
.admin-hero p { color: #a7b4cc; font-size: 0.95rem; }
.admin-hero-row { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.admin-hero-actions { display: flex; gap: 12px; }
.admin-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(245, 130, 11, 0.16); color: var(--primary); padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
.btn-outline-light { border: 1px solid rgba(255,255,255,0.25); color: #fff; background: transparent; padding: 10px 16px; border-radius: 10px; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; }

.admin-body { margin-top: 28px; }
.admin-error { background: #fee2e2; color: #b91c1c; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; font-weight: 600; }

.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 28px; }
.kpi-card { background: #fff; border: 1px solid var(--border-card); border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 16px; box-shadow: var(--shadow-sm); }
.kpi-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.kpi-orange { background: rgba(245,130,11,0.12); color: var(--primary); }
.kpi-blue { background: rgba(7,87,203,0.12); color: var(--secondary); }
.kpi-purple { background: rgba(139,92,246,0.12); color: #7c3aed; }
.kpi-green { background: rgba(16,185,129,0.12); color: #059669; }
.kpi-label { display: block; font-size: 0.8rem; color: var(--text-secondary); }
.kpi-val { font-size: 1.35rem; font-family: var(--font-heading); color: var(--text-dark); }

.admin-tabs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
.tab-btn { background: #fff; border: 1px solid var(--border-color); color: var(--text-secondary); padding: 10px 18px; border-radius: 10px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.tab-btn.active { background: var(--bg-dark); color: #fff; border-color: var(--bg-dark); }

.panel-card { background: #fff; border: 1px solid var(--border-card); border-radius: 16px; padding: 20px; box-shadow: var(--shadow-sm); }
.table-wrap { overflow-x: auto; }
.admin-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.admin-table th { text-align: left; padding: 12px; color: var(--text-secondary); border-bottom: 1px solid var(--border-color); font-size: 0.8rem; text-transform: uppercase; }
.admin-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.car-cell { display: flex; align-items: center; gap: 12px; }
.car-cell small, td small { display: block; color: var(--text-secondary); font-size: 0.78rem; }
.thumb { width: 64px; height: 42px; object-fit: contain; background: #f8fafc; border-radius: 8px; padding: 4px; }

.pill-btn { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--border-color); background: #f8fafc; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
.pill-btn.is-featured { background: rgba(245,130,11,0.14); border-color: var(--primary); color: var(--primary); }
.icon-danger { background: #fee2e2; color: #dc2626; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }

.status-select { padding: 6px 10px; border-radius: 8px; border: 1px solid var(--border-color); font-weight: 600; }
.role-badge { padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
.role-admin { background: rgba(245,130,11,0.15); color: var(--primary); }
.role-user { background: rgba(7,87,203,0.12); color: var(--secondary); }

.top-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.top-item { display: flex; align-items: center; gap: 12px; padding: 14px; border: 1px solid var(--border-card); border-radius: 12px; transition: transform 0.15s; }
.top-item:hover { transform: translateY(-2px); border-color: var(--primary); }
.top-item img { width: 76px; height: 52px; object-fit: contain; }
.top-item strong { display: block; font-size: 0.92rem; color: var(--text-dark); }
.top-item span { display: block; color: var(--primary); font-weight: 700; font-size: 0.88rem; }
.top-item small { color: var(--text-secondary); font-size: 0.78rem; }
.empty-msg { text-align: center; padding: 32px; color: var(--text-secondary); }
</style>
