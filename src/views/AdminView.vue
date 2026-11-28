<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { apiFetch } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useCarsStore } from '../stores/cars'
import { useClientStore } from '../stores/client'
import { useSettingsStore } from '../stores/settings'
import VerificationBanner from '../components/VerificationBanner.vue'
import TableToolbar from '../components/TableToolbar.vue'
import TablePagination from '../components/TablePagination.vue'
import { useTableState } from '../composables/useTableState'
import { compressImageFiles } from '../utils/imageUpload'
import { ALL_CAR_MAKES, DEFAULT_CAR_FEATURES, getModelsForMake } from '../data/carCatalog'
import { getCarPath } from '../utils/carUrl'
import { formatPrice, formatNumberInput, parseNumberInput } from '../utils/currency'
import {
  Car, Users, ShoppingBag, DollarSign, Star, Trash2,
  RefreshCw, TrendingUp, PlusCircle, ShieldCheck, LogOut, Mail, Pencil, X, Upload, AlertTriangle, FileText, MapPin
} from '@lucide/vue'

const auth = useAuthStore()
const carsStore = useCarsStore()
const client = useClientStore()
const settingsStore = useSettingsStore()
const router = useRouter()
const route = useRoute()
const logout = () => { auth.logout(); client.clear(); router.push('/login') }

const loading = ref(true)
const error = ref('')
const limitedMode = ref(false)
const readOnly = computed(() => limitedMode.value || !auth.isVerified)
const activeTab = computed(() => route.meta?.adminTab || 'cars')
const adminTabRoutes = {
  cars: '/admin/viaturas',
  orders: '/admin/compras',
  users: '/admin/utilizadores',
  top: '/admin/pesquisas',
  messages: '/admin/mensagens',
  blog: '/admin/blog',
  contact: '/admin/contacto'
}
const setTab = (tab) => {
  router.push(adminTabRoutes[tab] || '/admin/viaturas')
}

const stats = ref({ totalCars: 0, totalClients: 0, totalOrders: 0, totalRevenue: 0 })
const cars = ref([])
const orders = ref([])
const pendingOrdersCount = computed(() => orders.value.filter((o) => o.status === 'pending').length)
const users = ref([])
const topSearched = ref([])
const messages = ref([])
const unreadMessagesCount = computed(() => messages.value.filter((m) => !m.read).length)
const blogPosts = ref([])
const companyForm = ref({ ...settingsStore.settings })

// ─── Table Search, Filters & Pagination ──────────────────────
const carsTable = useTableState(cars, {
  initialFilters: { category: 'all', status: 'all', featured: 'all' },
  matchFn: (car, q, f) => {
    if (f.category !== 'all' && (car.category || 'Sedan') !== f.category) return false
    if (f.status === 'active' && car.active === false) return false
    if (f.status === 'inactive' && car.active !== false) return false
    if (f.featured === 'featured' && !car.featured) return false
    if (f.featured === 'normal' && car.featured) return false
    if (!q) return true
    const hay = `${car.title || ''} ${car.make || ''} ${car.model || ''} ${car.location || ''} ${car.category || ''} ${car.year || ''}`.toLowerCase()
    return hay.includes(q)
  }
})

const ordersTable = useTableState(orders, {
  initialFilters: { status: 'all' },
  matchFn: (order, q, f) => {
    if (f.status !== 'all' && order.status !== f.status) return false
    if (!q) return true
    const itemsText = (order.items || []).map((it) => it.title || '').join(' ')
    const hay = `#${order.id} ${order.customerName || ''} ${order.customerEmail || ''} ${order.paymentMethod || ''} ${itemsText}`.toLowerCase()
    return hay.includes(q)
  }
})

const usersTable = useTableState(users, {
  initialFilters: { role: 'all', status: 'all' },
  matchFn: (u, q, f) => {
    if (f.role !== 'all' && u.role !== f.role) return false
    if (f.status !== 'all' && u.status !== f.status) return false
    if (!q) return true
    const hay = `${u.name || ''} ${u.email || ''} ${u.phone || ''}`.toLowerCase()
    return hay.includes(q)
  }
})

const messagesTable = useTableState(messages, {
  initialFilters: { read: 'all' },
  matchFn: (msg, q, f) => {
    if (f.read === 'unread' && msg.read) return false
    if (f.read === 'read' && !msg.read) return false
    if (!q) return true
    const hay = `${msg.name || ''} ${msg.email || ''} ${msg.phone || ''} ${msg.subject || ''} ${msg.message || ''}`.toLowerCase()
    return hay.includes(q)
  }
})

const blogTable = useTableState(blogPosts, {
  initialFilters: { category: 'all', published: 'all' },
  matchFn: (post, q, f) => {
    if (f.category !== 'all' && post.category !== f.category) return false
    if (f.published === 'published' && !post.published) return false
    if (f.published === 'draft' && post.published) return false
    if (!q) return true
    const hay = `${post.title || ''} ${post.excerpt || ''} ${post.category || ''}`.toLowerCase()
    return hay.includes(q)
  }
})
const settingsSaving = ref(false)
const settingsSavedMsg = ref('')

const saveCompanySettings = async () => {
  settingsSaving.value = true
  settingsSavedMsg.value = ''
  try {
    const data = await apiFetch('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(companyForm.value)
    })
    if (data?.settings) {
      companyForm.value = { ...data.settings }
      settingsStore.settings = { ...data.settings }
    }
    settingsSavedMsg.value = 'Dados de contacto e empresa atualizados com sucesso!'
  } catch (err) {
    alert(err.message || 'Erro ao guardar dados da empresa.')
  } finally {
    settingsSaving.value = false
  }
}

const deleteMessage = (msg) => {
  if (readOnly.value) return
  openConfirmModal({
    title: 'Apagar Mensagem',
    message: `Apagar a mensagem de "${msg.name}" (${msg.email})?`,
    action: async () => {
      await apiFetch(`/admin/messages/${msg.id}`, { method: 'DELETE' })
      messages.value = messages.value.filter((m) => m.id !== msg.id)
    }
  })
}

// ─── Cars CRUD Modal ─────────────────────────────────────────
const showCarModal = ref(false)
const editingCarId = ref(null)
const carModalTab = ref('general') // 'general' | 'features' | 'specs'
const customFeature = ref('')
const carSaving = ref(false)
const carFormError = ref('')
const carImageOptions = [
  { label: 'Toyota Hilux', value: '/images/transparent/hilux.png' },
  { label: 'Mercedes-Benz', value: '/images/transparent/mercedes.png' },
  { label: 'Toyota Vitz', value: '/images/transparent/vitz.png' },
  { label: 'Ford Ranger', value: '/images/transparent/ford_ranger.png' },
  { label: 'Land Cruiser Prado', value: '/images/transparent/white_prado.png' },
  { label: 'BMW Preto', value: '/images/transparent/black_bmw.png' },
  { label: 'SUV Vermelho', value: '/images/transparent/red_suv.png' },
  { label: 'Sedan Vermelho', value: '/images/transparent/red_sedan.png' },
  { label: 'Mercedes GLE Prata', value: '/images/transparent/silver_gle.png' }
]
const carCategoryOptions = ['SUV', 'Sedan', 'Pickup', 'Coupe', 'Cabriolet', 'Híbrido', 'Eléctrico', 'Minivan']
const emptySpecs = () => ({
  displacement: '', power: '', torque: '', cylinders: '4',
  gearbox: '', drive: '', length: '', width: '', height: '',
  wheelbase: '', weight: '', tankCapacity: '', trunk: '',
  seats: '5', warranty: '6 meses (peças mecânicas)', documentation: 'Completa & Verificada'
})

const emptyCarForm = () => ({
  title: '', make: '', model: '', year: new Date().getFullYear(),
  price: '', mileage: 0, transmission: 'Automática', fuel: 'Gasolina',
  color: '', location: 'Maputo', image: '/images/transparent/hilux.png',
  images: [],
  category: 'Sedan', active: true,
  condition: 'Importado Recém-chegado', steering: 'Direita (RHD)',
  engine: '', sellerName: 'FevaLink Stand', sellerPhone: '+258 84 000 0000',
  featured: false, description: '',
  features: [...DEFAULT_CAR_FEATURES.slice(0, 10)],
  specs: emptySpecs()
})
const carForm = ref(emptyCarForm())
const availableModels = computed(() => getModelsForMake(carForm.value.make))

const openNewCarModal = () => {
  editingCarId.value = null
  carModalTab.value = 'general'
  carForm.value = emptyCarForm()
  carFormError.value = ''
  showCarModal.value = true
}

const openEditCarModal = (car) => {
  editingCarId.value = car.id
  carModalTab.value = 'general'
  carForm.value = {
    title: car.title || '', make: car.make || '', model: car.model || '',
    year: car.year || new Date().getFullYear(), price: car.price || '',
    mileage: car.mileage || 0, transmission: car.transmission || 'Automática',
    fuel: car.fuel || 'Gasolina', color: car.color || '',
    location: car.location || 'Maputo', image: car.image || '/images/transparent/vitz.png',
    images: Array.isArray(car.images) && car.images.length ? [...car.images] : [car.image || '/images/transparent/vitz.png'],
    category: car.category || 'Sedan', active: car.active !== false,
    condition: car.condition || 'Usado de Moçambique', steering: car.steering || 'Direita (RHD)',
    engine: car.engine || '', sellerName: car.sellerName || '',
    sellerPhone: car.sellerPhone || '', featured: Boolean(car.featured),
    description: car.description || '',
    features: Array.isArray(car.features) && car.features.length ? [...car.features] : [...DEFAULT_CAR_FEATURES.slice(0, 10)],
    specs: { ...emptySpecs(), ...(car.specs || {}) }
  }
  carFormError.value = ''
  showCarModal.value = true
}

const toggleCarFeature = (feat) => {
  const list = carForm.value.features
  const idx = list.indexOf(feat)
  if (idx > -1) list.splice(idx, 1)
  else list.push(feat)
}

const addCustomFeature = () => {
  const f = customFeature.value.trim()
  if (f && !carForm.value.features.includes(f)) {
    carForm.value.features.push(f)
  }
  customFeature.value = ''
}

const handleCarImagesUpload = async (e) => {
  const files = e.target.files
  if (!files || files.length === 0) return
  try {
    const compressed = await compressImageFiles(files, 6)
    const merged = [...(carForm.value.images || []), ...compressed].slice(0, 6)
    carForm.value.images = merged
    carForm.value.image = merged[0]
  } catch (err) {
    carFormError.value = err.message || 'Erro ao processar fotos.'
  } finally {
    e.target.value = ''
  }
}

const removeCarImage = (index) => {
  carForm.value.images.splice(index, 1)
  if (carForm.value.images.length > 0) {
    carForm.value.image = carForm.value.images[0]
  }
}

const saveCar = async () => {
  carFormError.value = ''
  carSaving.value = true
  try {
    if (editingCarId.value) {
      const data = await apiFetch(`/admin/cars/${editingCarId.value}`, {
        method: 'PATCH',
        body: JSON.stringify(carForm.value)
      })
      const idx = cars.value.findIndex((c) => c.id === editingCarId.value)
      if (idx > -1) cars.value[idx] = data.car
    } else {
      const data = await apiFetch('/admin/cars', {
        method: 'POST',
        body: JSON.stringify(carForm.value)
      })
      cars.value.unshift(data.car)
      stats.value.totalCars = cars.value.length
    }
    showCarModal.value = false
    await carsStore.fetchCars()
  } catch (err) {
    carFormError.value = err.message || 'Erro ao guardar viatura.'
  } finally {
    carSaving.value = false
  }
}

// ─── Users CRUD Modal ────────────────────────────────────────
const showUserModal = ref(false)
const editingUserId = ref(null)
const userSaving = ref(false)
const userFormError = ref('')
const userForm = ref({ name: '', email: '', phone: '', role: 'user', password: '' })

const openNewUserModal = () => {
  editingUserId.value = null
  userForm.value = { name: '', email: '', phone: '', role: 'user', password: '' }
  userFormError.value = ''
  showUserModal.value = true
}

const openEditUserModal = (u) => {
  editingUserId.value = u.id
  userForm.value = { name: u.name, email: u.email, phone: u.phone || '', role: u.role, password: '' }
  userFormError.value = ''
  showUserModal.value = true
}

const saveUser = async () => {
  userFormError.value = ''
  userSaving.value = true
  try {
    if (editingUserId.value) {
      const payload = { ...userForm.value }
      if (!payload.password) delete payload.password
      const data = await apiFetch(`/admin/users/${editingUserId.value}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      })
      const idx = users.value.findIndex((u) => u.id === editingUserId.value)
      if (idx > -1) users.value[idx] = data.user
    } else {
      const data = await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userForm.value)
      })
      users.value.unshift(data.user)
      stats.value.totalClients = users.value.filter((u) => u.role !== 'admin').length
      if (data.emailSent === false) {
        alert(`Utilizador criado como Pendente, mas o email OTP não foi enviado: ${data.emailError || 'Verifique o SMTP no Render.'}`)
      }
    }
    showUserModal.value = false
  } catch (err) {
    userFormError.value = err.message || 'Erro ao guardar utilizador.'
  } finally {
    userSaving.value = false
  }
}

const confirmModal = ref({
  show: false,
  title: '',
  message: '',
  loading: false,
  action: null
})

const openConfirmModal = ({ title, message, action }) => {
  confirmModal.value = { show: true, title, message, loading: false, action }
}

const closeConfirmModal = () => {
  if (confirmModal.value.loading) return
  confirmModal.value.show = false
}

const runConfirmAction = async () => {
  if (!confirmModal.value.action) return
  confirmModal.value.loading = true
  try {
    await confirmModal.value.action()
    confirmModal.value.show = false
  } catch (err) {
    alert(err.message || 'Erro ao executar operação.')
  } finally {
    confirmModal.value.loading = false
  }
}

const deleteUser = (u) => {
  openConfirmModal({
    title: 'Apagar Utilizador',
    message: `Tem a certeza que pretende apagar "${u.name}" (${u.email})? Esta ação não pode ser desfeita.`,
    action: async () => {
      await apiFetch(`/admin/users/${u.id}`, { method: 'DELETE' })
      users.value = users.value.filter((x) => x.id !== u.id)
      stats.value.totalClients = users.value.filter((x) => x.role !== 'admin').length
    }
  })
}

// ─── Blog CRUD Modal ─────────────────────────────────────────
const showBlogModal = ref(false)
const editingBlogId = ref(null)
const blogSaving = ref(false)
const blogFormError = ref('')
const blogCategories = ['Guias de Compra', 'Manutenção', 'Mercado', 'Financiamento', 'Segurança', 'Dicas']
const emptyBlogForm = () => ({
  title: '', category: 'Guias de Compra', excerpt: '', content: '',
  image: '/images/transparent/red_sedan.png', readTime: '5 min',
  date: new Date().toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short', year: 'numeric' }),
  published: true
})
const blogForm = ref(emptyBlogForm())

const openNewBlogModal = () => {
  editingBlogId.value = null
  blogForm.value = emptyBlogForm()
  blogFormError.value = ''
  showBlogModal.value = true
}

const openEditBlogModal = (post) => {
  editingBlogId.value = post.id
  blogForm.value = {
    title: post.title, category: post.category, excerpt: post.excerpt,
    content: post.content || post.excerpt, image: post.image,
    readTime: post.readTime || '5 min', date: post.date || '', published: Boolean(post.published)
  }
  blogFormError.value = ''
  showBlogModal.value = true
}

const handleBlogImageUpload = async (e) => {
  const files = e.target.files
  if (!files || !files.length) return
  try {
    const [img] = await compressImageFiles(files, 1)
    if (img) blogForm.value.image = img
  } catch (err) {
    blogFormError.value = err.message || 'Erro ao carregar imagem.'
  } finally {
    e.target.value = ''
  }
}

const saveBlogPost = async () => {
  blogSaving.value = true
  blogFormError.value = ''
  try {
    if (editingBlogId.value) {
      const data = await apiFetch(`/admin/blog/${editingBlogId.value}`, {
        method: 'PATCH',
        body: JSON.stringify(blogForm.value)
      })
      const idx = blogPosts.value.findIndex((p) => p.id === editingBlogId.value)
      if (idx > -1) blogPosts.value[idx] = data.post
    } else {
      const data = await apiFetch('/admin/blog', {
        method: 'POST',
        body: JSON.stringify(blogForm.value)
      })
      blogPosts.value.unshift(data.post)
    }
    showBlogModal.value = false
  } catch (err) {
    blogFormError.value = err.message || 'Erro ao guardar artigo.'
  } finally {
    blogSaving.value = false
  }
}

const toggleBlogPublished = async (post) => {
  if (readOnly.value) return
  try {
    const data = await apiFetch(`/admin/blog/${post.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ published: !post.published })
    })
    post.published = data.post.published
  } catch (err) {
    alert(err.message)
  }
}

const deleteBlogPost = (post) => {
  if (readOnly.value) return
  openConfirmModal({
    title: 'Apagar Artigo',
    message: `Tem a certeza que pretende apagar o artigo "${post.title}"?`,
    action: async () => {
      await apiFetch(`/admin/blog/${post.id}`, { method: 'DELETE' })
      blogPosts.value = blogPosts.value.filter((p) => p.id !== post.id)
    }
  })
}

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const loadOverview = async () => {
  loading.value = true
  error.value = ''
  limitedMode.value = false
  try {
    const data = await apiFetch('/admin/overview')
    stats.value = data.stats
    cars.value = data.cars || []
    orders.value = data.orders || []
    users.value = data.users || []
    topSearched.value = data.topSearched || []
    messages.value = data.messages || []
    blogPosts.value = data.blogPosts || []
    if (data.settings) companyForm.value = { ...data.settings }
  } catch (err) {
    error.value = err.message || 'Erro ao carregar painel administrativo.'
    limitedMode.value = true
    try {
      const data = await apiFetch('/cars')
      cars.value = Array.isArray(data?.cars) ? data.cars : [...carsStore.cars]
    } catch {
      cars.value = [...carsStore.cars]
    }
    stats.value = { totalCars: cars.value.length, totalClients: null, totalOrders: null, totalRevenue: null }
    orders.value = []
    users.value = []
    topSearched.value = []
    messages.value = []
  } finally {
    loading.value = false
  }
}

const toggleFeatured = async (car) => {
  if (limitedMode.value) return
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

const toggleActive = async (car) => {
  if (readOnly.value) return
  try {
    const data = await apiFetch(`/admin/cars/${car.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !car.active })
    })
    car.active = data.car.active
    await carsStore.fetchCars()
  } catch (err) {
    alert(err.message)
  }
}

const deleteCar = (car) => {
  if (readOnly.value) return
  openConfirmModal({
    title: 'Remover Viatura',
    message: `Tem a certeza que pretende remover "${car.title}" do catálogo? Esta ação não pode ser desfeita.`,
    action: async () => {
      await apiFetch(`/admin/cars/${car.id}`, { method: 'DELETE' })
      cars.value = cars.value.filter((c) => c.id !== car.id)
      stats.value.totalCars = Math.max(0, stats.value.totalCars - 1)
      await carsStore.fetchCars()
    }
  })
}

const updateOrderStatus = async (order, status) => {
  if (readOnly.value) return
  try {
    const data = await apiFetch(`/admin/orders/${order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
    order.status = data.order.status
    order.trackingStage = data.order.trackingStage
  } catch (err) {
    alert(err.message)
  }
}

// ─── Order Tracking, Documents & Geo Modal ───────────────────
const showOrderModal = ref(false)
const activeOrder = ref(null)
const orderSaving = ref(false)
const orderFormError = ref('')
const orderDocName = ref('')
const orderDocUploading = ref(false)
const orderForm = ref({
  trackingStage: 'pending',
  trackingNotes: '',
  geoLabel: '',
  geoLat: '',
  geoLng: '',
  documents: []
})

const openOrderModal = (order) => {
  activeOrder.value = order
  orderFormError.value = ''
  orderDocName.value = ''
  orderForm.value = {
    trackingStage: order.trackingStage || order.status || 'pending',
    trackingNotes: order.trackingNotes || '',
    geoLabel: order.geoLocation?.label || '',
    geoLat: order.geoLocation?.lat ?? '',
    geoLng: order.geoLocation?.lng ?? '',
    documents: Array.isArray(order.documents) ? [...order.documents] : []
  }
  showOrderModal.value = true
}

const useMyGps = () => {
  if (!navigator.geolocation) {
    orderFormError.value = 'Geolocalização não suportada neste browser.'
    return
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      orderForm.value.geoLat = Number(pos.coords.latitude.toFixed(6))
      orderForm.value.geoLng = Number(pos.coords.longitude.toFixed(6))
    },
    () => {
      orderFormError.value = 'Não foi possível obter a localização GPS.'
    }
  )
}

const saveOrderDetails = async () => {
  if (!activeOrder.value) return
  orderSaving.value = true
  orderFormError.value = ''
  try {
    const data = await apiFetch(`/admin/orders/${activeOrder.value.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        trackingStage: orderForm.value.trackingStage,
        trackingNotes: orderForm.value.trackingNotes,
        geoLocation: {
          label: orderForm.value.geoLabel,
          lat: orderForm.value.geoLat,
          lng: orderForm.value.geoLng
        }
      })
    })
    Object.assign(activeOrder.value, {
      status: data.order.status,
      trackingStage: data.order.trackingStage,
      trackingNotes: data.order.trackingNotes,
      geoLocation: data.order.geoLocation
    })
    showOrderModal.value = false
  } catch (err) {
    orderFormError.value = err.message || 'Erro ao atualizar compra.'
  } finally {
    orderSaving.value = false
  }
}

const handleOrderDocUpload = (e) => {
  const file = e.target.files?.[0]
  if (!file || !activeOrder.value) return
  if (file.size > 4 * 1024 * 1024) {
    orderFormError.value = 'O documento deve ter no máximo 4 MB.'
    e.target.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = async () => {
    orderDocUploading.value = true
    orderFormError.value = ''
    try {
      const docTitle = orderDocName.value.trim() || file.name
      const data = await apiFetch(`/admin/orders/${activeOrder.value.id}/documents`, {
        method: 'POST',
        body: JSON.stringify({
          name: docTitle,
          type: file.type || 'application/pdf',
          dataUrl: reader.result
        })
      })
      orderForm.value.documents = data.documents || []
      activeOrder.value.documents = data.documents || []
      orderDocName.value = ''
    } catch (err) {
      orderFormError.value = err.message || 'Erro ao enviar documento.'
    } finally {
      orderDocUploading.value = false
      e.target.value = ''
    }
  }
  reader.readAsDataURL(file)
}

const removeOrderDoc = async (docId) => {
  if (!activeOrder.value) return
  try {
    const data = await apiFetch(`/admin/orders/${activeOrder.value.id}/documents/${docId}`, {
      method: 'DELETE'
    })
    orderForm.value.documents = data.documents || []
    activeOrder.value.documents = data.documents || []
  } catch (err) {
    orderFormError.value = err.message || 'Erro ao remover documento.'
  }
}

let pollTimer = null
onMounted(() => {
  loadOverview()
  pollTimer = setInterval(() => {
    if (auth.isAuthenticated && auth.isAdmin && !loading.value) {
      apiFetch('/admin/overview')
        .then((data) => {
          stats.value = data.stats
          orders.value = data.orders || []
          messages.value = data.messages || []
    blogPosts.value = data.blogPosts || []
    if (data.settings) companyForm.value = { ...data.settings }
        })
        .catch(() => {})
    }
  }, 30000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

watch(() => auth.isVerified, (verified) => {
  if (verified) loadOverview()
})
</script>

<template>
  <div class="admin-page">
    <header class="admin-header">
      <div class="container admin-header-inner">
        <div class="admin-brand">
          <img src="/images/myfeva-logo.png" alt="myfeva" />
          <span class="admin-brand-divider"></span>
          <span class="admin-brand-label">Administração</span>
        </div>
        <nav class="admin-nav" aria-label="Navegação administrativa">
          <button :class="{ active: activeTab === 'cars' }" @click="setTab('cars')"><Car :size="17" /> Viaturas</button>
          <button :class="{ active: activeTab === 'orders' }" @click="setTab('orders')">
            <ShoppingBag :size="17" /> Compras
            <span v-if="pendingOrdersCount > 0" class="nav-badge">{{ pendingOrdersCount }}</span>
          </button>
          <button :class="{ active: activeTab === 'users' }" @click="setTab('users')"><Users :size="17" /> Utilizadores</button>
          <button :class="{ active: activeTab === 'top' }" @click="setTab('top')"><TrendingUp :size="17" /> Pesquisas</button>
          <button :class="{ active: activeTab === 'messages' }" @click="setTab('messages')">
            <Mail :size="17" /> Mensagens
            <span v-if="unreadMessagesCount > 0" class="nav-badge">{{ unreadMessagesCount }}</span>
          </button>
          <button :class="{ active: activeTab === 'blog' }" @click="setTab('blog')"><FileText :size="17" /> Blog</button>
          <button :class="{ active: activeTab === 'contact' }" @click="setTab('contact')"><MapPin :size="17" /> Empresa</button>
        </nav>
        <button class="admin-logout" @click="logout"><LogOut :size="17" /> Sair</button>
      </div>
    </header>
    <VerificationBanner />
    <div class="admin-hero">
      <div class="container admin-hero-row">
        <div>
          <span class="admin-badge"><ShieldCheck :size="14" /> Painel Administrativo</span>
          <h1>Visão geral da myfeva</h1>
          <p>Olá, {{ auth.user?.name }}. Acompanhe viaturas, compras e clientes num só lugar.</p>
        </div>
        <div class="admin-hero-actions">
          <button class="btn btn-outline-light" @click="loadOverview" :disabled="loading">
            <RefreshCw :size="16" /> Atualizar
          </button>
          <button v-if="!readOnly" class="btn btn-primary" @click="openNewCarModal">
            <PlusCircle :size="16" /> Nova Viatura
          </button>
          <button v-else class="btn btn-primary" disabled title="Verifique o seu email para desbloquear"><PlusCircle :size="16" /> Nova Viatura</button>
        </div>
      </div>
    </div>

    <div class="container admin-body">
      <div v-if="loading" class="admin-state"><RefreshCw :size="22" class="loading-icon" /><strong>A carregar dados do painel...</strong></div>
      <div v-else-if="limitedMode" class="admin-limited-notice">
        <div><strong>Ligação ao servidor indisponível</strong><p>A mostrar viaturas disponíveis localmente. Compras, utilizadores e alterações ficam indisponíveis até a API voltar a responder.</p></div>
        <button class="btn btn-secondary" @click="loadOverview"><RefreshCw :size="16" /> Tentar novamente</button>
      </div>

      <div v-if="!loading && pendingOrdersCount > 0 && activeTab !== 'orders'" class="order-alert-banner">
        <div>
          <strong>Tem {{ pendingOrdersCount }} {{ pendingOrdersCount === 1 ? 'nova compra pendente' : 'novas compras pendentes' }}!</strong>
          <p>Veja os detalhes do cliente e das viaturas para confirmar o pedido.</p>
        </div>
        <button class="btn btn-primary btn-sm" @click="setTab('orders')">Ver Compras</button>
      </div>

      <div v-if="!loading && unreadMessagesCount > 0 && activeTab !== 'messages'" class="order-alert-banner" style="background:#eff6ff;border-color:#bfdbfe;">
        <div>
          <strong style="color:#1e3a8a;">Tem {{ unreadMessagesCount }} {{ unreadMessagesCount === 1 ? 'nova mensagem não lida' : 'novas mensagens não lidas' }}!</strong>
          <p style="color:#1e40af;">Veja os contactos enviados pelo formulário do portal.</p>
        </div>
        <button class="btn btn-primary btn-sm" @click="setTab('messages')">Ver Mensagens</button>
      </div>

      <!-- KPI Cards -->
      <div v-if="!loading" class="kpi-grid">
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
            <strong class="kpi-val">{{ stats.totalClients ?? '—' }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-purple"><ShoppingBag :size="22" /></div>
          <div>
            <span class="kpi-label">Compras / Reservas</span>
            <strong class="kpi-val">{{ stats.totalOrders ?? '—' }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon kpi-green"><DollarSign :size="22" /></div>
          <div>
            <span class="kpi-label">Volume em Compras</span>
            <strong class="kpi-val">{{ stats.totalRevenue === null ? '—' : formatPrice(stats.totalRevenue) }}</strong>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div v-if="!loading" class="admin-section-heading">
        <div>
          <span>GESTÃO</span>
          <h2>{{ { cars: 'Viaturas', orders: 'Compras e reservas', users: 'Utilizadores', top: 'Mais pesquisados', messages: 'Mensagens', blog: 'Artigos do Blog', contact: 'Dados de Contacto e Empresa' }[activeTab] }}</h2>
        </div>
        <div class="section-actions">
          <span v-if="activeTab !== 'contact'" class="admin-section-count">{{ { cars: cars.length, orders: orders.length, users: users.length, top: topSearched.length, messages: messages.length, blog: blogPosts.length }[activeTab] }} registos</span>
          <button v-if="activeTab === 'cars' && !readOnly" class="btn btn-primary btn-sm" @click="openNewCarModal">
            <PlusCircle :size="15" /> Adicionar Viatura
          </button>
          <button v-if="activeTab === 'users' && !readOnly" class="btn btn-primary btn-sm" @click="openNewUserModal">
            <PlusCircle :size="15" /> Novo Utilizador
          </button>
          <button v-if="activeTab === 'blog' && !readOnly" class="btn btn-primary btn-sm" @click="openNewBlogModal">
            <PlusCircle :size="15" /> Novo Artigo
          </button>
        </div>
      </div>

      <!-- Tab: Cars -->
      <div v-if="!loading && activeTab === 'cars'" class="panel-card">
        <p v-if="cars.length === 0" class="empty-msg">Ainda não existem viaturas para apresentar.</p>
        <template v-else>
          <TableToolbar
            v-model="carsTable.searchQuery"
            placeholder="Pesquisar por título, marca, modelo ou localização..."
            :has-active-filters="carsTable.hasActiveFilters"
            :total-items="carsTable.totalItems"
            @reset="carsTable.resetFilters()"
          >
            <select v-model="carsTable.filters.category">
              <option value="all">Todas as categorias</option>
              <option v-for="cat in carCategoryOptions" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <select v-model="carsTable.filters.status">
              <option value="all">Todos os estados</option>
              <option value="active">Ativa</option>
              <option value="inactive">Inativa</option>
            </select>
            <select v-model="carsTable.filters.featured">
              <option value="all">Todos os destaques</option>
              <option value="featured">Em Destaque</option>
              <option value="normal">Normal</option>
            </select>
          </TableToolbar>

          <p v-if="carsTable.paginatedItems.length === 0" class="empty-msg">
            Nenhuma viatura encontrada para os filtros aplicados.
          </p>
          <div v-else class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Viatura</th>
                  <th>Categoria</th>
                  <th>Ano</th>
                  <th>Localização</th>
                  <th>Preço</th>
                  <th>Estado</th>
                  <th>Destaque</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="car in carsTable.paginatedItems" :key="car.id">
                <td class="car-cell">
                  <img :src="car.image" :alt="car.title" class="thumb" />
                  <div>
                    <strong>{{ car.title }}</strong>
                    <small>{{ car.make }} · {{ car.transmission }}</small>
                  </div>
                </td>
                <td><span class="role-badge role-user">{{ car.category || 'Sedan' }}</span></td>
                <td>{{ car.year }}</td>
                <td>{{ car.location }}</td>
                <td><strong>{{ formatPrice(car.price) }}</strong></td>
                <td>
                  <button
                    class="role-badge"
                    style="border:0;cursor:pointer;"
                    :class="car.active !== false ? 'status-active' : 'status-pending'"
                    @click="toggleActive(car)"
                    :disabled="readOnly"
                    :title="car.active !== false ? 'Visível na web (clique para ocultar)' : 'Oculta na web (clique para ativar)'"
                  >
                    {{ car.active !== false ? 'Ativa' : 'Inativa' }}
                  </button>
                </td>
                <td>
                  <button
                    class="pill-btn"
                    :class="{ 'is-featured': car.featured }"
                    @click="toggleFeatured(car)"
                    :disabled="readOnly"
                  >
                    <Star :size="14" /> {{ car.featured ? 'Em Destaque' : 'Normal' }}
                  </button>
                </td>
                <td class="actions-cell">
                  <button class="icon-edit" @click="openEditCarModal(car)" :disabled="readOnly" title="Editar">
                    <Pencil :size="15" />
                  </button>
                  <button class="icon-danger" @click="deleteCar(car)" :disabled="readOnly" title="Apagar">
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
              </tbody>
            </table>
          </div>
          <TablePagination
            v-model:page="carsTable.page"
            v-model:page-size="carsTable.pageSize"
            :total-items="carsTable.totalItems"
            :total-pages="carsTable.totalPages"
          />
        </template>
      </div>

      <!-- Tab: Orders -->
      <div v-else-if="!loading && activeTab === 'orders'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Compras indisponíveis sem ligação ao servidor.</p>
        <p v-else-if="orders.length === 0" class="empty-msg">Ainda não existem compras registadas.</p>
        <template v-else>
          <TableToolbar
            v-model="ordersTable.searchQuery"
            placeholder="Pesquisar por #ID, cliente, email, viatura ou pagamento..."
            :has-active-filters="ordersTable.hasActiveFilters"
            :total-items="ordersTable.totalItems"
            @reset="ordersTable.resetFilters()"
          >
            <select v-model="ordersTable.filters.status">
              <option value="all">Todos os estados</option>
              <option value="pending">Pendente</option>
              <option value="confirmed">Confirmada</option>
              <option value="completed">Concluída</option>
              <option value="cancelled">Cancelada</option>
            </select>
          </TableToolbar>

          <p v-if="ordersTable.paginatedItems.length === 0" class="empty-msg">
            Nenhuma compra encontrada para os filtros aplicados.
          </p>
          <div v-else class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th>Viaturas</th>
                  <th>Pagamento</th>
                  <th>Total</th>
                  <th>Data</th>
                  <th>Estado</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in ordersTable.paginatedItems" :key="order.id">
                <td>#{{ order.id }}</td>
                <td>
                  <strong>{{ order.customerName }}</strong>
                  <small>{{ order.customerEmail }}</small>
                </td>
                <td>
                  <div v-for="(it, idx) in (order.items || [])" :key="idx" style="font-size:0.84rem;">
                    <strong>{{ it.title }}</strong>
                  </div>
                  <small v-if="!order.items || order.items.length === 0">—</small>
                </td>
                <td>{{ order.paymentMethod }}</td>
                <td><strong>{{ formatPrice(order.totalAmount) }}</strong></td>
                <td>{{ formatDate(order.createdAt) }}</td>
                <td>
                  <select
                    class="status-select"
                    :value="order.status"
                    :disabled="readOnly"
                    @change="updateOrderStatus(order, $event.target.value)"
                  >
                    <option value="pending">Pendente</option>
                    <option value="confirmed">Confirmada</option>
                    <option value="completed">Concluída</option>
                    <option value="cancelled">Cancelada</option>
                  </select>
                </td>
                <td>
                  <button class="pill-btn" :disabled="readOnly" @click="openOrderModal(order)">
                    <FileText :size="14" /> Gerir ({{ (order.documents || []).length }})
                  </button>
                </td>
              </tr>
              </tbody>
            </table>
          </div>
          <TablePagination
            v-model:page="ordersTable.page"
            v-model:page-size="ordersTable.pageSize"
            :total-items="ordersTable.totalItems"
            :total-pages="ordersTable.totalPages"
          />
        </template>
      </div>

      <!-- Tab: Users -->
      <div v-else-if="!loading && activeTab === 'users'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Utilizadores indisponíveis sem ligação ao servidor.</p>
        <p v-else-if="users.length === 0" class="empty-msg">Ainda não existem utilizadores para apresentar.</p>
        <template v-else>
          <TableToolbar
            v-model="usersTable.searchQuery"
            placeholder="Pesquisar por nome, email ou telefone..."
            :has-active-filters="usersTable.hasActiveFilters"
            :total-items="usersTable.totalItems"
            @reset="usersTable.resetFilters()"
          >
            <select v-model="usersTable.filters.role">
              <option value="all">Todos os perfis</option>
              <option value="admin">Administrador</option>
              <option value="user">Cliente</option>
            </select>
            <select v-model="usersTable.filters.status">
              <option value="all">Todos os estados</option>
              <option value="active">Ativo</option>
              <option value="pending">Pendente</option>
            </select>
          </TableToolbar>

          <p v-if="usersTable.paginatedItems.length === 0" class="empty-msg">
            Nenhum utilizador encontrado para os filtros aplicados.
          </p>
          <div v-else class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>Perfil</th>
                  <th>Estado</th>
                  <th>Registado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in usersTable.paginatedItems" :key="u.id">
                <td><strong>{{ u.name }}</strong></td>
                <td>{{ u.email }}</td>
                <td>{{ u.phone || '—' }}</td>
                <td>
                  <span class="role-badge" :class="u.role === 'admin' ? 'role-admin' : 'role-user'">
                    {{ u.role === 'admin' ? 'Administrador' : 'Cliente' }}
                  </span>
                </td>
                <td>
                  <span class="role-badge" :class="u.status === 'active' ? 'status-active' : 'status-pending'">
                    {{ u.status === 'active' ? 'Ativo' : 'Pendente' }}
                  </span>
                </td>
                <td>{{ formatDate(u.createdAt) }}</td>
                <td class="actions-cell">
                  <button class="icon-edit" @click="openEditUserModal(u)" :disabled="readOnly" title="Editar">
                    <Pencil :size="15" />
                  </button>
                  <button
                    class="icon-danger"
                    @click="deleteUser(u)"
                    :disabled="readOnly || u.id === auth.user?.id"
                    title="Apagar"
                  >
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
              </tbody>
            </table>
          </div>
          <TablePagination
            v-model:page="usersTable.page"
            v-model:page-size="usersTable.pageSize"
            :total-items="usersTable.totalItems"
            :total-pages="usersTable.totalPages"
          />
        </template>
      </div>

      <!-- Tab: Top Searched -->
      <div v-else-if="!loading && activeTab === 'top'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Pesquisas indisponíveis sem ligação ao servidor.</p>
        <p v-else-if="topSearched.length === 0" class="empty-msg">Ainda sem histórico de pesquisas/visualizações.</p>
        <div v-else class="top-grid">
          <RouterLink v-for="item in topSearched" :key="item.id" :to="getCarPath(item)" class="top-item">
            <img :src="item.image" :alt="item.title" />
            <div>
              <strong>{{ item.title }}</strong>
              <span>{{ formatPrice(item.price) }}</span>
              <small>{{ item.views }} visualizações/pesquisas</small>
            </div>
          </RouterLink>
        </div>
      </div>

      <!-- Tab: Messages -->
      <div v-else-if="!loading && activeTab === 'messages'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Mensagens indisponíveis sem ligação ao servidor.</p>
        <p v-else-if="messages.length === 0" class="empty-msg">Ainda não existem mensagens de contacto.</p>
        <template v-else>
          <TableToolbar
            v-model="messagesTable.searchQuery"
            placeholder="Pesquisar por remetente, email, assunto ou mensagem..."
            :has-active-filters="messagesTable.hasActiveFilters"
            :total-items="messagesTable.totalItems"
            @reset="messagesTable.resetFilters()"
          >
            <select v-model="messagesTable.filters.read">
              <option value="all">Todas as mensagens</option>
              <option value="unread">Não lidas</option>
              <option value="read">Lidas</option>
            </select>
          </TableToolbar>

          <p v-if="messagesTable.paginatedItems.length === 0" class="empty-msg">
            Nenhuma mensagem encontrada para os filtros aplicados.
          </p>
          <div v-else class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Remetente</th>
                  <th>Assunto</th>
                  <th>Mensagem</th>
                  <th>Data</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="msg in messagesTable.paginatedItems" :key="msg.id">
                <td>
                  <strong>{{ msg.name }}</strong>
                  <small>{{ msg.email }} <span v-if="msg.phone">· {{ msg.phone }}</span></small>
                </td>
                <td>{{ msg.subject || '-' }}</td>
                <td style="max-width: 340px;">{{ msg.message }}</td>
                <td>{{ formatDate(msg.createdAt) }}</td>
                <td class="actions-cell">
                  <button
                    v-if="!msg.read"
                    class="pill-btn"
                    :disabled="readOnly"
                    @click="apiFetch(`/admin/messages/${msg.id}/read`, { method: 'PATCH' }).then(() => { msg.read = true })"
                  >
                    Marcar lida
                  </button>
                  <span v-else class="role-badge role-user">Lida</span>
                  <button class="icon-danger" :disabled="readOnly" @click="deleteMessage(msg)" title="Apagar">
                    <Trash2 :size="15" />
                  </button>
                </td>
              </tr>
              </tbody>
            </table>
          </div>
          <TablePagination
            v-model:page="messagesTable.page"
            v-model:page-size="messagesTable.pageSize"
            :total-items="messagesTable.totalItems"
            :total-pages="messagesTable.totalPages"
          />
        </template>
      </div>

      <!-- Tab: Blog -->
      <div v-else-if="!loading && activeTab === 'blog'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Blog indisponível sem ligação ao servidor.</p>
        <p v-else-if="blogPosts.length === 0" class="empty-msg">Ainda não existem artigos no blog.</p>
        <template v-else>
          <TableToolbar
            v-model="blogTable.searchQuery"
            placeholder="Pesquisar por título, resumo ou categoria..."
            :has-active-filters="blogTable.hasActiveFilters"
            :total-items="blogTable.totalItems"
            @reset="blogTable.resetFilters()"
          >
            <select v-model="blogTable.filters.category">
              <option value="all">Todas as categorias</option>
              <option v-for="cat in blogCategories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <select v-model="blogTable.filters.published">
              <option value="all">Todos os estados</option>
              <option value="published">Publicado</option>
              <option value="draft">Rascunho</option>
            </select>
          </TableToolbar>

          <p v-if="blogTable.paginatedItems.length === 0" class="empty-msg">
            Nenhum artigo encontrado para os filtros aplicados.
          </p>
          <div v-else class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Artigo</th>
                  <th>Categoria</th>
                  <th>Data</th>
                  <th>Estado</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="post in blogTable.paginatedItems" :key="post.id">
                  <td class="car-cell">
                    <img :src="post.image" :alt="post.title" class="thumb" />
                    <div>
                      <strong>{{ post.title }}</strong>
                      <small>{{ post.readTime }}</small>
                    </div>
                  </td>
                  <td><span class="role-badge role-user">{{ post.category }}</span></td>
                  <td>{{ post.date }}</td>
                  <td>
                    <button
                      class="role-badge"
                      style="border:0;cursor:pointer;"
                      :class="post.published ? 'status-active' : 'status-pending'"
                      :disabled="readOnly"
                      @click="toggleBlogPublished(post)"
                    >
                      {{ post.published ? 'Publicado' : 'Rascunho' }}
                    </button>
                  </td>
                  <td class="actions-cell">
                    <button class="icon-edit" @click="openEditBlogModal(post)" :disabled="readOnly" title="Editar">
                      <Pencil :size="15" />
                    </button>
                    <button class="icon-danger" @click="deleteBlogPost(post)" :disabled="readOnly" title="Apagar">
                      <Trash2 :size="16" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <TablePagination
            v-model:page="blogTable.page"
            v-model:page-size="blogTable.pageSize"
            :total-items="blogTable.totalItems"
            :total-pages="blogTable.totalPages"
          />
        </template>
      </div>
      <!-- Tab: Company Contact Settings -->
      <div v-else-if="!loading && activeTab === 'contact'" class="panel-card">
        <p v-if="limitedMode" class="empty-msg">Definições indisponíveis sem ligação ao servidor.</p>
        <form v-else @submit.prevent="saveCompanySettings" class="crud-form">
          <p v-if="settingsSavedMsg" style="background:#d1fae5;color:#065f46;padding:10px 14px;border-radius:10px;font-weight:600;">{{ settingsSavedMsg }}</p>
          <div class="crud-grid">
            <label>Telefone Principal *<input v-model="companyForm.phonePrimary" required /></label>
            <label>Telefone Secundário<input v-model="companyForm.phoneSecondary" /></label>
            <label>WhatsApp (com indicativo, ex: 258840000000) *<input v-model="companyForm.whatsappNumber" required /></label>
            <label>Email Principal *<input v-model="companyForm.emailPrimary" type="email" required /></label>
            <label>Email de Suporte<input v-model="companyForm.emailSupport" type="email" /></label>
            <label>Morada (Linha 1) *<input v-model="companyForm.addressLine1" required /></label>
            <label>Morada (Cidade / País) *<input v-model="companyForm.addressLine2" required /></label>
            <label>Horário Semana *<input v-model="companyForm.hoursWeekdays" required /></label>
            <label>Horário Sábado<input v-model="companyForm.hoursSaturday" /></label>
            <label>Horário Barra Superior<input v-model="companyForm.hoursNavbar" /></label>
            <label>Facebook URL<input v-model="companyForm.facebookUrl" /></label>
            <label>Instagram URL<input v-model="companyForm.instagramUrl" /></label>
            <label>X (Twitter) URL<input v-model="companyForm.xUrl" /></label>
          </div>
          <label>Google Maps Embed URL<input v-model="companyForm.mapEmbedUrl" placeholder="https://www.google.com/maps/embed?..." /></label>
          <div class="crud-actions">
            <button type="submit" class="btn btn-primary" :disabled="settingsSaving || readOnly">
              {{ settingsSaving ? 'A guardar...' : 'Guardar Dados da Empresa' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Blog CRUD -->
    <div v-if="showBlogModal" class="crud-backdrop" @click.self="showBlogModal = false">
      <div class="crud-modal">
        <div class="crud-modal-head">
          <h3>{{ editingBlogId ? 'Editar Artigo' : 'Novo Artigo do Blog' }}</h3>
          <button class="crud-close" @click="showBlogModal = false"><X :size="18" /></button>
        </div>
        <div v-if="blogFormError" class="admin-error">{{ blogFormError }}</div>
        <form @submit.prevent="saveBlogPost" class="crud-form">
          <label>Título *<input v-model="blogForm.title" required /></label>
          <div class="crud-grid">
            <label>Categoria
              <select v-model="blogForm.category">
                <option v-for="cat in blogCategories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </label>
            <label>Tempo de leitura<input v-model="blogForm.readTime" placeholder="5 min" /></label>
            <label>Data<input v-model="blogForm.date" placeholder="Ex: 28 Nov 2026" /></label>
            <label>Imagem (Pré-definida)
              <select v-model="blogForm.image">
                <option v-for="img in carImageOptions" :key="img.value" :value="img.value">{{ img.label }}</option>
              </select>
            </label>
          </div>
          <div class="upload-box">
            <label class="upload-trigger">
              <Upload :size="16" /> Ou carregar foto de capa
              <input type="file" accept="image/*" hidden @change="handleBlogImageUpload" />
            </label>
          </div>
          <label>Resumo *<textarea v-model="blogForm.excerpt" rows="2" required></textarea></label>
          <label>Conteúdo Completo<textarea v-model="blogForm.content" rows="5"></textarea></label>
          <label class="crud-check"><input type="checkbox" v-model="blogForm.published" /> Artigo publicado (visível em /blog)</label>
          <div class="crud-actions">
            <button type="button" class="btn btn-outline" @click="showBlogModal = false">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="blogSaving">
              {{ blogSaving ? 'A guardar...' : 'Guardar Artigo' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Car CRUD -->
    <div v-if="showCarModal" class="crud-backdrop" @click.self="showCarModal = false">
      <div class="crud-modal">
        <div class="crud-modal-head">
          <h3>{{ editingCarId ? 'Editar Viatura' : 'Nova Viatura' }}</h3>
          <button class="crud-close" @click="showCarModal = false"><X :size="18" /></button>
        </div>
        <div class="modal-tabs">
          <button type="button" :class="{ active: carModalTab === 'general' }" @click="carModalTab = 'general'">1. Dados &amp; Fotos</button>
          <button type="button" :class="{ active: carModalTab === 'features' }" @click="carModalTab = 'features'">2. Características ({{ carForm.features.length }})</button>
          <button type="button" :class="{ active: carModalTab === 'specs' }" @click="carModalTab = 'specs'">3. Especificações Técnicas</button>
        </div>
        <div v-if="carFormError" class="admin-error">{{ carFormError }}</div>
        <form @submit.prevent="saveCar" class="crud-form">
          <div v-show="carModalTab === 'general'" class="crud-tab-pane">
          <div class="crud-grid">
            <label>Título *<input v-model="carForm.title" required placeholder="Ex: Toyota Hilux 2.8" /></label>
            <label>Marca *<input v-model="carForm.make" list="admin-makes-list" required placeholder="Selecione ou escreva a marca" /></label>
            <label>Modelo *<input v-model="carForm.model" list="admin-models-list" required placeholder="Selecione ou escreva o modelo" /></label>
            <datalist id="admin-makes-list">
              <option v-for="m in ALL_CAR_MAKES" :key="m" :value="m" />
            </datalist>
            <datalist id="admin-models-list">
              <option v-for="mod in availableModels" :key="mod" :value="mod" />
            </datalist>
            <label>Ano *<input v-model.number="carForm.year" type="number" required /></label>
            <label>Preço (MT) *
              <input
                type="text"
                inputmode="numeric"
                :value="formatNumberInput(carForm.price)"
                @input="carForm.price = parseNumberInput($event.target.value)"
                placeholder="Ex: 1 500 000"
                required
              />
            </label>
            <label>Quilometragem<input v-model.number="carForm.mileage" type="number" /></label>
            <label>Transmissão
              <select v-model="carForm.transmission">
                <option>Automática</option>
                <option>Manual</option>
              </select>
            </label>
            <label>Combustível
              <select v-model="carForm.fuel">
                <option>Gasolina</option>
                <option>Diesel</option>
                <option>Híbrido</option>
                <option>Eléctrico</option>
              </select>
            </label>
            <label>Localização
              <select v-model="carForm.location">
                <option>Maputo</option>
                <option>Matola</option>
                <option>Beira</option>
                <option>Nampula</option>
                <option>Tete</option>
              </select>
            </label>
            <label>Categoria *
              <select v-model="carForm.category" required>
                <option v-for="cat in carCategoryOptions" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </label>
            <label>Condição
              <select v-model="carForm.condition">
                <option>Importado Recém-chegado</option>
                <option>Usado de Moçambique</option>
                <option>Novo</option>
              </select>
            </label>
            <label>Imagem (Pré-definida)
              <select v-model="carForm.image" @change="carForm.images = [carForm.image]">
                <option v-for="img in carImageOptions" :key="img.value" :value="img.value">{{ img.label }}</option>
              </select>
            </label>
            <label>Motor<input v-model="carForm.engine" placeholder="Ex: 2.8L Turbo" /></label>
            <label>Cor<input v-model="carForm.color" placeholder="Ex: Cinza Metálico" /></label>
            <label>Volante
              <select v-model="carForm.steering">
                <option>Direita (RHD)</option>
                <option>Esquerda (LHD)</option>
              </select>
            </label>
            <label>Vendedor *<input v-model="carForm.sellerName" required /></label>
            <label>Telefone Vendedor *<input v-model="carForm.sellerPhone" required /></label>
          </div>
          <div class="upload-box">
            <label class="upload-trigger">
              <Upload :size="16" /> Carregar Fotos da Viatura (até 6)
              <input type="file" accept="image/*" multiple hidden @change="handleCarImagesUpload" />
            </label>
            <div v-if="carForm.images && carForm.images.length" class="upload-thumbs">
              <div v-for="(src, idx) in carForm.images" :key="idx" class="upload-thumb">
                <img :src="src" alt="Foto viatura" />
                <button type="button" @click="removeCarImage(idx)" title="Remover">×</button>
              </div>
            </div>
          </div>
          <label>Descrição<textarea v-model="carForm.description" rows="2"></textarea></label>
          <label class="crud-check"><input type="checkbox" v-model="carForm.active" /> Viatura ativa (visível na web)</label>
          <label class="crud-check"><input type="checkbox" v-model="carForm.featured" /> Viatura em destaque</label>
          </div>

          <!-- Tab 2: Features -->
          <div v-show="carModalTab === 'features'" class="crud-tab-pane">
            <div class="features-check-grid">
              <label v-for="feat in DEFAULT_CAR_FEATURES" :key="feat" class="crud-check">
                <input type="checkbox" :checked="carForm.features.includes(feat)" @change="toggleCarFeature(feat)" />
                {{ feat }}
              </label>
            </div>
            <div class="custom-feat-row">
              <input v-model="customFeature" placeholder="Adicionar outra característica (ex: Apple CarPlay)" @keydown.enter.prevent="addCustomFeature" />
              <button type="button" class="btn btn-outline btn-sm" @click="addCustomFeature">Adicionar</button>
            </div>
          </div>

          <!-- Tab 3: Specs -->
          <div v-show="carModalTab === 'specs'" class="crud-tab-pane">
            <div class="crud-grid">
              <label>Cilindrada<input v-model="carForm.specs.displacement" placeholder="Ex: 2755 cc" /></label>
              <label>Potência Máx.<input v-model="carForm.specs.power" placeholder="Ex: 204 cv" /></label>
              <label>Binário Máx.<input v-model="carForm.specs.torque" placeholder="Ex: 500 Nm" /></label>
              <label>Nº Cilindros<input v-model="carForm.specs.cylinders" placeholder="Ex: 4" /></label>
              <label>Caixa de Velocidades<input v-model="carForm.specs.gearbox" placeholder="Ex: Automática 6 Vel." /></label>
              <label>Tracção<input v-model="carForm.specs.drive" placeholder="Ex: 4x4 / Dianteira" /></label>
              <label>Comprimento<input v-model="carForm.specs.length" placeholder="Ex: 5.325 mm" /></label>
              <label>Largura<input v-model="carForm.specs.width" placeholder="Ex: 1.855 mm" /></label>
              <label>Altura<input v-model="carForm.specs.height" placeholder="Ex: 1.815 mm" /></label>
              <label>Distância Eixos<input v-model="carForm.specs.wheelbase" placeholder="Ex: 3.085 mm" /></label>
              <label>Peso em Marcha<input v-model="carForm.specs.weight" placeholder="Ex: 2.100 kg" /></label>
              <label>Reservatório<input v-model="carForm.specs.tankCapacity" placeholder="Ex: 80 L" /></label>
              <label>Porta-bagagens<input v-model="carForm.specs.trunk" placeholder="Ex: 450 L" /></label>
              <label>Lugares<input v-model="carForm.specs.seats" placeholder="Ex: 5" /></label>
              <label>Garantia<input v-model="carForm.specs.warranty" placeholder="Ex: 6 meses" /></label>
              <label>Documentação<input v-model="carForm.specs.documentation" placeholder="Ex: Completa & Verificada" /></label>
            </div>
          </div>

          <div class="crud-actions">
            <button type="button" class="btn btn-outline" @click="showCarModal = false">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="carSaving">
              {{ carSaving ? 'A guardar...' : 'Guardar Viatura' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: User CRUD -->
    <div v-if="showUserModal" class="crud-backdrop" @click.self="showUserModal = false">
      <div class="crud-modal crud-modal-sm">
        <div class="crud-modal-head">
          <h3>{{ editingUserId ? 'Editar Utilizador' : 'Novo Utilizador' }}</h3>
          <button class="crud-close" @click="showUserModal = false"><X :size="18" /></button>
        </div>
        <div v-if="userFormError" class="admin-error">{{ userFormError }}</div>
        <form @submit.prevent="saveUser" class="crud-form">
          <label>Nome Completo *<input v-model="userForm.name" required /></label>
          <label>Email *<input v-model="userForm.email" type="email" required /></label>
          <label>Telefone<input v-model="userForm.phone" placeholder="+258 84 000 0000" /></label>
          <label>Perfil
            <select v-model="userForm.role">
              <option value="user">Cliente</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
          <label>
            {{ editingUserId ? 'Nova Palavra-passe (deixe vazio para manter)' : 'Palavra-passe *' }}
            <input v-model="userForm.password" type="password" :required="!editingUserId" minlength="6" />
          </label>
          <div class="crud-actions">
            <button type="button" class="btn btn-outline" @click="showUserModal = false">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="userSaving">
              {{ userSaving ? 'A guardar...' : 'Guardar Utilizador' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Order Tracking, Documents & Geo -->
    <div v-if="showOrderModal && activeOrder" class="crud-backdrop" @click.self="showOrderModal = false">
      <div class="crud-modal">
        <div class="crud-modal-head">
          <h3>Gestão da Compra #{{ activeOrder.id }} — {{ activeOrder.customerName }}</h3>
          <button class="crud-close" @click="showOrderModal = false"><X :size="18" /></button>
        </div>
        <div v-if="orderFormError" class="admin-error">{{ orderFormError }}</div>

        <form @submit.prevent="saveOrderDetails" class="crud-form">
          <div class="crud-grid">
            <label>Etapa de Acompanhamento
              <select v-model="orderForm.trackingStage">
                <option value="pending">1. Pendente</option>
                <option value="confirmed">2. Confirmada</option>
                <option value="documentation">3. Documentação / Despacho</option>
                <option value="in_transit">4. Em Trânsito</option>
                <option value="ready_for_pickup">5. Pronta para Levantamento</option>
                <option value="completed">6. Concluída</option>
                <option value="cancelled">Cancelada</option>
              </select>
            </label>
            <label>Localização Geográfica do Carro
              <input v-model="orderForm.geoLabel" placeholder="Ex: Porto de Maputo / Parque Matola" />
            </label>
            <label>Latitude
              <input v-model="orderForm.geoLat" type="number" step="any" placeholder="-25.9692" />
            </label>
            <label>Longitude
              <input v-model="orderForm.geoLng" type="number" step="any" placeholder="32.5732" />
            </label>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="pill-btn" @click="useMyGps">
              <MapPin :size="14" /> Usar minha localização GPS
            </button>
            <a
              v-if="orderForm.geoLat && orderForm.geoLng"
              :href="`https://www.google.com/maps?q=${orderForm.geoLat},${orderForm.geoLng}`"
              target="_blank"
              rel="noopener"
              style="font-size:0.84rem;color:var(--secondary);font-weight:700;"
            >
              Ver ponto no Google Maps
            </a>
          </div>

          <label>Nota de Acompanhamento (visível para o cliente)
            <textarea v-model="orderForm.trackingNotes" rows="2" placeholder="Ex: Despacho aduaneiro concluído, viatura pronta para entrega."></textarea>
          </label>

          <div class="upload-box">
            <strong style="display:block;margin-bottom:8px;font-size:0.88rem;">Documentos da Compra (Fatura, DUA, Livrete, PDF ou Foto)</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input v-model="orderDocName" placeholder="Nome do documento (ex: Fatura #1)" style="flex:1;min-width:180px;padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;" />
              <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
                <Upload :size="14" /> {{ orderDocUploading ? 'A enviar...' : 'Anexar Documento' }}
                <input type="file" accept=".pdf,image/*" hidden :disabled="orderDocUploading" @change="handleOrderDocUpload" />
              </label>
            </div>
            <div v-if="orderForm.documents.length" style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
              <div v-for="doc in orderForm.documents" :key="doc.id" style="display:flex;justify-content:space-between;align-items:center;background:#fff;padding:8px 10px;border-radius:8px;border:1px solid var(--border-color);">
                <a :href="doc.dataUrl" :download="doc.name" target="_blank" rel="noopener" style="font-size:0.84rem;font-weight:600;color:var(--secondary);display:inline-flex;align-items:center;gap:6px;">
                  <FileText :size="14" /> {{ doc.name }}
                </a>
                <button type="button" class="icon-danger" style="width:28px;height:28px;" @click="removeOrderDoc(doc.id)" title="Remover documento">
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
          </div>

          <div class="crud-actions">
            <button type="button" class="btn btn-outline" @click="showOrderModal = false">Fechar</button>
            <button type="submit" class="btn btn-primary" :disabled="orderSaving">
              {{ orderSaving ? 'A guardar...' : 'Guardar e Notificar Cliente' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Delete Confirmation -->
    <div v-if="confirmModal.show" class="crud-backdrop" @click.self="closeConfirmModal">
      <div class="crud-modal crud-modal-sm confirm-modal">
        <div class="confirm-icon"><AlertTriangle :size="24" /></div>
        <h3>{{ confirmModal.title }}</h3>
        <p>{{ confirmModal.message }}</p>
        <div class="crud-actions">
          <button type="button" class="btn btn-outline" :disabled="confirmModal.loading" @click="closeConfirmModal">
            Cancelar
          </button>
          <button type="button" class="btn btn-danger" :disabled="confirmModal.loading" @click="runConfirmAction">
            {{ confirmModal.loading ? 'A apagar...' : 'Sim, Apagar' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-page { min-height: 100vh; background: #f4f7fc; padding-bottom: 80px; }
.admin-header { background: #fff; border-bottom: 1px solid #e2eaf5; box-shadow: 0 4px 20px rgba(10,32,67,.04); }
.admin-header-inner { min-height: 84px; display: flex; align-items: center; gap: 32px; }
.admin-brand { display: flex; align-items: center; gap: 15px; flex-shrink: 0; }
.admin-brand img { width: 128px; height: 56px; object-fit: contain; }
.admin-brand-divider { width: 1px; height: 30px; background: #dbe5f2; }
.admin-brand-label { font-size: .84rem; font-weight: 750; color: #496080; letter-spacing: .01em; }
.admin-nav { display: flex; justify-content: center; align-items: center; gap: 4px; flex: 1; }
.admin-nav button { display: inline-flex; align-items: center; gap: 8px; border: 0; background: transparent; color: #536783; padding: 13px 16px; border-radius: 11px; font: inherit; font-size: .86rem; font-weight: 700; cursor: pointer; white-space: nowrap; }
.admin-nav button:hover { background: #f0f5fd; color: #0757cb; }
.admin-nav button.active { background: #eaf2ff; color: #0757cb; }
.admin-logout { display: inline-flex; align-items: center; gap: 8px; border: 1px solid #dce5f2; background: #fff; color: #334b6c; border-radius: 11px; padding: 11px 15px; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
.admin-logout:hover { background: #f6f9fe; }
.admin-hero { background: linear-gradient(115deg, #081a38, #103e83); color: #fff; padding: 48px 0; }
.admin-hero h1 { color: #fff; font-size: clamp(2rem, 3vw, 2.7rem); margin: 10px 0 7px; letter-spacing: -.035em; }
.admin-hero p { color: #a7b4cc; font-size: 0.95rem; }
.admin-hero-row { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.admin-hero-actions { display: flex; gap: 12px; }
.admin-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(245, 130, 11, 0.16); color: var(--primary); padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
.btn-outline-light { border: 1px solid rgba(255,255,255,0.25); color: #fff; background: transparent; padding: 10px 16px; border-radius: 10px; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; }

.admin-body { margin-top: 32px; }
.admin-section-heading { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin: 38px 0 16px; }
.admin-section-heading span:first-child { font-size: .7rem; font-weight: 800; letter-spacing: .14em; color: #0757cb; }
.admin-section-heading h2 { font-size: 1.45rem; margin-top: 4px; }
.admin-section-count { color: #61728b; font-size: .82rem; font-weight: 650; }
.admin-error { background: #fee2e2; color: #b91c1c; padding: 12px 16px; border-radius: 10px; margin-bottom: 20px; font-weight: 600; }
.admin-state { min-height: 200px; background: #fff; border: 1px solid var(--border-color); border-radius: 18px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 12px; text-align: center; padding: 30px; color: var(--text-dark); }
.admin-state p { max-width: 500px; }
.admin-state-error { border-color: #f1cdcd; }
.admin-limited-notice { display: flex; align-items: center; justify-content: space-between; gap: 20px; background: #fff9ed; border: 1px solid #f5d8a7; border-radius: 16px; padding: 18px 22px; margin-bottom: 22px; }
.admin-limited-notice strong { color: #8f5200; }
.admin-limited-notice p { color: #765f42; font-size: .85rem; margin-top: 3px; }
.admin-limited-notice .btn { flex-shrink: 0; }
.admin-page button:disabled { opacity: .5; cursor: not-allowed; }
.loading-icon { color: var(--secondary); animation: spin 1.2s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 28px; }
.kpi-card { background: #fff; border: 1px solid var(--border-card); border-radius: 18px; padding: 23px; display: flex; align-items: center; gap: 16px; box-shadow: 0 8px 26px rgba(15,42,82,.05); }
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

.panel-card { background: #fff; border: 1px solid var(--border-card); border-radius: 18px; padding: 20px; box-shadow: 0 8px 26px rgba(15,42,82,.05); }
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
.icon-edit { background: #e0ecff; color: #0757cb; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.actions-cell { display: flex; gap: 8px; align-items: center; }
.section-actions { display: flex; align-items: center; gap: 12px; }
.btn-sm { padding: 8px 14px; font-size: 0.85rem; }

.crud-backdrop { position: fixed; inset: 0; background: rgba(7, 19, 41, 0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 999; }
.crud-modal { background: #fff; border-radius: 18px; width: 100%; max-width: 720px; max-height: 90vh; overflow-y: auto; padding: 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.22); }
.crud-modal-sm { max-width: 460px; }
.crud-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.crud-close { background: #f1f5f9; border: none; width: 34px; height: 34px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.crud-form { display: flex; flex-direction: column; gap: 12px; }
.crud-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (max-width: 640px) { .crud-grid { grid-template-columns: 1fr; } }
.crud-form label { display: flex; flex-direction: column; gap: 4px; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); }
.crud-form input, .crud-form select, .crud-form textarea { padding: 9px 12px; border: 1px solid var(--border-color); border-radius: 8px; font: inherit; color: var(--text-dark); }
.crud-check { flex-direction: row !important; align-items: center; gap: 8px !important; cursor: pointer; }
.crud-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
.upload-box { border: 1px dashed var(--border-color); border-radius: 10px; padding: 12px; background: #f8fafc; }
.upload-trigger { display: inline-flex !important; flex-direction: row !important; align-items: center; gap: 8px; cursor: pointer; color: var(--secondary) !important; font-weight: 700 !important; }
.upload-thumbs { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px; }
.upload-thumb { position: relative; width: 76px; height: 54px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-color); background: #fff; }
.upload-thumb img { width: 100%; height: 100%; object-fit: cover; }
.upload-thumb button { position: absolute; top: 2px; right: 2px; width: 18px; height: 18px; border-radius: 50%; border: 0; background: rgba(0,0,0,0.65); color: #fff; cursor: pointer; font-size: 12px; line-height: 1; }
.modal-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; }
.modal-tabs button { border: 1px solid var(--border-color); background: #f8fafc; color: var(--text-secondary); padding: 7px 12px; border-radius: 8px; font-weight: 600; font-size: 0.82rem; cursor: pointer; }
.modal-tabs button.active { background: var(--bg-dark); color: #fff; border-color: var(--bg-dark); }
.crud-tab-pane { display: flex; flex-direction: column; gap: 12px; }
.features-check-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
@media (max-width: 640px) { .features-check-grid { grid-template-columns: 1fr; } }
.custom-feat-row { display: flex; gap: 8px; margin-top: 6px; }
.custom-feat-row input { flex: 1; }
.confirm-modal { text-align: center; }
.confirm-modal h3 { margin: 12px 0 8px; font-size: 1.25rem; }
.confirm-modal p { color: var(--text-secondary); font-size: 0.92rem; margin-bottom: 18px; }
.confirm-modal .crud-actions { justify-content: center; }
.confirm-icon { width: 52px; height: 52px; margin: 0 auto; border-radius: 50%; background: #fee2e2; color: #dc2626; display: flex; align-items: center; justify-content: center; }
.btn-danger { background: #dc2626; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 700; cursor: pointer; }
.btn-danger:hover { background: #b91c1c; }
.nav-badge { background: #ef4444; color: #fff; font-size: 0.72rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; line-height: 1.2; }
.order-alert-banner { display: flex; align-items: center; justify-content: space-between; gap: 16px; background: #fff4e8; border: 1px solid #f7c797; border-radius: 14px; padding: 14px 20px; margin-bottom: 20px; }
.order-alert-banner strong { color: #9a3412; display: block; }
.order-alert-banner p { color: #7c2d12; font-size: 0.84rem; margin: 2px 0 0; }

.status-select { padding: 6px 10px; border-radius: 8px; border: 1px solid var(--border-color); font-weight: 600; }
.role-badge { padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
.role-admin { background: rgba(245,130,11,0.15); color: var(--primary); }
.role-user { background: rgba(7,87,203,0.12); color: var(--secondary); }
.status-active { background: #d1fae5; color: #065f46; }
.status-pending { background: #fef3c7; color: #92400e; }

.top-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.top-item { display: flex; align-items: center; gap: 12px; padding: 14px; border: 1px solid var(--border-card); border-radius: 12px; transition: transform 0.15s; }
.top-item:hover { transform: translateY(-2px); border-color: var(--primary); }
.top-item img { width: 76px; height: 52px; object-fit: contain; }
.top-item strong { display: block; font-size: 0.92rem; color: var(--text-dark); }
.top-item span { display: block; color: var(--primary); font-weight: 700; font-size: 0.88rem; }
.top-item small { color: var(--text-secondary); font-size: 0.78rem; }
.empty-msg { text-align: center; padding: 32px; color: var(--text-secondary); }
@media (max-width: 1000px) {
  .admin-header-inner { flex-wrap: wrap; gap: 0 12px; padding-top: 10px; }
  .admin-brand { flex: 1; }
  .admin-nav { order: 3; flex-basis: 100%; justify-content: flex-start; overflow-x: auto; padding: 4px 0 10px; }
}
@media (max-width: 620px) {
  .admin-limited-notice { flex-direction: column; align-items: flex-start; }
  .admin-brand-label, .admin-brand-divider { display: none; }
  .admin-hero { padding: 36px 0; }
  .admin-hero-actions { width: 100%; flex-wrap: wrap; }
  .admin-nav button { padding: 10px 12px; }
  .admin-logout { padding: 9px 11px; }
  .admin-table { min-width: 700px; }
}
</style>

