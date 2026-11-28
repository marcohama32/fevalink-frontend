import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '../services/api'
import { useAuthStore } from './auth'

export const useClientStore = defineStore('client', () => {
  const cart = ref([])
  const orders = ref([])
  const favorites = ref([])
  const topSearched = ref([])
  const newsletterSubscribed = ref(false)
  const loading = ref(false)

  const cartCount = computed(() => cart.value.length)
  const cartTotal = computed(() => cart.value.reduce((sum, c) => sum + Number(c.price || 0), 0))

  const clear = () => {
    cart.value = []
    orders.value = []
    favorites.value = []
    topSearched.value = []
    newsletterSubscribed.value = false
  }

  const loadDashboard = async () => {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) {
      clear()
      return
    }
    loading.value = true
    try {
      const data = await apiFetch('/client/dashboard')
      cart.value = data.cart || []
      orders.value = data.orders || []
      favorites.value = data.favorites || []
      topSearched.value = data.topSearched || []
      newsletterSubscribed.value = Boolean(data.newsletterSubscribed)
    } finally {
      loading.value = false
    }
  }

  const toggleNewsletter = async () => {
    const data = await apiFetch('/client/newsletter/toggle', { method: 'POST' })
    newsletterSubscribed.value = Boolean(data.subscribed)
    return data
  }

  const cancelOrder = async (orderId) => {
    const data = await apiFetch(`/client/orders/${orderId}/cancel`, { method: 'PATCH' })
    orders.value = data.orders || []
    return orders.value
  }

  const addToCart = async (carId) => {
    const data = await apiFetch('/client/cart', {
      method: 'POST',
      body: JSON.stringify({ carId: Number(carId) })
    })
    cart.value = data.cart || []
    return cart.value
  }

  const removeFromCart = async (carId) => {
    const data = await apiFetch(`/client/cart/${carId}`, { method: 'DELETE' })
    cart.value = data.cart || []
    return cart.value
  }

  const checkout = async (paymentMethod = 'Reserva / Transferência', notes = '', carId = null) => {
    const data = await apiFetch('/client/orders', {
      method: 'POST',
      body: JSON.stringify({ paymentMethod, notes, carId: carId ? Number(carId) : undefined })
    })
    orders.value = data.orders || []
    if (!carId) {
      cart.value = data.cart || []
    }
    return data.orderId
  }

  const toggleFavoriteApi = async (carId) => {
    const data = await apiFetch(`/client/favorites/${carId}`, { method: 'POST' })
    favorites.value = data.favorites || []
    return favorites.value
  }

  const trackActivity = async ({ carId = null, searchQuery = '' }) => {
    try {
      await apiFetch('/client/activity', {
        method: 'POST',
        body: JSON.stringify({ carId, searchQuery })
      })
    } catch {
      // Non-blocking analytics
    }
  }

  return {
    cart,
    orders,
    favorites,
    topSearched,
    newsletterSubscribed,
    loading,
    cartCount,
    cartTotal,
    clear,
    loadDashboard,
    toggleNewsletter,
    cancelOrder,
    addToCart,
    removeFromCart,
    checkout,
    toggleFavoriteApi,
    trackActivity
  }
})

