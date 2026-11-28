import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  const showLoginModal = ref(false)

  const openLogin  = () => { showLoginModal.value = true  }
  const closeLogin = () => { showLoginModal.value = false }

  return { showLoginModal, openLogin, closeLogin }
})
