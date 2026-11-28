<script setup>
import { RouterView, useRoute } from 'vue-router'
import Navbar     from './components/Navbar.vue'
import Footer     from './components/Footer.vue'
import LoginModal from './components/LoginModal.vue'
import VerificationBanner from './components/VerificationBanner.vue'
import { computed } from 'vue'
const route = useRoute()
const isAdminPage = computed(() => route.path.startsWith('/admin'))
</script>

<template>
  <div class="app-layout" :class="{ 'admin-layout': isAdminPage }">
    <!-- Navbar Header -->
    <Navbar v-if="!isAdminPage" />
    <VerificationBanner v-if="!isAdminPage" />

    <!-- Main View Contents -->
    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>

    <!-- Footer -->
    <Footer v-if="!isAdminPage" />

    <!-- Global Login Modal (Teleport to body) -->
    <LoginModal v-if="!isAdminPage" />
  </div>
</template>

<style>
/* Page Transition Animations */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--bg-main);
}

.main-content {
  flex-grow: 1;
}
</style>
