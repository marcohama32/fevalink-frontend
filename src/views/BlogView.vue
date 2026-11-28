<script setup>
import { ref, computed } from 'vue'

const posts = [
  { id: 1, category: 'Guias de Compra', title: 'Como escolher a sua primeira viatura em Moçambique', excerpt: 'Dicas práticas para quem compra um carro pela primeira vez: o que verificar, onde comprar com segurança e como avaliar o preço justo de mercado.', date: '10 Jun 2025', readTime: '5 min', image: '/images/transparent/red_sedan.png' },
  { id: 2, category: 'Manutenção',      title: '10 cuidados essenciais para manter o seu carro em boas condições', excerpt: 'Pequenos hábitos que prolongam a vida do seu veículo e evitam custos desnecessários no longo prazo.', date: '5 Jun 2025', readTime: '4 min', image: '/images/transparent/hilux.png' },
  { id: 3, category: 'Mercado',         title: 'Quais as marcas mais vendidas em Moçambique em 2025?', excerpt: 'Análise das tendências do mercado automóvel moçambicano e as marcas que dominam as vendas.', date: '28 Mai 2025', readTime: '6 min', image: '/images/transparent/black_bmw.png' },
  { id: 4, category: 'Financiamento',   title: 'Guia de financiamento automóvel: o que saber antes de pedir crédito', excerpt: 'Tudo o que precisa de saber sobre taxas de juro, prazos, seguros e as melhores opções disponíveis no mercado moçambicano.', date: '20 Mai 2025', readTime: '7 min', image: '/images/transparent/silver_gle.png' },
  { id: 5, category: 'Segurança',       title: 'Como verificar se um carro tem histórico de acidente', excerpt: 'O que procurar na inspeção, quais documentos pedir e como a myfeva garante a transparência do histórico de cada viatura.', date: '15 Mai 2025', readTime: '5 min', image: '/images/transparent/white_prado.png' },
  { id: 6, category: 'Dicas',           title: 'Os melhores SUVs para estradas nacionais em Moçambique', excerpt: 'Uma seleção dos SUVs e 4x4 mais robustos e adequados às condições das estradas nacionais moçambicanas.', date: '8 Mai 2025', readTime: '4 min', image: '/images/transparent/ford_ranger.png' },
  { id: 7, category: 'Guias de Compra', title: 'Diesel ou Gasolina? O que escolher em Moçambique', excerpt: 'Comparação prática entre motores a diesel e gasolina: consumo, manutenção e adequação às estradas moçambicanas.', date: '1 Mai 2025', readTime: '5 min', image: '/images/transparent/mercedes.png' },
  { id: 8, category: 'Mercado',         title: 'O mercado de carros em segunda mão em 2025: tendências e previsões', excerpt: 'Análise detalhada do mercado de viaturas usadas: quais marcas desvalorizam mais rápido e onde encontrar as melhores oportunidades.', date: '22 Abr 2025', readTime: '8 min', image: '/images/transparent/red_suv.png' },
  { id: 9, category: 'Manutenção',      title: 'Guia completo de revisões: quando e onde fazer a manutenção', excerpt: 'Calendário de manutenção preventiva para os modelos mais populares em Moçambique, com custos estimados.', date: '15 Abr 2025', readTime: '6 min', image: '/images/transparent/vitz.png' },
]

const categories    = ['Todos', 'Guias de Compra', 'Manutenção', 'Mercado', 'Financiamento', 'Segurança', 'Dicas']
const activeCategory = ref('Todos')

const setCategory = (cat) => { activeCategory.value = cat }

const filteredPosts = computed(() =>
  activeCategory.value === 'Todos'
    ? posts
    : posts.filter(p => p.category === activeCategory.value)
)

const featuredPost = computed(() => filteredPosts.value[0] ?? null)
const gridPosts    = computed(() => filteredPosts.value.slice(1))
</script>

<template>
  <div class="blog-page">

    <!-- Hero -->
    <div class="bl-hero">
      <div class="container bl-hero-content">
        <span class="bl-eyebrow">Blog myfeva</span>
        <h1 class="bl-hero-title">Conhecimento que acelera a sua compra</h1>
        <p class="bl-hero-sub">Guias, dicas e análises do mercado automóvel moçambicano.</p>
      </div>
    </div>

    <div class="container bl-main">

      <!-- Category pills -->
      <div class="bl-cats">
        <button
          v-for="c in categories"
          :key="c"
          class="bl-cat-pill"
          :class="{ active: c === activeCategory }"
          @click="setCategory(c)"
        >
          {{ c }}
        </button>
      </div>

      <!-- Count -->
      <p class="bl-count">
        <span v-if="activeCategory !== 'Todos'">
          {{ filteredPosts.length }} artigo{{ filteredPosts.length !== 1 ? 's' : '' }} em
          <strong>{{ activeCategory }}</strong> —
          <button class="bl-clear-btn" @click="setCategory('Todos')">Ver todos</button>
        </span>
        <span v-else>{{ posts.length }} artigos publicados</span>
      </p>

      <!-- Empty state -->
      <div v-if="!featuredPost" class="bl-empty">
        <div class="bl-empty-icon">📰</div>
        <h3>Nenhum artigo nesta categoria</h3>
        <p>Brevemente teremos conteúdo sobre <strong>{{ activeCategory }}</strong>.</p>
        <button class="bl-cat-pill active" @click="setCategory('Todos')">Ver todos os artigos</button>
      </div>

      <template v-else>
        <!-- Featured post -->
        <Transition name="bl-feat" mode="out-in">
          <div class="bl-featured" :key="featuredPost.id">
            <div class="bl-featured-img-wrap">
              <img :src="featuredPost.image" :alt="featuredPost.title" class="bl-featured-img" />
            </div>
            <div class="bl-featured-info">
              <span class="bl-tag">{{ featuredPost.category }}</span>
              <h2 class="bl-featured-title">{{ featuredPost.title }}</h2>
              <p class="bl-featured-excerpt">{{ featuredPost.excerpt }}</p>
              <div class="bl-meta">
                <span>{{ featuredPost.date }}</span>
                <span>·</span>
                <span>{{ featuredPost.readTime }} de leitura</span>
              </div>
              <a href="#" class="bl-read-btn" id="blog-featured-read-btn">Ler Artigo →</a>
            </div>
          </div>
        </Transition>

        <!-- Posts grid with animated items -->
        <TransitionGroup name="bl-card" tag="div" class="bl-grid">
          <article v-for="post in gridPosts" :key="post.id" class="bl-card">
            <div class="bl-card-img-wrap">
              <img :src="post.image" :alt="post.title" class="bl-card-img" />
              <span class="bl-card-tag">{{ post.category }}</span>
            </div>
            <div class="bl-card-body">
              <h3 class="bl-card-title">{{ post.title }}</h3>
              <p class="bl-card-excerpt">{{ post.excerpt }}</p>
              <div class="bl-card-meta">
                <span>{{ post.date }}</span>
                <a href="#" class="bl-card-link">Ler →</a>
              </div>
            </div>
          </article>
        </TransitionGroup>
      </template>

    </div>

  </div>
</template>

<style scoped>
.blog-page { background: #fff; }
.bl-hero { height: 220px; background: linear-gradient(135deg, #d8e8ff 0%, #edf5ff 60%, #f5f9ff 100%); display: flex; align-items: center; }
.bl-eyebrow { display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 8px; }
.bl-hero-title { font-family: var(--font-heading); font-size: 2.4rem; font-weight: 900; color: #10213e; margin: 0 0 8px; }
.bl-hero-sub { font-size: 1rem; color: #666; margin: 0; }

.bl-main { padding: 52px 24px 80px; }

/* Category pills */
.bl-cats { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 44px; }
.bl-cat-pill { padding: 8px 20px; border-radius: 999px; border: 1px solid #dce6f3; background: #fff; font-size: 0.82rem; font-weight: 600; color: #666; cursor: pointer; transition: all 0.2s; }
.bl-cat-pill:hover, .bl-cat-pill.active { background: var(--primary); border-color: var(--primary); color: #fff; }

/* Featured */
.bl-featured { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; background: #fafafa; border-radius: 16px; overflow: hidden; margin-bottom: 52px; border: 1px solid #e2eaf5; }
@media (max-width: 760px) { .bl-featured { grid-template-columns: 1fr; } }
.bl-featured-img-wrap { height: 320px; overflow: hidden; background: #f5f5f5; display: flex; align-items: center; justify-content: center; }
.bl-featured-img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.bl-featured-info { padding: 40px; display: flex; flex-direction: column; gap: 14px; }
.bl-tag { display: inline-flex; background: #f5f9ff; color: var(--primary); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; padding: 4px 12px; border-radius: 999px; }
.bl-featured-title { font-family: var(--font-heading); font-size: 1.5rem; font-weight: 800; color: #10213e; line-height: 1.3; margin: 0; }
.bl-featured-excerpt { font-size: 0.88rem; color: #777; line-height: 1.7; margin: 0; }
.bl-meta { font-size: 0.8rem; color: #aaa; display: flex; gap: 8px; }
.bl-read-btn { display: inline-flex; align-items: center; background: var(--primary); color: #fff; padding: 12px 24px; border-radius: 8px; font-weight: 700; font-size: 0.88rem; text-decoration: none; transition: background 0.2s; }
.bl-read-btn:hover { background: #d96b00; }

/* Grid */
.bl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
@media (max-width: 860px) { .bl-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .bl-grid { grid-template-columns: 1fr; } }
.bl-card { border: 1px solid #e2eaf5; border-radius: 14px; overflow: hidden; background: #fff; transition: all 0.22s ease; }
.bl-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.07); border-color: #e8deda; }
.bl-card-img-wrap { position: relative; height: 180px; background: #f5f5f5; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.bl-card-img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.bl-card-tag { position: absolute; top: 12px; left: 12px; background: var(--primary); color: #fff; font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 3px 10px; border-radius: 999px; }
.bl-card-body { padding: 20px; display: flex; flex-direction: column; gap: 10px; }
.bl-card-title { font-family: var(--font-heading); font-size: 0.95rem; font-weight: 800; color: #10213e; line-height: 1.35; margin: 0; }
.bl-card-excerpt { font-size: 0.81rem; color: #888; line-height: 1.6; margin: 0; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.bl-card-meta { display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; color: #bbb; }
.bl-card-link { color: var(--primary); font-weight: 700; text-decoration: none; font-size: 0.82rem; }
.bl-card-link:hover { text-decoration: underline; }

/* Count bar */
.bl-count { font-size: 0.83rem; color: #aaa; margin: -28px 0 28px; }
.bl-count strong { color: var(--primary); }
.bl-clear-btn { background: none; border: none; color: var(--primary); font-size: 0.83rem; font-weight: 700; cursor: pointer; padding: 0; text-decoration: underline; }

/* Empty state */
.bl-empty { text-align: center; padding: 72px 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.bl-empty-icon { font-size: 3rem; }
.bl-empty h3 { font-family: var(--font-heading); font-size: 1.2rem; font-weight: 800; color: #10213e; margin: 0; }
.bl-empty p { font-size: 0.88rem; color: #aaa; margin: 0; }

/* Featured card transition */
.bl-feat-enter-active { transition: all 0.38s cubic-bezier(0.34, 1.2, 0.64, 1); }
.bl-feat-leave-active  { transition: all 0.2s ease; }
.bl-feat-enter-from { opacity: 0; transform: translateY(16px); }
.bl-feat-leave-to   { opacity: 0; transform: translateY(-8px); }

/* Grid card TransitionGroup */
.bl-card-enter-active { transition: all 0.32s cubic-bezier(0.34, 1.2, 0.64, 1); }
.bl-card-leave-active  { transition: all 0.18s ease; position: absolute; }
.bl-card-enter-from { opacity: 0; transform: scale(0.94) translateY(12px); }
.bl-card-leave-to   { opacity: 0; transform: scale(0.96); }
.bl-card-move { transition: transform 0.32s ease; }
</style>
