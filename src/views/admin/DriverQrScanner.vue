<template>
  <div class="scanner-page">
    <div class="scanner-shell">
      <header class="scanner-header">
        <div class="driver-identity">
          <div class="driver-avatar">
            <i class="fas fa-id-badge"></i>
          </div>
          <div>
            <h2>{{ driverInfo.name || 'Driver' }}</h2>
            <p class="driver-phone">{{ driverInfo.phone || 'Logged In' }}</p>
          </div>
        </div>

        <button type="button" class="logout-btn" @click="logout" :disabled="loggingOut">
          <i class="fas fa-sign-out-alt"></i>
          <span>{{ loggingOut ? 'Logging out...' : 'Logout' }}</span>
        </button>
      </header>

      <div v-if="previousBus" class="resume-card">
        <div class="resume-info">
          <span class="resume-label">Last Scanned Bus</span>
          <strong>{{ previousBus.busNumber }} — {{ previousBus.routeName }}</strong>
        </div>
        <button type="button" class="resume-btn" @click="continueWithPreviousBus">
          <span>Continue</span>
          <i class="fas fa-arrow-right"></i>
        </button>
      </div>

      <section class="scanner-card">
        <div class="scanner-title">
          <div class="qr-icon-badge">
            <i class="fas fa-qrcode"></i>
          </div>
          <div>
            <h1>Scan Bus QR Code</h1>
            <p>Scan the QR sticker inside your bus to open attendance and live GPS tracking.</p>
          </div>
        </div>

        <div class="camera-area">
          <div v-show="showScanner" id="driver-bus-qr-reader" class="qr-reader-box"></div>
          <div v-if="!showScanner" class="camera-placeholder">
            <i class="fas fa-camera"></i>
            <p>Camera is paused</p>
          </div>
        </div>

        <button
          type="button"
          class="scanner-toggle-btn"
          :class="{ active: showScanner }"
          @click="toggleScanner"
          :disabled="resolving"
        >
          <i :class="showScanner ? 'fas fa-stop-circle' : 'fas fa-qrcode'"></i>
          <span>{{ showScanner ? 'Stop Camera' : 'Open QR Scanner' }}</span>
        </button>

        <p v-if="qrStatus" class="status-pill success">
          <i class="fas fa-check-circle"></i> {{ qrStatus }}
        </p>

        <p v-if="qrError" class="status-pill error">
          <i class="fas fa-exclamation-circle"></i> {{ qrError }}
        </p>

        <div class="divider">
          <span>or enter bus number manually</span>
        </div>

        <form class="manual-form" @submit.prevent="submitManualBus">
          <input
            v-model="manualBusNumber"
            type="text"
            placeholder="e.g., TN-01-AB-1234"
            :disabled="resolving"
          />
          <button type="submit" :disabled="resolving || !manualBusNumber.trim()">
            <i :class="resolving ? 'fas fa-spinner fa-spin' : 'fas fa-arrow-right'"></i>
            <span>{{ resolving ? 'Loading...' : 'Open Bus' }}</span>
          </button>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { Html5Qrcode } from 'html5-qrcode'
import BASE_API from '@/config/api'

const router = useRouter()

const driverInfo = ref({ id: null, name: '', phone: '', assignedBus: '' })
const previousBus = ref(null)

const showScanner = ref(false)
const qrError = ref('')
const qrStatus = ref('')
const resolving = ref(false)
const loggingOut = ref(false)
const manualBusNumber = ref('')

let qrScanner = null
let isScannerActive = false

function parseBusQrPayload(rawText) {
  const text = String(rawText || '').trim()
  if (!text) return null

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

  try {
    const parsed = JSON.parse(text)
    if (parsed && (parsed.busNumber || parsed.bus_number || parsed.busId || parsed.bus_id)) {
      return {
        busId: parsed.busId || parsed.bus_id || null,
        busNumber: String(parsed.busNumber || parsed.bus_number || '').trim()
      }
    }
  } catch {
    // Not JSON — fall back to plain text
  }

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
    console.warn('Driver QR scanner stop error:', err)
  } finally {
    isScannerActive = false
  }
}

async function resolveAndOpenBus(payload) {
  if (resolving.value) return
  resolving.value = true
  qrError.value = ''
  qrStatus.value = 'Loading bus details...'

  try {
    const token = localStorage.getItem('driver_token') || ''
    const res = await fetch(`${BASE_API}/transport/resolve_bus_qr.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(payload)
    })

    const data = await res.json().catch(() => ({}))

    if (res.status === 401) {
      qrError.value = data.message || 'Session expired. Please tap Logout and sign in again.'
      qrStatus.value = ''
      return
    }

    if (!data.success || !data.bus) {
      qrError.value = data.message || 'Bus not found for this QR code.'
      qrStatus.value = ''
      return
    }

    const sessionData = {
      ...data.bus,
      activeDriverName: driverInfo.value.name || data.bus.driverName || '',
      contactNumber: driverInfo.value.phone || data.bus.contactNumber || ''
    }

    localStorage.setItem('busRepLoggedIn', 'true')
    localStorage.setItem('busRepSession', JSON.stringify(sessionData))

    await stopScanner()
    showScanner.value = false
    router.replace('/bus-attendance')
  } catch (err) {
    console.error('Error resolving bus QR:', err)
    qrError.value = 'Unable to reach server. Please try again.'
    qrStatus.value = ''
  } finally {
    resolving.value = false
  }
}

async function startScanner() {
  qrError.value = ''
  qrStatus.value = ''
  showScanner.value = true
  await nextTick()

  const container = document.getElementById('driver-bus-qr-reader')
  if (!container) return

  try {
    qrScanner = new Html5Qrcode('driver-bus-qr-reader')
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
        if (resolving.value) return
        const parsed = parseBusQrPayload(decodedText)
        if (!parsed || (!parsed.busId && !parsed.busNumber)) {
          qrError.value = 'Unrecognized QR code. Please scan a valid bus QR sticker.'
          return
        }
        await stopScanner()
        showScanner.value = false
        await resolveAndOpenBus(parsed)
      },
      () => {
        // Ignore frame-level scan misses
      }
    )
    isScannerActive = true
  } catch (err) {
    console.error('Failed to start driver QR scanner:', err)
    qrError.value = 'Camera access unavailable. Allow camera permission or enter the bus number below.'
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
  await startScanner()
}

async function submitManualBus() {
  const busNumber = manualBusNumber.value.trim()
  if (!busNumber) return
  await stopScanner()
  showScanner.value = false
  await resolveAndOpenBus({ busNumber })
}

async function continueWithPreviousBus() {
  await stopScanner()
  showScanner.value = false
  router.replace('/bus-attendance')
}

async function logout() {
  loggingOut.value = true
  await stopScanner()
  showScanner.value = false

  try {
    const token = localStorage.getItem('driver_token') || ''
    if (token) {
      await fetch(`${BASE_API}/transport/driver_logout.php`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }).catch(() => {})
    }
  } finally {
    localStorage.removeItem('driverLoggedIn')
    localStorage.removeItem('driverSession')
    localStorage.removeItem('driver_token')
    localStorage.removeItem('busRepLoggedIn')
    localStorage.removeItem('busRepSession')
    localStorage.removeItem('bus_token')
    loggingOut.value = false
    router.replace('/bus-login')
  }
}

onMounted(async () => {
  try {
    const parsedDriver = JSON.parse(localStorage.getItem('driverSession') || 'null')
    if (!parsedDriver || !parsedDriver.id) {
      router.replace('/bus-login')
      return
    }
    driverInfo.value = parsedDriver
    if (parsedDriver.assignedBus) {
      manualBusNumber.value = parsedDriver.assignedBus
    }
  } catch {
    router.replace('/bus-login')
    return
  }

  try {
    const parsedBus = JSON.parse(localStorage.getItem('busRepSession') || 'null')
    if (localStorage.getItem('busRepLoggedIn') === 'true' && parsedBus && parsedBus.id) {
      previousBus.value = parsedBus
    }
  } catch {
    previousBus.value = null
  }

  await startScanner()
})

onBeforeUnmount(() => {
  stopScanner()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.scanner-page {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: radial-gradient(ellipse at 50% 0%, #eef5fa 0%, #dce6f1 100%);
  padding: 20px 16px 36px;
  display: flex;
  justify-content: center;
}

.scanner-shell {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.scanner-header {
  background: #ffffff;
  border-radius: 20px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
}

.driver-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.driver-avatar {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.driver-identity h2 {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.driver-phone {
  font-size: 0.8rem;
  color: #64748b;
  margin: 2px 0 0;
}

.logout-btn {
  border: none;
  border-radius: 999px;
  background: #fee2e2;
  color: #b91c1c;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 8px 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  flex-shrink: 0;
}

.logout-btn:hover:not(:disabled) {
  background: #fecaca;
}

.resume-card {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.resume-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.resume-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: #2563eb;
  text-transform: uppercase;
}

.resume-info strong {
  font-size: 0.88rem;
  color: #1e3a8a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.resume-btn {
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 8px 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  flex-shrink: 0;
}

.scanner-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
}

.scanner-title {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.qr-icon-badge {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #dbeafe;
  color: #1d4ed8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.scanner-title h1 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 3px;
}

.scanner-title p {
  font-size: 0.82rem;
  color: #64748b;
  margin: 0;
  line-height: 1.45;
}

.camera-area {
  border-radius: 16px;
  overflow: hidden;
  background: #0f172a;
  min-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.qr-reader-box {
  width: 100%;
}

.camera-placeholder {
  color: #94a3b8;
  text-align: center;
  padding: 40px 20px;
}

.camera-placeholder i {
  font-size: 2.2rem;
  margin-bottom: 8px;
  display: block;
}

.camera-placeholder p {
  margin: 0;
  font-size: 0.85rem;
}

.scanner-toggle-btn {
  width: 100%;
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}

.scanner-toggle-btn.active {
  background: #fef2f2;
  color: #b91c1c;
  border: 1.5px solid #dc2626;
}

.scanner-toggle-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.status-pill {
  margin: 12px 0 0;
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-pill.success {
  background: #dcfce7;
  color: #15803d;
}

.status-pill.error {
  background: #fee2e2;
  color: #b91c1c;
}

.divider {
  margin: 18px 0 12px;
  text-align: center;
  position: relative;
}

.divider::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  border-top: 1px solid #e2e8f0;
}

.divider span {
  position: relative;
  background: #ffffff;
  padding: 0 10px;
  font-size: 0.76rem;
  color: #64748b;
  font-weight: 500;
}

.manual-form {
  display: flex;
  gap: 8px;
}

.manual-form input {
  flex: 1;
  min-width: 0;
  border: 1.5px solid #cbd5e1;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 0.88rem;
  color: #0f172a;
  outline: none;
}

.manual-form input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.manual-form button {
  border: none;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 600;
  padding: 10px 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
}

.manual-form button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
