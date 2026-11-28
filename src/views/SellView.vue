<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import CarCard from '../components/CarCard.vue'
import { compressImageFiles } from '../utils/imageUpload'
import { ALL_CAR_MAKES, getModelsForMake } from '../data/carCatalog'
import { formatNumberInput, parseNumberInput } from '../utils/currency'
import { Save, PlusCircle, User, Car, FileText, Image, CheckCircle, Upload } from '@lucide/vue'

const router = useRouter()
const carsStore = useCarsStore()

const currentStep = ref(1)
const isSubmitted = ref(false)
const createdCarId = ref('')

// Form state
const title = ref('')
const make = ref('')
const model = ref('')
const year = ref(new Date().getFullYear())
const price = ref('')
const mileage = ref('')
const transmission = ref('Automática')
const fuel = ref('Gasolina')
const color = ref('')
const location = ref('Maputo')
const steering = ref('Direita (RHD)')
const engine = ref('')
const category = ref('Sedan')
const condition = ref('Usado de Moçambique')
const sellerName = ref('')
const sellerPhone = ref('')
const sellerWhatsapp = ref('')
const description = ref('')
const selectedPresetImage = ref('/images/transparent/vitz.png')
const uploadedImages = ref([])
const availableModels = computed(() => getModelsForMake(make.value))

const handleSellImagesUpload = async (e) => {
  const files = e.target.files
  if (!files || files.length === 0) return
  try {
    const compressed = await compressImageFiles(files, 6)
    uploadedImages.value = [...uploadedImages.value, ...compressed].slice(0, 6)
  } catch (err) {
    alert(err.message || 'Erro ao carregar fotos.')
  } finally {
    e.target.value = ''
  }
}

const presetImages = [
  { path: '/images/transparent/vitz.png', label: 'Citadino Compacto (Vitz)' },
  { path: '/images/transparent/hilux.png', label: 'Pickup / Caixa Aberta (Hilux)' },
  { path: '/images/transparent/mercedes.png', label: 'Sedan de Luxo (Mercedes)' }
]

// Virtual car computed for the real-time preview card
const previewCar = computed(() => {
  return {
    id: 'preview',
    title: title.value || 'Título da Viatura (Ex: Toyota Vitz)',
    make: make.value || 'Toyota',
    model: model.value || 'Vitz',
    year: Number(year.value) || 2020,
    price: Number(price.value) || 0,
    mileage: Number(mileage.value) || 0,
    transmission: transmission.value,
    fuel: fuel.value,
    color: color.value || 'Cor',
    location: location.value,
    image: uploadedImages.value[0] || selectedPresetImage.value,
    condition: condition.value,
    sellerName: sellerName.value || 'Nome do Vendedor',
    sellerPhone: sellerPhone.value || 'Contacto',
    featured: false
  }
})

const handleSubmit = async () => {
  // Format WhatsApp by removing spaces, pluses, etc.
  let formattedWhatsapp = sellerWhatsapp.value.replace(/[\s+]/g, '')
  if (!formattedWhatsapp.startsWith('258')) {
    formattedWhatsapp = '258' + formattedWhatsapp
  }

  const newCar = {
    title: title.value,
    make: make.value,
    model: model.value,
    year: year.value,
    price: price.value,
    mileage: mileage.value,
    transmission: transmission.value,
    fuel: fuel.value,
    color: color.value,
    location: location.value,
    steering: steering.value,
    engine: engine.value,
    category: category.value,
    active: true,
    condition: condition.value,
    sellerName: sellerName.value,
    sellerPhone: sellerPhone.value,
    sellerWhatsapp: formattedWhatsapp,
    description: description.value,
    image: uploadedImages.value[0] || selectedPresetImage.value,
    images: uploadedImages.value.length ? uploadedImages.value : [selectedPresetImage.value]
  }

  const newId = await carsStore.addCar(newCar)
  createdCarId.value = newId
  isSubmitted.value = true
}

const goToCar = () => {
  const created = carsStore.cars.find((c) => c.id === String(createdCarId.value))
  router.push(created ? `/viatura/${created.id}` : `/viatura/${createdCarId.value}`)
}
</script>

<template>
  <div class="sell-page container">
    <!-- Header -->
    <div class="page-header">
      <h1>Anuncie a sua Viatura</h1>
      <p>Publique o seu anúncio gratuitamente na maior feira automóvel de Moçambique.</p>
    </div>

    <!-- Success Screen -->
    <div v-if="isSubmitted" class="card success-card animate-fade-in" id="sell-success-view">
      <CheckCircle class="success-icon" :size="72" />
      <h2>Anúncio Publicado com Sucesso!</h2>
      <p>O seu veículo foi adicionado ao catálogo do myfeva e já está visível para milhares de compradores.</p>
      <div class="success-actions">
        <button @click="goToCar" class="btn btn-primary" id="success-view-ad-btn">
          Ver o Meu Anúncio
        </button>
        <RouterLink to="/cars" class="btn btn-secondary" id="success-view-catalog-btn">
          Ir para o Catálogo
        </RouterLink>
      </div>
    </div>

    <!-- Form & Preview Grid -->
    <div v-else class="sell-grid">
      <!-- Left side: Form -->
      <div class="form-container">
        <!-- Form Navigation Steps -->
        <div class="form-steps">
          <button class="step-btn" :class="{ active: currentStep === 1 }" @click="currentStep = 1" id="step-1-btn">
            <Car :size="16" />
            <span>1. Viatura</span>
          </button>
          <button class="step-btn" :class="{ active: currentStep === 2 }" @click="currentStep = 2" id="step-2-btn">
            <User :size="16" />
            <span>2. Contactos</span>
          </button>
          <button class="step-btn" :class="{ active: currentStep === 3 }" @click="currentStep = 3" id="step-3-btn">
            <FileText :size="16" />
            <span>3. Descrição</span>
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="card sell-form" id="sell-car-form">
          <!-- Step 1: Vehicle Info -->
          <div v-show="currentStep === 1" class="step-content">
            <h3 class="step-title">Informações da Viatura</h3>

            <div class="form-group">
              <label class="form-label" for="sell-title">Título do Anúncio *</label>
              <input type="text" v-model="title" placeholder="Ex: Toyota Hilux GD-6 2021" class="form-control" required id="sell-title" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-make">Marca *</label>
                <input type="text" v-model="make" list="sell-makes-list" placeholder="Selecione ou escreva (Ex: Toyota)" class="form-control" required id="sell-make" />
                <datalist id="sell-makes-list">
                  <option v-for="m in ALL_CAR_MAKES" :key="m" :value="m" />
                </datalist>
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-model">Modelo *</label>
                <input type="text" v-model="model" list="sell-models-list" placeholder="Selecione ou escreva (Ex: Hilux)" class="form-control" required id="sell-model" />
                <datalist id="sell-models-list">
                  <option v-for="mod in availableModels" :key="mod" :value="mod" />
                </datalist>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-year">Ano de Fabrico *</label>
                <input type="number" v-model="year" class="form-control" required id="sell-year" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-price">Preço (MT) *</label>
                <input
                  type="text"
                  inputmode="numeric"
                  :value="formatNumberInput(price)"
                  @input="price = parseNumberInput($event.target.value)"
                  placeholder="Ex: 1 500 000"
                  class="form-control"
                  required
                  id="sell-price"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-mileage">Quilometragem (km) *</label>
                <input type="number" v-model="mileage" placeholder="Quilómetros" class="form-control" required id="sell-mileage" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-engine">Motor / Cilindrada *</label>
                <input type="text" v-model="engine" placeholder="Ex: 2.8L" class="form-control" required id="sell-engine" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-transmission">Transmissão *</label>
                <select v-model="transmission" class="form-control" id="sell-transmission">
                  <option value="Automática">Automática</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-fuel">Combustível *</label>
                <select v-model="fuel" class="form-control" id="sell-fuel">
                  <option value="Gasolina">Gasolina</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Híbrido">Híbrido</option>
                  <option value="Eléctrico">Eléctrico</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="sell-category">Categoria *</label>
              <select v-model="category" class="form-control" id="sell-category">
                <option value="SUV">SUV</option>
                <option value="Sedan">Sedan</option>
                <option value="Pickup">Pickup</option>
                <option value="Coupe">Coupe</option>
                <option value="Cabriolet">Cabriolet</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Eléctrico">Eléctrico</option>
                <option value="Minivan">Minivan</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-steering">Lado do Volante *</label>
                <select v-model="steering" class="form-control" id="sell-steering">
                  <option value="Direita (RHD)">Direita (RHD) - Comum</option>
                  <option value="Esquerda (LHD)">Esquerda (LHD)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-condition">Estado *</label>
                <select v-model="condition" class="form-control" id="sell-condition">
                  <option value="Usado de Moçambique">Usado de Moçambique</option>
                  <option value="Importado Recém-chegado">Importado Recém-chegado</option>
                  <option value="Novo">Novo</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="sell-color">Cor Exterior *</label>
                <input type="text" v-model="color" placeholder="Ex: Cinza" class="form-control" required id="sell-color" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sell-location">Cidade / Província *</label>
                <select v-model="location" class="form-control" id="sell-location">
                  <option value="Maputo">Maputo</option>
                  <option value="Matola">Matola</option>
                  <option value="Beira">Beira</option>
                  <option value="Nampula">Nampula</option>
                  <option value="Chimoio">Chimoio</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Fotos da Viatura (Carregue até 6 fotos reais)</label>
              <label class="btn btn-outline" style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:10px;">
                <Upload :size="16" /> Selecionar Fotos da Viatura
                <input type="file" accept="image/*" multiple hidden @change="handleSellImagesUpload" />
              </label>
              <div v-if="uploadedImages.length" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                <div v-for="(src, idx) in uploadedImages" :key="idx" style="position:relative;width:78px;height:56px;border-radius:8px;overflow:hidden;border:1px solid var(--border-color);">
                  <img :src="src" alt="Foto" style="width:100%;height:100%;object-fit:cover;" />
                  <button type="button" @click="uploadedImages.splice(idx, 1)" style="position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;border:0;background:rgba(0,0,0,0.65);color:#fff;cursor:pointer;font-size:12px;">×</button>
                </div>
              </div>

              <label class="form-label">Ou escolha uma imagem ilustrativa *</label>
              <div class="preset-images-selector">
                <label v-for="img in presetImages" :key="img.path" class="preset-option" :for="'preset-img-' + img.path.split('/').pop().split('.')[0]">
                  <input type="radio" v-model="selectedPresetImage" :value="img.path" :id="'preset-img-' + img.path.split('/').pop().split('.')[0]" />
                  <div class="preset-box">
                    <img :src="img.path" :alt="img.label" />
                    <span>{{ img.label }}</span>
                  </div>
                </label>
              </div>
            </div>

            <div class="form-actions-row">
              <span>* Campos Obrigatórios</span>
              <button type="button" @click="currentStep = 2" class="btn btn-primary" id="step-1-next-btn">
                <span>Continuar</span>
              </button>
            </div>
          </div>

          <!-- Step 2: Contact Info -->
          <div v-show="currentStep === 2" class="step-content">
            <h3 class="step-title">Informações de Contacto</h3>

            <div class="form-group">
              <label class="form-label" for="sell-seller-name">Nome do Vendedor *</label>
              <input type="text" v-model="sellerName" placeholder="Ex: João Varela" class="form-control" required id="sell-seller-name" />
            </div>

            <div class="form-group">
              <label class="form-label" for="sell-seller-phone">Contacto Telefónico *</label>
              <input type="text" v-model="sellerPhone" placeholder="Ex: +258 84 123 4567" class="form-control" required id="sell-seller-phone" />
            </div>

            <div class="form-group">
              <label class="form-label" for="sell-seller-whatsapp">Número de WhatsApp (Com indicativo, ex: 841234567) *</label>
              <input type="text" v-model="sellerWhatsapp" placeholder="Ex: 841234567" class="form-control" required id="sell-seller-whatsapp" />
              <p class="field-hint">Os clientes carregarão neste número para abrir um chat direto com o vendedor.</p>
            </div>

            <div class="form-actions-row">
              <button type="button" @click="currentStep = 1" class="btn btn-secondary" id="step-2-prev-btn">
                <span>Voltar</span>
              </button>
              <button type="button" @click="currentStep = 3" class="btn btn-primary" id="step-2-next-btn">
                <span>Continuar</span>
              </button>
            </div>
          </div>

          <!-- Step 3: Description -->
          <div v-show="currentStep === 3" class="step-content">
            <h3 class="step-title">Descrição do Veículo</h3>

            <div class="form-group">
              <label class="form-label" for="sell-description">Descrição Detalhada *</label>
              <textarea v-model="description" rows="6" placeholder="Descreva os extras da viatura, estado mecânico, problemas, etc." class="form-control" required id="sell-description"></textarea>
            </div>

            <div class="form-actions-row">
              <button type="button" @click="currentStep = 2" class="btn btn-secondary" id="step-3-prev-btn">
                <span>Voltar</span>
              </button>
              <button type="submit" class="btn btn-primary submit-final-btn" id="sell-submit-btn">
                <PlusCircle :size="18" />
                <span>Publicar Anúncio</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <!-- Right side: Real-time Live Preview -->
      <div class="preview-container">
        <h3 class="preview-title">Visualização em Tempo Real</h3>
        <p class="preview-desc">É assim que o seu anúncio será apresentado no catálogo principal.</p>
        <div class="preview-card-wrapper">
          <CarCard :car="previewCar" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sell-page {
  padding: 40px 24px 80px 24px;
}

.page-header {
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 24px;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 2.25rem;
  color: white;
  margin-bottom: 8px;
}

/* Success Card */
.success-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 60px 40px;
  max-width: 600px;
  margin: 0 auto;
  gap: 20px;
}

.success-icon {
  color: var(--success);
}

.success-actions {
  display: flex;
  gap: 16px;
  margin-top: 10px;
}

/* Sell Grid Layout */
.sell-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 40px;
}

@media (max-width: 968px) {
  .sell-grid {
    grid-template-columns: 1fr;
  }
}

.form-steps {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  padding: 6px;
  border-radius: var(--radius-md);
}

.step-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border-radius: var(--radius-sm);
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: var(--font-heading);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.9rem;
}

.step-btn.active {
  background-color: var(--bg-tertiary);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.sell-form {
  padding: 32px;
}

.step-title {
  color: white;
  font-size: 1.25rem;
  margin-bottom: 24px;
  font-family: var(--font-heading);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 4px;
}

.form-actions-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
  border-top: 1px solid var(--border-color);
  padding-top: 24px;
}

.form-actions-row span {
  font-size: 0.8rem;
  color: var(--text-muted);
}

/* Preset Image Selector */
.preset-images-selector {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 8px;
}

.preset-option input {
  display: none;
}

.preset-box {
  border: 1px solid var(--border-color);
  background-color: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
  transition: all var(--transition-fast);
}

.preset-box img {
  width: 100%;
  height: 50px;
  object-fit: contain;
}

.preset-box span {
  font-size: 0.7rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.preset-option input:checked + .preset-box {
  border-color: var(--primary);
  background-color: var(--primary-light);
}

.preset-option input:checked + .preset-box span {
  color: white;
}

/* Preview Column */
.preview-container {
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 110px;
  height: fit-content;
}

@media (max-width: 968px) {
  .preview-container {
    position: static;
  }
}

.preview-title {
  color: white;
  font-size: 1.25rem;
  margin-bottom: 8px;
  font-family: var(--font-heading);
}

.preview-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 24px;
}

.preview-card-wrapper {
  max-width: 380px;
  width: 100%;
}
</style>
