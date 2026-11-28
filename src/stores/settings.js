import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '../services/api'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref({
    phonePrimary: '+258 84 000 0000',
    phoneSecondary: '+258 86 000 0000',
    whatsappNumber: '258840000000',
    emailPrimary: 'info@fevalink.co.mz',
    emailSupport: 'suporte@myfeva.com',
    addressLine1: 'Av. Julius Nyerere, nº 123',
    addressLine2: 'Maputo, Moçambique',
    hoursWeekdays: 'Segunda – Sexta: 8:00 – 18:00',
    hoursSaturday: 'Sábado: 8:00 – 13:00',
    hoursNavbar: 'Seg - Sáb: 8:00 - 18:00 (Dom Fechado)',
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3825.8!2d32.59!3d-25.96!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjXCsDU3JzQ2LjkiUyAzMsKwMzUnMjMuOSJF!5e0!3m2!1spt!2smz!4v1',
    facebookUrl: '#',
    instagramUrl: '#',
    xUrl: '#'
  })

  const whatsappUrl = computed(() => {
    const num = String(settings.value.whatsappNumber || '').replace(/[\s+]/g, '')
    const text = encodeURIComponent('Olá! Gostaria de obter mais informações através do portal myfeva.')
    return `https://wa.me/${num}?text=${text}`
  })

  const fetchSettings = async () => {
    try {
      const data = await apiFetch('/settings')
      if (data?.settings) {
        settings.value = { ...settings.value, ...data.settings }
      }
    } catch {
      // Keep default values if offline
    }
  }

  fetchSettings()

  return {
    settings,
    whatsappUrl,
    fetchSettings
  }
})
