<script setup>
import { RouterLink } from 'vue-router'
import { ShieldCheck, Award, Users, MapPin, Zap, Eye } from '@lucide/vue'

const team = [
  { name: 'Carlos Varela', role: 'CEO & Fundador', initials: 'CV' },
  { name: 'Ana Machava', role: 'Directora Comercial', initials: 'AM' },
  { name: 'João Tembe',  role: 'Director de Tecnologia', initials: 'JT' },
  { name: 'Fátima Bila', role: 'Gestora de Parcerias', initials: 'FB' },
]

const milestones = [
  { year: '2020', text: 'Fundação da myfeva com foco em transparência no mercado automóvel moçambicano.' },
  { year: '2021', text: 'Lançamento do sistema de verificação de viaturas com inspecção presencial obrigatória.' },
  { year: '2022', text: 'Parcerias com 50+ parques certificados nas principais cidades do país.' },
  { year: '2023', text: 'Implementação do rastreamento de entrega passo a passo via plataforma digital.' },
  { year: '2024', text: 'Ultrapassámos 1.200 viaturas vendidas com 98% de avaliações positivas.' },
]
</script>

<template>
  <div class="empresa-page">

    <!-- Hero -->
    <div class="ep-hero">
      <div class="ep-hero-overlay"></div>
      <div class="container ep-hero-content">
        <span class="ep-eyebrow">Sobre Nós</span>
        <h1 class="ep-hero-title">A myfeva é Moçambique</h1>
        <p class="ep-hero-sub">A maior plataforma digital de venda de viaturas certificadas do país.</p>
      </div>
    </div>

    <!-- Mission -->
    <section class="ep-section container">
      <div class="ep-mission-grid">
        <div class="ep-mission-text">
          <span class="ep-label">A Nossa Missão</span>
          <h2 class="ep-heading">Comprar um carro deve ser simples, seguro e transparente.</h2>
          <p>A myfeva nasceu para acabar com a desconfiança no mercado automóvel moçambicano. Cada viatura listada na nossa plataforma passa por uma inspecção rigorosa nos nossos parques certificados antes de chegar às mãos do comprador.</p>
          <p>Oferecemos rastreamento completo da entrega, documentação garantida e suporte dedicado do início ao fim da transacção. O nosso escrow digital protege o seu pagamento até confirmação de recepção.</p>
          <RouterLink to="/cars" class="ep-cta-btn">Ver Catálogo</RouterLink>
        </div>
        <div class="ep-mission-visual">
          <div class="ep-stat-grid">
            <div class="ep-stat">
              <span class="ep-stat-num">1.200+</span>
              <span class="ep-stat-label">Viaturas Vendidas</span>
            </div>
            <div class="ep-stat">
              <span class="ep-stat-num">50+</span>
              <span class="ep-stat-label">Parques Certificados</span>
            </div>
            <div class="ep-stat">
              <span class="ep-stat-num">98%</span>
              <span class="ep-stat-label">Satisfação do Cliente</span>
            </div>
            <div class="ep-stat">
              <span class="ep-stat-num">5</span>
              <span class="ep-stat-label">Anos no Mercado</span>
            </div>
          </div>
          <img src="/images/transparent/black_bmw.png" alt="Viatura myfeva" class="ep-car-img" />
        </div>
      </div>
    </section>

    <!-- Values -->
    <section class="ep-values-section">
      <div class="container">
        <div class="ep-section-header">
          <span class="ep-label">Os Nossos Valores</span>
          <h2 class="ep-heading-center">Por que nos escolhem</h2>
        </div>
        <div class="ep-values-grid">
          <div class="ep-value-card">
            <ShieldCheck class="ep-value-icon" />
            <h3>Segurança Total</h3>
            <p>Todos os pagamentos são protegidos pelo nosso sistema de escrow digital até entrega confirmada.</p>
          </div>
          <div class="ep-value-card">
            <Eye class="ep-value-icon" />
            <h3>Transparência</h3>
            <p>Histórico completo de cada viatura, inspecção técnica documentada e relatos de anteriores proprietários.</p>
          </div>
          <div class="ep-value-card">
            <MapPin class="ep-value-icon" />
            <h3>Rastreamento</h3>
            <p>Acompanhe a sua viatura desde o parque até à sua porta, com actualizações em tempo real.</p>
          </div>
          <div class="ep-value-card">
            <Award class="ep-value-icon" />
            <h3>Certificação</h3>
            <p>Parceiros certificados em Maputo, Matola, Beira, Nampula e Quelimane com padrões de qualidade verificados.</p>
          </div>
          <div class="ep-value-card">
            <Users class="ep-value-icon" />
            <h3>Suporte Humano</h3>
            <p>Equipa dedicada disponível de Segunda a Sábado para acompanhamento personalizado de cada compra.</p>
          </div>
          <div class="ep-value-card">
            <Zap class="ep-value-icon" />
            <h3>Rapidez</h3>
            <p>Processo de compra simplificado com documentação tratada pela nossa equipa especializada.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline -->
    <section class="ep-section container">
      <div class="ep-section-header">
        <span class="ep-label">A Nossa História</span>
        <h2 class="ep-heading-center">Crescimento contínuo</h2>
      </div>
      <div class="ep-timeline">
        <div v-for="m in milestones" :key="m.year" class="ep-timeline-item">
          <div class="ep-timeline-year">{{ m.year }}</div>
          <div class="ep-timeline-dot"></div>
          <div class="ep-timeline-text">{{ m.text }}</div>
        </div>
      </div>
    </section>

    <!-- Team -->
    <section class="ep-team-section">
      <div class="container">
        <div class="ep-section-header">
          <span class="ep-label">A Nossa Equipa</span>
          <h2 class="ep-heading-center">Pessoas apaixonadas pelo automóvel</h2>
        </div>
        <div class="ep-team-grid">
          <div v-for="m in team" :key="m.name" class="ep-team-card">
            <div class="ep-team-avatar">{{ m.initials }}</div>
            <h4 class="ep-team-name">{{ m.name }}</h4>
            <p class="ep-team-role">{{ m.role }}</p>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<style scoped>
.empresa-page { background: #fff; }

/* Hero */
.ep-hero {
  position: relative;
  height: 220px;
  background: linear-gradient(135deg, #d8e8ff 0%, #edf5ff 60%, #f5f9ff 100%);
  display: flex; align-items: center;
  overflow: hidden;
}
.ep-hero-overlay { position: absolute; inset: 0; background: rgba(255,255,255,0.2); }
.ep-hero-content { position: relative; z-index: 1; }
.ep-eyebrow {
  display: block; font-size: 0.78rem; text-transform: uppercase;
  letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 8px;
}
.ep-hero-title { font-family: var(--font-heading); font-size: 2.4rem; font-weight: 900; color: #10213e; margin: 0 0 8px; }
.ep-hero-sub { font-size: 1rem; color: #666; margin: 0; }

/* Sections */
.ep-section { padding: 72px 24px; }
.ep-label {
  display: block; font-size: 0.75rem; text-transform: uppercase;
  letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 10px;
}
.ep-heading { font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800; color: #10213e; line-height: 1.25; margin: 0 0 20px; }
.ep-heading-center { font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800; color: #10213e; text-align: center; margin: 0 0 48px; }
.ep-section-header { text-align: center; margin-bottom: 48px; }

/* Mission grid */
.ep-mission-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
@media (max-width: 860px) { .ep-mission-grid { grid-template-columns: 1fr; } }
.ep-mission-text p { color: #666; line-height: 1.75; margin-bottom: 16px; }
.ep-cta-btn {
  display: inline-flex; align-items: center; background: var(--primary); color: #fff;
  padding: 13px 28px; border-radius: 8px; font-weight: 700; text-decoration: none;
  margin-top: 8px; transition: background 0.2s;
}
.ep-cta-btn:hover { background: #d96b00; }
.ep-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.ep-stat { background: #f5f9ff; border-radius: 12px; padding: 20px; text-align: center; }
.ep-stat-num { display: block; font-family: var(--font-heading); font-size: 2rem; font-weight: 900; color: var(--primary); }
.ep-stat-label { font-size: 0.8rem; color: #888; }
.ep-car-img { width: 100%; mix-blend-mode: multiply; }

/* Values */
.ep-values-section { background: #fafafa; padding: 72px 0; }
.ep-values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
@media (max-width: 860px) { .ep-values-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .ep-values-grid { grid-template-columns: 1fr; } }
.ep-value-card { background: #fff; border-radius: 14px; padding: 28px 24px; border: 1px solid #e2eaf5; }
.ep-value-icon { color: var(--primary); width: 32px; height: 32px; margin-bottom: 14px; }
.ep-value-card h3 { font-family: var(--font-heading); font-size: 1rem; font-weight: 800; color: #10213e; margin: 0 0 10px; }
.ep-value-card p { font-size: 0.85rem; color: #777; line-height: 1.65; margin: 0; }

/* Timeline */
.ep-timeline { max-width: 700px; margin: 0 auto; display: flex; flex-direction: column; gap: 0; }
.ep-timeline-item { display: grid; grid-template-columns: 80px 32px 1fr; align-items: start; gap: 0; padding: 20px 0; border-bottom: 1px solid #e2eaf5; }
.ep-timeline-item:last-child { border-bottom: none; }
.ep-timeline-year { font-family: var(--font-heading); font-size: 1.1rem; font-weight: 800; color: var(--primary); padding-top: 2px; }
.ep-timeline-dot { width: 14px; height: 14px; border-radius: 50%; background: var(--primary); margin: 4px auto 0; }
.ep-timeline-text { font-size: 0.88rem; color: #666; line-height: 1.65; padding-left: 16px; }

/* Team */
.ep-team-section { padding: 72px 0; background: #fff; }
.ep-team-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
@media (max-width: 860px) { .ep-team-grid { grid-template-columns: 1fr 1fr; } }
.ep-team-card { text-align: center; padding: 28px 16px; background: #fafafa; border-radius: 14px; border: 1px solid #e2eaf5; }
.ep-team-avatar { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), #f89c21); display: flex; align-items: center; justify-content: center; font-family: var(--font-heading); font-size: 1.5rem; font-weight: 800; color: #fff; margin: 0 auto 16px; }
.ep-team-name { font-family: var(--font-heading); font-size: 1rem; font-weight: 800; color: #10213e; margin: 0 0 4px; }
.ep-team-role { font-size: 0.8rem; color: #999; margin: 0; }
</style>
