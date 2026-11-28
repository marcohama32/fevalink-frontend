import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '../services/api'

export const useCarsStore = defineStore('cars', () => {
  const cars = ref([
    {
      id: '1',
      title: 'Toyota Hilux GD-6 2.8 D-4D 4x4',
      make: 'Toyota',
      model: 'Hilux',
      year: 2022,
      price: 2650000,
      mileage: 38000,
      transmission: 'Automática',
      fuel: 'Diesel',
      color: 'Cinza Metálico',
      location: 'Maputo',
      image: '/images/transparent/hilux.png',
      images: ['/images/transparent/hilux.png'],
      condition: 'Importado Recém-chegado',
      steering: 'Direita (RHD)',
      engine: '2.8L Turbo',
      sellerName: 'Varela Imports',
      sellerPhone: '+258 84 765 4321',
      sellerWhatsapp: '258847654321',
      featured: true,
      description: 'Toyota Hilux GD-6 2022 em estado impecável. Tração 4x4 funcional, interior em couro preto, ecrã táctil com Apple CarPlay e Android Auto. Pneus novos, revisões feitas na marca. Pronto para circular.'
    },
    {
      id: '2',
      title: 'Mercedes-Benz C-Class C200 AMG Line',
      make: 'Mercedes-Benz',
      model: 'C-Class',
      year: 2021,
      price: 3200000,
      mileage: 25000,
      transmission: 'Automática',
      fuel: 'Gasolina',
      color: 'Branco Pérola',
      location: 'Matola',
      image: '/images/transparent/mercedes.png',
      images: ['/images/transparent/mercedes.png'],
      condition: 'Importado Recém-chegado',
      steering: 'Esquerda (LHD)',
      engine: '2.0L Turbo',
      sellerName: 'Elite Motors Maputo',
      sellerPhone: '+258 82 123 4567',
      sellerWhatsapp: '258821234567',
      featured: true,
      description: 'Mercedes-Benz C200 AMG Line de 2021. Tecto panorâmico, luzes ambiente LED configuráveis, painel digital completo, jantes AMG de 19 polegadas. Carro extremamente luxuoso e bem conservado.'
    },
    {
      id: '3',
      title: 'Toyota Vitz 1.3 F Grade',
      make: 'Toyota',
      model: 'Vitz',
      year: 2018,
      price: 495000,
      mileage: 65000,
      transmission: 'Automática',
      fuel: 'Gasolina',
      color: 'Azul Celeste',
      location: 'Beira',
      image: '/images/transparent/vitz.png',
      images: ['/images/transparent/vitz.png'],
      condition: 'Usado de Moçambique',
      steering: 'Direita (RHD)',
      engine: '1.3L VVT-i',
      sellerName: 'Beira Auto-Venda',
      sellerPhone: '+258 87 999 8888',
      sellerWhatsapp: '258879998888',
      featured: true,
      description: 'Toyota Vitz 2018, motor 1.3L super económico. Ideal para a cidade. AC a funcionar a 100%, rádio com Bluetooth/USB, câmara de retaguarda. Muito bem estimado, único dono em Moçambique.'
    },
    {
      id: '4',
      title: 'Ford Ranger Wildtrak 3.2 4x4',
      make: 'Ford',
      model: 'Ranger',
      year: 2019,
      price: 1950000,
      mileage: 82000,
      transmission: 'Automática',
      fuel: 'Diesel',
      color: 'Laranja Sabará',
      location: 'Nampula',
      image: '/images/transparent/ford_ranger.png',
      images: ['/images/transparent/ford_ranger.png'],
      condition: 'Usado de Moçambique',
      steering: 'Direita (RHD)',
      engine: '3.2L Duratorq',
      sellerName: 'Nampula Car Center',
      sellerPhone: '+258 84 333 4444',
      sellerWhatsapp: '258843334444',
      featured: false,
      description: 'Ford Ranger Wildtrak em excelente estado de conservação. Motor 3.2L forte e fiável, bancos em couro aquecidos com detalhes cor-de-laranja Wildtrak, capota de lona traseira incluída.'
    },
    {
      id: '5',
      title: 'Toyota Land Cruiser Prado TX-L',
      make: 'Toyota',
      model: 'Prado',
      year: 2020,
      price: 4500000,
      mileage: 48000,
      transmission: 'Automática',
      fuel: 'Diesel',
      color: 'Preto',
      location: 'Maputo',
      image: '/images/transparent/white_prado.png',
      images: ['/images/transparent/white_prado.png'],
      condition: 'Importado Recém-chegado',
      steering: 'Direita (RHD)',
      engine: '3.0L D-4D',
      sellerName: 'Varela Imports',
      sellerPhone: '+258 84 765 4321',
      sellerWhatsapp: '258847654321',
      featured: false,
      description: 'Toyota Land Cruiser Prado TX-L 2020, 7 lugares, suspensão pneumática super confortável. Perfeito para estradas nacionais e terrenos difíceis. Sistema de som premium, câmara 360 graus.'
    }
  ])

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

  // Fetch cars from backend API (falls back to local seed data if offline)
  const loading = ref(false)
  const fetchCars = async () => {
    loading.value = true
    try {
      const data = await apiFetch('/cars')
      if (Array.isArray(data?.cars) && data.cars.length > 0) {
        cars.value = data.cars
      }
    } catch {
      // Keep local fallback cars if backend is not running yet
    } finally {
      loading.value = false
    }
  }

  fetchCars()

  // Add new car listing (persists to backend API when available)
  const addCar = async (newCar) => {
    try {
      const data = await apiFetch('/cars', {
        method: 'POST',
        body: JSON.stringify(newCar)
      })
      if (data?.car) {
        cars.value.unshift(data.car)
        return data.car.id
      }
    } catch {
      // Fallback to local state if API is unreachable
    }

    const id = (cars.value.length + 1).toString()
    const carToAdd = {
      id,
      ...newCar,
      price: Number(newCar.price),
      year: Number(newCar.year),
      mileage: Number(newCar.mileage),
      featured: false,
      image: newCar.image || '/images/transparent/vitz.png',
      images: [newCar.image || '/images/transparent/vitz.png']
    }
    cars.value.unshift(carToAdd)
    return id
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
