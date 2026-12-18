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
            Driver: {{ busInfo.driverName || 'N/A' }}
            <span v-if="busInfo.contactNumber"> · {{ busInfo.contactNumber }}</span>
          </p>
        </div>
      </div>

      <button type="button" class="logout-btn" @click="logout">
        <i class="fas fa-sign-out-alt"></i> Logout
      </button>
    </header>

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
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BASE_API from '@/config/api'

const router = useRouter()

const busInfo = ref({
  id: null,
  busNumber: '',
  routeName: '',
  driverName: '',
  contactNumber: ''
})

const session = ref('Morning')
const attendanceDate = ref(new Date().toISOString().split('T')[0])
const searchQuery = ref('')
const students = ref([])
const loading = ref(false)
const saving = ref(false)
const feedback = ref({ type: '', message: '' })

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
    const res = await fetch(`${BASE_API}/transport/get_bus_attendance.php?${params.toString()}`)
    const data = await res.json()

    if (data.success) {
      students.value = (data.students || []).map(s => ({
        ...s,
        status: s.status || null
      }))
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bus_id: busInfo.value.id,
        attendance_date: attendanceDate.value,
        session: session.value,
        marked_by: `Bus ${busInfo.value.busNumber}`,
        records: markedRecords
      })
    })
    const data = await res.json()

    if (data.success) {
      feedback.value = {
        type: 'success',
        message: `${session.value} attendance saved for ${data.saved_count} student(s) on ${attendanceDate.value}.`
      }
      await loadDailyAttendance()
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

const logout = () => {
  localStorage.removeItem('busRepLoggedIn')
  localStorage.removeItem('busRepSession')
  router.push('/bus-login')
}

onMounted(() => {
  const raw = localStorage.getItem('busRepSession')
  if (!raw) {
    router.push('/bus-login')
    return
  }
  try {
    busInfo.value = JSON.parse(raw)
    loadDailyAttendance()
  } catch {
    router.push('/bus-login')
  }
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
</style>
