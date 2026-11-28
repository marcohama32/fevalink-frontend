<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCarsStore } from '../stores/cars'
import CarCard from '../components/CarCard.vue'
import { 
  Search, MapPin, ShieldCheck, Zap, Award, ChevronLeft, ChevronRight, 
  Check, ArrowRight, Eye, Star, Monitor, ShieldAlert 
} from '@lucide/vue'

const router = useRouter()
const carsStore = useCarsStore()

const searchKeyword = ref('')
const searchMake = ref('')
const maxPrice = ref('')
const selectedTab = ref('Todos')
const exploreTab = ref('Todos')

// ─── Hero Carousel ────────────────────────────────────────────
const heroSlides = [
  { src: '/images/transparent/red_sedan.png',    alt: 'Sedan Vermelho',     label: 'Sedans Clássicos'  },
  { src: '/images/transparent/yellow_camaro.png', alt: 'Camaro Amarelo',     label: 'Desportivos'       },
  { src: '/images/transparent/red_suv.png',       alt: 'SUV Vermelho',       label: 'SUVs e 4x4'        },
  { src: '/images/transparent/white_prado.png',   alt: 'Prado Branco',       label: 'Pickup Premium'    },
  { src: '/images/transparent/black_bmw.png',     alt: 'BMW Preto',          label: 'Berlinas de Luxo'  },
  { src: '/images/transparent/silver_gle.png',    alt: 'GLE Prata',          label: 'SUVs de Luxo'      },
  { src: '/images/transparent/hilux.png',         alt: 'Toyota Hilux',       label: 'Pickups'           },
  { src: '/images/transparent/ford_ranger.png',   alt: 'Ford Ranger',        label: 'Pickups Desportivos' },
]
const currentSlide = ref(0)
const slideDirection = ref('next') // 'next' | 'prev'
const isAnimating = ref(false)
let autoTimer = null

const goToSlide = (index, direction = 'next') => {
  if (isAnimating.value) return
  isAnimating.value = true
  slideDirection.value = direction
  currentSlide.value = (index + heroSlides.length) % heroSlides.length
  setTimeout(() => { isAnimating.value = false }, 700)
}

const nextSlide = () => goToSlide(currentSlide.value + 1, 'next')
const prevSlide = () => goToSlide(currentSlide.value - 1, 'prev')

const startAutoPlay = () => {
  autoTimer = setInterval(nextSlide, 4500)
}
const stopAutoPlay = () => clearInterval(autoTimer)

onMounted(() => startAutoPlay())
onUnmounted(() => stopAutoPlay())
// ─────────────────────────────────────────────────────────────

// ─── Types Carousel ───────────────────────────────────────────
const typeTrack = ref(null)
const scrollTypes = (dir) => {
  if (!typeTrack.value) return
  typeTrack.value.scrollBy({ left: dir * 240, behavior: 'smooth' })
}
// ─────────────────────────────────────────────────────────────

const uniqueMakes = computed(() => {
  const makes = carsStore.cars.map(car => car.make)
  return [...new Set(makes)]
})

const handleSearch = () => {
  router.push({
    path: '/cars',
    query: {
      search: searchKeyword.value,
      make: searchMake.value,
      maxPrice: maxPrice.value,
      condition: selectedTab.value === 'Todos' ? '' : (selectedTab.value === 'Novos' ? 'Novo' : 'Usado de Moçambique')
    }
  })
}

const navigateToMake = (makeName) => {
  router.push({ path: '/cars', query: { make: makeName } })
}

const filteredExploreCars = computed(() => {
  let list = [...carsStore.cars]
  if (exploreTab.value === 'Sedan') {
    list = list.filter(car => car.model.toLowerCase().includes('class') || car.model.toLowerCase().includes('vitz'))
  } else if (exploreTab.value === 'SUV') {
    list = list.filter(car => car.model.toLowerCase().includes('hilux') || car.model.toLowerCase().includes('ranger') || car.model.toLowerCase().includes('prado'))
  } else if (exploreTab.value === 'Cabriolet') {
    list = list.filter(car => car.make === 'Mercedes-Benz')
  } else if (exploreTab.value === 'Eléctrico') {
    list = list.filter(car => car.fuel === 'Electric' || car.fuel === 'Híbrido')
  } else if (exploreTab.value === 'Híbrido') {
    list = list.filter(car => car.fuel === 'Híbrido' || car.fuel === 'Gasolina')
  }
  return list.slice(0, 6)
})

const carTypes = [
  { name: 'SUV',         label: 'SUVs / 4x4',    icon: 'M1 17h22M3 17l2-6h14l2 6M5 21v-2m14 0v2M7 11V7a5 5 0 0 1 10 0v4' },
  { name: 'Sedan',       label: 'Sedans',          icon: 'M2 15h20M4 15l2-5h12l2 5M5 19v-2m14 0v2M7 10h10' },
  { name: 'Hybrid',      label: 'Híbridos',        icon: 'M2 15h20M4 15l2-5h12l2 5M5 19v-2m14 0v2M9 8l3-3 3 3' },
  { name: 'Coupe',       label: 'Coupes',          icon: 'M2 14h20M5 14l2-5h10l2 5M5 18v-2m14 0v2M8 9h8' },
  { name: 'Electric',    label: 'Eléctricos',      icon: 'M2 15h20M4 15l2-5h12l2 5M5 19v-2m14 0v2M12 6v4M10 8h4' },
  { name: 'Convertible', label: 'Cabriolets',      icon: 'M2 15h20M4 15l2-5h12l2 5M5 19v-2m14 0v2M7 10h10v1a3 3 0 0 1-10 0v-1z' },
  { name: 'Pickup',      label: 'Pickups',         icon: 'M1 16h22M3 16l2-6h10v6M3 20v-2m10 0v2m4-10h5l2 6H17v-6z' },
  { name: 'Minivan',     label: 'Minivans',        icon: 'M1 17h22M3 17l2-7h14l2 7M5 21v-2m14 0v2M7 10h10' },
]

const popularMakes = [
  { name: 'Toyota',       count: 184, logo: 'T' },
  { name: 'Mercedes-Benz',count: 42,  logo: 'M' },
  { name: 'Ford',         count: 29,  logo: 'F' },
  { name: 'Nissan',       count: 56,  logo: 'N' },
  { name: 'BMW',          count: 31,  logo: 'B' },
  { name: 'Hyundai',      count: 22,  logo: 'H' }
]
</script>

<template>
  <div class="home-container">
    <!-- HERO SECTION -->
    <section class="hero-section">
      <!--
        Decorative elements — pixel-matched to reference:
        - Large gradient sphere: TOP-RIGHT
        - Small pill (tilted): TOP-LEFT edge  
        - Small pill (tilted): BOTTOM-LEFT
        - Small diamond: BOTTOM-RIGHT area
      -->
      <div class="hero-sphere"></div>
      <div class="hero-pill pill-topleft"></div>
      <div class="hero-pill pill-bottomleft"></div>
      <div class="hero-diamond diamond-right"></div>

      <!-- Centered: tagline, heading, tabs, search -->
      <div class="container hero-stack animate-fade-in">
        <span class="tagline">O seu caminho para comprar com confiança em Moçambique</span>
        <h1 class="hero-heading">Encontre o carro certo.<br><span class="hero-heading-accent">Avance com confiança.</span></h1>

        <div class="hero-tabs">
          <button
            v-for="tab in ['Todos', 'Novos', 'Usados']"
            :key="tab"
            class="hero-tab-btn"
            :class="{ active: selectedTab === tab }"
            @click="selectedTab = tab"
            :id="'hero-tab-' + tab"
          >{{ tab }}</button>
        </div>

        <form @submit.prevent="handleSearch" class="search-console" id="search-console-form">
          <div class="console-field">
            <select v-model="searchMake" class="console-select" id="console-make-select">
              <option value="">Todas as Marcas</option>
              <option v-for="make in uniqueMakes" :key="make" :value="make">{{ make }}</option>
            </select>
            <span class="field-arrow">&#8964;</span>
          </div>
          <div class="console-divider"></div>
          <div class="console-field">
            <input type="text" v-model="searchKeyword" placeholder="Qualquer Modelo..." class="console-input" id="console-model-input" />
          </div>
          <div class="console-divider"></div>
          <div class="console-field">
            <select v-model="maxPrice" class="console-select" id="console-price-select">
              <option value="">Preço Máximo</option>
              <option value="500000">Até 500,000 MT</option>
              <option value="1000000">Até 1,000,000 MT</option>
              <option value="2000000">Até 2,000,000 MT</option>
              <option value="3000000">Até 3,000,000 MT</option>
              <option value="5000000">Até 5,000,000 MT</option>
            </select>
            <span class="field-arrow">&#8964;</span>
          </div>
          <button type="submit" class="btn btn-primary btn-search-cars" id="console-search-submit">
            Pesquisar Carros
          </button>
        </form>
      </div>

      <!-- BOTTOM: Full-viewport-width car stage -->
      <div
        class="hero-car-stage"
        @mouseenter="stopAutoPlay"
        @mouseleave="startAutoPlay"
      >
        <!-- Slanted orange slab -->
        <div class="hero-orange-slab"></div>
        <div class="hero-orange-slab-light"></div>
        <!-- Brand watermark -->
        <div class="hero-watermark">MYFEVA</div>

        <!-- Car slide label -->
        <div class="slide-label">{{ heroSlides[currentSlide].label }}</div>

        <!-- Carousel images -->
        <TransitionGroup :name="'slide-' + slideDirection" tag="div" class="slides-wrapper">
          <img
            v-for="(slide, i) in heroSlides"
            v-show="i === currentSlide"
            :key="slide.src"
            :src="slide.src"
            :alt="slide.alt"
            class="hero-car-image"
          />
        </TransitionGroup>

        <!-- Arrows -->
        <button class="slider-arrow arrow-left" @click="prevSlide" aria-label="Anterior"><ChevronLeft :size="20" /></button>
        <button class="slider-arrow arrow-right" @click="nextSlide" aria-label="Seguinte"><ChevronRight :size="20" /></button>

        <!-- Dot indicators -->
        <div class="slide-dots">
          <button
            v-for="(_, i) in heroSlides"
            :key="i"
            class="dot"
            :class="{ active: i === currentSlide }"
            @click="goToSlide(i)"
            :aria-label="'Slide ' + (i+1)"
          ></button>
        </div>
      </div>
    </section>

    <!-- BROWSE BY TYPE SECTION -->
    <section class="browse-section">
      <div class="container">
        <div class="section-title-wrapper">
          <h2>Procurar por Tipo</h2>
          <div class="slider-controls">
            <button class="btn-slider-nav" @click="scrollTypes(-1)" aria-label="Esquerda"><ChevronLeft :size="18" /></button>
            <button class="btn-slider-nav" @click="scrollTypes(1)"  aria-label="Direita"><ChevronRight :size="18" /></button>
          </div>
        </div>

        <!-- Horizontal scroll track -->
        <div class="types-carousel-wrapper">
          <!-- Left fade gradient -->
          <div class="fade-left"></div>

          <div class="types-track" ref="typeTrack">
            <div
              v-for="type in carTypes"
              :key="type.name"
              class="type-card"
              @click="router.push(`/cars?type=${type.name}`)"
            >
              <div class="type-icon-box">
                <svg viewBox="0 0 24 24" width="52" height="52" stroke="currentColor" stroke-width="1.4" fill="none" class="type-svg">
                  <path :d="type.icon" stroke-linecap="round" stroke-linejoin="round"></path>
                </svg>
              </div>
              <span class="type-label">{{ type.label }}</span>
            </div>
          </div>

          <!-- Right fade gradient -->
          <div class="fade-right"></div>
        </div>
      </div>
    </section>
    <!-- Promo Banners Section -->
    <section class="browse-section">
      <div class="container">
        <!-- Dual Banner Promos -->
        <div class="dual-promo-grid">
          <!-- Comprar Banner -->
          <div class="promo-card bg-buy-gradient">
            <div class="promo-content">
              <h3>Quer Comprar a Viatura Certa?</h3>
              <p>Aceda ao maior catálogo de parques verificados de Moçambique. Todas as viaturas inspeccionadas, documentação garantida e entrega com rastreamento passo a passo.</p>
              <RouterLink to="/cars" class="btn btn-primary btn-promo-cta" id="promo-buy-btn">
                Ver Catálogo
              </RouterLink>
            </div>
            <img src="/images/transparent/vitz.png" alt="Comprar Viatura" class="promo-car-img" />
          </div>

          <!-- Vender Banner -->
          <div class="promo-card bg-sell-gradient">
            <div class="promo-content">
              <h3>Tem um Parque ou Stand?</h3>
              <p>Liste o seu inventário de viaturas gratuitamente e chegue a milhares de compradores verificados em todo o país, com gestão de potenciais clientes integrada.</p>
              <RouterLink to="/sell" class="btn btn-primary btn-promo-cta" id="promo-sell-btn">
                Registar Stand
              </RouterLink>
            </div>
            <img src="/images/transparent/red_sedan.png" alt="Registar Stand" class="promo-car-img" />
          </div>
        </div>
      </div>
    </section>

    <!-- ABOUT / WELCOME SECTION (Red SUV + Slanted orange polygon) -->
    <section class="about-section">
      <div class="container about-grid">
        <!-- Visual Left -->
        <div class="about-left">
          <div class="about-visual-wrapper">
            <div class="slanted-orange-poly size-about"></div>
            <img src="/images/transparent/red_suv.png" alt="SUV myfeva" class="about-suv-image" />
            <!-- Remote Key decoration -->
            <div class="key-fob-badge">
              <span>Chave na mão</span>
            </div>
          </div>
        </div>

        <!-- Content Right -->
        <div class="about-right">
          <span class="tagline">Porque Escolher a myfeva?</span>
          <h2 class="about-heading">Compre com Confiança.<br>Receba com Segurança.</h2>
          <p class="about-desc">
            A myfeva é a plataforma líder de compra e venda de viaturas de parque em Moçambique. Trabalhamos exclusivamente com stands e parques certificados, garantindo que cada viatura passou por inspecção técnica, tem documentação limpa e é entregue com total rastreabilidade.
          </p>

          <ul class="about-checklist">
            <li>
              <div class="check-icon-box"><Check :size="16" /></div>
              <span>Viaturas inspeccionadas e certificadas por parceiros autorizados em todo o país.</span>
            </li>
            <li>
              <div class="check-icon-box"><Check :size="16" /></div>
              <span>Rastreamento de entrega em tempo real — acompanhe a sua viatura passo a passo até à sua porta.</span>
            </li>
            <li>
              <div class="check-icon-box"><Check :size="16" /></div>
              <span>Documentação garantida: DUAT, licença, IUC e transferência tratados pela nossa equipa.</span>
            </li>
            <li>
              <div class="check-icon-box"><Check :size="16" /></div>
              <span>Negociação segura com escrow digital — o pagamento só é libertado na entrega.</span>
            </li>
            <li>
              <div class="check-icon-box"><Check :size="16" /></div>
              <span>Suporte dedicado pós-venda e garantia de 6 meses nas peças mecânicas principais.</span>
            </li>
          </ul>

          <button @click="router.push('/cars')" class="btn btn-primary btn-about-more" id="about-read-more-btn">
            <span>Explorar Viaturas</span>
            <ArrowRight :size="16" />
          </button>
        </div>
      </div>
    </section>

    <!-- EXPLORE ALL VEHICLES SECTION -->
    <section class="explore-section">
      <div class="container">
        <div class="section-title-center">
          <h2>Explorar Todas as Viaturas</h2>
          
          <!-- Tabs -->
          <div class="explore-tabs">
            <button 
              v-for="tab in ['Todos', 'Sedan', 'SUV', 'Cabriolet', 'Eléctrico', 'Híbrido']"
              :key="tab"
              class="explore-tab-btn"
              :class="{ active: exploreTab === tab }"
              @click="exploreTab = tab"
              :id="'explore-tab-' + tab"
            >
              {{ tab }}
            </button>
          </div>
        </div>

        <!-- Catalog Grid -->
        <div class="cars-grid">
          <div v-for="car in filteredExploreCars" :key="car.id" class="grid-item">
            <CarCard :car="car" />
          </div>
        </div>
      </div>
    </section>

    <!-- STATS STRIP -->
    <section class="stats-strip-section">
      <div class="container">
        <div class="stats-bar-slanted">
          <div class="stat-column">
            <div class="stat-icon-wrapper"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2" ry="2"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg></div>
            <div class="stat-text-box">
              <span class="number">1.200+</span>
              <span class="label">Viaturas de Parque Disponíveis</span>
            </div>
          </div>

          <div class="stat-column border-left-stat">
            <div class="stat-icon-wrapper"><ShieldCheck :size="24" /></div>
            <div class="stat-text-box">
              <span class="number">98%</span>
              <span class="label">Entregas Concluídas com Sucesso</span>
            </div>
          </div>

          <div class="stat-column border-left-stat">
            <div class="stat-icon-wrapper"><Star :size="24" /></div>
            <div class="stat-text-box">
              <span class="number">4.9 ★</span>
              <span class="label">Avaliação Média dos Compradores</span>
            </div>
          </div>

          <div class="stat-column border-left-stat">
            <div class="stat-icon-wrapper"><Monitor :size="24" /></div>
            <div class="stat-text-box">
              <span class="number">85+</span>
              <span class="label">Parques Certificados em Moçambique</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- POPULAR MAKES SECTION -->
    <section class="makes-section">
      <div class="container">
        <div class="section-title-center">
          <h2>Marcas nos Nossos Parques</h2>
          <p>Explore o stock disponível das marcas mais procuradas nos parques certificados myfeva.</p>
        </div>

        <div class="makes-grid">
          <div 
            v-for="make in popularMakes" 
            :key="make.name" 
            class="make-card card-hover"
            @click="navigateToMake(make.name)"
            :id="'make-card-' + make.name"
          >
            <div class="make-logo-placeholder">
              <span>{{ make.logo }}</span>
            </div>
            <div class="make-info">
              <h4>{{ make.name }}</h4>
              <p>{{ make.count }} Viaturas</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
  background-color: var(--bg-main);
  gap: 100px;
  padding-bottom: 100px;
  overflow: hidden;
}

/* ================================
   HERO SECTION
   ================================ */
.hero-section {
  /* Subtle radial gradient: warm peach at edges → lighter cream centre */
  background: radial-gradient(ellipse at 65% 0%, #dceafe 0%, #edf5ff 48%, #f8fbff 100%);
  padding: 68px 0 0 0;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
}

/* Large radial gradient sphere — top right, exactly as in reference */
.hero-sphere {
  position: absolute;
  top: -30px;
  right: -30px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #9cc4ff, #2f79d9 60%, #0757cb);
  opacity: 0.7;
  z-index: 1;
  pointer-events: none;
}
@media (max-width: 768px) {
  .hero-sphere { width: 120px; height: 120px; top: -20px; right: -20px; }
}

/* Small peach pills */
.hero-pill {
  position: absolute;
  background-color: #f5820b;
  border-radius: 999px;
  opacity: 0.65;
  pointer-events: none;
  z-index: 1;
}
.pill-topleft {
  width: 52px;
  height: 17px;
  top: 38%;
  left: 4%;
  transform: rotate(-28deg);
}
.pill-bottomleft {
  width: 38px;
  height: 13px;
  bottom: 28%;
  left: 8%;
  transform: rotate(-20deg);
}

/* Small diamond */
.hero-diamond {
  position: absolute;
  width: 14px;
  height: 14px;
  background-color: #f5820b;
  opacity: 0.65;
  transform: rotate(45deg);
  pointer-events: none;
  z-index: 1;
}
.diamond-right {
  bottom: 30%;
  right: 8%;
}

/* ================================
   CENTERED STACK: tagline → heading → tabs → search
   ================================ */
.hero-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  max-width: 860px;
  padding: 0 24px;
  z-index: 2;
  position: relative;
  margin-bottom: 32px;
}

.tagline {
  color: var(--primary);
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.88rem;
  letter-spacing: 0.03em;
  margin-bottom: 12px;
}

.hero-heading {
  font-size: 3.4rem;
  font-weight: 800;
  color: var(--text-dark);
  line-height: 1.12;
  margin-bottom: 20px;
}
.hero-heading-accent { color: #0757cb; }
@media (max-width: 768px) { .hero-heading { font-size: 2.2rem; } }

/* Tabs */
.hero-tabs {
  display: flex;
  gap: 0;
  margin-bottom: 24px;
}
.hero-tab-btn {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.98rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px 20px;
  transition: color var(--transition-fast), border-color var(--transition-fast);
}
.hero-tab-btn.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

/* Search bar — subtle semi-transparent pill over the gradient background */
.search-console {
  background-color: rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 999px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 20px rgba(200, 130, 90, 0.10);
  width: 100%;
  max-width: 780px;
  height: 54px;
  overflow: hidden;
  padding: 0 6px 0 0;
}
@media (max-width: 768px) {
  .search-console { height: auto; border-radius: 12px; flex-direction: column; padding: 12px; }
}

.console-field {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 16px;
  height: 100%;
  position: relative;
}
.console-divider {
  width: 1px;
  height: 28px;
  background-color: #e0d6ce;
  flex-shrink: 0;
}
@media (max-width: 768px) {
  .console-field { padding: 8px 0; }
  .console-divider { width: 100%; height: 1px; }
}

.console-select {
  background: none;
  border: none;
  color: var(--text-dark);
  font-size: 0.92rem;
  width: 100%;
  outline: none;
  font-family: var(--font-sans);
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.console-input {
  background: none;
  border: none;
  color: var(--text-dark);
  font-size: 0.92rem;
  width: 100%;
  outline: none;
  font-family: var(--font-sans);
}
.console-input::placeholder { color: #aaa; }
.field-arrow {
  position: absolute;
  right: 8px;
  font-size: 1rem;
  color: #aaa;
  pointer-events: none;
}

.btn-search-cars {
  flex-shrink: 0;
  padding: 10px 24px;
  border-radius: 999px;
  font-size: 0.92rem;
  white-space: nowrap;
  margin: 4px;
  height: calc(100% - 8px);
}
@media (max-width: 768px) {
  .btn-search-cars { width: 100%; height: auto; border-radius: 8px; margin: 0; padding: 12px; }
}

/* ============================================================
   FULL-WIDTH CAR STAGE
   ============================================================ */
.hero-car-stage {
  position: relative;
  width: 100%;
  height: 380px;
  overflow: hidden;
  display: flex;
  align-items: center;       /* vertically center the car */
  justify-content: center;
  z-index: 2;
}
@media (max-width: 768px) { .hero-car-stage { height: 260px; } }
@media (max-width: 480px) { .hero-car-stage { height: 200px; } }

/* Main orange slab — thick, skewed, with gradient (solid → light) */
.hero-orange-slab {
  position: absolute;
  left: 15%;
  top: -5%;
  width: 140px;
  height: 110%;
  background: linear-gradient(to right, #f5820b 0%, #ffab3d 55%, rgba(255,171,61,0.45) 100%);
  transform: skewX(-14deg);
  border-radius: 8px;
  z-index: 1;
}
/* Secondary shadow slab (offset, lighter, behind the main) */
.hero-orange-slab-light {
  position: absolute;
  left: 18.5%;
  top: 5%;
  width: 100px;
  height: 90%;
  background: linear-gradient(to right, rgba(255,94,58,0.32) 0%, rgba(255,94,58,0.08) 100%);
  transform: skewX(-14deg);
  border-radius: 8px;
  z-index: 1;
}
@media (max-width: 768px) {
  .hero-orange-slab { left: 4%; width: 90px; }
  .hero-orange-slab-light { left: 9%; width: 60px; }
}

/* Watermark text behind car */
.hero-watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: var(--font-heading);
  font-size: 10rem;
  font-weight: 900;
  color: rgba(0,0,0,0.035);
  letter-spacing: 0.18em;
  white-space: nowrap;
  user-select: none;
  z-index: 1;
  pointer-events: none;
}
@media (max-width: 768px) { .hero-watermark { font-size: 5rem; } }

/* Slides wrapper — full stage size, positions images absolutely */
.slides-wrapper {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
}

/* Car image inside carousel */
.hero-car-image {
  position: absolute;
  width: 62%;
  max-width: 860px;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
  will-change: transform, opacity;
}
@media (max-width: 768px) { .hero-car-image { width: 82%; } }

/* ─── Next: enters from right, leaves to left ─── */
.slide-next-enter-active,
.slide-next-leave-active {
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-next-enter-from {
  opacity: 0;
  transform: translateX(80px) scale(0.96);
}
.slide-next-leave-to {
  opacity: 0;
  transform: translateX(-80px) scale(0.96);
}
.slide-next-enter-to,
.slide-next-leave-from {
  opacity: 1;
  transform: translateX(0) scale(1);
}

/* ─── Prev: enters from left, leaves to right ─── */
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-80px) scale(0.96);
}
.slide-prev-leave-to {
  opacity: 0;
  transform: translateX(80px) scale(0.96);
}
.slide-prev-enter-to,
.slide-prev-leave-from {
  opacity: 1;
  transform: translateX(0) scale(1);
}

/* Navigation arrows */
.slider-arrow {
  position: absolute;
  top: 48%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: rgba(28,28,28,0.72);
  border: none;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 6;
  transition: background var(--transition-fast), transform var(--transition-fast);
  box-shadow: 0 2px 12px rgba(0,0,0,0.18);
}
.slider-arrow:hover { background-color: var(--primary); transform: translateY(-50%) scale(1.1); }
.arrow-left  { left: calc(50% - 400px); }
.arrow-right { right: calc(50% - 400px); }
@media (max-width: 900px) {
  .arrow-left  { left: calc(50% - 47vw); }
  .arrow-right { right: calc(50% - 47vw); }
}
@media (max-width: 480px) {
  .arrow-left  { left: 12px; }
  .arrow-right { right: 12px; }
}

/* Dot indicators */
.slide-dots {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 7px;
  z-index: 6;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(0,0,0,0.2);
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.35s ease;
}
.dot.active {
  background: var(--primary);
  width: 24px;
  border-radius: 4px;
}

/* Slide category label */
.slide-label {
  position: absolute;
  bottom: 44px;
  left: 50%;
  transform: translateX(-50%);
  font-family: var(--font-heading);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(0,0,0,0.35);
  z-index: 6;
  pointer-events: none;
  white-space: nowrap;
  transition: opacity 0.4s ease;
}


/* BROWSE BY TYPE SECTION */
.section-title-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 36px;
}

.section-title-wrapper h2 {
  font-size: 2.25rem;
  color: var(--text-dark);
}

.slider-controls {
  display: flex;
  gap: 10px;
}

.btn-slider-nav {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  color: var(--text-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-slider-nav:hover {
  background-color: var(--primary);
  border-color: var(--primary);
  color: white;
}

/* Types carousel wrapper */
.types-carousel-wrapper {
  position: relative;
  margin-bottom: 50px;
}

/* Fade edges */
.fade-left, .fade-right {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 60px;
  z-index: 2;
  pointer-events: none;
}
.fade-left  { left: 0;  background: linear-gradient(to right, var(--bg-main), transparent); }
.fade-right { right: 0; background: linear-gradient(to left,  var(--bg-main), transparent); }

/* Scrollable track — hidden scrollbar */
.types-track {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  padding: 12px 4px 12px;
  scrollbar-width: none;
}
.types-track::-webkit-scrollbar { display: none; }

/* Individual type card */
.type-card {
  background-color: #fff;
  border: 1px solid #eee;
  border-radius: 14px;
  padding: 28px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  text-align: center;
  min-width: 148px;
  flex-shrink: 0;
  scroll-snap-align: start;
  transition: all 0.22s ease;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.type-card:hover {
  border-color: var(--primary);
  box-shadow: 0 4px 20px rgba(255,94,58,0.12);
  transform: translateY(-3px);
}

.type-icon-box {
  color: #555;
  transition: color var(--transition-fast);
}
.type-card:hover .type-icon-box { color: var(--primary); }

.type-label {
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--text-dark);
}

/* Dual Promo Banners */
.dual-promo-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

@media (max-width: 768px) {
  .dual-promo-grid {
    grid-template-columns: 1fr;
  }
}

.promo-card {
  border-radius: var(--radius-lg);
  padding: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;
  min-height: 240px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
}

.bg-buy-gradient {
  background: linear-gradient(135deg, #f7f9fc 0%, #eef3f9 100%);
}

.bg-sell-gradient {
  background: linear-gradient(135deg, #f5f9ff 0%, #e8f2ff 100%);
}

.promo-content {
  flex: 1.2;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  z-index: 2;
}

.promo-content h3 {
  font-size: 1.5rem;
  color: var(--text-dark);
}

.promo-content p {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.btn-promo-cta {
  margin-top: 10px;
  padding: 10px 20px;
  font-size: 0.9rem;
}

.promo-car-img {
  width: 160px;
  height: auto;
  object-fit: contain;
  z-index: 1;
  filter: drop-shadow(0 10px 15px rgba(0,0,0,0.08));
}

@media (max-width: 480px) {
  .promo-car-img {
    display: none;
  }
}

/* ABOUT SECTION */
.about-section {
  padding: 40px 0;
}

.about-grid {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 60px;
  align-items: center;
}

@media (max-width: 968px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
}

.about-left {
  display: flex;
  justify-content: center;
}

.about-visual-wrapper {
  position: relative;
  width: 100%;
  max-width: 480px;
  height: 360px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.size-about {
  width: 150px;
  height: 80%;
  left: 20%;
  top: 10%;
}

.about-suv-image {
  max-width: 100%;
  max-height: 260px;
  width: auto;
  height: auto;
  object-fit: contain;
  z-index: 2;
  position: relative;
  filter: drop-shadow(0 15px 25px rgba(0,0,0,0.12));

}

.key-fob-badge {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background-color: var(--bg-white);
  padding: 8px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  font-family: var(--font-heading);
  font-weight: 750;
  font-size: 0.85rem;
  color: var(--primary);
  box-shadow: var(--shadow-sm);
  z-index: 3;
}

.about-right {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
}

.about-heading {
  font-size: 2.25rem;
  line-height: 1.25;
}

.about-desc {
  font-size: 1rem;
}

.about-checklist {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 10px 0;
}

.about-checklist li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.95rem;
  font-weight: 550;
  color: var(--text-dark);
}

.check-icon-box {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: rgba(16, 185, 129, 0.1);
  color: var(--success);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.btn-about-more {
  padding: 14px 28px;
}

/* EXPLORE SECTION */
.section-title-center {
  text-align: center;
  margin-bottom: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.section-title-center h2 {
  font-size: 2.25rem;
}

.explore-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  padding: 6px;
  border-radius: var(--radius-md);
}

.explore-tab-btn {
  background: none;
  border: none;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.explore-tab-btn.active {
  background-color: var(--primary);
  color: white;
}

.cars-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
}

@media (max-width: 968px) {
  .cars-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .cars-grid {
    grid-template-columns: 1fr;
  }
}

/* STATS STRIP SECTION */
.stats-strip-section {
  padding: 20px 0;
}

.stats-bar-slanted {
  background-color: var(--bg-dark-accent);
  border-left: 5px solid var(--primary);
  border-right: 5px solid var(--primary);
  border-radius: var(--radius-md);
  padding: 30px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow-lg);
}

@media (max-width: 768px) {
  .stats-bar-slanted {
    flex-direction: column;
    gap: 30px;
    align-items: flex-start;
  }
}

.stat-column {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.border-left-stat {
  border-left: 1px solid var(--border-dark);
  padding-left: 40px;
}

@media (max-width: 768px) {
  .border-left-stat {
    border-left: none;
    padding-left: 0;
  }
}

.stat-icon-wrapper {
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-text-box {
  display: flex;
  flex-direction: column;
}

.stat-text-box .number {
  font-family: var(--font-heading);
  font-size: 1.8rem;
  font-weight: 800;
  color: white;
  line-height: 1.2;
}

.stat-text-box .label {
  font-size: 0.85rem;
  color: var(--text-muted);
}

/* MAKES SECTION */
.makes-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 20px;
}

@media (max-width: 968px) {
  .makes-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 576px) {
  .makes-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.make-card {
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
}

.make-logo-placeholder {
  width: 46px;
  height: 46px;
  border-radius: var(--radius-sm);
  background-color: #fff9f6;
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.3rem;
  color: var(--primary);
}

.make-info h4 {
  font-size: 0.95rem;
  color: var(--text-dark);
}

.make-info p {
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
