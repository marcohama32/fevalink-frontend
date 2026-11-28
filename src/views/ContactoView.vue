<script setup>
import { ref } from 'vue'
import { apiFetch } from '../services/api'
import { useSettingsStore } from '../stores/settings'
import { Phone, MapPin, Mail, Clock, Send, MessageCircle } from '@lucide/vue'

const settingsStore = useSettingsStore()
const form = ref({ name: '', email: '', phone: '', subject: '', message: '' })
const sent = ref(false)
const sending = ref(false)
const sendError = ref('')

const submit = async () => {
  sendError.value = ''
  sending.value = true
  try {
    await apiFetch('/contact', {
      method: 'POST',
      body: JSON.stringify(form.value)
    })
    sent.value = true
    form.value = { name: '', email: '', phone: '', subject: '', message: '' }
  } catch (err) {
    sendError.value = err.message || 'Erro ao enviar mensagem. Tente novamente.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="contacto-page">

    <!-- Hero -->
    <div class="ct-hero">
      <div class="container ct-hero-content">
        <span class="ct-eyebrow">Fale Connosco</span>
        <h1 class="ct-hero-title">Estamos aqui para ajudar</h1>
        <p class="ct-hero-sub">A nossa equipa responde em menos de 2 horas em dias úteis.</p>
      </div>
    </div>

    <div class="container ct-main">

      <div class="ct-grid">

        <!-- Contact Info -->
        <div class="ct-info-col">
          <h2 class="ct-info-title">Informações de Contacto</h2>

          <div class="ct-info-cards">
            <div class="ct-info-card">
              <div class="ct-info-icon-box"><Phone class="ct-info-icon" /></div>
              <div>
                <h4>Telefone &amp; WhatsApp</h4>
                <a :href="'tel:' + settingsStore.settings.phonePrimary.replace(/\s+/g, '')">{{ settingsStore.settings.phonePrimary }}</a>
                <a v-if="settingsStore.settings.phoneSecondary" :href="'tel:' + settingsStore.settings.phoneSecondary.replace(/\s+/g, '')">{{ settingsStore.settings.phoneSecondary }}</a>
                <a
                  v-if="settingsStore.settings.whatsappNumber"
                  :href="settingsStore.whatsappUrl"
                  target="_blank"
                  rel="noopener"
                  style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;background:#f0fdf4;color:#16a34a;border:1px solid #bbf7d0;padding:5px 10px;border-radius:8px;font-weight:700;font-size:0.82rem;"
                >
                  <MessageCircle :size="14" /> Conversar no WhatsApp
                </a>
              </div>
            </div>

            <div class="ct-info-card">
              <div class="ct-info-icon-box"><Mail class="ct-info-icon" /></div>
              <div>
                <h4>Email</h4>
                <a :href="'mailto:' + settingsStore.settings.emailPrimary">{{ settingsStore.settings.emailPrimary }}</a>
                <a v-if="settingsStore.settings.emailSupport" :href="'mailto:' + settingsStore.settings.emailSupport">{{ settingsStore.settings.emailSupport }}</a>
              </div>
            </div>

            <div class="ct-info-card">
              <div class="ct-info-icon-box"><MapPin class="ct-info-icon" /></div>
              <div>
                <h4>Morada</h4>
                <span>{{ settingsStore.settings.addressLine1 }}</span>
                <span>{{ settingsStore.settings.addressLine2 }}</span>
              </div>
            </div>

            <div class="ct-info-card">
              <div class="ct-info-icon-box"><Clock class="ct-info-icon" /></div>
              <div>
                <h4>Horário</h4>
                <span>{{ settingsStore.settings.hoursWeekdays }}</span>
                <span v-if="settingsStore.settings.hoursSaturday">{{ settingsStore.settings.hoursSaturday }}</span>
              </div>
            </div>
          </div>

          <!-- Map placeholder -->
          <div v-if="settingsStore.settings.mapEmbedUrl" class="ct-map-box">
            <iframe
              :src="settingsStore.settings.mapEmbedUrl"
              width="100%"
              height="220"
              style="border:0; border-radius:12px;"
              allowfullscreen
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="Localização myfeva"
            ></iframe>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="ct-form-col">
          <div v-if="sent" class="ct-success-msg">
            <span class="ct-success-icon">✓</span>
            <h3>Mensagem enviada!</h3>
            <p>Entraremos em contacto em breve.</p>
            <button class="ct-reset-btn" @click="sent = false">Enviar outra mensagem</button>
          </div>
          <form v-else @submit.prevent="submit" class="ct-form" id="contact-form">
            <h2 class="ct-form-title">Envie-nos uma mensagem</h2>
            <p v-if="sendError" style="color: #dc2626; font-size: 0.9rem; margin-bottom: 12px;">{{ sendError }}</p>

            <div class="ct-form-row">
              <div class="ct-form-group">
                <label for="ct-name">Nome Completo *</label>
                <input id="ct-name" v-model="form.name" type="text" required placeholder="O seu nome" class="ct-input" />
              </div>
              <div class="ct-form-group">
                <label for="ct-email">Email *</label>
                <input id="ct-email" v-model="form.email" type="email" required placeholder="seu@email.com" class="ct-input" />
              </div>
            </div>

            <div class="ct-form-row">
              <div class="ct-form-group">
                <label for="ct-phone">Telefone</label>
                <input id="ct-phone" v-model="form.phone" type="tel" placeholder="+258 84 000 0000" class="ct-input" />
              </div>
              <div class="ct-form-group">
                <label for="ct-subject">Assunto *</label>
                <select id="ct-subject" v-model="form.subject" required class="ct-input">
                  <option value="">Seleccione um assunto</option>
                  <option>Dúvida sobre viatura</option>
                  <option>Processo de compra</option>
                  <option>Reclamação</option>
                  <option>Parceria / Parque</option>
                  <option>Outro</option>
                </select>
              </div>
            </div>

            <div class="ct-form-group">
              <label for="ct-msg">Mensagem *</label>
              <textarea id="ct-msg" v-model="form.message" required rows="5" placeholder="Descreva a sua questão..." class="ct-input ct-textarea"></textarea>
            </div>

            <button type="submit" class="ct-submit-btn" id="contact-submit-btn">
              <Send :size="16" />
              Enviar Mensagem
            </button>
          </form>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.contacto-page { background: #fff; }
.ct-hero { height: 220px; background: linear-gradient(135deg, #d8e8ff 0%, #edf5ff 60%, #f5f9ff 100%); display: flex; align-items: center; }
.ct-eyebrow { display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--primary); font-weight: 700; margin-bottom: 8px; }
.ct-hero-title { font-family: var(--font-heading); font-size: 2.4rem; font-weight: 900; color: #10213e; margin: 0 0 8px; }
.ct-hero-sub { font-size: 1rem; color: #666; margin: 0; }

.ct-main { padding: 64px 24px 80px; }
.ct-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 60px; }
@media (max-width: 860px) { .ct-grid { grid-template-columns: 1fr; gap: 40px; } }

/* Info column */
.ct-info-title { font-family: var(--font-heading); font-size: 1.3rem; font-weight: 800; color: #10213e; margin: 0 0 28px; }
.ct-info-cards { display: flex; flex-direction: column; gap: 16px; margin-bottom: 28px; }
.ct-info-card { display: flex; align-items: flex-start; gap: 16px; padding: 18px; background: #fafafa; border-radius: 12px; border: 1px solid #e2eaf5; }
.ct-info-icon-box { width: 42px; height: 42px; border-radius: 10px; background: #f5f9ff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ct-info-icon { color: var(--primary); width: 20px; height: 20px; }
.ct-info-card h4 { font-family: var(--font-heading); font-size: 0.88rem; font-weight: 800; color: #10213e; margin: 0 0 4px; }
.ct-info-card a, .ct-info-card span { display: block; font-size: 0.84rem; color: #777; text-decoration: none; line-height: 1.55; }
.ct-info-card a:hover { color: var(--primary); }
.ct-map-box { border-radius: 12px; overflow: hidden; border: 1px solid #e2eaf5; }

/* Form column */
.ct-form-title { font-family: var(--font-heading); font-size: 1.3rem; font-weight: 800; color: #10213e; margin: 0 0 28px; }
.ct-form { display: flex; flex-direction: column; gap: 20px; }
.ct-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 560px) { .ct-form-row { grid-template-columns: 1fr; } }
.ct-form-group { display: flex; flex-direction: column; gap: 6px; }
.ct-form-group label { font-size: 0.82rem; font-weight: 700; color: #555; }
.ct-input { height: 46px; border: 1px solid #d7e2f0; border-radius: 8px; padding: 0 14px; font-size: 0.88rem; color: #333; outline: none; background: #fafafa; transition: border-color 0.2s; }
.ct-input:focus { border-color: var(--primary); background: #fff; }
.ct-textarea { height: auto; padding: 12px 14px; resize: vertical; }
.ct-submit-btn { display: flex; align-items: center; justify-content: center; gap: 8px; background: var(--primary); color: #fff; border: none; border-radius: 8px; padding: 14px 28px; font-weight: 800; font-size: 0.95rem; cursor: pointer; transition: background 0.2s; }
.ct-submit-btn:hover { background: #d96b00; }

/* Success */
.ct-success-msg { text-align: center; padding: 60px 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.ct-success-icon { width: 64px; height: 64px; border-radius: 50%; background: #e8f5e9; color: #43a047; font-size: 1.8rem; display: flex; align-items: center; justify-content: center; }
.ct-success-msg h3 { font-family: var(--font-heading); font-size: 1.3rem; font-weight: 800; color: #10213e; margin: 0; }
.ct-success-msg p { font-size: 0.88rem; color: #777; margin: 0; }
.ct-reset-btn { background: transparent; border: 1px solid var(--primary); color: var(--primary); border-radius: 8px; padding: 10px 20px; font-weight: 700; cursor: pointer; margin-top: 8px; }
</style>
