<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { Mail, ShieldAlert, CheckCircle2, Send } from '@lucide/vue'

const auth = useAuthStore()

const code = ref('')
const loading = ref(false)
const resending = ref(false)
const feedback = ref('')
const error = ref('')

const verify = async () => {
  if (!code.value.trim()) return
  error.value = ''
  feedback.value = ''
  loading.value = true
  try {
    await auth.verifyOtp(auth.user.email, code.value)
    code.value = ''
    feedback.value = 'Email verificado com sucesso! Todas as operações estão desbloqueadas.'
  } catch (err) {
    error.value = err.message || 'Código OTP inválido ou expirado.'
  } finally {
    loading.value = false
  }
}

const resend = async () => {
  error.value = ''
  feedback.value = ''
  resending.value = true
  try {
    const res = await auth.resendOtp(auth.user.email, 'register')
    feedback.value = res.message || 'Email de verificação reenviado!'
  } catch (err) {
    error.value = err.message || 'Não foi possível reenviar o email de verificação.'
  } finally {
    resending.value = false
  }
}
</script>

<template>
  <div v-if="auth.isAuthenticated && !auth.isVerified" class="vb-wrap">
    <div class="container vb-inner">
      <div class="vb-info">
        <div class="vb-icon"><ShieldAlert :size="20" /></div>
        <div>
          <strong>Conta pendente de verificação</strong>
          <p>
            Pode navegar livremente, mas as operações estão bloqueadas até confirmar o email
            <strong>{{ auth.user?.email }}</strong>.
          </p>
        </div>
      </div>

      <form class="vb-actions" @submit.prevent="verify">
        <input
          v-model="code"
          type="text"
          maxlength="6"
          placeholder="Código OTP"
          class="vb-input"
          required
        />
        <button type="submit" class="btn btn-primary vb-btn" :disabled="loading">
          <CheckCircle2 :size="15" /> {{ loading ? 'A validar...' : 'Verificar' }}
        </button>
        <button type="button" class="vb-resend" :disabled="resending" @click="resend">
          <Send :size="14" /> {{ resending ? 'A reenviar...' : 'Reenviar email de verificação' }}
        </button>
      </form>
    </div>

    <div v-if="error || feedback" class="container vb-msg-row">
      <span v-if="error" class="vb-err">{{ error }}</span>
      <span v-if="feedback" class="vb-ok"><Mail :size="14" /> {{ feedback }}</span>
    </div>
  </div>
</template>

<style scoped>
.vb-wrap {
  background: #fffbeb;
  border-bottom: 1px solid #f5d8a7;
  padding: 12px 0;
}
.vb-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.vb-info {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #78350f;
}
.vb-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #fef3c7;
  color: #b45309;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.vb-info strong { display: block; font-size: 0.92rem; }
.vb-info p { margin: 2px 0 0; font-size: 0.82rem; color: #92400e; }

.vb-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.vb-input {
  width: 120px;
  padding: 8px 10px;
  border: 1px solid #e5b96b;
  border-radius: 8px;
  background: #fff;
  font-weight: 700;
  letter-spacing: 3px;
  text-align: center;
}
.vb-btn { padding: 8px 14px; font-size: 0.84rem; }
.vb-resend {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  border: 1px solid #e5b96b;
  color: #92400e;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}
.vb-resend:hover { background: #fef3c7; }
.vb-msg-row { margin-top: 8px; font-size: 0.84rem; font-weight: 600; }
.vb-err { color: #b91c1c; }
.vb-ok { color: #065f46; display: inline-flex; align-items: center; gap: 6px; }
</style>
