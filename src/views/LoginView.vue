<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useClientStore } from '../stores/client'
import { Mail, Lock, Eye, EyeOff } from '@lucide/vue'

const router = useRouter()
const auth = useAuthStore()
const client = useClientStore()
const name = ref('')
const email = ref('')
const password = ref('')
const otpCode = ref('')
const newPw = ref('')
const showPw = ref(false)
const loading = ref(false)
const error = ref('')
const info = ref('')
const mode = ref('login') // 'login' | 'register' | 'verify-otp' | 'forgot' | 'reset'
const fbLoading = ref(false)
const googleLoading = ref(false)
const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || '2930970287288392'
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '858933079985-elsthkiovhiqg79jvgpmi24mop9o2j0h.apps.googleusercontent.com'

let googleSdkPromise = null
const loadGoogleSdk = () => {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google)
  if (googleSdkPromise) return googleSdkPromise

  googleSdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.id = 'google-gsi-sdk'
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.google?.accounts?.oauth2) resolve(window.google)
      else reject(new Error('SDK do Google não inicializou corretamente.'))
    }
    script.onerror = () => {
      googleSdkPromise = null
      reject(new Error('Não foi possível carregar o SDK do Google. Verifique a sua ligação.'))
    }
    document.head.appendChild(script)
  })

  return googleSdkPromise
}

const handleGoogleLogin = async () => {
  error.value = ''
  info.value = ''
  if (!GOOGLE_CLIENT_ID) {
    error.value = 'Login com Google ainda não está configurado (VITE_GOOGLE_CLIENT_ID em falta).'
    return
  }
  googleLoading.value = true
  try {
    const google = await loadGoogleSdk()
    const clientToken = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: (resp) => {
        if (resp?.error || !resp?.access_token) {
          googleLoading.value = false
          error.value = 'Login com Google cancelado ou não autorizado.'
          return
        }
        auth
          .loginWithGoogle({ accessToken: resp.access_token })
          .then((user) => finishAuth(user))
          .catch((err) => {
            error.value = err.message || 'Falha ao autenticar com o Google.'
          })
          .finally(() => {
            googleLoading.value = false
          })
      },
      error_callback: () => {
        googleLoading.value = false
        error.value = 'Não foi possível abrir a janela de login do Google.'
      }
    })
    clientToken.requestAccessToken()
  } catch (err) {
    googleLoading.value = false
    error.value = err.message || 'Erro ao iniciar login com o Google.'
  }
}

let fbSdkPromise = null
const loadFacebookSdk = () => {
  if (window.FB) return Promise.resolve(window.FB)
  if (fbSdkPromise) return fbSdkPromise

  fbSdkPromise = new Promise((resolve, reject) => {
    window.fbAsyncInit = () => {
      window.FB.init({
        appId: FACEBOOK_APP_ID,
        cookie: true,
        xfbml: false,
        version: 'v21.0'
      })
      resolve(window.FB)
    }

    const script = document.createElement('script')
    script.id = 'facebook-jssdk'
    script.src = 'https://connect.facebook.net/pt_PT/sdk.js'
    script.async = true
    script.defer = true
    script.onerror = () => {
      fbSdkPromise = null
      reject(new Error('Não foi possível carregar o SDK do Facebook. Verifique a sua ligação ou bloqueador de anúncios.'))
    }
    document.head.appendChild(script)
  })

  return fbSdkPromise
}

const handleFacebookLogin = async () => {
  error.value = ''
  info.value = ''
  fbLoading.value = true
  try {
    const FB = await loadFacebookSdk()
    FB.login(
      (response) => {
        if (!response?.authResponse?.accessToken) {
          fbLoading.value = false
          error.value = 'Login com Facebook cancelado ou não autorizado.'
          return
        }
        auth
          .loginWithFacebook(response.authResponse.accessToken)
          .then((user) => finishAuth(user))
          .catch((err) => {
            error.value = err.message || 'Falha ao autenticar com o Facebook.'
          })
          .finally(() => {
            fbLoading.value = false
          })
      },
      { scope: 'public_profile,email' }
    )
  } catch (err) {
    fbLoading.value = false
    error.value = err.message || 'Erro ao iniciar login com o Facebook.'
  }
}

const finishAuth = (user) => {
  if (user?.role === 'admin') {
    router.push('/admin')
  } else {
    client.loadDashboard()
    router.push('/')
  }
}

const handleResend = async () => {
  error.value = ''
  info.value = ''
  try {
    const res = await auth.resendOtp(email.value, mode.value === 'reset' ? 'reset_password' : 'register')
    info.value = res.message || 'Novo código OTP enviado.'
  } catch (err) {
    error.value = err.message || 'Erro ao reenviar OTP.'
  }
}

const login = async () => {
  error.value = ''
  info.value = ''
  loading.value = true
  try {
    if (mode.value === 'login') {
      if (!email.value || !password.value) throw new Error('Preencha todos os campos.')
      const user = await auth.login(email.value, password.value)
      finishAuth(user)
    } else if (mode.value === 'register') {
      if (!name.value.trim() || !email.value || !password.value) throw new Error('Preencha todos os campos.')
      const res = await auth.register(name.value, email.value, password.value)
      finishAuth(res.user)
    } else if (mode.value === 'verify-otp') {
      const user = await auth.verifyOtp(email.value, otpCode.value)
      finishAuth(user)
    } else if (mode.value === 'forgot') {
      const res = await auth.forgotPassword(email.value)
      info.value = res.message || 'Código OTP enviado.'
      mode.value = 'reset'
    } else if (mode.value === 'reset') {
      const res = await auth.resetPassword(email.value, otpCode.value, newPw.value)
      info.value = res.message || 'Palavra-passe atualizada!'
      otpCode.value = ''
      newPw.value = ''
      mode.value = 'login'
    }
  } catch (err) {
    if (err.data?.requiresOtp) {
      info.value = err.message
      mode.value = 'verify-otp'
    } else {
      error.value = err.message || 'Falha ao iniciar sessão.'
    }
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
        <h1 class="lp-title">
          <template v-if="mode === 'login'">Bem-vindo de volta</template>
          <template v-else-if="mode === 'register'">Criar conta</template>
          <template v-else-if="mode === 'verify-otp'">Verificar Email (OTP)</template>
          <template v-else>Recuperar palavra-passe</template>
        </h1>
        <p class="lp-subtitle">
          <template v-if="mode === 'login'">Inicie sessão para aceder à sua conta.</template>
          <template v-else-if="mode === 'register'">Registe-se e confirme com o código OTP enviado por email.</template>
          <template v-else-if="mode === 'verify-otp'">Introduza o código de 6 dígitos enviado para {{ email }}.</template>
          <template v-else-if="mode === 'forgot'">Indique o seu email para receber o código OTP.</template>
          <template v-else>Introduza o código OTP e a sua nova palavra-passe.</template>
        </p>

        <div v-if="error" class="lp-error">{{ error }}</div>
        <div v-if="info" style="background:#dbeafe;color:#1e40af;padding:10px 12px;border-radius:8px;font-size:0.88rem;margin-bottom:14px;">{{ info }}</div>

        <form @submit.prevent="login" class="lp-form" id="login-form">
          <div v-if="mode === 'register'" class="lp-field">
            <label for="lp-name">Nome Completo</label>
            <div class="lp-input-wrap">
              <input id="lp-name" v-model="name" type="text" placeholder="O seu nome completo" required class="lp-input" style="padding-left:14px;" />
            </div>
          </div>

          <div v-if="mode !== 'verify-otp'" class="lp-field">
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

          <div v-if="mode === 'login' || mode === 'register'" class="lp-field">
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
            <div v-if="mode === 'login'" class="lp-forgot-row">
              <a href="#" class="lp-forgot" @click.prevent="mode = 'forgot'; error=''; info=''">Esqueceu a palavra-passe?</a>
            </div>
          </div>

          <div v-if="mode === 'verify-otp' || mode === 'reset'" class="lp-field">
            <label for="lp-otp">Código OTP (6 dígitos)</label>
            <div class="lp-input-wrap">
              <input id="lp-otp" v-model="otpCode" type="text" maxlength="6" placeholder="000000" required class="lp-input" style="padding-left:14px;letter-spacing:4px;font-weight:700;" />
            </div>
            <div class="lp-forgot-row">
              <a href="#" class="lp-forgot" @click.prevent="handleResend">Reenviar código OTP</a>
            </div>
          </div>

          <div v-if="mode === 'reset'" class="lp-field">
            <label for="lp-newpw">Nova Palavra-passe</label>
            <div class="lp-input-wrap">
              <Lock class="lp-field-icon" :size="17" />
              <input id="lp-newpw" v-model="newPw" type="password" minlength="6" placeholder="Mínimo 6 caracteres" required class="lp-input" />
            </div>
          </div>

          <button type="submit" class="lp-submit-btn" :disabled="loading" id="login-submit-btn">
            <span v-if="loading" class="lp-spinner"></span>
            <span v-else-if="mode === 'login'">Iniciar Sessão</span>
            <span v-else-if="mode === 'register'">Criar Conta e Enviar OTP</span>
            <span v-else-if="mode === 'verify-otp'">Verificar Código OTP</span>
            <span v-else-if="mode === 'forgot'">Enviar Código OTP</span>
            <span v-else>Atualizar Palavra-passe</span>
          </button>
        </form>

        <div class="lp-divider"><span>ou continue com</span></div>

        <div class="lp-social-btns">
          <button
            type="button"
            class="lp-social-btn"
            id="login-google-btn"
            :disabled="googleLoading || fbLoading || loading"
            @click="handleGoogleLogin"
          >
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            {{ googleLoading ? 'A ligar...' : 'Google' }}
          </button>
          <button
            type="button"
            class="lp-social-btn"
            id="login-facebook-btn"
            :disabled="fbLoading || googleLoading || loading"
            @click="handleFacebookLogin"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            {{ fbLoading ? 'A ligar...' : 'Facebook' }}
          </button>
        </div>

        <p class="lp-register-link">
          <template v-if="mode === 'login'">
            Não tem conta?
            <a href="#" id="login-register-link" @click.prevent="mode = 'register'; error=''; info=''">Registe-se gratuitamente</a>
          </template>
          <template v-else>
            Já tem conta?
            <a href="#" @click.prevent="mode = 'login'; error=''; info=''">Voltar ao Login</a>
          </template>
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
