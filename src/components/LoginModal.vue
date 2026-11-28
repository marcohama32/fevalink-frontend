<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { requestFacebookAccessToken, requestGoogleAccessToken } from '../utils/socialAuth'
import { Mail, Lock, Eye, EyeOff, X } from '@lucide/vue'

const router = useRouter()
const ui = useUIStore()
const auth = useAuthStore()
const client = useClientStore()

const name     = ref('')
const email    = ref('')
const password = ref('')
const otpCode  = ref('')
const newPw    = ref('')
const showPw   = ref(false)
const loading  = ref(false)
const googleLoading = ref(false)
const fbLoading = ref(false)
const error    = ref('')
const info     = ref('')
const tab      = ref('login') // 'login' | 'register' | 'verify-otp' | 'forgot' | 'reset'

const close = () => {
  ui.closeLogin()
  error.value   = ''
  info.value    = ''
  loading.value = false
  otpCode.value = ''
  newPw.value   = ''
  if (tab.value !== 'login' && tab.value !== 'register') {
    tab.value = 'login'
  }
}

// Close on backdrop click
const onBackdrop = (e) => {
  if (e.target === e.currentTarget) close()
}

const finishAuth = (user) => {
  name.value = ''
  password.value = ''
  otpCode.value = ''
  close()
  if (user?.role === 'admin') {
    router.push('/admin')
  } else {
    client.loadDashboard()
  }
}

const handleResend = async () => {
  error.value = ''
  info.value = ''
  try {
    const purpose = tab.value === 'reset' ? 'reset_password' : 'register'
    const res = await auth.resendOtp(email.value, purpose)
    info.value = res.message || 'Novo código OTP enviado.'
  } catch (err) {
    error.value = err.message || 'Erro ao reenviar OTP.'
  }
}

const submit = async () => {
  error.value = ''
  info.value = ''
  loading.value = true
  try {
    if (tab.value === 'login') {
      if (!email.value || !password.value) throw new Error('Preencha todos os campos.')
      const user = await auth.login(email.value, password.value)
      finishAuth(user)
    } else if (tab.value === 'register') {
      if (!name.value.trim() || !email.value || !password.value) throw new Error('Preencha todos os campos.')
      const res = await auth.register(name.value, email.value, password.value)
      finishAuth(res.user)
    } else if (tab.value === 'verify-otp') {
      if (!otpCode.value.trim()) throw new Error('Introduza o código OTP de 6 dígitos.')
      const user = await auth.verifyOtp(email.value, otpCode.value)
      finishAuth(user)
    } else if (tab.value === 'forgot') {
      if (!email.value) throw new Error('Indique o seu email.')
      const res = await auth.forgotPassword(email.value)
      info.value = res.message || 'Código OTP enviado para recuperação.'
      tab.value = 'reset'
    } else if (tab.value === 'reset') {
      if (!otpCode.value.trim() || newPw.value.length < 6) {
        throw new Error('Introduza o código OTP e a nova palavra-passe (mín. 6 caracteres).')
      }
      const res = await auth.resetPassword(email.value, otpCode.value, newPw.value)
      info.value = res.message || 'Palavra-passe atualizada!'
      otpCode.value = ''
      newPw.value = ''
      tab.value = 'login'
    }
  } catch (err) {
    if (err.data?.requiresOtp) {
      info.value = err.message
      tab.value = 'verify-otp'
    } else {
      error.value = err.message || 'Erro ao autenticar.'
    }
  } finally {
    loading.value = false
  }
}

const handleGoogleLogin = async () => {
  error.value = ''
  info.value = ''
  googleLoading.value = true
  try {
    const accessToken = await requestGoogleAccessToken()
    const user = await auth.loginWithGoogle({ accessToken })
    finishAuth(user)
  } catch (err) {
    error.value = err.message || 'Falha ao autenticar com o Google.'
  } finally {
    googleLoading.value = false
  }
}

const handleFacebookLogin = async () => {
  error.value = ''
  info.value = ''
  fbLoading.value = true
  try {
    const accessToken = await requestFacebookAccessToken()
    const user = await auth.loginWithFacebook(accessToken)
    finishAuth(user)
  } catch (err) {
    error.value = err.message || 'Falha ao autenticar com o Facebook.'
  } finally {
    fbLoading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="ui.showLoginModal" class="lm-backdrop" @click="onBackdrop" role="dialog" aria-modal="true" aria-label="Iniciar Sessão">

        <Transition name="modal-slide" appear>
          <div class="lm-card">

            <!-- ── Decorative left panel ── -->
            <div class="lm-panel">
              <div class="lm-panel-glow"></div>
              <img src="/images/transparent/black_bmw.png" alt="" class="lm-panel-car" />
              <div class="lm-panel-text">
                <span class="lm-panel-logo">Feva<span class="lm-panel-accent">Link</span></span>
                <p class="lm-panel-tag">A maior feira digital automóvel de Moçambique</p>
              </div>
              <div class="lm-panel-dots">
                <span></span><span></span><span></span>
              </div>
            </div>

            <!-- ── Form side ── -->
            <div class="lm-form-side">

              <!-- Close -->
              <button class="lm-close" @click="close" aria-label="Fechar"><X :size="20" /></button>

              <!-- Tabs -->
              <div v-if="tab === 'login' || tab === 'register'" class="lm-tabs">
                <button class="lm-tab" :class="{ active: tab === 'login' }"    @click="tab = 'login'; error=''; info=''">Iniciar Sessão</button>
                <button class="lm-tab" :class="{ active: tab === 'register' }" @click="tab = 'register'; error=''; info=''">Criar Conta</button>
              </div>
              <div v-else class="lm-tabs">
                <button class="lm-tab active" type="button">
                  {{ tab === 'verify-otp' ? 'Confirmar Código OTP' : 'Recuperar Palavra-passe' }}
                </button>
                <button class="lm-tab" type="button" @click="tab = 'login'; error=''; info=''">Voltar ao Login</button>
              </div>

              <p class="lm-subtitle">
                <template v-if="tab === 'login'">Aceda ao seu painel de viaturas.</template>
                <template v-else-if="tab === 'register'">Junte-se a mais de 10.000 compradores.</template>
                <template v-else-if="tab === 'verify-otp'">Introduza o código de 6 dígitos enviado para {{ email }}.</template>
                <template v-else-if="tab === 'forgot'">Indique o seu email para receber o código OTP de recuperação.</template>
                <template v-else>Introduza o código OTP recebido e a sua nova palavra-passe.</template>
              </p>

              <div v-if="error" class="lm-error">{{ error }}</div>
              <div v-if="info" style="background:#dbeafe;color:#1e40af;padding:10px 12px;border-radius:8px;font-size:0.85rem;margin-bottom:12px;">{{ info }}</div>

              <form @submit.prevent="submit" class="lm-form">

                <div v-if="tab === 'register'" class="lm-field">
                  <label for="lm-name">Nome Completo</label>
                  <div class="lm-input-wrap">
                    <input id="lm-name" v-model="name" type="text" placeholder="O seu nome completo" class="lm-input" required />
                  </div>
                </div>

                <div v-if="tab !== 'verify-otp'" class="lm-field">
                  <label for="lm-email">Email</label>
                  <div class="lm-input-wrap">
                    <Mail class="lm-field-icon" :size="16" />
                    <input id="lm-email" v-model="email" type="email" autocomplete="email" placeholder="o.seu@email.com" class="lm-input lm-input-icon" required />
                  </div>
                </div>

                <div v-if="tab === 'login' || tab === 'register'" class="lm-field">
                  <div class="lm-label-row">
                    <label for="lm-pw">Palavra-passe</label>
                    <a v-if="tab === 'login'" href="#" class="lm-forgot" @click.prevent="tab = 'forgot'; error=''; info=''">Esqueceu?</a>
                  </div>
                  <div class="lm-input-wrap">
                    <Lock class="lm-field-icon" :size="16" />
                    <input
                      id="lm-pw"
                      v-model="password"
                      :type="showPw ? 'text' : 'password'"
                      :autocomplete="tab === 'register' ? 'new-password' : 'current-password'"
                      placeholder="••••••••"
                      class="lm-input lm-input-icon lm-input-pw"
                      required
                    />
                    <button type="button" class="lm-eye" @click="showPw = !showPw" tabindex="-1">
                      <Eye v-if="!showPw" :size="15" />
                      <EyeOff v-else :size="15" />
                    </button>
                  </div>
                </div>

                <div v-if="tab === 'verify-otp' || tab === 'reset'" class="lm-field">
                  <div class="lm-label-row">
                    <label for="lm-otp">Código OTP (6 dígitos)</label>
                    <a href="#" class="lm-forgot" @click.prevent="handleResend">Reenviar código</a>
                  </div>
                  <div class="lm-input-wrap">
                    <input id="lm-otp" v-model="otpCode" type="text" maxlength="6" placeholder="000000" class="lm-input" style="letter-spacing:4px;font-weight:700;" required />
                  </div>
                </div>

                <div v-if="tab === 'reset'" class="lm-field">
                  <label for="lm-new-pw">Nova Palavra-passe</label>
                  <div class="lm-input-wrap">
                    <Lock class="lm-field-icon" :size="16" />
                    <input id="lm-new-pw" v-model="newPw" type="password" minlength="6" placeholder="Mínimo 6 caracteres" class="lm-input lm-input-icon" required />
                  </div>
                </div>

                <button type="submit" class="lm-submit" :disabled="loading" id="login-modal-submit">
                  <span v-if="loading" class="lm-spinner"></span>
                  <span v-else-if="tab === 'login'">Iniciar Sessão</span>
                  <span v-else-if="tab === 'register'">Criar Conta e Enviar OTP</span>
                  <span v-else-if="tab === 'verify-otp'">Verificar Código OTP</span>
                  <span v-else-if="tab === 'forgot'">Enviar Código OTP</span>
                  <span v-else>Atualizar Palavra-passe</span>
                </button>
              </form>

              <!-- Divider -->
              <div class="lm-divider"><span>ou continue com</span></div>

              <!-- Social -->
              <div class="lm-socials">
                <button
                  type="button"
                  class="lm-social-btn"
                  id="login-modal-google"
                  :disabled="googleLoading || fbLoading || loading"
                  @click="handleGoogleLogin"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  {{ googleLoading ? 'A ligar...' : 'Google' }}
                </button>
                <button
                  type="button"
                  class="lm-social-btn"
                  id="login-modal-facebook"
                  :disabled="fbLoading || googleLoading || loading"
                  @click="handleFacebookLogin"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="#1877F2">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  {{ fbLoading ? 'A ligar...' : 'Facebook' }}
                </button>
              </div>

            </div><!-- /form-side -->
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ── Backdrop ────────────────────────────────────────────────── */
.lm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: rgba(10, 10, 20, 0.65);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* ── Card ───────────────────────────────────────────────────── */
.lm-card {
  width: 100%;
  max-width: 860px;
  min-height: 520px;
  border-radius: 22px;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  box-shadow:
    0 24px 80px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.08);
  position: relative;
}
@media (max-width: 640px) {
  .lm-card { grid-template-columns: 1fr; min-height: auto; }
}

/* ── Left decorative panel ──────────────────────────────────── */
.lm-panel {
  background: linear-gradient(160deg, #f5820b 0%, #c93e1e 55%, #1a0a04 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 36px;
}
@media (max-width: 640px) { .lm-panel { display: none; } }

.lm-panel-glow {
  position: absolute;
  top: -60px;
  right: -60px;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: rgba(255, 220, 180, 0.18);
  filter: blur(48px);
  pointer-events: none;
}

.lm-panel-car {
  position: absolute;
  bottom: 90px;
  left: -10%;
  width: 120%;
  mix-blend-mode: luminosity;
  opacity: 0.55;
  filter: drop-shadow(0 16px 32px rgba(0,0,0,0.6));
  pointer-events: none;
}

.lm-panel-text {
  position: relative;
  z-index: 1;
}
.lm-panel-logo {
  display: block;
  font-family: 'Outfit', sans-serif;
  font-size: 2rem;
  font-weight: 900;
  color: #fff;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
}
.lm-panel-accent { color: rgba(255,255,255,0.55); }
.lm-panel-tag {
  font-size: 0.82rem;
  color: rgba(255,255,255,0.6);
  line-height: 1.5;
  margin: 0;
  max-width: 200px;
}

.lm-panel-dots {
  display: flex;
  gap: 6px;
  margin-top: 20px;
  position: relative;
  z-index: 1;
}
.lm-panel-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255,255,255,0.35);
}
.lm-panel-dots span:first-child { background: #fff; width: 20px; border-radius: 3px; }

/* ── Form side ──────────────────────────────────────────────── */
.lm-form-side {
  background: #fff;
  padding: 44px 40px 36px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0;
}
@media (max-width: 480px) { .lm-form-side { padding: 32px 24px 28px; } }

/* Close button */
.lm-close {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #eee;
  background: #fff;
  color: #888;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.lm-close:hover { border-color: var(--primary); color: var(--primary); }

/* Tabs */
.lm-tabs {
  display: flex;
  gap: 0;
  border-bottom: 2px solid #e2eaf5;
  margin-bottom: 12px;
}
.lm-tab {
  background: none;
  border: none;
  padding: 10px 0;
  margin-right: 24px;
  font-family: 'Outfit', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  color: #bbb;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}
.lm-tab::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0; right: 0;
  height: 2px;
  border-radius: 2px;
  background: transparent;
  transition: background 0.2s;
}
.lm-tab.active { color: #10213e; }
.lm-tab.active::after { background: var(--primary); }

.lm-subtitle { font-size: 0.83rem; color: #aaa; margin: 0 0 20px; }

/* Error */
.lm-error {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.82rem;
  color: #dc2626;
  margin-bottom: 14px;
}

/* Form */
.lm-form { display: flex; flex-direction: column; gap: 14px; margin-bottom: 20px; }
.lm-field { display: flex; flex-direction: column; gap: 5px; }
.lm-field label { font-size: 0.78rem; font-weight: 700; color: #555; }
.lm-label-row { display: flex; justify-content: space-between; align-items: center; }
.lm-forgot { font-size: 0.75rem; color: var(--primary); text-decoration: none; }
.lm-forgot:hover { text-decoration: underline; }

.lm-input-wrap { position: relative; }
.lm-field-icon {
  position: absolute;
  left: 13px; top: 50%;
  transform: translateY(-50%);
  color: #ccc;
  pointer-events: none;
}
.lm-input {
  width: 100%;
  height: 44px;
  border: 1.5px solid #dce6f3;
  border-radius: 9px;
  padding: 0 14px;
  font-size: 0.88rem;
  color: #333;
  outline: none;
  background: #fafafa;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lm-input-icon { padding-left: 38px; }
.lm-input-pw  { padding-right: 40px; }
.lm-input:focus { border-color: var(--primary); background: #fff; box-shadow: 0 0 0 3px rgba(240,101,64,0.12); }
.lm-eye {
  position: absolute;
  right: 12px; top: 50%;
  transform: translateY(-50%);
  background: none; border: none;
  cursor: pointer; color: #aaa;
  display: flex; padding: 0;
}
.lm-eye:hover { color: #555; }

/* Submit */
.lm-submit {
  height: 48px;
  background: linear-gradient(135deg, #f5820b, #e04020);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-weight: 800;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s, transform 0.2s;
  box-shadow: 0 6px 20px rgba(240,101,64,0.32);
  margin-top: 2px;
}
.lm-submit:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.lm-submit:disabled { opacity: 0.7; cursor: not-allowed; }

.lm-spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: lm-spin 0.75s linear infinite;
}
@keyframes lm-spin { to { transform: rotate(360deg); } }

/* Divider */
.lm-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.75rem;
  color: #ccc;
  margin-bottom: 14px;
}
.lm-divider::before, .lm-divider::after { content: ''; flex: 1; height: 1px; background: #e2eaf5; }

/* Social */
.lm-socials { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lm-social-btn {
  height: 42px;
  border: 1.5px solid #dce6f3;
  border-radius: 9px;
  background: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  color: #444;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lm-social-btn:hover { border-color: var(--primary); box-shadow: 0 2px 8px rgba(240,101,64,0.1); }

/* ── Transition animations ──────────────────────────────────── */
/* Backdrop fade */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.28s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

/* Card slide + scale */
.modal-slide-enter-active { transition: all 0.38s cubic-bezier(0.34, 1.56, 0.64, 1); }
.modal-slide-leave-active  { transition: all 0.22s ease; }
.modal-slide-enter-from {
  opacity: 0;
  transform: translateY(-32px) scale(0.95);
}
.modal-slide-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.97);
}
</style>
