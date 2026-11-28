<script setup>
import { RouterLink } from 'vue-router'
import { Search, ShieldCheck, MapPin, Truck, CreditCard, Phone } from '@lucide/vue'

const services = [
  {
    icon: 'search',
    title: 'Pesquisa Assistida',
    desc: 'A nossa equipa ajuda-o a encontrar a viatura ideal com base no seu orçamento, uso e preferências. Aconselhamento humano e personalizado.',
  },
  {
    icon: 'shield',
    title: 'Inspecção Certificada',
    desc: 'Cada viatura passa por uma inspecção de 50 pontos antes de ser listada. Verificação de motor, caixa, travões, estrutura e electrónica.',
  },
  {
    icon: 'pin',
    title: 'Rastreamento de Entrega',
    desc: 'Acompanhe a sua viatura em tempo real desde o parque de origem até ao local de entrega, com notificações a cada etapa.',
  },
  {
    icon: 'truck',
    title: 'Entrega ao Domicílio',
    desc: 'Entregamos em Maputo, Matola, Beira, Nampula e Quelimane. Transporte seguro com seguro de trânsito incluído.',
  },
  {
    icon: 'credit',
    title: 'Escrow Digital',
    desc: 'O seu pagamento fica protegido na nossa plataforma. Só é libertado ao vendedor após confirmação da recepção da viatura.',
  },
  {
    icon: 'phone',
    title: 'Suporte Pós-Venda',
    desc: 'Apoio dedicado por 6 meses após a compra para questões de documentação, garantia e manutenção recomendada.',
  },
]

const faq = [
  { q: 'Como sei que a viatura foi inspeccionada?', a: 'Cada listagem tem um relatório de inspecção em PDF com data, técnico responsável e fotos de todos os pontos verificados. Pode descarregar antes da compra.' },
  { q: 'O pagamento é seguro?', a: 'Sim. Usamos um sistema de escrow digital: o dinheiro fica retido na plataforma e só é transferido ao vendedor quando o comprador confirma a recepção da viatura.' },
  { q: 'Qual é o prazo de entrega?', a: 'Para Maputo e Matola: 1-3 dias úteis. Para Beira e Nampula: 3-7 dias úteis. O rastreamento em tempo real está disponível para todas as entregas.' },
  { q: 'Existe garantia nas viaturas?', a: 'Sim. Todas as viaturas vendidas pela myfeva têm uma garantia de 6 meses nas peças mecânicas principais, com condições detalhadas no contrato de compra.' },
  { q: 'Posso devolver se não ficar satisfeito?', a: 'Tem 48h após a entrega para comunicar qualquer discrepância em relação ao anúncio. A nossa equipa analisa o caso e trata de uma solução adequada.' },
]
</script>

<template>
  <div class="servicos-page">

    <!-- Hero -->
    <div class="sv-hero">
      <div class="container sv-hero-content">
        <span class="sv-eyebrow">Os Nossos Serviços</span>
        <h1 class="sv-hero-title">Compra Fácil. Entrega Segura.</h1>
        <p class="sv-hero-sub">Da pesquisa à entrega, a myfeva trata de tudo por si.</p>
      </div>
    </div>

    <!-- Services Grid -->
    <section class="sv-section container">
      <div class="sv-section-header">
        <span class="sv-label">O Que Oferecemos</span>
        <h2 class="sv-heading-center">Serviços completos para a sua compra</h2>
      </div>
      <div class="sv-grid">
        <div v-for="s in services" :key="s.title" class="sv-card">
          <div class="sv-icon-box">
            <Search v-if="s.icon === 'search'" class="sv-icon" />
            <ShieldCheck v-else-if="s.icon === 'shield'" class="sv-icon" />
            <MapPin v-else-if="s.icon === 'pin'" class="sv-icon" />
            <Truck v-else-if="s.icon === 'truck'" class="sv-icon" />
            <CreditCard v-else-if="s.icon === 'credit'" class="sv-icon" />
            <Phone v-else class="sv-icon" />
          </div>
          <h3 class="sv-card-title">{{ s.title }}</h3>
          <p class="sv-card-desc">{{ s.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Process Steps -->
    <section class="sv-steps-section">
      <div class="container">
        <div class="sv-section-header">
          <span class="sv-label">O Processo</span>
          <h2 class="sv-heading-center">Como comprar na myfeva</h2>
        </div>
        <div class="sv-steps">
          <div class="sv-step">
            <div class="sv-step-num">01</div>
            <h4>Pesquise</h4>
            <p>Use os filtros avançados para encontrar a viatura ideal pelo tipo, marca, preço e localização.</p>
          </div>
          <div class="sv-step-arrow">→</div>
          <div class="sv-step">
            <div class="sv-step-num">02</div>
            <h4>Verifique</h4>
            <p>Consulte o relatório de inspecção, histórico e especificações técnicas completas.</p>
          </div>
          <div class="sv-step-arrow">→</div>
          <div class="sv-step">
            <div class="sv-step-num">03</div>
            <h4>Reserve</h4>
            <p>Efectue o pagamento protegido pelo escrow digital. Sem riscos, sem surpresas.</p>
          </div>
          <div class="sv-step-arrow">→</div>
          <div class="sv-step">
            <div class="sv-step-num">04</div>
            <h4>Receba</h4>
            <p>Acompanhe a entrega em tempo real e receba a sua viatura com toda a documentação.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="sv-section container sv-faq-section">
      <div class="sv-section-header">
        <span class="sv-label">Dúvidas Frequentes</span>
        <h2 class="sv-heading-center">Perguntas & Respostas</h2>
      </div>
      <div class="sv-faq-list">
        <details v-for="item in faq" :key="item.q" class="sv-faq-item">
          <summary class="sv-faq-q">{{ item.q }}</summary>
          <p class="sv-faq-a">{{ item.a }}</p>
        </details>
      </div>
    </section>

    <!-- CTA -->
    <section class="sv-cta-band">
      <div class="container sv-cta-content">
        <h2>Pronto para encontrar a sua viatura?</h2>
        <p>Explore mais de 1.200 viaturas certificadas em todo o país.</p>
        <RouterLink to="/cars" class="sv-cta-btn" id="servicos-cta-btn">Ver Catálogo</RouterLink>
      </div>
    </section>

  </div>
</template>

<style scoped>
.servicos-page { background: #fff; }

.sv-hero {
  height: 220px;
  background: linear-gradient(135deg, #d8e8ff 0%, #edf5ff 60%, #f5f9ff 100%);
  display: flex; align-items: center;
}
.sv-hero-content { }
.sv-eyebrow { display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 8px; }
.sv-hero-title { font-family: var(--font-heading); font-size: 2.4rem; font-weight: 900; color: #10213e; margin: 0 0 8px; }
.sv-hero-sub { font-size: 1rem; color: #666; margin: 0; }

.sv-section { padding: 72px 24px; }
.sv-label { display: block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 8px; }
.sv-section-header { text-align: center; margin-bottom: 48px; }
.sv-heading-center { font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800; color: #10213e; text-align: center; margin: 0; }

/* Services grid */
.sv-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
@media (max-width: 860px) { .sv-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .sv-grid { grid-template-columns: 1fr; } }
.sv-card { background: #fafafa; border-radius: 14px; padding: 28px 24px; border: 1px solid #e2eaf5; transition: all 0.22s ease; }
.sv-card:hover { border-color: var(--primary); transform: translateY(-3px); box-shadow: 0 8px 24px rgba(240,101,64,0.1); }
.sv-icon-box { width: 52px; height: 52px; border-radius: 12px; background: #f5f9ff; display: flex; align-items: center; justify-content: center; margin-bottom: 18px; }
.sv-icon { color: var(--primary); width: 24px; height: 24px; }
.sv-card-title { font-family: var(--font-heading); font-size: 1rem; font-weight: 800; color: #10213e; margin: 0 0 10px; }
.sv-card-desc { font-size: 0.85rem; color: #777; line-height: 1.7; margin: 0; }

/* Steps */
.sv-steps-section { background: #10213e; padding: 72px 0; }
.sv-steps-section .sv-label { color: #f5820b; }
.sv-steps-section .sv-heading-center { color: #fff; }
.sv-steps { display: flex; align-items: flex-start; gap: 0; flex-wrap: wrap; justify-content: center; gap: 0; }
.sv-step { flex: 1; min-width: 160px; text-align: center; padding: 24px 20px; }
.sv-step-arrow { font-size: 1.5rem; color: var(--primary); align-self: center; padding-top: 0; flex-shrink: 0; }
.sv-step-num { font-family: var(--font-heading); font-size: 2.5rem; font-weight: 900; color: var(--primary); opacity: 0.6; margin-bottom: 8px; }
.sv-step h4 { font-family: var(--font-heading); font-weight: 800; color: #fff; font-size: 1rem; margin: 0 0 8px; }
.sv-step p { font-size: 0.82rem; color: rgba(255,255,255,0.55); line-height: 1.65; margin: 0; }

/* FAQ */
.sv-faq-section { padding-top: 60px; }
.sv-faq-list { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.sv-faq-item { border: 1px solid #e2eaf5; border-radius: 10px; overflow: hidden; }
.sv-faq-q { padding: 18px 20px; font-weight: 700; font-size: 0.92rem; color: #10213e; cursor: pointer; list-style: none; user-select: none; }
.sv-faq-q::-webkit-details-marker { display: none; }
.sv-faq-q::after { content: '+'; float: right; font-size: 1.2rem; color: var(--primary); }
details[open] .sv-faq-q::after { content: '−'; }
.sv-faq-a { padding: 0 20px 18px; font-size: 0.86rem; color: #777; line-height: 1.7; margin: 0; }

/* CTA band */
.sv-cta-band { background: linear-gradient(135deg, #f5820b, #f89c21); padding: 72px 24px; text-align: center; }
.sv-cta-content h2 { font-family: var(--font-heading); font-size: 2rem; font-weight: 900; color: #fff; margin: 0 0 10px; }
.sv-cta-content p { font-size: 0.95rem; color: rgba(255,255,255,0.82); margin: 0 0 28px; }
.sv-cta-btn { display: inline-flex; align-items: center; background: #fff; color: var(--primary); padding: 14px 36px; border-radius: 8px; font-weight: 800; text-decoration: none; transition: all 0.2s; }
.sv-cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
</style>
