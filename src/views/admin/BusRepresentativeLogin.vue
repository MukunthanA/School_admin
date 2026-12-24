<template>
  <div class="login-container">
    <div class="login-card">
      <div class="card-header">
        <div class="icon-wrapper">
          <i class="fas fa-bus"></i>
        </div>
        <h2>Driver Login</h2>
        <p class="subtitle">Sign in to open the Bus QR Scanner</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>
            <i class="fas fa-phone-alt"></i> Mobile Number
          </label>
          <div class="input-wrapper">
            <i class="fas fa-phone-alt input-icon"></i>
            <input
              v-model="phone"
              type="tel"
              inputmode="tel"
              placeholder="Enter registered mobile number"
              required
              autocomplete="tel"
            />
          </div>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-lock"></i> Password
          </label>
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter driver password"
              required
              autocomplete="current-password"
            />
            <button
              type="button"
              class="toggle-password"
              @click="showPassword = !showPassword"
              tabindex="-1"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          <span>{{ loading ? 'Signing In...' : 'Sign In & Open QR Scanner' }}</span>
          <i :class="loading ? 'fas fa-spinner fa-spin' : 'fas fa-qrcode'"></i>
        </button>

        <p v-if="error" class="error">
          <i class="fas fa-exclamation-circle"></i> {{ error }}
        </p>
      </form>

      <div class="card-footer">
        <router-link to="/login" class="switch-login-link">
          <i class="fas fa-user-shield"></i> Go to Admin Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BASE_API from '@/config/api'

const router = useRouter()

const phone = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

function hasStoredDriverSession() {
  if (localStorage.getItem('driverLoggedIn') !== 'true') {
    return false
  }
  try {
    const parsed = JSON.parse(localStorage.getItem('driverSession') || 'null')
    return Boolean(parsed && parsed.id)
  } catch {
    return false
  }
}

const handleLogin = async () => {
  error.value = ''
  const trimmedPhone = phone.value.trim()
  if (!trimmedPhone || !password.value) {
    error.value = 'Mobile number and password are required.'
    return
  }

  loading.value = true

  try {
    const response = await fetch(`${BASE_API}/transport/driver_login.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: trimmedPhone,
        password: password.value
      })
    })

    const res = await response.json()

    if (res.success && res.driver) {
      localStorage.setItem('driverLoggedIn', 'true')
      localStorage.setItem('driverSession', JSON.stringify(res.driver))
      if (res.token) {
        localStorage.setItem('driver_token', res.token)
      }
      // Clear any previous bus selection so the driver scans the bus QR for this shift
      localStorage.removeItem('busRepLoggedIn')
      localStorage.removeItem('busRepSession')
      localStorage.removeItem('bus_token')

      router.replace('/bus-qr-scanner')
    } else {
      error.value = res.message || 'Invalid mobile number or password.'
    }
  } catch (err) {
    console.error('Driver login error:', err)
    error.value = 'Server error. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Stay logged in until the driver explicitly taps Logout
  if (hasStoredDriverSession()) {
    router.replace('/bus-qr-scanner')
  }
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');

.login-container {
  font-family: 'Inter', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: radial-gradient(ellipse at 50% 0%, #eef5fa 0%, #d9e2ec 100%);
  padding: 1.5rem;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 2rem 2rem 1.8rem;
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  box-shadow:
    0 20px 60px -12px rgba(0, 20, 40, 0.3),
    0 8px 24px -6px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.card-header {
  text-align: center;
  margin-bottom: 1.8rem;
}

.icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  background: linear-gradient(135deg, #2563eb, #1e40af);
  border-radius: 20px;
  box-shadow: 0 12px 28px -8px rgba(37, 99, 235, 0.45);
  margin-bottom: 1rem;
}

.icon-wrapper i {
  font-size: 32px;
  color: white;
}

.card-header h2 {
  font-size: 1.55rem;
  font-weight: 700;
  color: #0b1e2e;
  margin-bottom: 0.2rem;
}

.card-header .subtitle {
  font-size: 0.9rem;
  font-weight: 500;
  color: #4a657f;
}

.form-group {
  margin-bottom: 1.2rem;
}

.form-group label {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.45rem;
}

.form-group label i {
  color: #2563eb;
  margin-right: 4px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  color: #64748b;
  font-size: 0.95rem;
}

.input-wrapper input {
  width: 100%;
  padding: 0.85rem 2.6rem 0.85rem 2.6rem;
  border-radius: 14px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.92rem;
  color: #0f172a;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input-wrapper input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.toggle-password {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
}

.login-btn {
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.9rem 1.2rem;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 10px 20px -8px rgba(37, 99, 235, 0.5);
  transition: transform 0.15s ease, opacity 0.2s;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.login-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.error {
  margin-top: 1rem;
  padding: 0.7rem 0.9rem;
  border-radius: 12px;
  background: #fee2e2;
  color: #b91c1c;
  font-size: 0.84rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-footer {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
  text-align: center;
}

.switch-login-link {
  color: #2563eb;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.switch-login-link:hover {
  text-decoration: underline;
}
</style>
