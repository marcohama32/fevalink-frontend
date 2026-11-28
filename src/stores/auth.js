import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '../services/api'

const TOKEN_KEY = 'fevalink_token'
const USER_KEY = 'fevalink_user'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref(JSON.parse(localStorage.getItem(USER_KEY) || 'null'))

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isVerified = computed(() => Boolean(user.value?.emailVerified && user.value?.status === 'active'))

  const setSession = (newToken, newUser) => {
    token.value = newToken
    user.value = newUser
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(USER_KEY, JSON.stringify(newUser))
  }

  const clearSession = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  const login = async (email, password) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
    setSession(data.token, data.user)
    return data.user
  }

  const loginWithFacebook = async (accessToken) => {
    const data = await apiFetch('/auth/facebook', {
      method: 'POST',
      body: JSON.stringify({ accessToken })
    })
    setSession(data.token, data.user)
    return data.user
  }

  const loginWithGoogle = async (payload) => {
    const data = await apiFetch('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    setSession(data.token, data.user)
    return data.user
  }

  const register = async (name, email, password) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    })
    if (data.token && data.user) {
      setSession(data.token, data.user)
    }
    return data
  }

  const verifyOtp = async (email, code) => {
    const data = await apiFetch('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code })
    })
    setSession(data.token, data.user)
    return data.user
  }

  const resendOtp = async (email, purpose = 'register') => {
    return apiFetch('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose })
    })
  }

  const forgotPassword = async (email) => {
    return apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    })
  }

  const resetPassword = async (email, code, newPassword) => {
    return apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword })
    })
  }

  const fetchMe = async () => {
    if (!token.value) return null
    try {
      const data = await apiFetch('/auth/me')
      user.value = data.user
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      return data.user
    } catch {
      clearSession()
      return null
    }
  }

  const logout = () => {
    clearSession()
  }

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    isVerified,
    login,
    loginWithFacebook,
    loginWithGoogle,
    register,
    verifyOtp,
    resendOtp,
    forgotPassword,
    resetPassword,
    fetchMe,
    logout
  }
})
