<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import { useUIStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { useSettingsStore } from '../stores/settings'
import { 
  Car, Heart, Search, ShoppingBag, ShoppingCart, User, Phone, Clock, 
  Globe, Menu, X 
} from '@lucide/vue'

const router = useRouter()
const carsStore = useCarsStore()
const ui = useUIStore()
const auth = useAuthStore()
const client = useClientStore()
const settingsStore = useSettingsStore()
const isMenuOpen = ref(false)

const handleSearchClick = async () => {
  await router.push('/cars')
  setTimeout(() => {
    document.getElementById('filter-search-input')?.focus()
  }, 150)
}

const handleLogout = () => {
  auth.logout()
  client.clear()
  isMenuOpen.value = false
  router.push('/')
}

onMounted(() => {
  if (auth.isAuthenticated && !auth.isAdmin) {
    client.loadDashboard()
  }
})

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}
</script>

<template>
  <header class="header-wrapper">
    <!-- Top Utility Bar -->
    <div class="top-bar">
      <div class="container top-bar-container">
        <div class="social-links">
          <a :href="settingsStore.settings.facebookUrl" target="_blank" rel="noopener" class="top-social-icon" aria-label="Facebook">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
            </svg>
          </a>
          <a :href="settingsStore.settings.xUrl" target="_blank" rel="noopener" class="top-social-icon" aria-label="X">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4l11.733 16h4.267l-11.733 -16z"></path>
              <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path>
            </svg>
          </a>
          <a :href="settingsStore.settings.instagramUrl" target="_blank" rel="noopener" class="top-social-icon" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
          </a>
          <a :href="settingsStore.whatsappUrl" target="_blank" rel="noopener" class="top-social-icon" aria-label="WhatsApp"><Globe :size="14" /></a>
        </div>
        <div class="utility-info">
          <div class="info-item">
            <Phone :size="14" class="info-icon" />
            <a :href="'tel:' + settingsStore.settings.phonePrimary.replace(/\s+/g, '')">{{ settingsStore.settings.phonePrimary }}</a>
          </div>
          <div class="info-item">
            <Clock :size="14" class="info-icon" />
            <span>{{ settingsStore.settings.hoursNavbar }}</span>
          </div>

        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <nav class="main-navbar">
      <div class="container nav-container">
        <!-- Orange Logo Box -->
        <RouterLink to="/" class="nav-logo-box" id="logo-box-link">
          <img src="/images/myfeva-logo.png" alt="myfeva" class="brand-logo" />
        </RouterLink>

        <!-- Nav Links Middle -->
        <div class="nav-menu-desktop">
          <RouterLink to="/" class="nav-menu-link" active-class="active" id="nav-link-home">Início</RouterLink>
          <RouterLink to="/cars" class="nav-menu-link" active-class="active" id="nav-link-catalog">Comprar</RouterLink>
          <RouterLink to="/compare" class="nav-menu-link" active-class="active" id="nav-link-compare">Comparar</RouterLink>
          <RouterLink to="/empresa"  class="nav-menu-link" active-class="active" id="nav-link-empresa">Empresa</RouterLink>
          <RouterLink to="/servicos" class="nav-menu-link" active-class="active" id="nav-link-servicos">Serviços</RouterLink>
          <RouterLink to="/blog"     class="nav-menu-link" active-class="active" id="nav-link-blog">Blog</RouterLink>
          <RouterLink to="/contacto" class="nav-menu-link" active-class="active" id="nav-link-contacto">Contacto</RouterLink>
        </div>

        <!-- Right Side Icons & CTA Button -->
        <div class="nav-right-actions">
          <button class="nav-action-btn" @click="handleSearchClick" aria-label="Pesquisar" id="nav-action-search">
            <Search :size="18" />
          </button>
          
          <RouterLink to="/cars?filter=saved" class="nav-action-btn favorite-trigger" id="nav-action-fav">
            <Heart :size="18" :class="{ 'has-favs': carsStore.favorites.length > 0 }" />
            <span v-if="carsStore.favorites.length > 0" class="badge-count">{{ carsStore.favorites.length }}</span>
          </RouterLink>

          <RouterLink to="/compare" class="nav-action-btn compare-trigger" title="Comparar Viaturas" id="nav-action-cart">
            <ShoppingBag :size="18" />
            <span v-if="carsStore.compareList.length > 0" class="badge-count count-blue">{{ carsStore.compareList.length }}</span>
          </RouterLink>

          <RouterLink v-if="auth.isAuthenticated && !auth.isAdmin" to="/minha-conta" class="nav-action-btn" title="Carrinho & Minha Conta" id="nav-action-client-cart">
            <ShoppingCart :size="18" />
            <span v-if="client.cartCount > 0" class="badge-count">{{ client.cartCount }}</span>
          </RouterLink>

          <button v-if="!auth.isAuthenticated" @click="ui.openLogin()" class="btn btn-primary btn-sell-car" id="nav-action-login">
            Entrar
          </button>
          <template v-else>
            <RouterLink
              :to="auth.isAdmin ? '/admin' : '/minha-conta'"
              class="btn btn-primary btn-sell-car"
              id="nav-action-account"
            >
              {{ auth.isAdmin ? 'Painel Admin' : (auth.user?.name?.split(' ')[0] || 'Minha Conta') }}
            </RouterLink>
            <button @click="handleLogout" class="nav-action-btn" id="nav-action-logout" title="Terminar Sessão">
              Sair
            </button>
          </template>

          <!-- Mobile Toggle Button -->
          <button class="mobile-menu-toggle" @click="toggleMenu" aria-label="Abrir Menu" id="nav-mobile-toggle">
            <Menu v-if="!isMenuOpen" />
            <X v-else />
          </button>
        </div>
      </div>

      <!-- Mobile Menu Drawer -->
      <transition name="slide">
        <div v-if="isMenuOpen" class="mobile-menu-drawer">
          <RouterLink to="/" class="mobile-menu-link" @click="isMenuOpen = false">Início</RouterLink>
          <RouterLink to="/cars" class="mobile-menu-link" @click="isMenuOpen = false">Comprar</RouterLink>
          <RouterLink to="/compare" class="mobile-menu-link" @click="isMenuOpen = false">Comparar ({{ carsStore.compareList.length }})</RouterLink>
          <RouterLink to="/empresa"  class="mobile-menu-link" @click="isMenuOpen = false">Empresa</RouterLink>
          <RouterLink to="/servicos" class="mobile-menu-link" @click="isMenuOpen = false">Serviços</RouterLink>
          <RouterLink to="/blog"     class="mobile-menu-link" @click="isMenuOpen = false">Blog</RouterLink>
          <RouterLink to="/contacto" class="mobile-menu-link" @click="isMenuOpen = false">Contacto</RouterLink>
          <button v-if="!auth.isAuthenticated" @click="ui.openLogin(); isMenuOpen = false" class="btn btn-primary mobile-sell-btn" id="nav-mobile-login">
            Entrar
          </button>
          <template v-else>
            <RouterLink
              :to="auth.isAdmin ? '/admin' : '/minha-conta'"
              @click="isMenuOpen = false"
              class="btn btn-primary mobile-sell-btn"
              id="nav-mobile-account"
            >
              {{ auth.isAdmin ? 'Painel Admin' : 'Minha Conta' }}
            </RouterLink>
            <button @click="handleLogout" class="mobile-menu-link" id="nav-mobile-logout">
              Sair
            </button>
          </template>
        </div>
      </transition>
    </nav>
  </header>
</template>

<style scoped>
.header-wrapper {
  width: 100%;
  position: relative;
  z-index: 100;
}

/* Top Utility Bar */
.top-bar {
  background-color: var(--bg-dark);
  color: var(--text-muted);
  font-size: 0.8rem;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-dark);
}

.top-bar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.social-links {
  display: flex;
  gap: 16px;
}

.top-social-icon {
  color: var(--text-muted);
  display: flex;
  align-items: center;
  transition: color var(--transition-fast);
}

.top-social-icon:hover {
  color: var(--primary);
}

.utility-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-item a {
  color: inherit;
}

.info-item a:hover {
  color: var(--primary);
}

.info-icon {
  color: var(--primary);
}

.divider-left {
  border-left: 1px solid var(--border-dark);
  padding-left: 20px;
}

.login-link {
  font-weight: 600;
  color: white !important;
}

/* Main Navbar — transparent so it blends with the peach hero background */
.main-navbar {
  background: #ffffff;
  border-bottom: none;
  box-shadow: none;
  position: sticky;
  top: 0;
  height: 72px;
  display: flex;
  align-items: center;
  z-index: 50;
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

/* Orange Logo Box */
.nav-logo-box {
  background-color: transparent;
  color: white;
  height: 72px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0;
  border-radius: 0;
}

.nav-logo-box:hover {
  background-color: transparent;
}
.brand-logo { width: 168px; height: 68px; object-fit: contain; display: block; }

.car-outline-icon {
  margin-bottom: 2px;
}

.logo-title {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: 0.1em;
}

/* Navigation Links Middle */
.nav-menu-desktop {
  display: flex;
  align-items: center;
  gap: 28px;
}

@media (max-width: 968px) {
  .nav-menu-desktop {
    display: none;
  }
}

.nav-menu-link {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-dark);
  padding: 8px 0;
  position: relative;
}

.nav-menu-link:hover, .nav-menu-link.active {
  color: var(--primary);
}

.nav-menu-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--primary);
}

/* Action items right side */
.nav-right-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.nav-action-btn {
  background: none;
  border: none;
  color: var(--text-dark);
  cursor: pointer;
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all var(--transition-fast);
}

.nav-action-btn:hover {
  background-color: rgba(0,0,0,0.06);
  color: var(--primary);
}

.favorite-trigger .has-favs {
  fill: var(--danger);
  color: var(--danger);
}

.badge-count {
  position: absolute;
  top: 0;
  right: 0;
  background-color: var(--primary);
  color: white;
  font-size: 0.7rem;
  font-weight: 750;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
}

.count-blue {
  background-color: #3b82f6;
}

.btn-sell-car {
  padding: 10px 20px;
  font-size: 0.9rem;
  border-radius: var(--radius-md);
}

@media (max-width: 768px) {
  .btn-sell-car {
    display: none;
  }
}

.mobile-menu-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--text-dark);
  cursor: pointer;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
}

@media (max-width: 968px) {
  .mobile-menu-toggle {
    display: flex;
  }
}

/* Mobile Drawer */
.mobile-menu-drawer {
  position: absolute;
  top: 72px;
  left: 0;
  width: 100%;
  background-color: #ffffff;
  border-bottom: 1px solid rgba(0,0,0,0.08);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: var(--shadow-lg);
  z-index: 99;
}

.mobile-menu-link {
  font-family: var(--font-heading);
  font-weight: 600;
  color: var(--text-dark);
  font-size: 1.1rem;
  padding: 8px 0;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.mobile-sell-btn {
  width: 100%;
  margin-top: 8px;
  padding: 12px;
}

/* Animations */
.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
