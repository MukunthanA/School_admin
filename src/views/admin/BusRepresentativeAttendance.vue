<template>
  <div class="bus-portal-container">
    <!-- Top Header -->
    <header class="portal-header">
      <div class="bus-identity">
        <div class="bus-badge-icon">
          <i class="fas fa-bus"></i>
        </div>
        <div>
          <h1>Bus {{ busInfo.busNumber }} — {{ busInfo.routeName }}</h1>
          <p class="bus-subtext">
            Driver: {{ currentDriverName || 'N/A' }}
            <span v-if="busInfo.contactNumber"> · {{ busInfo.contactNumber }}</span>
          </p>
        </div>
      </div>

      <div class="header-actions">
        <button type="button" class="scan-btn" @click="goToQrScanner">
          <i class="fas fa-qrcode"></i> Scan Bus QR
        </button>
        <button type="button" class="logout-btn" @click="logout">
          <i class="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>
    </header>

    <!-- Live Trip GPS Tracking Card -->
    <section class="trip-gps-card">
      <div class="trip-gps-left">
        <div class="gps-status-badge" :class="gpsStatusClass">
          <span class="gps-dot"></span>
          <span>{{ gpsStatusLabel }}</span>
        </div>
        <div class="trip-driver-field">
          <label for="trip-driver-name">Trip Driver:</label>
          <input
            id="trip-driver-name"
            v-model="tripDriverName"
            type="text"
            placeholder="Driver name for this trip"
            :disabled="isTracking"
          />
        </div>
        <div v-if="lastGpsFix" class="gps-meta">
          <span><i class="fas fa-crosshairs"></i> ±{{ Math.round(lastGpsFix.accuracy || 0) }}m</span>
          <span><i class="fas fa-clock"></i> {{ lastGpsSyncLabel }}</span>
        </div>
      </div>

      <div class="trip-gps-right">
        <button
          v-if="!isTracking"
          type="button"
          class="btn-trip start"
          @click="startTripTracking"
        >
          <i class="fas fa-location-arrow"></i> Start Trip (Share GPS)
        </button>
        <button
          v-else
          type="button"
          class="btn-trip stop"
          @click="stopTripTracking"
        >
          <i class="fas fa-stop-circle"></i> End Trip
        </button>
      </div>

      <p v-if="gpsMessage" :class="['gps-feedback', gpsMessageType]">
        <i :class="gpsMessageType === 'error' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle'"></i>
        {{ gpsMessage }}
      </p>
      <p class="gps-browser-note">
        <i class="fas fa-mobile-alt"></i>
        Keep this page open while driving so live GPS location keeps updating for parents and admin.
      </p>
    </section>

    <!-- Controls Card -->
    <section class="controls-card">
      <div class="controls-left">
        <div class="session-tabs">
          <button
            type="button"
            class="session-btn"
            :class="{ active: session === 'Morning' }"
            @click="switchSession('Morning')"
          >
            <i class="fas fa-sun"></i> Morning (Pickup)
          </button>
          <button
            type="button"
            class="session-btn"
            :class="{ active: session === 'Evening' }"
            @click="switchSession('Evening')"
          >
            <i class="fas fa-moon"></i> Evening (Drop)
          </button>
        </div>

        <input
          type="date"
          v-model="attendanceDate"
          class="date-input"
          @change="loadDailyAttendance"
        />

        <div class="search-box">
          <i class="fas fa-search"></i>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search student or stage..."
          />
        </div>
      </div>

      <div class="controls-right">
        <button type="button" class="btn-outline success" @click="markAll('P')">
          <i class="fas fa-check-double"></i> All Present
        </button>
        <button type="button" class="btn-outline danger" @click="markAll('A')">
          <i class="fas fa-times-circle"></i> All Absent
        </button>
        <button
          type="button"
          class="btn-save"
          :disabled="saving || students.length === 0"
          @click="saveAttendance"
        >
          <i :class="saving ? 'fas fa-spinner fa-spin' : 'fas fa-save'"></i>
          {{ saving ? 'Saving...' : 'Save Attendance' }}
        </button>
      </div>
    </section>

    <!-- Summary Strip -->
    <section class="summary-strip">
      <div class="summary-card">
        <span>Total Students</span>
        <strong>{{ students.length }}</strong>
      </div>
      <div class="summary-card present">
        <span>Present</span>
        <strong>{{ presentCount }}</strong>
      </div>
      <div class="summary-card absent">
        <span>Absent</span>
        <strong>{{ absentCount }}</strong>
      </div>
      <div class="summary-card unmarked">
        <span>Unmarked</span>
        <strong>{{ unmarkedCount }}</strong>
      </div>
    </section>

    <p v-if="feedback.message" :class="['feedback-banner', feedback.type]">
      <i :class="feedback.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
      {{ feedback.message }}
    </p>

    <!-- Student Attendance Table -->
    <section class="table-card">
      <div v-if="loading" class="empty-box">
        <i class="fas fa-spinner fa-spin"></i> Loading bus students...
      </div>

      <div v-else-if="filteredStudents.length === 0" class="empty-box">
        No students found for Bus {{ busInfo.busNumber }} ({{ session }} session).
      </div>

      <div v-else class="table-scroll">
        <table class="attendance-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Stage</th>
              <th>Parent Contact</th>
              <th>Attendance Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(student, index) in filteredStudents" :key="student.id">
              <td>{{ index + 1 }}</td>
              <td>
                <div class="student-cell">
                  <span class="avatar">{{ student.name.charAt(0) }}</span>
                  <div>
                    <strong>{{ student.name }}</strong>
                    <small v-if="student.rollNo">Roll: {{ student.rollNo }}</small>
                  </div>
                </div>
              </td>
              <td>{{ student.grade }} - {{ student.section }}</td>
              <td>{{ student.stage || '—' }}</td>
              <td>{{ student.phone || '—' }}</td>
              <td>
                <div class="status-toggle">
                  <button
                    type="button"
                    class="toggle-btn present"
                    :class="{ active: student.status === 'P' }"
                    @click="setStatus(student, 'P')"
                  >
                    <i class="fas fa-check"></i> Present
                  </button>
                  <button
                    type="button"
                    class="toggle-btn absent"
                    :class="{ active: student.status === 'A' }"
                    @click="setStatus(student, 'A')"
                  >
                    <i class="fas fa-times"></i> Absent
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Last 7 Days Driver History -->
    <section class="history-card">
      <div class="history-header">
        <h2><i class="fas fa-history"></i> Last 7 Days Driver History</h2>
        <button type="button" class="btn-refresh-history" @click="loadDriverHistory">
          <i :class="driverHistoryLoading ? 'fas fa-spinner fa-spin' : 'fas fa-sync-alt'"></i>
          Refresh
        </button>
      </div>

      <p v-if="driverHistoryNote" class="history-note">
        <i class="fas fa-info-circle"></i> {{ driverHistoryNote }}
      </p>

      <div class="table-scroll">
        <table class="attendance-table history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Morning Driver</th>
              <th>Evening Driver</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in lastSevenDaysRows" :key="row.date">
              <td><strong>{{ row.label }}</strong></td>
              <td>{{ row.morningDriver || '—' }}</td>
              <td>{{ row.eveningDriver || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import BASE_API from '@/config/api'

const router = useRouter()

const busInfo = ref({
  id: null,
  busNumber: '',
  routeName: '',
  driverName: '',
  activeDriverName: '',
  contactNumber: ''
})

const tripDriverName = ref('')
const currentDriverName = computed(
  () => tripDriverName.value.trim() || busInfo.value.activeDriverName || busInfo.value.driverName || ''
)

const session = ref('Morning')
const attendanceDate = ref(new Date().toISOString().split('T')[0])
const searchQuery = ref('')
const students = ref([])
const loading = ref(false)
const saving = ref(false)
const feedback = ref({ type: '', message: '' })

// Live GPS Tracking state
const isTracking = ref(false)
const gpsError = ref('')
const gpsMessage = ref('')
const gpsMessageType = ref('info')
const lastGpsFix = ref(null)
const lastGpsSyncAt = ref(null)
let gpsWatchId = null
let wakeLock = null
let lastSentTimestamp = 0
const GPS_SEND_INTERVAL_MS = 20000

const gpsStatusClass = computed(() => {
  if (gpsError.value) return 'error'
  if (isTracking.value) return 'live'
  return 'idle'
})

const gpsStatusLabel = computed(() => {
  if (gpsError.value) return 'GPS Error'
  if (isTracking.value) return 'Live GPS Sharing'
  return 'GPS Off'
})

const lastGpsSyncLabel = computed(() => {
  if (!lastGpsSyncAt.value) return 'Waiting...'
  return lastGpsSyncAt.value.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
})

// Last 7 days driver history
const driverHistoryRecords = ref([])
const driverHistoryLoading = ref(false)
const driverHistoryNote = ref('')

const lastSevenDaysRows = computed(() => {
  const byDate = new Map()
  driverHistoryRecords.value.forEach(item => {
    const rawDate = String(item.date || item.trip_date || item.attendance_date || '').slice(0, 10)
    if (!rawDate) return
    const existing = byDate.get(rawDate) || { morningDriver: '', eveningDriver: '' }
    const mDriver = item.morningDriver || item.morning_driver || ''
    const eDriver = item.eveningDriver || item.evening_driver || ''
    const sDriver = item.driverName || item.driver_name || ''
    const rowSession = String(item.session || '').toLowerCase()

    if (mDriver) existing.morningDriver = mDriver
    if (eDriver) existing.eveningDriver = eDriver
    if (sDriver) {
      if (rowSession === 'morning') existing.morningDriver = sDriver
      else if (rowSession === 'evening') existing.eveningDriver = sDriver
      else {
        if (!existing.morningDriver) existing.morningDriver = sDriver
        if (!existing.eveningDriver) existing.eveningDriver = sDriver
      }
    }
    byDate.set(rawDate, existing)
  })

  const rows = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().split('T')[0]
    const label = d.toLocaleDateString(undefined, {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
    const entry = byDate.get(iso) || { morningDriver: '', eveningDriver: '' }
    rows.push({
      date: iso,
      label: i === 0 ? `${label} (Today)` : label,
      morningDriver: entry.morningDriver,
      eveningDriver: entry.eveningDriver
    })
  }
  return rows
})

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return students.value
  return students.value.filter(s =>
    String(s.name || '').toLowerCase().includes(q) ||
    String(s.stage || '').toLowerCase().includes(q) ||
    String(s.grade || '').toLowerCase().includes(q)
  )
})

const presentCount = computed(() => students.value.filter(s => s.status === 'P').length)
const absentCount = computed(() => students.value.filter(s => s.status === 'A').length)
const unmarkedCount = computed(() => students.value.filter(s => s.status !== 'P' && s.status !== 'A').length)

const getBusAuthHeaders = (extraHeaders = {}) => {
  const token = localStorage.getItem('driver_token') || localStorage.getItem('bus_token')
  const headers = { ...extraHeaders }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

const hasActiveDriverSession = () => {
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

const handleUnauthorized = () => {
  // Keep driver logged in until they explicitly click Logout — return to QR scanner instead
  if (hasActiveDriverSession()) {
    router.replace('/bus-qr-scanner')
    return
  }
  localStorage.removeItem('busRepLoggedIn')
  localStorage.removeItem('busRepSession')
  localStorage.removeItem('bus_token')
  router.replace('/bus-login')
}

const goToQrScanner = async () => {
  await stopTripTracking(false)
  router.push('/bus-qr-scanner')
}

const loadDailyAttendance = async () => {
  if (!busInfo.value.id) return
  loading.value = true
  feedback.value = { type: '', message: '' }

  try {
    const params = new URLSearchParams({
      bus_id: String(busInfo.value.id),
      mode: 'daily',
      date: attendanceDate.value,
      session: session.value
    })
    const res = await fetch(`${BASE_API}/transport/get_bus_attendance.php?${params.toString()}`, {
      headers: getBusAuthHeaders()
    })
    if (res.status === 401 || res.status === 403) {
      handleUnauthorized()
      return
    }
    const data = await res.json()

    if (data.success) {
      students.value = (data.students || []).map(s => ({
        ...s,
        status: s.status || null
      }))
      const embeddedHistory = data.driver_history || data.driverHistory
      if (Array.isArray(embeddedHistory) && embeddedHistory.length > 0 && driverHistoryRecords.value.length === 0) {
        driverHistoryRecords.value = embeddedHistory
        driverHistoryNote.value = ''
      }
    } else {
      students.value = []
      feedback.value = { type: 'error', message: data.message || 'Failed to load students' }
    }
  } catch (err) {
    console.error('Error loading bus attendance:', err)
    feedback.value = { type: 'error', message: 'Failed to connect to server' }
  } finally {
    loading.value = false
  }
}

const switchSession = (nextSession) => {
  session.value = nextSession
  loadDailyAttendance()
}

const setStatus = (student, status) => {
  student.status = status
}

const markAll = (status) => {
  students.value.forEach(s => {
    s.status = status
  })
}

const loadDriverHistory = async () => {
  if (!busInfo.value.id) return
  driverHistoryLoading.value = true
  driverHistoryNote.value = ''

  try {
    const params = new URLSearchParams({
      bus_id: String(busInfo.value.id),
      days: '7'
    })
    const res = await fetch(`${BASE_API}/transport/get_bus_driver_history.php?${params.toString()}`, {
      headers: getBusAuthHeaders()
    })
    if (res.status === 401 || res.status === 403) {
      handleUnauthorized()
      return
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const data = await res.json()
    if (data.success && Array.isArray(data.data || data.history)) {
      driverHistoryRecords.value = data.data || data.history
      if (driverHistoryRecords.value.length === 0) {
        driverHistoryNote.value = 'No driver trip logs recorded in the last 7 days yet.'
      }
    } else {
      driverHistoryRecords.value = []
      driverHistoryNote.value = data.message || 'No driver history available yet.'
    }
  } catch (err) {
    console.warn('Driver history endpoint unavailable:', err)
    driverHistoryNote.value = 'Driver history endpoint is not available on the server yet.'
  } finally {
    driverHistoryLoading.value = false
  }
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
    }
  } catch {
    // Wake Lock is optional — ignore unsupported/rejected errors
  }
}

async function releaseWakeLock() {
  try {
    if (wakeLock) {
      await wakeLock.release()
      wakeLock = null
    }
  } catch {
    wakeLock = null
  }
}

async function sendLocationUpdate(position, active = true) {
  if (!busInfo.value.id) return
  const payload = {
    bus_id: busInfo.value.id,
    driver_name: currentDriverName.value,
    session: session.value,
    latitude: position ? position.coords.latitude : (lastGpsFix.value?.latitude ?? null),
    longitude: position ? position.coords.longitude : (lastGpsFix.value?.longitude ?? null),
    speed: position ? position.coords.speed : null,
    heading: position ? position.coords.heading : null,
    accuracy: position ? position.coords.accuracy : null,
    is_active: active,
    recorded_at: new Date().toISOString()
  }

  try {
    const res = await fetch(`${BASE_API}/transport/update_bus_location.php`, {
      method: 'POST',
      headers: getBusAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload)
    })
    if (res.status === 401 || res.status === 403) {
      await stopTripTracking(false)
      handleUnauthorized()
      return
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.success === false) {
      gpsMessageType.value = 'error'
      gpsMessage.value = data.message || 'Location captured locally, waiting for backend update endpoint.'
      return
    }
    lastGpsSyncAt.value = new Date()
    gpsMessageType.value = 'info'
    gpsMessage.value = active
      ? 'Live GPS is broadcasting to admin and parents.'
      : 'Trip ended. Live GPS sharing stopped.'
  } catch (err) {
    console.warn('Error sending bus location:', err)
    gpsMessageType.value = 'error'
    gpsMessage.value = 'Unable to reach location update API. Will retry on next GPS fix.'
  }
}

async function startTripTracking() {
  gpsError.value = ''
  gpsMessage.value = ''

  if (!('geolocation' in navigator)) {
    gpsError.value = 'Geolocation is not supported on this device/browser.'
    gpsMessageType.value = 'error'
    gpsMessage.value = gpsError.value
    return
  }

  isTracking.value = true
  lastSentTimestamp = 0
  gpsMessageType.value = 'info'
  gpsMessage.value = 'Requesting GPS location...'
  await requestWakeLock()

  gpsWatchId = navigator.geolocation.watchPosition(
    async (position) => {
      gpsError.value = ''
      lastGpsFix.value = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      }

      const now = Date.now()
      if (now - lastSentTimestamp >= GPS_SEND_INTERVAL_MS) {
        lastSentTimestamp = now
        await sendLocationUpdate(position, true)
      }
    },
    (err) => {
      let msg = 'Unable to read GPS location.'
      if (err.code === 1) msg = 'Location permission denied. Please enable GPS access for this site.'
      else if (err.code === 2) msg = 'GPS signal unavailable. Move to an open area and try again.'
      else if (err.code === 3) msg = 'GPS request timed out. Retrying...'
      gpsError.value = msg
      gpsMessageType.value = 'error'
      gpsMessage.value = msg
    },
    {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 15000
    }
  )
}

async function stopTripTracking(notifyServer = true) {
  if (gpsWatchId !== null && 'geolocation' in navigator) {
    navigator.geolocation.clearWatch(gpsWatchId)
    gpsWatchId = null
  }
  await releaseWakeLock()
  const wasTracking = isTracking.value
  isTracking.value = false
  gpsError.value = ''

  if (notifyServer && wasTracking) {
    await sendLocationUpdate(null, false)
  }
}

const saveAttendance = async () => {
  const markedRecords = students.value
    .filter(s => s.status === 'P' || s.status === 'A')
    .map(s => ({
      student_id: s.id,
      status: s.status
    }))

  if (markedRecords.length === 0) {
    feedback.value = { type: 'error', message: 'Please mark at least one student before saving.' }
    return
  }

  saving.value = true
  feedback.value = { type: '', message: '' }

  try {
    const res = await fetch(`${BASE_API}/transport/save_bus_attendance.php`, {
      method: 'POST',
      headers: getBusAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        bus_id: busInfo.value.id,
        attendance_date: attendanceDate.value,
        session: session.value,
        driver_name: currentDriverName.value,
        marked_by: currentDriverName.value
          ? `${currentDriverName.value} (Bus ${busInfo.value.busNumber})`
          : `Bus ${busInfo.value.busNumber}`,
        records: markedRecords
      })
    })
    if (res.status === 401 || res.status === 403) {
      handleUnauthorized()
      return
    }
    const data = await res.json()

    if (data.success) {
      feedback.value = {
        type: 'success',
        message: `${session.value} attendance saved for ${data.saved_count} student(s) on ${attendanceDate.value}.`
      }
      await loadDailyAttendance()
      await loadDriverHistory()
    } else {
      feedback.value = { type: 'error', message: data.message || 'Failed to save attendance' }
    }
  } catch (err) {
    console.error('Error saving bus attendance:', err)
    feedback.value = { type: 'error', message: 'Server error while saving attendance' }
  } finally {
    saving.value = false
  }
}

const logout = async () => {
  await stopTripTracking(true)
  try {
    const token = localStorage.getItem('driver_token') || ''
    if (token) {
      await fetch(`${BASE_API}/transport/driver_logout.php`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {})
    }
  } finally {
    localStorage.removeItem('driverLoggedIn')
    localStorage.removeItem('driverSession')
    localStorage.removeItem('driver_token')
    localStorage.removeItem('busRepLoggedIn')
    localStorage.removeItem('busRepSession')
    localStorage.removeItem('bus_token')
    router.replace('/bus-login')
  }
}

onMounted(() => {
  const raw = localStorage.getItem('busRepSession')
  if (!raw) {
    handleUnauthorized()
    return
  }
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.id) {
      handleUnauthorized()
      return
    }
    busInfo.value = parsed
    tripDriverName.value = parsed.activeDriverName || parsed.driverName || parsed.driver_name || ''
    loadDailyAttendance()
    loadDriverHistory()
  } catch {
    handleUnauthorized()
  }
})

onBeforeUnmount(() => {
  stopTripTracking(false)
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.bus-portal-container {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: #f1f5f9;
  padding: 20px 24px 40px;
}

.portal-header {
  background: #ffffff;
  border-radius: 20px;
  padding: 16px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  margin-bottom: 18px;
}

.bus-identity {
  display: flex;
  align-items: center;
  gap: 14px;
}

.bus-badge-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}

.bus-identity h1 {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.bus-subtext {
  font-size: 0.82rem;
  color: #64748b;
  margin: 2px 0 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.scan-btn {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  padding: 9px 14px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.scan-btn:hover {
  background: #dbeafe;
}

.logout-btn {
  background: #fee2e2;
  color: #b91c1c;
  border: none;
  padding: 9px 16px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.82rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.controls-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  margin-bottom: 16px;
}

.controls-left,
.controls-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.session-tabs {
  display: inline-flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 999px;
  gap: 4px;
}

.session-btn {
  border: none;
  background: transparent;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.session-btn.active {
  background: #2563eb;
  color: #ffffff;
}

.date-input {
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  font-size: 0.84rem;
  font-weight: 500;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 7px 12px;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 0.84rem;
  min-width: 170px;
}

.btn-outline {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-outline.success {
  color: #15803d;
  border-color: #bbf7d0;
  background: #f0fdf4;
}

.btn-outline.danger {
  color: #b91c1c;
  border-color: #fecaca;
  background: #fef2f2;
}

.btn-save {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  border: none;
  padding: 9px 18px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.summary-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.summary-card span {
  font-size: 0.82rem;
  color: #64748b;
  font-weight: 500;
}

.summary-card strong {
  font-size: 1.2rem;
  color: #0f172a;
}

.summary-card.present strong { color: #16a34a; }
.summary-card.absent strong { color: #dc2626; }
.summary-card.unmarked strong { color: #d97706; }

.feedback-banner {
  padding: 10px 16px;
  border-radius: 14px;
  font-size: 0.86rem;
  font-weight: 600;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.feedback-banner.success {
  background: #dcfce7;
  color: #15803d;
}

.feedback-banner.error {
  background: #fee2e2;
  color: #b91c1c;
}

.table-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
}

.attendance-table {
  width: 100%;
  border-collapse: collapse;
}

.attendance-table th,
.attendance-table td {
  padding: 13px 16px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.86rem;
}

.attendance-table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  font-size: 0.78rem;
  text-transform: uppercase;
}

.student-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.student-cell small {
  display: block;
  color: #64748b;
  font-size: 0.75rem;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #2563eb;
  color: #ffffff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  text-transform: uppercase;
}

.status-toggle {
  display: inline-flex;
  gap: 8px;
}

.toggle-btn {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.15s ease;
}

.toggle-btn.present.active {
  background: #16a34a;
  border-color: #16a34a;
  color: #ffffff;
}

.toggle-btn.absent.active {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

.empty-box {
  padding: 40px;
  text-align: center;
  color: #64748b;
  font-size: 0.92rem;
}

/* Live Trip GPS Card */
.trip-gps-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 14px 20px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  border: 1px solid #e2e8f0;
}

.trip-gps-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}

.gps-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.gps-status-badge .gps-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.gps-status-badge.idle {
  background: #f1f5f9;
  color: #475569;
}
.gps-status-badge.idle .gps-dot {
  background: #94a3b8;
}

.gps-status-badge.live {
  background: #dcfce7;
  color: #15803d;
}
.gps-status-badge.live .gps-dot {
  background: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.25);
}

.gps-status-badge.error {
  background: #fee2e2;
  color: #b91c1c;
}
.gps-status-badge.error .gps-dot {
  background: #dc2626;
}

.trip-driver-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.trip-driver-field input {
  padding: 6px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.82rem;
  min-width: 170px;
}

.trip-driver-field input:disabled {
  background: #f8fafc;
  color: #64748b;
}

.gps-meta {
  display: inline-flex;
  gap: 12px;
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.btn-trip {
  border: none;
  padding: 9px 18px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #ffffff;
}

.btn-trip.start {
  background: linear-gradient(135deg, #16a34a, #15803d);
}

.btn-trip.stop {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
}

.gps-feedback {
  width: 100%;
  margin: 0;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 7px;
}

.gps-feedback.info {
  background: #eff6ff;
  color: #1d4ed8;
}

.gps-feedback.error {
  background: #fee2e2;
  color: #b91c1c;
}

.gps-browser-note {
  width: 100%;
  margin: 0;
  font-size: 0.75rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Last 7 Days Driver History Card */
.history-card {
  margin-top: 20px;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  overflow: hidden;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #f1f5f9;
}

.history-header h2 {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-refresh-history {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.history-note {
  margin: 0;
  padding: 10px 20px;
  background: #f8fafc;
  color: #64748b;
  font-size: 0.78rem;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
