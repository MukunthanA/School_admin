<template>
  <div class="login-container">
    <div class="login-card">
      <div class="card-header">
        <div class="icon-wrapper">
          <i class="fas fa-bus"></i>
        </div>
        <h2>Bus Representative</h2>
        <p class="subtitle">Bus Student Attendance Portal</p>
      </div>

      <form @submit.prevent="handleLogin">
        <!-- Bus QR Scanner Section -->
        <div class="qr-section">
          <button
            type="button"
            class="qr-toggle-btn"
            :class="{ active: showScanner }"
            @click="toggleScanner"
          >
            <i :class="showScanner ? 'fas fa-times' : 'fas fa-qrcode'"></i>
            <span>{{ showScanner ? 'Close QR Scanner' : 'Scan Bus QR Code' }}</span>
          </button>

          <div v-if="showScanner" class="qr-reader-wrap">
            <div id="bus-qr-reader" class="qr-reader-box"></div>
            <p class="qr-hint">
              Point your camera at the QR sticker inside the bus to auto-fill the bus number.
            </p>
          </div>

          <p v-if="qrError" class="qr-error">
            <i class="fas fa-exclamation-circle"></i> {{ qrError }}
          </p>

          <div v-if="scannedBadge" class="qr-success-pill">
            <i class="fas fa-check-circle"></i>
            <span>{{ scannedBadge }}</span>
          </div>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-bus-alt"></i> Bus Number
          </label>
          <div class="input-wrapper">
            <i class="fas fa-bus-alt input-icon"></i>
            <input
              v-model="busNumber"
              type="text"
              placeholder="e.g., TN-01-AB-1234"
              required
              autocomplete="username"
            />
          </div>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-user"></i> Driver Name <span class="optional-tag">(optional)</span>
          </label>
          <div class="input-wrapper">
            <i class="fas fa-user input-icon"></i>
            <input
              v-model="driverName"
              type="text"
              placeholder="Enter today's driver name"
              autocomplete="name"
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
              ref="passwordInput"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter bus password"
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
          <span>{{ loading ? 'Signing In...' : 'Sign In' }}</span>
          <i :class="loading ? 'fas fa-spinner fa-spin' : 'fas fa-arrow-right'"></i>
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
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Html5Qrcode } from 'html5-qrcode'
import BASE_API from '@/config/api'

const route = useRoute()
const router = useRouter()

const busNumber = ref('')
const scannedBusId = ref(null)
const driverName = ref('')
const password = ref('')
const passwordInput = ref(null)
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

// QR Scanner state
const showScanner = ref(false)
const qrError = ref('')
const scannedBadge = ref('')
let qrScanner = null
let isScannerActive = false

function parseBusQrPayload(rawText) {
  const text = String(rawText || '').trim()
  if (!text) return null

  // 1. URL format: /bus-login?bus_id=12&bus_number=TN-01-AB-1234
  try {
    const url = new URL(text, window.location.origin)
    const qBusNum = url.searchParams.get('bus_number') || url.searchParams.get('busNumber')
    const qBusId = url.searchParams.get('bus_id') || url.searchParams.get('busId')
    if (qBusNum || qBusId) {
      return {
        busId: qBusId || null,
        busNumber: qBusNum ? qBusNum.trim() : ''
      }
    }
  } catch {
    // Not a URL — try JSON or plain text
  }

  // 2. JSON format: { type: 'bus', busId, busNumber }
  try {
    const parsed = JSON.parse(text)
    if (parsed && (parsed.busNumber || parsed.bus_number || parsed.busId || parsed.bus_id)) {
      return {
        busId: parsed.busId || parsed.bus_id || null,
        busNumber: String(parsed.busNumber || parsed.bus_number || '').trim()
      }
    }
  } catch {
    // Not JSON — fall back to plain text bus number
  }

  // 3. Plain text bus number
  if (text.length >= 2 && text.length <= 40) {
    return {
      busId: null,
      busNumber: text
    }
  }

  return null
}

async function stopScanner() {
  if (!qrScanner) {
    isScannerActive = false
    return
  }
  const instance = qrScanner
  qrScanner = null
  try {
    if (isScannerActive) {
      await instance.stop()
    }
    await instance.clear()
  } catch (err) {
    console.warn('Bus QR scanner stop error:', err)
  } finally {
    isScannerActive = false
  }
}

async function startScanner() {
  qrError.value = ''
  await nextTick()

  const container = document.getElementById('bus-qr-reader')
  if (!container) return

  try {
    qrScanner = new Html5Qrcode('bus-qr-reader')
    await qrScanner.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox(viewfinderWidth, viewfinderHeight) {
          const size = Math.min(viewfinderWidth, viewfinderHeight) * 0.72
          return { width: size, height: size }
        },
        aspectRatio: 1
      },
      async (decodedText) => {
        const parsed = parseBusQrPayload(decodedText)
        if (!parsed || (!parsed.busNumber && !parsed.busId)) {
          qrError.value = 'Unrecognized QR code. Please scan a valid bus QR sticker.'
          return
        }

        if (parsed.busNumber) {
          busNumber.value = parsed.busNumber
        }
        scannedBusId.value = parsed.busId
        scannedBadge.value = parsed.busNumber
          ? `Bus QR scanned: ${parsed.busNumber}`
          : `Bus ID scanned: ${parsed.busId}`
        error.value = ''
        qrError.value = ''

        await stopScanner()
        showScanner.value = false
        await nextTick()
        passwordInput.value?.focus()
      },
      () => {
        // Ignore continuous frame-level "QR not found" callbacks
      }
    )
    isScannerActive = true
  } catch (err) {
    console.error('Failed to start bus QR scanner:', err)
    qrError.value = 'Unable to access camera. Please allow camera permission or enter the bus number manually.'
    await stopScanner()
    showScanner.value = false
  }
}

async function toggleScanner() {
  if (showScanner.value) {
    await stopScanner()
    showScanner.value = false
    return
  }
  scannedBadge.value = ''
  qrError.value = ''
  showScanner.value = true
  await startScanner()
}

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  try {
    const trimmedDriverName = driverName.value.trim()
    const payload = {
      busNumber: busNumber.value.trim(),
      password: password.value
    }
    if (scannedBusId.value) {
      payload.busId = scannedBusId.value
    }
    if (trimmedDriverName) {
      payload.driverName = trimmedDriverName
    }

    const response = await fetch(`${BASE_API}/transport/bus_login.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    const res = await response.json()

    if (res.success && res.bus) {
      const sessionData = {
        ...res.bus,
        activeDriverName:
          trimmedDriverName ||
          res.bus.driverName ||
          res.bus.driver_name ||
          ''
      }
      localStorage.setItem('busRepLoggedIn', 'true')
      localStorage.setItem('busRepSession', JSON.stringify(sessionData))
      if (res.token) {
        localStorage.setItem('bus_token', res.token)
      } else {
        localStorage.removeItem('bus_token')
      }
      await stopScanner()
      router.push('/bus-attendance')
    } else {
      error.value = res.message || 'Invalid bus number or password.'
    }
  } catch (err) {
    console.error('Bus login error:', err)
    error.value = 'Server error. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const qBusNum = String(route.query.bus_number || route.query.busNumber || '').trim()
  const qBusId = route.query.bus_id || route.query.busId || null
  if (qBusNum) {
    busNumber.value = qBusNum
    scannedBadge.value = `Bus loaded from QR: ${qBusNum}`
  }
  if (qBusId) {
    scannedBusId.value = qBusId
    if (!qBusNum) {
      scannedBadge.value = `Bus ID loaded from QR: ${qBusId}`
    }
  }
})

onBeforeUnmount(() => {
  stopScanner()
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

.qr-section {
  margin-bottom: 1.25rem;
}

.qr-toggle-btn {
  width: 100%;
  padding: 0.78rem 1rem;
  border-radius: 14px;
  border: 1.5px dashed #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.qr-toggle-btn:hover {
  background: #dbeafe;
}

.qr-toggle-btn.active {
  border-style: solid;
  border-color: #dc2626;
  background: #fef2f2;
  color: #b91c1c;
}

.qr-reader-wrap {
  margin-top: 0.75rem;
  padding: 0.75rem;
  border-radius: 16px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
}

.qr-reader-box {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #0f172a;
}

.qr-hint {
  margin: 0.55rem 0 0;
  font-size: 0.76rem;
  color: #64748b;
  text-align: center;
}

.qr-error {
  margin-top: 0.6rem;
  padding: 0.6rem 0.85rem;
  border-radius: 10px;
  background: #fee2e2;
  color: #b91c1c;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.qr-success-pill {
  margin-top: 0.6rem;
  padding: 0.55rem 0.85rem;
  border-radius: 10px;
  background: #dcfce7;
  color: #15803d;
  font-size: 0.82rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.optional-tag {
  font-weight: 400;
  color: #64748b;
  font-size: 0.75rem;
}
</style>
