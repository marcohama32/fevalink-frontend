export const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || '2930970287288392'
export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '858933079985-elsthkiovhiqg79jvgpmi24mop9o2j0h.apps.googleusercontent.com'

let fbSdkPromise = null
function loadFacebookSdk() {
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

export async function requestFacebookAccessToken() {
  const FB = await loadFacebookSdk()
  return new Promise((resolve, reject) => {
    FB.login(
      (response) => {
        const token = response?.authResponse?.accessToken
        if (!token) {
          reject(new Error('Login com Facebook cancelado ou não autorizado.'))
          return
        }
        resolve(token)
      },
      { scope: 'public_profile,email' }
    )
  })
}

let googleSdkPromise = null
function loadGoogleSdk() {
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

export async function requestGoogleAccessToken() {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error('Login com Google ainda não está configurado (VITE_GOOGLE_CLIENT_ID em falta).')
  }
  const google = await loadGoogleSdk()
  return new Promise((resolve, reject) => {
    const clientToken = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: (resp) => {
        if (resp?.error || !resp?.access_token) {
          reject(new Error('Login com Google cancelado ou não autorizado.'))
          return
        }
        resolve(resp.access_token)
      },
      error_callback: () => {
        reject(new Error('Não foi possível abrir a janela de login do Google.'))
      }
    })
    clientToken.requestAccessToken()
  })
}
