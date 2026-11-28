import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '../services/api'

export const useCarsStore = defineStore('cars', () => {
  const cars = ref([])

  const favorites = ref([])
  const compareList = ref([])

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
    const index = compareList.value.findIndex(c => c.id === car.id)
    if (index > -1) {
      compareList.value.splice(index, 1)
    } else {
      if (compareList.value.length < 3) {
        compareList.value.push(car)
      } else {
        alert('Pode comparar no máximo 3 carros de cada vez.')
      }
    }
  }

  // Fetch cars exclusively from backend database
  const loading = ref(false)
  const fetchCars = async () => {
    loading.value = true
    try {
      const data = await apiFetch('/cars')
      cars.value = Array.isArray(data?.cars) ? data.cars : []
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
    addCar
  }
})
