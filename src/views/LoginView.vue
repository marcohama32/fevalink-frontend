<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { Mail, Lock, Eye, EyeOff } from '@lucide/vue'

const router = useRouter()
const auth = useAuthStore()
const client = useClientStore()
const email = ref('')
const password = ref('')
const showPw = ref(false)
const loading = ref(false)
const error = ref('')

const login = async () => {
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'Preencha todos os campos.'
    return
  }
  loading.value = true
  try {
    const user = await auth.login(email.value, password.value)
    if (user?.role === 'admin') {
      router.push('/admin')
    } else {
      client.loadDashboard()
      router.push('/')
    }
  } catch (err) {
    error.value = err.message || 'Falha ao iniciar sessão.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="lp-left">
      <img src="/images/transparent/black_bmw.png" alt="myfeva" class="lp-car-img" />
      <div class="lp-left-overlay"></div>
      <div class="lp-brand">
        <span class="lp-logo-text">Feva<span class="lp-logo-accent">Link</span></span>
        <p class="lp-brand-tag">A maior feira digital automóvel de Moçambique</p>
      </div>
    </div>

    <div class="lp-right">
      <div class="lp-form-box">
        <h1 class="lp-title">Bem-vindo de volta</h1>
        <p class="lp-subtitle">Inicie sessão para aceder à sua conta.</p>

        <div v-if="error" class="lp-error">{{ error }}</div>

        <form @submit.prevent="login" class="lp-form" id="login-form">
          <div class="lp-field">
            <label for="lp-email">Email</label>
            <div class="lp-input-wrap">
              <Mail class="lp-field-icon" :size="17" />
              <input
                id="lp-email"
                v-model="email"
                type="email"
                placeholder="o.seu@email.com"
                required
                class="lp-input"
              />
            </div>
          </div>

          <div class="lp-field">
            <label for="lp-password">Palavra-passe</label>
            <div class="lp-input-wrap">
              <Lock class="lp-field-icon" :size="17" />
              <input
                id="lp-password"
                v-model="password"
                :type="showPw ? 'text' : 'password'"
                placeholder="••••••••"
                required
                class="lp-input"
              />
              <button type="button" class="lp-eye-btn" @click="showPw = !showPw" tabindex="-1">
                <Eye v-if="!showPw" :size="16" />
                <EyeOff v-else :size="16" />
              </button>
            </div>
            <div class="lp-forgot-row">
              <a href="#" class="lp-forgot">Esqueceu a palavra-passe?</a>
            </div>
          </div>

          <button type="submit" class="lp-submit-btn" :disabled="loading" id="login-submit-btn">
            <span v-if="loading" class="lp-spinner"></span>
            <span v-else>Iniciar Sessão</span>
          </button>
        </form>

        <div class="lp-divider"><span>ou continue com</span></div>

        <div class="lp-social-btns">
          <button class="lp-social-btn" id="login-google-btn">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Google
          </button>
          <button class="lp-social-btn" id="login-facebook-btn">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            Facebook
          </button>
        </div>

        <p class="lp-register-link">
          Não tem conta?
          <a href="#" id="login-register-link">Registe-se gratuitamente</a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
}
@media (max-width: 768px) { .login-page { grid-template-columns: 1fr; } }

/* Left panel */
.lp-left {
  position: relative;
  background: #10213e;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 48px;
  overflow: hidden;
}
@media (max-width: 768px) { .lp-left { display: none; } }
.lp-car-img {
  position: absolute;
  bottom: 80px;
  width: 110%;
  mix-blend-mode: luminosity;
  opacity: 0.5;
  filter: drop-shadow(0 20px 40px rgba(0,0,0,0.7));
}
.lp-left-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, #10213e 20%, transparent 70%);
}
.lp-brand {
  position: relative;
  z-index: 1;
  text-align: center;
}
.lp-logo-text {
  font-family: var(--font-heading);
  font-size: 2.2rem;
  font-weight: 900;
  color: #fff;
  letter-spacing: -0.02em;
}
.lp-logo-accent { color: var(--primary); }
.lp-brand-tag { font-size: 0.85rem; color: rgba(255,255,255,0.5); margin: 6px 0 0; }

/* Right panel */
.lp-right {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  padding: 40px 24px;
}
.lp-form-box { width: 100%; max-width: 420px; }
.lp-title { font-family: var(--font-heading); font-size: 1.8rem; font-weight: 900; color: #10213e; margin: 0 0 6px; }
.lp-subtitle { font-size: 0.88rem; color: #888; margin: 0 0 32px; }

.lp-error { background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; padding: 12px 16px; font-size: 0.85rem; color: #dc2626; margin-bottom: 20px; }

.lp-form { display: flex; flex-direction: column; gap: 20px; }
.lp-field { display: flex; flex-direction: column; gap: 6px; }
.lp-field label { font-size: 0.82rem; font-weight: 700; color: #555; }
.lp-input-wrap { position: relative; display: flex; align-items: center; }
.lp-field-icon { position: absolute; left: 14px; color: #aaa; pointer-events: none; }
.lp-input {
  width: 100%;
  height: 48px;
  border: 1px solid #d7e2f0;
  border-radius: 8px;
  padding: 0 42px 0 42px;
  font-size: 0.9rem;
  color: #333;
  outline: none;
  background: #fafafa;
  transition: border-color 0.2s;
}
.lp-input:focus { border-color: var(--primary); background: #fff; }
.lp-eye-btn { position: absolute; right: 14px; background: none; border: none; cursor: pointer; color: #aaa; padding: 0; display: flex; }
.lp-eye-btn:hover { color: #555; }
.lp-forgot-row { display: flex; justify-content: flex-end; margin-top: 4px; }
.lp-forgot { font-size: 0.8rem; color: var(--primary); text-decoration: none; }
.lp-forgot:hover { text-decoration: underline; }

.lp-submit-btn {
  height: 50px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  margin-top: 4px;
}
.lp-submit-btn:hover:not(:disabled) { background: #d96b00; }
.lp-submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.lp-spinner {
  width: 20px; height: 20px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.lp-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  font-size: 0.8rem;
  color: #ccc;
}
.lp-divider::before, .lp-divider::after { content: ''; flex: 1; height: 1px; background: #eee; }

.lp-social-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.lp-social-btn {
  height: 46px;
  border: 1px solid #d7e2f0;
  border-radius: 8px;
  background: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  color: #444;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lp-social-btn:hover { border-color: var(--primary); box-shadow: 0 2px 8px rgba(240,101,64,0.12); }

.lp-register-link { margin-top: 24px; text-align: center; font-size: 0.85rem; color: #888; }
.lp-register-link a { color: var(--primary); font-weight: 700; text-decoration: none; }
.lp-register-link a:hover { text-decoration: underline; }
</style>
