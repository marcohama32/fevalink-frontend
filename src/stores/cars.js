import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '../services/api'

const COMPARE_KEY = 'fevalink_compare_ids'

export const useCarsStore = defineStore('cars', () => {
  const cars = ref([])

  const favorites = ref([])
  const compareIds = ref(JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]'))
  const compareList = ref([])

  const syncCompareList = () => {
    compareList.value = compareIds.value
      .map((id) => cars.value.find((c) => c.id === String(id)))
      .filter(Boolean)
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareList.value.map((c) => c.id)))
  }

  // Toggle favorite status
  const toggleFavorite = (carId) => {
    const index = favorites.value.indexOf(carId)
    if (index > -1) {
      favorites.value.splice(index, 1)
    } else {
      favorites.value.push(carId)
    }
  }

  // Toggle comparison list
  const toggleCompare = (car) => {
    const id = String(car.id)
    const index = compareIds.value.indexOf(id)
    if (index > -1) {
      compareIds.value.splice(index, 1)
    } else if (compareIds.value.length < 3) {
      compareIds.value.push(id)
    }
    syncCompareList()
  }

  const clearCompare = () => {
    compareIds.value = []
    compareList.value = []
    localStorage.removeItem(COMPARE_KEY)
  }

  // Fetch cars exclusively from backend database
  const loading = ref(false)
  const fetchCars = async () => {
    loading.value = true
    try {
      const data = await apiFetch('/cars')
      cars.value = Array.isArray(data?.cars) ? data.cars : []
      syncCompareList()
    } catch {
      cars.value = []
    } finally {
      loading.value = false
    }
  }

  fetchCars()

  // Add new car listing (persists to backend database)
  const addCar = async (newCar) => {
    const data = await apiFetch('/cars', {
      method: 'POST',
      body: JSON.stringify(newCar)
    })
    if (data?.car) {
      cars.value.unshift(data.car)
      return data.car.id
    }
    throw new Error('Não foi possível gravar a viatura na base de dados.')
  }

  return {
    cars,
    loading,
    favorites,
    compareList,
    fetchCars,
    toggleFavorite,
    toggleCompare,
    clearCompare,
    addCar
  }
})
