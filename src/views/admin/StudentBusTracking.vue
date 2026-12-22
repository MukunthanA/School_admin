<template>
  <div class="tracking-page">
    <header class="tracking-header">
      <div class="header-left">
        <div class="bus-icon-box">
          <i class="fas fa-bus"></i>
        </div>
        <div>
          <h1>Live School Bus Tracking</h1>
          <p class="subtitle">Track your assigned school bus in real time</p>
        </div>
      </div>

      <div class="header-right">
        <select
          v-if="!lockedBusId && buses.length > 0"
          v-model="selectedBusId"
          class="bus-select"
          @change="handleBusChange"
        >
          <option v-for="bus in buses" :key="bus.id" :value="String(bus.id)">
            {{ bus.busNumber }} — {{ bus.routeName }}
          </option>
        </select>

        <button type="button" class="btn-refresh" @click="refreshNow">
          <i :class="loadingLocation ? 'fas fa-spinner fa-spin' : 'fas fa-sync-alt'"></i>
          Refresh
        </button>
      </div>
    </header>

    <div v-if="selectedBus" class="info-strip">
      <div class="info-card">
        <span class="info-label">Bus Number</span>
        <strong class="info-value">{{ selectedBus.busNumber }}</strong>
      </div>
      <div class="info-card">
        <span class="info-label">Route</span>
        <strong class="info-value">{{ selectedBus.routeName }}</strong>
      </div>
      <!-- Strictly Driver Name only — no phone number and no call button -->
      <div class="info-card">
        <span class="info-label">Driver Name</span>
        <strong class="info-value">{{ displayDriverName }}</strong>
      </div>
      <div class="info-card">
        <span class="info-label">Status</span>
        <span class="trip-status-pill" :class="tripStatusClass">
          <span class="status-dot"></span>
          {{ tripStatusLabel }}
        </span>
      </div>
      <div class="info-card">
        <span class="info-label">Last Updated</span>
        <strong class="info-value small">{{ lastUpdatedLabel }}</strong>
      </div>
    </div>

    <div v-else-if="loadingBuses" class="empty-card">
      <i class="fas fa-spinner fa-spin"></i> Loading bus details...
    </div>

    <div v-else class="empty-card">
      <i class="fas fa-bus"></i> No bus selected or found.
    </div>

    <p v-if="statusNotice" class="status-notice">
      <i class="fas fa-info-circle"></i> {{ statusNotice }}
    </p>

    <main v-if="selectedBus" class="tracking-grid">
      <section class="map-card">
        <div class="card-top">
          <h2><i class="fas fa-map-marked-alt"></i> Live Bus Location</h2>
          <span v-if="speedLabel" class="speed-pill">
            <i class="fas fa-tachometer-alt"></i> {{ speedLabel }}
          </span>
        </div>
        <div id="student-bus-map" class="bus-map"></div>
      </section>

      <aside class="side-column">
        <!-- Route Stages -->
        <section class="side-card">
          <h2><i class="fas fa-route"></i> Route Stages</h2>
          <ul v-if="selectedBusStages.length > 0" class="stages-list">
            <li v-for="(stage, idx) in selectedBusStages" :key="`${stage.stageName}-${idx}`">
              <span class="stage-index">{{ idx + 1 }}</span>
              <span class="stage-name">{{ stage.stageName }}</span>
            </li>
          </ul>
          <p v-else class="muted-text">No stages configured for this bus.</p>
        </section>

        <!-- Last 7 Days Driver Names (Names Only — No Phone Numbers) -->
        <section class="side-card">
          <h2><i class="fas fa-history"></i> Last 7 Days Drivers</h2>
          <p v-if="driverHistoryNote" class="muted-text small-gap">{{ driverHistoryNote }}</p>
          <ul class="history-list">
            <li v-for="row in lastSevenDaysRows" :key="row.date">
              <span class="history-date">{{ row.label }}</span>
              <span class="history-drivers">
                <span><small>AM:</small> {{ row.morningDriver || '—' }}</span>
                <span><small>PM:</small> {{ row.eveningDriver || '—' }}</span>
              </span>
            </li>
          </ul>
        </section>
      </aside>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import BASE_API from '@/config/api'

const route = useRoute()

const lockedBusId = computed(() => {
  const q = route.query.bus_id || route.query.busId
  return q ? String(q) : ''
})

// Only store non-sensitive display fields (explicitly exclude driver phone/contactNumber)
const buses = ref([])
const selectedBusId = ref('')
const loadingBuses = ref(false)

const locationData = ref(null)
const loadingLocation = ref(false)
const statusNotice = ref('')
const schoolLocation = ref(null)

const driverHistoryRecords = ref([])
const driverHistoryNote = ref('')

let pollTimer = null
let mapInstance = null
let busMarker = null
let schoolMarker = null
let hasCenteredOnBus = false

const selectedBus = computed(() => {
  return buses.value.find(b => String(b.id) === String(selectedBusId.value)) || null
})

const selectedBusStages = computed(() => {
  const raw = selectedBus.value?.stages
  if (!raw) return []
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})

// Driver name ONLY — never expose driver phone number or call action
const displayDriverName = computed(() => {
  return (
    locationData.value?.driverName ||
    selectedBus.value?.driverName ||
    'Not Assigned'
  )
})

const isLiveFresh = computed(() => {
  if (!locationData.value?.isActive || !locationData.value?.updatedAt) return false
  const updatedMs = new Date(locationData.value.updatedAt).getTime()
  if (Number.isNaN(updatedMs)) return false
  return Date.now() - updatedMs <= 2 * 60 * 1000
})

const tripStatusClass = computed(() => {
  if (!locationData.value) return 'offline'
  if (locationData.value.isActive && isLiveFresh.value) return 'live'
  if (locationData.value.isActive) return 'delayed'
  return 'offline'
})

const tripStatusLabel = computed(() => {
  if (!locationData.value) return 'Not Started'
  if (locationData.value.isActive && isLiveFresh.value) return 'Live'
  if (locationData.value.isActive) return 'Signal Delayed'
  return 'Trip Ended'
})

const lastUpdatedLabel = computed(() => {
  if (!locationData.value?.updatedAt) return '—'
  const dt = new Date(locationData.value.updatedAt)
  if (Number.isNaN(dt.getTime())) return String(locationData.value.updatedAt)
  return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
})

const speedLabel = computed(() => {
  const speedMs = Number(locationData.value?.speed)
  if (!locationData.value?.isActive || Number.isNaN(speedMs) || speedMs <= 0) return ''
  const kmh = Math.round(speedMs * 3.6)
  return `${kmh} km/h`
})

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
      month: 'short'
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

function createBusIcon() {
  return L.divIcon({
    className: 'custom-bus-marker',
    html: '<div class="bus-pin"><i class="fas fa-bus"></i></div>',
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  })
}

function createSchoolIcon() {
  return L.divIcon({
    className: 'custom-school-marker',
    html: '<div class="school-pin"><i class="fas fa-school"></i></div>',
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  })
}

function initOrUpdateMap() {
  const el = document.getElementById('student-bus-map')
  if (!el) return

  const defaultLat = schoolLocation.value?.lat ?? 11.0168
  const defaultLng = schoolLocation.value?.lng ?? 76.9558

  if (!mapInstance) {
    mapInstance = L.map(el).setView([defaultLat, defaultLng], 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(mapInstance)
  }

  if (schoolLocation.value) {
    const sLatLng = [schoolLocation.value.lat, schoolLocation.value.lng]
    if (!schoolMarker) {
      schoolMarker = L.marker(sLatLng, { icon: createSchoolIcon() })
        .addTo(mapInstance)
        .bindPopup('School Campus')
    } else {
      schoolMarker.setLatLng(sLatLng)
    }
  }

  if (
    locationData.value &&
    typeof locationData.value.latitude === 'number' &&
    typeof locationData.value.longitude === 'number'
  ) {
    const bLatLng = [locationData.value.latitude, locationData.value.longitude]
    const popupText = `${selectedBus.value?.busNumber || 'Bus'} — Driver: ${displayDriverName.value}`
    if (!busMarker) {
      busMarker = L.marker(bLatLng, { icon: createBusIcon() })
        .addTo(mapInstance)
        .bindPopup(popupText)
    } else {
      busMarker.setLatLng(bLatLng).setPopupContent(popupText)
    }

    if (!hasCenteredOnBus) {
      mapInstance.setView(bLatLng, 15)
      hasCenteredOnBus = true
    }
  }
}

async function loadSchoolLocation() {
  try {
    const res = await fetch(`${BASE_API}/settings/get.php`)
    const data = await res.json()
    const lat = parseFloat(data?.settings?.school_latitude)
    const lng = parseFloat(data?.settings?.school_longitude)
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      schoolLocation.value = { lat, lng }
    }
  } catch {
    // Optional school pin
  }
}

async function loadBuses() {
  loadingBuses.value = true
  try {
    const res = await fetch(`${BASE_API}/transport/get_buses.php`)
    const result = await res.json()
    // Explicitly strip contactNumber so driver phone is never kept or rendered
    buses.value = (result.data || []).map(bus => ({
      id: bus.id,
      busNumber: bus.busNumber || bus.bus_number || '',
      routeName: bus.routeName || bus.route_name || '',
      driverName: bus.driverName || bus.driver_name || '',
      stages: bus.stages || []
    }))

    if (lockedBusId.value) {
      selectedBusId.value = lockedBusId.value
    } else if (buses.value.length > 0 && !selectedBusId.value) {
      selectedBusId.value = String(buses.value[0].id)
    }
  } catch (err) {
    console.error('Error loading buses:', err)
    statusNotice.value = 'Unable to load bus list right now.'
  } finally {
    loadingBuses.value = false
  }
}

async function loadLiveLocation() {
  if (!selectedBusId.value) return
  loadingLocation.value = true
  try {
    const res = await fetch(
      `${BASE_API}/transport/get_bus_location.php?bus_id=${encodeURIComponent(selectedBusId.value)}`
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const loc = data.location || data.data || null

    if (data.success && loc && loc.latitude != null && loc.longitude != null) {
      locationData.value = {
        latitude: Number(loc.latitude),
        longitude: Number(loc.longitude),
        speed: loc.speed != null ? Number(loc.speed) : null,
        heading: loc.heading != null ? Number(loc.heading) : null,
        isActive: Boolean(loc.is_active ?? loc.isActive ?? true),
        driverName: String(loc.driver_name || loc.driverName || '').trim(),
        updatedAt: loc.updated_at || loc.updatedAt || loc.recorded_at || null
      }
      statusNotice.value = ''
    } else {
      locationData.value = null
      statusNotice.value = data.message || 'Bus trip has not started yet.'
    }
  } catch {
    locationData.value = null
    statusNotice.value = 'Live GPS tracking API (get_bus_location.php) is not available on the server yet.'
  } finally {
    loadingLocation.value = false
    await nextTick()
    initOrUpdateMap()
  }
}

async function loadDriverHistory() {
  if (!selectedBusId.value) return
  driverHistoryNote.value = ''
  try {
    const res = await fetch(
      `${BASE_API}/transport/get_bus_driver_history.php?bus_id=${encodeURIComponent(selectedBusId.value)}&days=7`
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (data.success && Array.isArray(data.data || data.history)) {
      driverHistoryRecords.value = (data.data || data.history).map(item => ({
        date: item.date || item.trip_date || item.attendance_date || '',
        session: item.session || '',
        driverName: item.driverName || item.driver_name || '',
        morningDriver: item.morningDriver || item.morning_driver || '',
        eveningDriver: item.eveningDriver || item.evening_driver || ''
      }))
      if (driverHistoryRecords.value.length === 0) {
        driverHistoryNote.value = 'No trip logs recorded in the last 7 days.'
      }
    } else {
      driverHistoryRecords.value = []
      driverHistoryNote.value = 'No driver history available yet.'
    }
  } catch {
    driverHistoryRecords.value = []
    driverHistoryNote.value = 'Driver history endpoint is not connected yet.'
  }
}

async function refreshNow() {
  await Promise.all([loadLiveLocation(), loadDriverHistory()])
}

async function handleBusChange() {
  hasCenteredOnBus = false
  if (busMarker && mapInstance) {
    mapInstance.removeLayer(busMarker)
    busMarker = null
  }
  await refreshNow()
}

function startPolling() {
  stopPolling()
  pollTimer = setInterval(() => {
    loadLiveLocation()
  }, 20000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

onMounted(async () => {
  await Promise.all([loadSchoolLocation(), loadBuses()])
  if (selectedBusId.value) {
    await nextTick()
    initOrUpdateMap()
    await refreshNow()
    startPolling()
  }
})

onBeforeUnmount(() => {
  stopPolling()
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
    busMarker = null
    schoolMarker = null
  }
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.tracking-page {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: #f1f5f9;
  padding: 20px 24px 40px;
  color: #0f172a;
}

.tracking-header {
  background: #ffffff;
  border-radius: 20px;
  padding: 16px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.bus-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, #059669, #047857);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}

.tracking-header h1 {
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0;
}

.subtitle {
  font-size: 0.82rem;
  color: #64748b;
  margin: 2px 0 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.bus-select {
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  font-size: 0.82rem;
  background: #f8fafc;
}

.btn-refresh {
  border: none;
  background: #2563eb;
  color: #ffffff;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.info-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.info-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 12px 16px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 0.74rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
}

.info-value {
  font-size: 0.98rem;
  color: #0f172a;
}

.info-value.small {
  font-size: 0.88rem;
}

.trip-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.trip-status-pill.live {
  background: #dcfce7;
  color: #15803d;
}
.trip-status-pill.live .status-dot { background: #16a34a; }

.trip-status-pill.delayed {
  background: #fef3c7;
  color: #b45309;
}
.trip-status-pill.delayed .status-dot { background: #d97706; }

.trip-status-pill.offline {
  background: #f1f5f9;
  color: #475569;
}
.trip-status-pill.offline .status-dot { background: #94a3b8; }

.status-notice {
  background: #eff6ff;
  color: #1d4ed8;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 0.82rem;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tracking-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: 16px;
}

.map-card,
.side-card,
.empty-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
}

.empty-card {
  text-align: center;
  padding: 36px;
  color: #64748b;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.card-top h2,
.side-card h2 {
  font-size: 0.96rem;
  font-weight: 700;
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.speed-pill {
  background: #ecfdf5;
  color: #047857;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
}

.bus-map {
  width: 100%;
  height: 460px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.side-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stages-list,
.history-list {
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stages-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: #f8fafc;
  border-radius: 10px;
  font-size: 0.84rem;
}

.stage-index {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #2563eb;
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.history-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: #f8fafc;
  border-radius: 10px;
  font-size: 0.78rem;
}

.history-date {
  font-weight: 700;
  color: #1e293b;
}

.history-drivers {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  color: #334155;
}

.history-drivers small {
  color: #64748b;
  font-weight: 600;
}

.muted-text {
  color: #64748b;
  font-size: 0.8rem;
  margin: 10px 0 0;
}

.muted-text.small-gap {
  margin: 8px 0 0;
}

:deep(.bus-pin) {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #059669;
  color: #ffffff;
  border: 3px solid #ffffff;
  box-shadow: 0 4px 12px rgba(5, 150, 105, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

:deep(.school-pin) {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #2563eb;
  color: #ffffff;
  border: 3px solid #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

@media (max-width: 900px) {
  .tracking-grid {
    grid-template-columns: 1fr;
  }
  .bus-map {
    height: 360px;
  }
}
</style>
