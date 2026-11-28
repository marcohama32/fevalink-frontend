<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { apiFetch } from '../services/api'
import { useSettingsStore } from '../stores/settings'

const settingsStore = useSettingsStore()

const year = new Date().getFullYear()
const newsletterEmail = ref('')
const nlLoading = ref(false)
const nlMessage = ref('')
const nlError = ref('')

const subscribeNewsletter = async () => {
  nlMessage.value = ''
  nlError.value = ''
  if (!newsletterEmail.value.trim()) return
  nlLoading.value = true
  try {
    const res = await apiFetch('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: newsletterEmail.value })
    })
    nlMessage.value = res.message || 'Subscrição confirmada!'
    newsletterEmail.value = ''
  } catch (err) {
    nlError.value = err.message || 'Não foi possível subscrever.'
  } finally {
    nlLoading.value = false
  }
}
</script>

<template>
  <footer class="footer-root">

    <!-- ═══════════════════════════════════════════════════════
         NEWSLETTER BAND  (white bg, camaro bleeds from left)
         ═══════════════════════════════════════════════════════ -->
    <div class="newsletter-band">
      <!-- Yellow Camaro overhangs from left -->
      <div class="nl-car-wrap">
        <img
          src="/images/transparent/yellow_camaro.png"
          alt="Camaro"
          class="nl-car-img"
        />
      </div>

      <!-- Content -->
      <div class="nl-content">
        <h3 class="nl-title">Newsletter</h3>
        <p class="nl-desc">Subscreva e fique a par das melhores ofertas de viaturas em Moçambique.</p>
        <form @submit.prevent="subscribeNewsletter" class="nl-form">
          <input
            v-model="newsletterEmail"
            type="email"
            placeholder="O seu e-mail.."
            class="nl-input"
            id="footer-newsletter-email"
            required
          />
          <button type="submit" class="nl-btn" :disabled="nlLoading" id="footer-newsletter-submit">
            <span v-if="nlLoading" class="nl-spinner"></span>
            <span>{{ nlLoading ? 'A enviar...' : 'Subscrever' }}</span>
          </button>
        </form>
        <p v-if="nlMessage" style="color:#059669;font-size:0.85rem;font-weight:600;margin-top:8px;">{{ nlMessage }}</p>
        <p v-if="nlError" style="color:#dc2626;font-size:0.85rem;font-weight:600;margin-top:8px;">{{ nlError }}</p>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════
         DARK FOOTER BODY
         ═══════════════════════════════════════════════════════ -->
    <div class="footer-body">

      <!-- Orange slabs decoration (left side) -->
      <div class="footer-slab footer-slab-1"></div>
      <div class="footer-slab footer-slab-2"></div>

      <!-- Red car decoration (right side) -->
      <div class="footer-car-wrap">
        <img
          src="/images/transparent/red_sedan.png"
          alt="Red Sedan myfeva"
          class="footer-car-img"
        />
      </div>

      <!-- Main grid -->
      <div class="footer-grid container">

        <!-- Col 1: Logo + About + Socials -->
        <div class="fg-col fg-about">
          <!-- myfeva Logo text -->
          <div class="footer-logo">
            <img src="/images/myfeva-logo.png" alt="myfeva" class="footer-brand-image" />
          </div>
          <p class="fg-about-text">
            A maior feira digital automóvel de Moçambique. Viaturas certificadas, documentação garantida e entrega com rastreamento passo a passo.
          </p>
          <div class="fg-socials">
            <!-- Facebook -->
            <a href="#" class="fg-social" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <!-- X/Twitter -->
            <a href="#" class="fg-social" aria-label="X">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
                <path d="M4 4l11.733 16h4.267l-11.733-16z"/>
                <path d="M4 20l6.768-6.768m2.46-2.46l6.772-6.772"/>
              </svg>
            </a>
            <!-- Pinterest -->
            <a href="#" class="fg-social" aria-label="Pinterest">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.853 0 1.267.64 1.267 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.806 1.476 1.806 1.771 0 3.132-1.867 3.132-4.563 0-2.387-1.716-4.057-4.164-4.057-2.834 0-4.498 2.126-4.498 4.322 0 .856.33 1.773.741 2.274a.3.3 0 0 1 .069.286c-.076.314-.244.995-.277 1.134-.044.183-.145.222-.334.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.445 2.962.445 5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
              </svg>
            </a>
            <!-- Instagram -->
            <a href="#" class="fg-social" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
              </svg>
            </a>
          </div>
        </div>

        <!-- Col 2: Info Links -->
        <div class="fg-col">
          <h4 class="fg-col-title">Informação Geral</h4>
          <ul class="fg-link-list">
            <li><RouterLink to="/cars">Catálogo de Viaturas</RouterLink></li>
            <li><RouterLink to="/">Como Funciona</RouterLink></li>
            <li><RouterLink to="/">Viaturas Certificadas</RouterLink></li>
            <li><RouterLink to="/">Rastreamento de Entrega</RouterLink></li>
            <li><RouterLink to="/">Financiamento</RouterLink></li>
            <li><RouterLink to="/">Seguro Automóvel</RouterLink></li>
          </ul>
        </div>

        <!-- Col 3: Contact -->
        <div class="fg-col">
          <h4 class="fg-col-title">Contacto</h4>
          <div class="fg-contact-list">
            <div class="fg-contact-row">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" class="fc-icon">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.47 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <a :href="'tel:' + settingsStore.settings.phonePrimary.replace(/\s+/g, '')">{{ settingsStore.settings.phonePrimary }}</a>
            </div>
            <div class="fg-contact-row">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" class="fc-icon">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{{ settingsStore.settings.addressLine1 }}, {{ settingsStore.settings.addressLine2 }}</span>
            </div>
            <div class="fg-contact-row">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" class="fc-icon">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
              </svg>
              <a :href="'mailto:' + settingsStore.settings.emailPrimary">{{ settingsStore.settings.emailPrimary }}</a>
            </div>
          </div>
        </div>

      </div><!-- /footer-grid -->

      <!-- Copyright bar -->
      <div class="footer-copyright">
        <span>Copyright © {{ year }} myfeva. Todos os Direitos Reservados.</span>
      </div>

    </div><!-- /footer-body -->
  </footer>
</template>

<style scoped>
/* ─── Root ─────────────────────────────────────────────────── */
.footer-root {
  width: 100%;
  overflow: hidden;
}

/* ═══════════════════════════════════════════════════════════
   NEWSLETTER BAND
   ═══════════════════════════════════════════════════════════ */
.newsletter-band {
  background: #fff;
  display: flex;
  align-items: center;
  min-height: 140px;
  position: relative;
  padding: 32px 80px 32px 0;
  overflow: hidden;
  border-top: 1px solid #e2eaf5;
}

/* Camaro image — overhangs from left */
.nl-car-wrap {
  flex-shrink: 0;
  width: 320px;
  position: relative;
  margin-left: -20px;
  margin-right: 24px;
  align-self: flex-end;
}
.nl-car-img {
  width: 100%;
  display: block;
  mix-blend-mode: multiply;
  filter: drop-shadow(0 8px 24px rgba(0,0,0,0.12));
}

/* Content */
.nl-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
}
.nl-title {
  font-family: 'Outfit', sans-serif;
  font-size: 1.6rem;
  font-weight: 800;
  color: #10213e;
  margin: 0;
}
.nl-desc {
  font-size: 0.88rem;
  color: #888;
  margin: 0 0 8px;
  max-width: 440px;
}
.nl-form {
  display: flex;
  gap: 0;
  width: 100%;
  max-width: 500px;
}
.nl-input {
  flex: 1;
  height: 46px;
  border: 1px solid #d7e2f0;
  border-right: none;
  border-radius: 6px 0 0 6px;
  padding: 0 16px;
  font-size: 0.9rem;
  outline: none;
  color: #444;
  background: #fafafa;
}
.nl-input::placeholder { color: #bbb; }
.nl-input:focus { border-color: #f5820b; background: #fff; }
.nl-btn {
  height: 46px;
  padding: 0 26px;
  background: #f5820b;
  color: #fff;
  border: none;
  border-radius: 0 6px 6px 0;
  font-weight: 700;
  font-size: 0.92rem;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}
.nl-btn:hover { background: #d96b00; }
.nl-btn:disabled { opacity: 0.7; cursor: not-allowed; display: inline-flex; align-items: center; gap: 8px; }
.nl-spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: nl-spin 0.7s linear infinite; display: inline-block; }
@keyframes nl-spin { to { transform: rotate(360deg); } }

/* ═══════════════════════════════════════════════════════════
   DARK FOOTER BODY
   ═══════════════════════════════════════════════════════════ */
.footer-body {
  background: #071329;
  position: relative;
  overflow: hidden;
  padding: 56px 0 0;
}

/* Orange slabs (left side, diagonal) */
.footer-slab {
  position: absolute;
  left: 0;
  width: 80px;
  background: #f5820b;
  border-radius: 0 4px 4px 0;
  transform: skewY(-12deg);
  transform-origin: top left;
}
.footer-slab-1 {
  top: -20px;
  height: 180px;
  opacity: 1;
}
.footer-slab-2 {
  top: 40px;
  left: 20px;
  width: 50px;
  height: 120px;
  opacity: 0.55;
}

/* Red car decoration (right side) */
.footer-car-wrap {
  position: absolute;
  right: -40px;
  bottom: 36px;
  width: 340px;
  pointer-events: none;
  z-index: 0;
}
.footer-car-img {
  width: 100%;
  display: block;
  mix-blend-mode: luminosity;
  opacity: 0.6;
  filter: drop-shadow(0 12px 32px rgba(0,0,0,0.5));
}

/* Grid */
.footer-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1.6fr 1fr 1.1fr;
  gap: 48px;
  padding-bottom: 48px;
}
@media (max-width: 860px) {
  .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
}
@media (max-width: 560px) {
  .footer-grid { grid-template-columns: 1fr; gap: 24px; }
  .footer-car-wrap { display: none; }
}

/* Col shared */
.fg-col { display: flex; flex-direction: column; gap: 16px; }

/* Logo */
.footer-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.footer-brand-image { width: 180px; height: 80px; object-fit: contain; object-position: left center; }
.logo-icon { font-size: 1.3rem; }
.logo-text {
  font-family: 'Outfit', sans-serif;
  font-size: 1.4rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.02em;
}
.logo-accent { color: #f5820b; }

.fg-about-text {
  font-size: 0.83rem;
  color: rgba(255,255,255,0.55);
  line-height: 1.75;
  margin: 0;
}

/* Social icons */
.fg-socials {
  display: flex;
  gap: 10px;
}
.fg-social {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255,255,255,0.65);
  text-decoration: none;
  transition: all 0.2s;
}
.fg-social:hover {
  background: #f5820b;
  border-color: #f5820b;
  color: #fff;
}

/* Column title */
.fg-col-title {
  font-family: 'Outfit', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

/* Link list */
.fg-link-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fg-link-list li::before {
  content: '◆';
  font-size: 0.45rem;
  color: #f5820b;
  margin-right: 8px;
  vertical-align: middle;
}
.fg-link-list a {
  color: rgba(255,255,255,0.58);
  text-decoration: none;
  font-size: 0.85rem;
  transition: color 0.18s;
}
.fg-link-list a:hover { color: #f5820b; }

/* Contact */
.fg-contact-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.fg-contact-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.84rem;
  color: rgba(255,255,255,0.58);
}
.fc-icon {
  color: #f5820b;
  flex-shrink: 0;
  margin-top: 1px;
}
.fg-contact-row a {
  color: rgba(255,255,255,0.58);
  text-decoration: none;
  transition: color 0.18s;
}
.fg-contact-row a:hover { color: #f5820b; }

/* Copyright bar */
.footer-copyright {
  position: relative;
  z-index: 1;
  background: rgba(0,0,0,0.25);
  text-align: center;
  padding: 14px 24px;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.45);
  border-top: 1px solid rgba(255,255,255,0.06);
}

/* Responsive newsletter */
@media (max-width: 768px) {
  .newsletter-band {
    flex-direction: column;
    padding: 24px;
    gap: 20px;
  }
  .nl-car-wrap { width: 200px; margin: 0 auto; }
  .nl-form { flex-direction: column; }
  .nl-input { border-right: 1px solid #d7e2f0; border-radius: 6px; }
  .nl-btn { border-radius: 6px; }
}
</style>

