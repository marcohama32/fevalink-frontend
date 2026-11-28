<script setup>
import { ref, computed, onMounted } from 'vue'
import { apiFetch } from '../services/api'
import { Search, ArrowRight, X } from '@lucide/vue'

const posts = ref([])
const loading = ref(true)

const categories    = ['Todos', 'Guias de Compra', 'Manutenção', 'Mercado', 'Financiamento', 'Segurança', 'Dicas']
const activeCategory = ref('Todos')
const searchQuery = ref('')
const selectedPost = ref(null)

const loadPosts = async () => {
  loading.value = true
  try {
    const data = await apiFetch('/blog')
    posts.value = Array.isArray(data?.posts) ? data.posts : []
  } catch {
    posts.value = []
  } finally {
    loading.value = false
  }
}

onMounted(loadPosts)

const setCategory = (cat) => { activeCategory.value = cat }

const filteredPosts = computed(() => posts.value.filter(p => {
  const matchesCategory = activeCategory.value === 'Todos' || p.category === activeCategory.value
  const term = searchQuery.value.trim().toLocaleLowerCase('pt-MZ')
  return matchesCategory && (!term || `${p.title} ${p.excerpt} ${p.category}`.toLocaleLowerCase('pt-MZ').includes(term))
}))

const featuredPost = computed(() => filteredPosts.value[0] ?? null)
const gridPosts    = computed(() => filteredPosts.value.slice(1))
</script>

<template>
  <div class="blog-page">

    <!-- Hero -->
    <div class="bl-hero">
      <div class="container bl-hero-content">
        <div class="bl-hero-copy">
          <span class="bl-eyebrow">BLOG MYFEVA</span>
          <h1 class="bl-hero-title">Mais conhecimento.<br><em>Melhores decisões.</em></h1>
          <p class="bl-hero-sub">Guias e dicas para explorar o mundo automóvel em Moçambique com mais confiança.</p>
        </div>
        <div class="bl-hero-art" aria-hidden="true"><div class="bl-hero-circle"></div><img src="/images/transparent/red_sedan.png" alt="" /></div>
      </div>
    </div>

    <div class="container bl-main">

      <div class="bl-toolbar">
        <div><span class="bl-toolbar-kicker">EXPLORE OS TEMAS</span><h2>Artigos e guias</h2></div>
        <label class="bl-search"><Search :size="18" /><input v-model="searchQuery" type="search" placeholder="Pesquisar artigos..." aria-label="Pesquisar artigos" /></label>
      </div>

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
        <span v-else>{{ filteredPosts.length }} artigos</span>
      </p>

      <!-- Empty state -->
      <div v-if="!featuredPost" class="bl-empty">
        <div class="bl-empty-icon"><Search :size="28" /></div>
        <h3>Nenhum resultado encontrado</h3>
        <p>Experimente outra palavra ou categoria.</p>
        <button class="bl-cat-pill active" @click="setCategory('Todos'); searchQuery = ''">Limpar filtros</button>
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
              </div>
              <button type="button" class="bl-read-btn" id="blog-featured-read-btn" @click="selectedPost = featuredPost">Ler resumo <ArrowRight :size="17" /></button>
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
                <button type="button" class="bl-card-link" @click="selectedPost = post">Ler resumo <ArrowRight :size="15" /></button>
              </div>
            </div>
          </article>
        </TransitionGroup>
      </template>

    </div>

    <div v-if="selectedPost" class="bl-modal-backdrop" @click.self="selectedPost = null">
      <article class="bl-modal" role="dialog" aria-modal="true" :aria-label="selectedPost.title">
        <button class="bl-modal-close" @click="selectedPost = null" aria-label="Fechar"><X :size="20" /></button>
        <img :src="selectedPost.image" :alt="selectedPost.title" />
        <div class="bl-modal-content"><span class="bl-tag">{{ selectedPost.category }}</span><h2>{{ selectedPost.title }}</h2><p class="bl-modal-meta">{{ selectedPost.date }} · {{ selectedPost.readTime }}</p><p style="white-space:pre-line;">{{ selectedPost.content || selectedPost.excerpt }}</p></div>
      </article>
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

/* Editorial layout */
.blog-page { background: #f6f9fe; }
.blog-page .bl-hero { height: auto; min-height: 0; padding: 74px 0 60px; background: linear-gradient(115deg, #e9f3ff, #f8fbff 62%, #fff3e5); }
.bl-hero-content { display: grid; grid-template-columns: 1.1fr .9fr; gap: 35px; align-items: center; }
.bl-eyebrow { display: inline-flex; width: fit-content; padding: 8px 13px; border: 1px solid #dce9f8; background: #fff; border-radius: 99px; color: #0757cb; margin-bottom: 22px; }
.bl-hero-title { font-size: clamp(2.8rem, 5vw, 4.8rem); line-height: 1.04; letter-spacing: -.055em; max-width: 690px; margin-bottom: 20px; }
.bl-hero-title em { font-style: normal; color: #0757cb; }
.bl-hero-sub { max-width: 590px; color: #536783; font-size: 1.05rem; line-height: 1.75; }
.bl-hero-art { position: relative; min-height: 310px; display: flex; align-items: center; }
.bl-hero-circle { position: absolute; right: 3%; top: -4%; width: 70%; aspect-ratio: 1; background: radial-gradient(circle at 30% 30%, #5095f2, #0757cb 75%); border-radius: 50%; box-shadow: 0 30px 60px rgba(7,87,203,.18); }
.bl-hero-art img { position: relative; width: 110%; max-width: none; margin-left: -7%; filter: drop-shadow(0 24px 22px rgba(8,30,67,.23)); }
.bl-main { padding-top: 64px; padding-bottom: 100px; }
.bl-toolbar { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 26px; }
.bl-toolbar-kicker { color: #0757cb; font-size: .7rem; font-weight: 800; letter-spacing: .15em; }
.bl-toolbar h2 { font-size: clamp(1.8rem, 3vw, 2.5rem); letter-spacing: -.04em; margin-top: 5px; }
.bl-search { display: flex; align-items: center; gap: 10px; background: #fff; border: 1px solid #dce6f3; border-radius: 12px; padding: 0 14px; min-width: 270px; height: 46px; color: #6882a2; }
.bl-search:focus-within { border-color: #0757cb; box-shadow: 0 0 0 3px rgba(7,87,203,.11); }
.bl-search input { border: 0; outline: 0; width: 100%; min-width: 0; background: transparent; font: inherit; font-size: .9rem; color: #10213e; }
.bl-cats { margin-bottom: 24px; gap: 9px; }
.bl-cat-pill { border-radius: 10px; padding: 9px 15px; color: #526985; background: #fff; font-weight: 700; }
.bl-cat-pill:hover, .bl-cat-pill.active { background: #0757cb; border-color: #0757cb; color: #fff; }
.bl-count { margin: 0 0 20px; color: #6b7f99; }
.bl-featured { grid-template-columns: 1fr 1fr; gap: 0; border-radius: 22px; margin-bottom: 34px; box-shadow: 0 18px 38px rgba(10,44,90,.07); }
.bl-featured-img-wrap { height: 390px; background: radial-gradient(circle at 50% 55%, #fff, #dceaff); }
.bl-featured-img { width: 90%; height: 90%; mix-blend-mode: normal; filter: drop-shadow(0 18px 18px rgba(10,44,90,.16)); }
.bl-featured-info { padding: clamp(28px, 4vw, 56px); align-items: flex-start; }
.bl-tag { background: #eaf3ff; color: #0757cb; }
.bl-featured-title { font-size: clamp(1.55rem, 2.5vw, 2.25rem); line-height: 1.15; letter-spacing: -.03em; }
.bl-featured-excerpt { color: #596e89; font-size: .95rem; }
.bl-meta { color: #7588a1; }
.bl-read-btn { border: 0; border-radius: 11px; cursor: pointer; display: inline-flex; gap: 9px; align-items: center; margin-top: 12px; }
.bl-grid { gap: 20px; }
.bl-card { border-radius: 18px; box-shadow: 0 10px 30px rgba(10,44,90,.05); }
.bl-card-img-wrap { height: 205px; background: radial-gradient(circle at 50% 55%, #fff, #e5f0ff); }
.bl-card-img { width: 88%; height: 88%; mix-blend-mode: normal; filter: drop-shadow(0 12px 14px rgba(10,44,90,.13)); }
.bl-card-tag { background: #0757cb; padding: 6px 10px; }
.bl-card-body { padding: 23px; min-height: 225px; }
.bl-card-title { font-size: 1.08rem; line-height: 1.3; }
.bl-card-excerpt { color: #667a93; font-size: .86rem; }
.bl-card-meta { margin-top: auto; color: #71859e; }
.bl-card-link { border: 0; background: none; color: #0757cb; font: inherit; font-weight: 750; display: inline-flex; gap: 5px; align-items: center; cursor: pointer; white-space: nowrap; }
.bl-card-link:hover { text-decoration: none; color: #f5820b; }
.bl-empty-icon { width: 60px; height: 60px; display: grid; place-items: center; background: #eaf3ff; color: #0757cb; border-radius: 18px; }
.bl-modal-backdrop { position: fixed; inset: 0; z-index: 1000; background: rgba(7,19,41,.65); display: grid; place-items: center; padding: 20px; }
.bl-modal { width: min(100%, 590px); max-height: 90vh; overflow-y: auto; background: #fff; border-radius: 22px; position: relative; box-shadow: 0 30px 80px rgba(0,0,0,.25); }
.bl-modal > img { width: 100%; height: 235px; object-fit: contain; background: #eaf3ff; padding: 15px; }
.bl-modal-close { position: absolute; top: 15px; right: 15px; border: 0; background: #fff; color: #10213e; border-radius: 50%; width: 38px; height: 38px; display: grid; place-items: center; cursor: pointer; box-shadow: 0 5px 15px rgba(10,44,90,.12); }
.bl-modal-content { padding: 28px; }
.bl-modal-content h2 { font-size: 1.7rem; letter-spacing: -.035em; margin: 13px 0; }
.bl-modal-content > p { line-height: 1.7; margin-top: 15px; }
.bl-modal-meta { display: flex; align-items: center; gap: 6px; font-size: .8rem; color: #71859e; }
.bl-modal-note { border-top: 1px solid #e2eaf5; padding-top: 15px; font-size: .83rem; color: #72859d; }
@media (max-width: 900px) { .bl-hero-content { grid-template-columns: 1fr; } .bl-hero-art { max-width: 580px; width: 100%; margin: auto; } .bl-hero-circle { width: 55%; right: 22%; } }
@media (max-width: 760px) { .blog-page .bl-hero { padding: 56px 0 35px; } .bl-hero-art { min-height: 220px; } .bl-toolbar { flex-direction: column; align-items: stretch; } .bl-search { min-width: 0; } .bl-featured { grid-template-columns: 1fr; } .bl-featured-img-wrap { height: 270px; } .bl-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .bl-hero-title { font-size: 2.65rem; } .bl-main { padding-top: 48px; } .bl-grid { grid-template-columns: 1fr; } .bl-cats { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; } .bl-cat-pill { flex-shrink: 0; } }
</style>
