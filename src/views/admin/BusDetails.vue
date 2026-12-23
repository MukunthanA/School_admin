<template>
  <div class="admin-container">
    <div class="header">
      <div class="title-section">
        <div class="icon-wrapper"><i class="fas fa-bus"></i></div>
        <h1 class="title">Bus Details Management</h1>
      </div>
      <div class="header-actions">
        <button class="btn-primary" @click="openAddModal"><i class="fas fa-plus-circle"></i> Add Bus</button>
        <!-- <button class="btn-secondary" @click="showDiagnostic" style="margin-left: 8px;">Show Diagnostic</button> -->
      </div>
    </div>

    <!-- Bus Representative Login URL -->
    <div class="bus-login-url-card">
      <div class="bus-url-info">
        <div class="bus-url-icon">
          <i class="fas fa-link"></i>
        </div>
        <div>
          <span class="bus-url-label">Bus Representative Login URL</span>
          <p class="bus-url-sub">Share this link with bus representatives to access bus attendance</p>
        </div>
      </div>
      <div class="bus-url-actions">
        <input
          type="text"
          class="bus-url-input"
          :value="busLoginUrl"
          readonly
          aria-label="Bus Login URL"
          @focus="$event.target.select()"
        />
        <button
          type="button"
          class="btn-copy-url"
          :class="{ copied: busUrlCopied }"
          @click="copyBusLoginUrl"
        >
          <i :class="busUrlCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
          <span>{{ busUrlCopied ? 'Copied!' : 'Copy URL' }}</span>
        </button>
      </div>
    </div>

    <!-- Student Live Bus Tracking URL -->
    <div class="bus-login-url-card">
      <div class="bus-url-info">
        <div class="bus-url-icon">
          <i class="fas fa-map-marked-alt"></i>
        </div>
        <div>
          <span class="bus-url-label">Student Live Bus Tracking URL</span>
          <p class="bus-url-sub">Shows live bus location and driver name only (driver phone and call button are hidden)</p>
        </div>
      </div>
      <div class="bus-url-actions">
        <input
          type="text"
          class="bus-url-input"
          :value="studentTrackingUrl"
          readonly
          aria-label="Student Bus Tracking URL"
          @focus="$event.target.select()"
        />
        <button
          type="button"
          class="btn-copy-url"
          :class="{ copied: trackingUrlCopied }"
          @click="copyStudentTrackingUrl"
        >
          <i :class="trackingUrlCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
          <span>{{ trackingUrlCopied ? 'Copied!' : 'Copy URL' }}</span>
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-bus"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Buses</span>
          <span class="stat-number">{{ buses.length }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-route"></i></div>
        <div class="card-content">
          <span class="stat-label">Active Routes</span>
          <span class="stat-number">{{ uniqueRoutesCount }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-users"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Capacity</span>
          <span class="stat-number">{{ totalCapacity }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-check-circle"></i></div>
        <div class="card-content">
          <span class="stat-label">Operational Buses</span>
          <span class="stat-number">{{ operationalBuses }}</span>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search"></i>
        <input v-model="searchQuery" placeholder="Search by bus number or route..." class="search-input" @input="currentPage=1" />
      </div>
      <select v-model="filterRoute" class="filter-select" @change="currentPage=1">
        <option value="all">All Routes</option>
        <option v-for="r in routesList" :key="r" :value="r">{{ r }}</option>
      </select>
      <select v-model="filterStatus" class="filter-select" @change="currentPage=1">
        <option value="all">All Status</option>
        <option value="Operational">Operational</option>
        <option value="Maintenance">Maintenance</option>
        <option value="Retired">Retired</option>
      </select>
      <button @click="resetFilters" class="btn-clear"><i class="fas fa-eraser"></i> Reset</button>
    </div>

    <!-- Buses Table -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-list-ul"></i> Bus Fleet</h2>
        <span class="table-count">{{ filteredBuses.length }} buses</span>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Bus Number</th>
              <th>Route Name</th>
              <th>Driver Name</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Contact</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="bus in paginatedBuses" :key="bus.id">
              <td>{{ bus.busNumber }}</td>
              <td>{{ bus.routeName }}</td>
              <td>{{ bus.driverName || '—' }}</td>
              <td>{{ bus.capacity }}</td>
              <td><span :class="['status-badge', getStatusClass(bus.status)]">{{ bus.status }}</span></td>
              <td>{{ bus.contactNumber || '—' }}</td>
              <td class="actions-cell">

  <button
    @click="viewStudents(bus)"
    class="btn-icon view"
    title="View Students"
  >
    <i class="fas fa-eye"></i>
  </button>

<button
  @click="openAttendanceModal(bus)"
  class="btn-icon attendance"
  title="Attendance & Driver History"
>
  <i class="fas fa-user-check"></i>
</button>

  <button
    @click="openQrModal(bus)"
    class="btn-icon qr"
    title="Bus QR Code"
  >
    <i class="fas fa-qrcode"></i>
  </button>

  <button
    @click="openLiveTracking(bus)"
    class="btn-icon track"
    title="Live Bus Map (Student View)"
  >
    <i class="fas fa-map-marker-alt"></i>
  </button>

  <button
    @click="openEditModal(bus)"
    class="btn-icon edit"
    title="Edit Bus"
  >
    <i class="fas fa-pencil-alt"></i>
  </button>

  <button
    @click="deleteBus(bus.id)"
    class="btn-icon delete"
    title="Delete Bus"
  >
    <i class="fas fa-trash-alt"></i>
  </button>

</td>
            </tr>
            <tr v-if="filteredBuses.length === 0">
              <td colspan="7" class="empty-state">No buses found</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="pagination-controls" v-if="totalPages > 1">
        <button @click="prevPage" :disabled="currentPage===1" class="page-btn">Previous</button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button @click="nextPage" :disabled="currentPage===totalPages" class="page-btn">Next</button>
      </div>
    </div>

    <!-- View Students Modal -->
    <div v-if="showStudentsModal" class="modal-overlay" @click.self="closeStudentsModal">
      <div class="modal-content wide-modal">
        <div class="modal-header">
          <h2><i class="fas fa-users"></i> Students on Route: {{ selectedBus?.routeName }}</h2>
          <button class="modal-close" @click="closeStudentsModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="responsive-table">
            <table class="modern-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Student Name</th>
                  <th>Class & Section</th>
                  <th>Pickup Point</th>
                  <th>Drop Point</th>
                  <th>Contact</th>
                  <!-- <th>Fee Status</th> -->
                </tr>
              </thead>
              <tbody>
                <tr v-for="(student, idx) in studentsOnRoute" :key="student.id">
                  <td>{{ idx+1 }}</td>
                  <td>{{ student.name }}</td>
                  <td>Class {{ student.grade }} - {{ student.section }}</td>
                  <td>
  {{
    student.stage_name ||
    student.morning_stage ||
    '—'
  }}
</td>

<td>
  {{
    student.evening_stage ||
    student.stage_name ||
    '—'
  }}
</td>

<td>
  {{
    student.student_phone ||
    student.father_phone ||
    '—'
  }}
</td>
                  <!-- <td><span :class="['status-badge', getStudentFeeStatus(student)]">{{ getStudentFeeText(student) }}</span></td> -->
                </tr>
                <tr v-if="studentsOnRoute.length === 0">
                  <td colspan="7" class="empty-state">No students assigned to this route</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeStudentsModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Bus Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit Bus' : 'Add Bus' }}</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group"><label>Bus Number *</label><input v-model="form.busNumber" placeholder="e.g., TN-01-AB-1234" /></div>
          <div class="form-group"><label>Route Name *</label><input v-model="form.routeName" placeholder="e.g., Chennai - Tambaram" /></div>
          <div class="form-group"><label>Driver Name</label><select
  v-model="form.driverName"
  class="form-input"
>
  <option value="">Select Driver</option>

  <option
    v-for="driver in availableDrivers"
    :key="driver.id"
    :value="driver.name"
  >
    {{ driver.name }}
  </option>
</select></div>
          <div class="form-group"><label>Capacity</label><input type="number" v-model.number="form.capacity" min="10" max="80" /></div>
          <div class="form-group">
  <div
    style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:10px;
    "
  >
    <label>Stages & Fees</label>

    <button
      type="button"
      class="btn-primary"
      @click="addStage"
    >
      <i class="fas fa-plus"></i>
    </button>
  </div>

  <div
    v-for="(stage,index) in form.stages"
    :key="index"
    class="stage-row"
  >
    <input
      v-model="stage.stageName"
      placeholder="Stage Name"
    />

    <input
      v-model.number="stage.fee"
      type="number"
      placeholder="Fee Amount"
    />

    <input
      v-model="stage.latitude"
      type="number"
      step="any"
      placeholder="Latitude (optional)"
    />

    <input
      v-model="stage.longitude"
      type="number"
      step="any"
      placeholder="Longitude (optional)"
    />

    <button
      type="button"
      class="btn-delete-stage"
      @click="removeStage(index)"
      v-if="form.stages.length > 1"
    >
      <i class="fas fa-trash"></i>
    </button>
  </div>
</div>
          <div class="form-group"><label>Status</label><select v-model="form.status"><option>Operational</option><option>Maintenance</option><option>Retired</option></select></div>
          <div class="form-group"><label>Contact Number</label><input v-model="form.contactNumber" placeholder="Phone number" /></div>
          <div class="form-group">
            <label>
              Representative Login Password
              <span v-if="!isEditing">*</span>
              <span v-else class="password-hint">
                ({{ form.hasPassword ? 'leave blank to keep current password' : 'not set yet — enter at least 4 characters' }})
              </span>
            </label>
            <div class="password-input-wrap">
              <input
                v-model="form.password"
                :type="showBusPassword ? 'text' : 'password'"
                :placeholder="isEditing ? 'Enter new password to change' : 'Minimum 4 characters'"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="toggle-password-btn"
                @click="showBusPassword = !showBusPassword"
                tabindex="-1"
              >
                <i :class="showBusPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>
          <div class="form-group"><label>Remarks</label><textarea v-model="form.remarks" rows="2"></textarea></div>
        </div>
        <div class="modal-footer">
          <button @click="closeModal" class="btn-cancel">Cancel</button>
          <button @click="saveBus" class="btn-primary">Save</button>
        </div>
      </div>
    </div>
  </div>

  <div
  v-if="showAttendanceModal"
  class="modal-overlay"
  @click.self="showAttendanceModal = false"
>
  <div
    class="attendance-modal"
  >

    <div
      class="attendance-header"
    >
      <div>
        <h2>
          Bus Attendance Monitor — {{ attendanceBus?.busNumber }} ({{ attendanceBus?.routeName }})
        </h2>
      </div>

      <button
        class="modal-close"
        @click="
          showAttendanceModal=false
        "
      >
        ×
      </button>

    </div>

    <div class="attendance-top">

      <div class="filters attendance-filters">
        <div class="session-tabs">
          <button
            type="button"
            class="session-tab-btn"
            :class="{ active: attendanceSession === 'Morning' }"
            @click="changeAttendanceSession('Morning')"
          >
            <i class="fas fa-sun"></i> Morning (Pickup)
          </button>
          <button
            type="button"
            class="session-tab-btn"
            :class="{ active: attendanceSession === 'Evening' }"
            @click="changeAttendanceSession('Evening')"
          >
            <i class="fas fa-moon"></i> Evening (Drop)
          </button>
        </div>

        <select v-model="attendanceViewMode" @change="loadBusAttendance()">
          <option value="monthly">Monthly Overview</option>
          <option value="daily">Daily View</option>
        </select>

        <template v-if="attendanceViewMode === 'monthly'">
          <select v-model="attendanceMonth" @change="loadBusAttendance()">
            <option
              v-for="(mName, idx) in monthNames"
              :key="idx"
              :value="idx + 1"
            >
              {{ mName }}
            </option>
          </select>

          <select v-model="attendanceYear" @change="loadBusAttendance()">
            <option :value="2025">2025</option>
            <option :value="2026">2026</option>
            <option :value="2027">2027</option>
          </select>
        </template>

        <template v-else>
          <input
            type="date"
            v-model="attendanceDate"
            class="attendance-date-input"
            @change="loadBusAttendance()"
          />
        </template>

        <button
          class="btn-primary"
          @click="loadBusAttendance()"
        >
          <i class="fas fa-sync-alt"></i> Refresh
        </button>

      </div>

      <div class="summary-box">

        <div class="att-summary-pill">
          <span>Students</span>
          <b>{{ attendanceSummary.totalStudents }}</b>
        </div>

        <div class="att-summary-pill present-pill">
          <span>Present</span>
          <b>{{ attendanceSummary.presentDays }}</b>
        </div>

        <div class="att-summary-pill absent-pill">
          <span>Absent</span>
          <b>{{ attendanceSummary.absentDays }}</b>
        </div>

        <div v-if="attendanceViewMode === 'monthly'" class="att-summary-pill">
          <span>Attendance %</span>
          <b>{{ attendanceSummary.percentage }}%</b>
        </div>

        <div v-else class="att-summary-pill">
          <span>Not Marked</span>
          <b>{{ attendanceSummary.unmarkedCount }}</b>
        </div>

      </div>

    </div>

    <div class="attendance-table-wrapper">
      <!-- Last 7 Days Driver History -->
      <div class="driver-history-panel">
        <div class="driver-history-header">
          <h3><i class="fas fa-history"></i> Last 7 Days Driver Names</h3>
          <span v-if="driverHistoryNote" class="driver-history-note">{{ driverHistoryNote }}</span>
        </div>
        <div class="driver-history-grid">
          <div
            v-for="row in lastSevenDaysDriverRows"
            :key="row.date"
            class="driver-day-card"
          >
            <span class="driver-day-date">{{ row.label }}</span>
            <div class="driver-day-line">
              <small>AM:</small>
              <strong>{{ row.morningDriver || '—' }}</strong>
            </div>
            <div class="driver-day-line">
              <small>PM:</small>
              <strong>{{ row.eveningDriver || '—' }}</strong>
            </div>
          </div>
        </div>
      </div>

      <div v-if="attendanceLoading" class="empty-state">Loading attendance records...</div>

      <!-- Monthly Grid -->
      <table
        v-else-if="attendanceViewMode === 'monthly'"
        class="attendance-table"
      >

        <thead>

          <tr>

            <th>Student</th>
            <th>Class</th>
            <th
              v-for="day in monthDays"
              :key="day"
            >
              {{ day }}
            </th>

            <th>P</th>
            <th>A</th>
            <th>%</th>

          </tr>

        </thead>

        <tbody>

          <tr
            v-for="student in attendanceStudents"
            :key="student.id"
          >

            <td style="text-align: left; font-weight: 600;">
              {{ student.name }}
            </td>
            <td>{{ student.grade }} - {{ student.section }}</td>

            <td
              v-for="(status, index) in student.attendance"
              :key="index"
            >
              <span
                :class="{
                  present: status === 'P',
                  absent: status === 'A',
                  unmarked: !status
                }"
              >
                {{ status || '—' }}
              </span>
            </td>

            <td>{{ countStatus(student.attendance, 'P') }}</td>
            <td>{{ countStatus(student.attendance, 'A') }}</td>
            <td>{{ studentPercentage(student.attendance) }}%</td>

          </tr>

          <tr v-if="attendanceStudents.length === 0">
            <td :colspan="monthDays.length + 5" class="empty-state">
              No students assigned to this bus for {{ attendanceSession }} session
            </td>
          </tr>

        </tbody>

      </table>

      <!-- Daily List -->
      <table v-else class="modern-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Student Name</th>
            <th>Class & Section</th>
            <th>Stage</th>
            <th>Contact</th>
            <th>Status</th>
            <th>Marked At</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(student, idx) in attendanceDailyStudents" :key="student.id">
            <td>{{ idx + 1 }}</td>
            <td><strong>{{ student.name }}</strong></td>
            <td>{{ student.grade }} - {{ student.section }}</td>
            <td>{{ student.stage || '—' }}</td>
            <td>{{ student.phone || '—' }}</td>
            <td>
              <span v-if="student.status === 'P'" class="status-badge status-paid">Present</span>
              <span v-else-if="student.status === 'A'" class="status-badge status-pending">Absent</span>
              <span v-else class="status-badge status-partial">Not Marked</span>
            </td>
            <td>{{ student.markedAt || '—' }}</td>
          </tr>
          <tr v-if="attendanceDailyStudents.length === 0">
            <td colspan="7" class="empty-state">
              No students assigned to this bus for {{ attendanceSession }} session
            </td>
          </tr>
        </tbody>
      </table>

    </div>

  </div>
</div>

<!-- Bus QR Code Modal -->
<div v-if="showQrModal" class="modal-overlay" @click.self="closeQrModal">
  <div class="modal-content qr-modal">
    <div class="modal-header">
      <h2><i class="fas fa-qrcode"></i> Bus QR Sticker — {{ qrBus?.busNumber }}</h2>
      <button class="modal-close" @click="closeQrModal">&times;</button>
    </div>
    <div class="modal-body qr-modal-body">
      <p class="qr-bus-route">{{ qrBus?.routeName }}</p>
      <div class="qr-preview-box">
        <p v-if="qrLoading" class="empty-state">Generating QR code...</p>
        <p v-else-if="qrError" class="qr-error-text">{{ qrError }}</p>
        <img v-else-if="qrDataUrl" :src="qrDataUrl" :alt="`QR code for ${qrBus?.busNumber}`" class="qr-preview-img" />
      </div>
      <p class="qr-helper-text">
        Stick this QR code inside the bus. The driver scans it on <strong>/bus-login</strong> to auto-select this bus and then signs in with their password.
      </p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn-secondary" @click="closeQrModal">Close</button>
      <button type="button" class="btn-secondary" :disabled="!qrDataUrl" @click="downloadBusQr">
        <i class="fas fa-download"></i> Download PNG
      </button>
      <button type="button" class="btn-primary" :disabled="!qrDataUrl" @click="printBusQr">
        <i class="fas fa-print"></i> Print Sticker
      </button>
    </div>
  </div>
</div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import BASE_API from '@/config/api'
import { resolveAppUrl, copyToClipboard } from '@/utils/clipboard'
import { generateQrDataUrl } from '@/utils/qrcode'

const router = useRouter()
const busLoginUrl = computed(() => resolveAppUrl(router, '/bus-login'))
const studentTrackingUrl = computed(() => resolveAppUrl(router, '/bus-tracking'))
const busUrlCopied = ref(false)
const trackingUrlCopied = ref(false)
let busCopyTimer = null
let trackingCopyTimer = null

async function copyBusLoginUrl() {
  const ok = await copyToClipboard(busLoginUrl.value)
  if (!ok) {
    alert('Unable to copy URL. Please copy it manually.')
    return
  }
  busUrlCopied.value = true
  if (busCopyTimer) clearTimeout(busCopyTimer)
  busCopyTimer = setTimeout(() => {
    busUrlCopied.value = false
  }, 2000)
}

async function copyStudentTrackingUrl() {
  const ok = await copyToClipboard(studentTrackingUrl.value)
  if (!ok) {
    alert('Unable to copy URL. Please copy it manually.')
    return
  }
  trackingUrlCopied.value = true
  if (trackingCopyTimer) clearTimeout(trackingCopyTimer)
  trackingCopyTimer = setTimeout(() => {
    trackingUrlCopied.value = false
  }, 2000)
}

function openLiveTracking(bus) {
  const href = router.resolve({
    path: '/bus-tracking',
    query: { bus_id: String(bus.id) }
  }).href
  window.open(href, '_blank', 'noopener')
}

// ==================== BUS QR CODE MODAL ====================
const showQrModal = ref(false)
const qrBus = ref(null)
const qrDataUrl = ref('')
const qrLoading = ref(false)
const qrError = ref('')

async function openQrModal(bus) {
  qrBus.value = bus
  qrDataUrl.value = ''
  qrError.value = ''
  qrLoading.value = true
  showQrModal.value = true

  try {
    const qrTarget = `${busLoginUrl.value}?bus_id=${encodeURIComponent(bus.id)}&bus_number=${encodeURIComponent(bus.busNumber || '')}`
    qrDataUrl.value = await generateQrDataUrl(qrTarget, 260)
    if (!qrDataUrl.value) {
      qrError.value = 'Unable to generate QR image.'
    }
  } catch (err) {
    console.error('QR generation failed:', err)
    qrError.value = 'Failed to load QR generator. Please check your internet connection.'
  } finally {
    qrLoading.value = false
  }
}

function closeQrModal() {
  showQrModal.value = false
  qrBus.value = null
  qrDataUrl.value = ''
  qrError.value = ''
}

function downloadBusQr() {
  if (!qrDataUrl.value || !qrBus.value) return
  const link = document.createElement('a')
  link.href = qrDataUrl.value
  link.download = `bus-qr-${String(qrBus.value.busNumber || qrBus.value.id).replace(/[^a-zA-Z0-9_-]/g, '_')}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function printBusQr() {
  if (!qrDataUrl.value || !qrBus.value) return
  const win = window.open('', '_blank', 'width=420,height=520')
  if (!win) return
  const safeBusNum = String(qrBus.value.busNumber || '').replace(/[<>&"]/g, '')
  const safeRoute = String(qrBus.value.routeName || '').replace(/[<>&"]/g, '')
  win.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Bus QR - ${safeBusNum}</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 32px; color: #0f172a; }
          .card { border: 2px solid #0f172a; border-radius: 16px; padding: 24px; display: inline-block; }
          h1 { margin: 0 0 6px; font-size: 24px; }
          p { margin: 4px 0 18px; color: #475569; font-size: 14px; }
          img { width: 240px; height: 240px; }
          .foot { margin-top: 14px; font-size: 12px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>${safeBusNum}</h1>
          <p>${safeRoute}</p>
          <img src="${qrDataUrl.value}" alt="Bus QR" />
          <div class="foot">Scan to start bus trip &amp; attendance</div>
        </div>
        <script>window.onload = function(){ window.print(); };<\/script>
      </body>
    </html>
  `)
  win.document.close()
}
// ==================== BUS DATA ====================


const buses = ref([])
async function loadBuses() {
  try {
    // 1. Get Buses
const response = await fetch(
  `${BASE_API}/transport/get_buses.php`
)

    const result = await response.json()

buses.value = (result.data || []).map(bus => ({
  id: bus.id,
  busNumber: bus.busNumber || bus.bus_number,
  routeName: bus.routeName || bus.route_name,
  driverName: bus.driverName || bus.driver_name,
  capacity: Number(bus.capacity),
  status: bus.status,
  contactNumber: bus.contactNumber || bus.contact_number,
  remarks: bus.remarks,
  stages: bus.stages || [],
  hasPassword: Boolean(bus.hasPassword),
  createdAt: bus.created_at
}))
  } catch (error) {
    console.error(error)
  }
}

// ==================== STUDENT HELPERS (using correct localStorage key) ====================

// ==================== BUS STATS ====================
const uniqueRoutesCount = computed(() => new Set(buses.value.map(b => b.routeName)).size)
const totalCapacity = computed(() => buses.value.reduce((sum, b) => sum + (b.capacity || 0), 0))
const operationalBuses = computed(() => buses.value.filter(b => b.status === 'Operational').length)

// ==================== FILTERS & PAGINATION ====================
const searchQuery = ref('')
const filterRoute = ref('all')
const filterStatus = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const drivers = ref([])



const showAttendanceModal = ref(false)
const attendanceBus = ref(null)
const attendanceSession = ref('Morning')
const attendanceViewMode = ref('monthly')
const attendanceDate = ref(new Date().toISOString().split('T')[0])
const attendanceMonth = ref(new Date().getMonth() + 1)
const attendanceYear = ref(new Date().getFullYear())
const attendanceStudents = ref([])
const attendanceDailyStudents = ref([])
const attendanceLoading = ref(false)

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const attendanceSummary = ref({
  totalStudents: 0,
  presentDays: 0,
  absentDays: 0,
  unmarkedCount: 0,
  percentage: 0
})

const driverHistoryRecords = ref([])
const driverHistoryNote = ref('')

const lastSevenDaysDriverRows = computed(() => {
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

async function loadDriverHistory(busId) {
  if (!busId) return
  driverHistoryNote.value = ''
  try {
    const res = await fetch(`${BASE_API}/transport/get_bus_driver_history.php?bus_id=${encodeURIComponent(busId)}&days=7`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (data.success && Array.isArray(data.data || data.history)) {
      driverHistoryRecords.value = data.data || data.history
      if (driverHistoryRecords.value.length === 0) {
        driverHistoryNote.value = 'No trip logs recorded in the last 7 days.'
      }
    } else {
      driverHistoryRecords.value = []
      driverHistoryNote.value = data.message || 'No driver history recorded yet.'
    }
  } catch (err) {
    console.warn('Driver history endpoint unavailable:', err)
    driverHistoryRecords.value = []
    driverHistoryNote.value = 'Waiting for backend get_bus_driver_history.php endpoint.'
  }
}

async function openAttendanceModal(bus) {
  attendanceBus.value = bus
  attendanceSession.value = 'Morning'
  attendanceViewMode.value = 'monthly'
  driverHistoryRecords.value = []
  driverHistoryNote.value = ''
  showAttendanceModal.value = true
  await Promise.all([loadBusAttendance(), loadDriverHistory(bus.id)])
}

async function changeAttendanceSession(session) {
  attendanceSession.value = session
  await loadBusAttendance()
}

const daysInMonth = computed(() => {
  return new Date(
    attendanceYear.value,
    attendanceMonth.value,
    0
  ).getDate()
})

const monthDays = computed(() => {
  return Array.from(
    { length: daysInMonth.value },
    (_, i) => i + 1
  )
})

function countStatus(attendance, target) {
  return (attendance || []).filter(d => d === target).length
}

function studentPercentage(attendance) {
  const present = countStatus(attendance, 'P')
  const absent = countStatus(attendance, 'A')
  const marked = present + absent
  return marked > 0 ? Math.round((present / marked) * 100) : 0
}

async function loadBusAttendance() {
  if (!attendanceBus.value) return
  attendanceLoading.value = true

  try {
    const params = new URLSearchParams({
      bus_id: String(attendanceBus.value.id),
      session: attendanceSession.value,
      mode: attendanceViewMode.value
    })

    if (attendanceViewMode.value === 'monthly') {
      params.set('month', String(attendanceMonth.value))
      params.set('year', String(attendanceYear.value))
    } else {
      params.set('date', attendanceDate.value)
    }

    const res = await fetch(`${BASE_API}/transport/get_bus_attendance.php?${params.toString()}`)
    const result = await res.json()

    if (!result.success) {
      throw new Error(result.message || 'Failed to load bus attendance')
    }

    const embeddedHistory = result.driver_history || result.driverHistory
    if (Array.isArray(embeddedHistory) && embeddedHistory.length > 0 && driverHistoryRecords.value.length === 0) {
      driverHistoryRecords.value = embeddedHistory
      driverHistoryNote.value = ''
    }

    if (attendanceViewMode.value === 'monthly') {
      attendanceStudents.value = result.students || []
      attendanceSummary.value = {
        totalStudents: result.summary?.totalStudents || 0,
        presentDays: result.summary?.presentDays || 0,
        absentDays: result.summary?.absentDays || 0,
        unmarkedCount: 0,
        percentage: result.summary?.percentage || 0
      }
    } else {
      attendanceDailyStudents.value = result.students || []
      attendanceSummary.value = {
        totalStudents: result.summary?.totalStudents || 0,
        presentDays: result.summary?.presentCount || 0,
        absentDays: result.summary?.absentCount || 0,
        unmarkedCount: result.summary?.unmarkedCount || 0,
        percentage: 0
      }
    }
  } catch (err) {
    console.error('Error loading bus attendance:', err)
    attendanceStudents.value = []
    attendanceDailyStudents.value = []
    attendanceSummary.value = {
      totalStudents: 0,
      presentDays: 0,
      absentDays: 0,
      unmarkedCount: 0,
      percentage: 0
    }
  } finally {
    attendanceLoading.value = false
  }
}
async function loadDrivers() {

  // 2. Get Available Drivers
const response = await fetch(
  `${BASE_API}/transport/get_available_drivers.php`
)

  const result = await response.json()

  drivers.value = result.data || []
}

const routesList = computed(() => [...new Set(buses.value.map(b => b.routeName))])
const filteredBuses = computed(() => {
  let result = buses.value
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(b => b.busNumber.toLowerCase().includes(q) || b.routeName.toLowerCase().includes(q))
  }
  if (filterRoute.value !== 'all') result = result.filter(b => b.routeName === filterRoute.value)
  if (filterStatus.value !== 'all') result = result.filter(b => b.status === filterStatus.value)
  return result
})
const totalPages = computed(() => Math.ceil(filteredBuses.value.length / itemsPerPage.value))
const paginatedBuses = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  return filteredBuses.value.slice(start, start + itemsPerPage.value)
})
function prevPage() { if (currentPage.value > 1) currentPage.value-- }
function nextPage() { if (currentPage.value < totalPages.value) currentPage.value++ }
function resetFilters() {
  searchQuery.value = ''
  filterRoute.value = 'all'
  filterStatus.value = 'all'
  currentPage.value = 1
}

// ==================== BUS CRUD ====================
const showModal = ref(false)
const isEditing = ref(false)
const showBusPassword = ref(false)
const form = ref({
  id: null,
  busNumber: '',
  routeName: '',
  driverName: '',
  capacity: 40,
  status: 'Operational',
  contactNumber: '',
  password: '',
  hasPassword: false,
  remarks: '',

  stages: [
    {
      stageName: '',
      fee: 0,
      latitude: '',
      longitude: ''
    }
  ]
})
function addStage() {
  form.value.stages.push({
    stageName: '',
    fee: 0,
    latitude: '',
    longitude: ''
  })
}

function removeStage(index) {
  form.value.stages.splice(index, 1)
}
function openAddModal() {
  isEditing.value = false
  showBusPassword.value = false
  form.value = {
    id: null,
    busNumber: '',
    routeName: '',
    driverName: '',
    capacity: 40,
    status: 'Operational',
    contactNumber: '',
    password: '',
    hasPassword: false,
    remarks: '',

    stages: [
      {
        stageName: '',
        fee: 0,
        latitude: '',
        longitude: ''
      }
    ]
  }
  showModal.value = true
}
function openEditModal(bus) {
  isEditing.value = true
  showBusPassword.value = false

  form.value = {
    id: bus.id,
    busNumber: bus.busNumber || '',
    routeName: bus.routeName || '',
    driverName: bus.driverName || '',
    capacity: bus.capacity || 0,
    status: bus.status || 'Operational',
    contactNumber: bus.contactNumber || '',
    password: '',
    hasPassword: Boolean(bus.hasPassword),
    remarks: bus.remarks || '',
    stages: Array.isArray(bus.stages)
      ? JSON.parse(JSON.stringify(bus.stages))
      : []
  }

  showModal.value = true
}
const availableDrivers = computed(() => {

  return drivers.value.filter(driver => {

    const assignedBus = buses.value.find(
      bus =>
        bus.driverName === driver.name &&
        bus.id !== form.value.id
    )

    return !assignedBus
  })

})

function closeModal() { showModal.value = false }
async function saveBus() {

  if (!form.value.busNumber || !form.value.routeName) {
    alert('Bus Number and Route are required')
    return
  }

  if (!isEditing.value && (!form.value.password || form.value.password.trim().length < 4)) {
    alert('Representative password is required (minimum 4 characters)')
    return
  }

  if (isEditing.value && form.value.password && form.value.password.trim().length < 4) {
    alert('Representative password must be at least 4 characters')
    return
  }

  try {

    // 3. Add / Update Bus
const api = isEditing.value
  ? 'update_bus.php'
  : 'add_bus.php'

const response = await fetch(
  `${BASE_API}/transport/${api}`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(form.value)
  }
)

    const result = await response.json()

    if (result.success) {
      await loadBuses()
      closeModal()
      alert('Saved Successfully')
    } else {
      alert(result.message || 'Save Failed')
    }

  } catch (error) {
    console.error(error)
    alert('API Error')
  }
}
async function deleteBus(id) {

  if (!confirm('Delete this bus permanently?')) {
    return
  }

  try {

    // 4. Delete Bus
    const response = await fetch(
      `${BASE_API}/transport/delete_bus.php`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: id
        })
      }
    )

    const result = await response.json()

    if (result.success) {
      await loadBuses()
      alert('Bus Deleted Successfully')
    } else {
      alert(result.message || 'Delete Failed')
    }

  } catch (error) {
    console.error(error)
    alert('Delete API Error')
  }
}
function getStatusClass(status) {
  if (status === 'Operational') return 'status-paid'
  if (status === 'Maintenance') return 'status-partial'
  return 'status-pending'
}

// ==================== VIEW STUDENTS ON ROUTE ====================
const showStudentsModal = ref(false)
const selectedBus = ref(null)
const studentsOnRoute = ref([])


async function viewStudents(bus) {

  selectedBus.value = bus

  try {

    // 5. Get Students By Bus
const response = await fetch(
  `${BASE_API}/transport/get_students_by_bus.php?bus_id=${bus.id}`
)

    const result = await response.json()

console.log('BUS ID:', bus.id)
console.log('API RESULT:', result)

studentsOnRoute.value = result.data || []

console.log('STUDENTS:', studentsOnRoute.value)

showStudentsModal.value = true

  } catch(err) {

    console.error(err)

    studentsOnRoute.value = []

    showStudentsModal.value = true
  }
}
function closeStudentsModal() {
  showStudentsModal.value = false
  selectedBus.value = null
  studentsOnRoute.value = []
}

// ==================== DIAGNOSTIC ====================



onMounted(() => {
  loadBuses()
  loadDrivers()
})

onBeforeUnmount(() => {
  if (busCopyTimer) clearTimeout(busCopyTimer)
  if (trackingCopyTimer) clearTimeout(trackingCopyTimer)
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }
.admin-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 24px 32px;
  width: 100%;
}

.btn-secondary {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 8px 18px;
  border-radius: 40px;
  color: #1e293b;
  font-weight: 600;
  cursor: pointer;
  font-size: .75rem;
}
.btn-secondary:hover {
  background: #e2e8f0;
}

/* Summary cards */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 22px;
  margin-bottom: 40px;
}
.stat-card {
  background: white;
  border-radius: 28px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 18px;
  box-shadow: 0 8px 20px rgba(0,0,0,.05);
  border: 1px solid rgba(203,213,225,.4);
}
.card-icon {
  font-size: 1.4rem;
  background: #eef2ff;
  width: 54px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 30px;
  color: #3b82f6;
}
.card-content {
  display: flex;
  flex-direction: column;
}
.stat-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
}
.stat-number {
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
}

/* Filters */
.filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 22px;
  background: white;
  padding: 12px 20px;
  border-radius: 28px;
  align-items: center;
}
.search-wrapper {
  flex: 2;
  min-width: 200px;
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-radius: 40px;
  padding: 0 16px;
  gap: 8px;
}
.search-input {
  background: transparent;
  border: none;
  padding: 12px 0;
  width: 100%;
  outline: none;
  font-size: 0.8rem;
}
.filter-select {
  padding: 8px 16px;
  border-radius: 40px;
  border: 1px solid #e2e8f0;
  background: white;
  cursor: pointer;
  font-size: 0.8rem;
}
.btn-clear {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 8px 18px;
  border-radius: 30px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
}

/* Table */
.table-container {
  background: white;
  border-radius: 28px;
  padding: 20px 0;
  margin-top: 28px;
  overflow-x: auto;
  box-shadow: 0 12px 30px rgba(0,0,0,.05);
}
.table-header {
  display: flex;
  justify-content: space-between;
  padding: 0 24px 18px 24px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
}
.table-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
}
.table-count {
  background: #eef2ff;
  padding: 5px 12px;
  border-radius: 40px;
  font-size: .85rem;
  font-weight: 500;
}
.responsive-table {
  overflow-x: auto;
}
.modern-table {
  width: 100%;
  border-collapse: collapse;
  font-size: .75rem;
}
.modern-table th, .modern-table td {
  padding: 14px 12px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  white-space: nowrap;
}
.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  font-size: 0.7rem;
}
.actions-cell {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}
.btn-icon {
  background: none;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  padding: 6px;
  border-radius: 30px;
  transition: .2s;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.btn-icon.view { color: #3b82f6; }
.btn-icon.view:hover { background: #eef2ff; transform: scale(1.05); }
.btn-icon.edit { color: #f59e0b; }
.btn-icon.edit:hover { background: #fef3c7; transform: scale(1.05); }
.btn-icon.delete { color: #ef4444; }
.btn-icon.delete:hover { background: #fee2e2; transform: scale(1.05); }
.status-badge {
  padding: 4px 10px;
  border-radius: 30px;
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}
.status-paid { background: #dcfce7; color: #15803d; }
.status-partial { background: #fef3c7; color: #b45309; }
.status-pending { background: #fee2e2; color: #b91c1c; }
.empty-state {
  text-align: center;
  padding: 32px;
  color: #64748b;
}
.pagination-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 12px;
}
.page-btn {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 6px 14px;
  border-radius: 30px;
  cursor: pointer;
  font-size: 0.7rem;
}
.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.page-info {
  font-size: 0.75rem;
  color: #475569;
}

/* Modals */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
}
.modal-content {
  background: white;
  border-radius: 28px;
  width: 90%;
  max-width: 520px;
  max-height: 85vh;
  overflow-y: auto;
}
.wide-modal {
  max-width: 900px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid #e2e8f0;
}
.modal-close {
  font-size: 24px;
  background: none;
  border: none;
  cursor: pointer;
}
.modal-body {
  padding: 20px;
}
.form-group {
  margin-bottom: 16px;
}
.form-group label {
  display: block;
  font-weight: 600;
  font-size: .75rem;
  margin-bottom: 6px;
}
.form-group input, .form-group select, .form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 14px;
  font-size: 0.75rem;
}
.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.btn-cancel, .btn-secondary {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 40px;
  cursor: pointer;
  font-size: 0.7rem;
}
.btn-primary {
  background: #3b82f6;
  border: none;
  padding: 6px 16px;
  border-radius: 40px;
  color: white;
  font-size: 0.7rem;
  cursor: pointer;
}

@media (max-width: 768px) {
  .admin-container { padding: 16px; }
  .cards-grid { grid-template-columns: repeat(2,1fr); gap: 12px; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper, .filter-select, .btn-clear { width: 100%; }
  .modern-table th, .modern-table td { padding: 10px 8px; white-space: normal; }
}
@media (max-width: 480px) {
  .cards-grid { grid-template-columns: 1fr; }
}
.stage-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.stage-row input {
  flex: 1 1 120px;
  min-width: 110px;
}

.btn-delete-stage {
  width: 40px;
  border: none;
  background: #ef4444;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}

.attendance-modal{
  width:95%;
  max-width:1400px;
  background:#fff;
  border-radius:20px;
  max-height:95vh;
  overflow:auto;
}

.attendance-header{
  display:flex;
  justify-content:space-between;
  padding:20px;
  border-bottom:1px solid #eee;
}

.attendance-top{
  padding:20px;
}

.summary-box{
  display:flex;
  gap:20px;
  margin-top:20px;
}

.attendance-table-wrapper{
  overflow:auto;
  padding:20px;
}

.attendance-table{
  border-collapse:collapse;
  width:max-content;
  min-width:100%;
}

.attendance-table th,
.attendance-table td{
  border:1px solid #eee;
  padding:8px;
  text-align:center;
}

.present{
  color:#16a34a;
  font-weight:700;
}

.absent{
  color:#ef4444;
  font-weight:700;
}

.unmarked {
  color: #cbd5e1;
}

.password-hint {
  font-weight: 400;
  color: #64748b;
  font-size: 0.7rem;
}

.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrap input {
  padding-right: 38px;
}

.toggle-password-btn {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 4px;
}

.attendance-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.attendance-filters select,
.attendance-date-input {
  padding: 7px 12px;
  border-radius: 20px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  font-size: 0.8rem;
  font-weight: 500;
  color: #1e293b;
}

.session-tabs {
  display: inline-flex;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 3px;
  gap: 4px;
}

.session-tab-btn {
  border: none;
  background: transparent;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.session-tab-btn.active {
  background: #3b82f6;
  color: #ffffff;
}

.att-summary-pill {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.75rem;
  color: #64748b;
}

.att-summary-pill b {
  font-size: 1rem;
  color: #0f172a;
}

.att-summary-pill.present-pill b {
  color: #16a34a;
}

.att-summary-pill.absent-pill b {
  color: #dc2626;
}

.bus-login-url-card {
  background: white;
  border-radius: 22px;
  padding: 14px 20px;
  margin-bottom: 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border: 1px solid rgba(203, 213, 225, 0.55);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.04);
}

.bus-url-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bus-url-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #eef2ff;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.bus-url-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: #0f172a;
}

.bus-url-sub {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 2px;
}

.bus-url-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 260px;
  max-width: 520px;
}

.bus-url-input {
  flex: 1;
  min-width: 0;
  padding: 9px 14px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.78rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  outline: none;
}

.bus-url-input:focus {
  border-color: #3b82f6;
  background: #ffffff;
}

.btn-copy-url {
  border: none;
  background: #3b82f6;
  color: white;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  transition: background 0.2s ease, transform 0.15s ease;
}

.btn-copy-url:hover {
  background: #2563eb;
}

.btn-copy-url.copied {
  background: #16a34a;
}

@media (max-width: 768px) {
  .bus-url-actions {
    width: 100%;
    max-width: none;
    min-width: 0;
  }
}

.btn-icon.qr { color: #7c3aed; }
.btn-icon.qr:hover { background: #f3e8ff; transform: scale(1.05); }
.btn-icon.track { color: #059669; }
.btn-icon.track:hover { background: #d1fae5; transform: scale(1.05); }

.qr-modal {
  max-width: 440px;
}

.qr-modal-body {
  text-align: center;
}

.qr-bus-route {
  font-size: 0.85rem;
  color: #475569;
  margin-bottom: 14px;
}

.qr-preview-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 260px;
  min-height: 260px;
  padding: 14px;
  border-radius: 18px;
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
  margin-bottom: 14px;
}

.qr-preview-img {
  width: 240px;
  height: 240px;
  display: block;
}

.qr-error-text {
  color: #dc2626;
  font-size: 0.82rem;
}

.qr-helper-text {
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.45;
}

.driver-history-panel {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 14px 16px;
  margin-bottom: 18px;
}

.driver-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.driver-history-header h3 {
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.driver-history-note {
  font-size: 0.74rem;
  color: #64748b;
}

.driver-history-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}

.driver-day-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.driver-day-date {
  font-size: 0.72rem;
  font-weight: 700;
  color: #2563eb;
}

.driver-day-line {
  font-size: 0.76rem;
  color: #334155;
  display: flex;
  gap: 4px;
  align-items: baseline;
}

.driver-day-line small {
  color: #64748b;
  font-weight: 600;
}
</style>
