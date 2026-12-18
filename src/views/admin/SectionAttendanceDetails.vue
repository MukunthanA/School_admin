<template>
  <div class="section-details-container">
    <!-- Header -->
    <div class="header">
      <div class="title-section">
        <button @click="goBack" class="back-btn">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <h1 class="title">
          <i class="fas fa-users"></i>
          {{ sectionInfo.grade_name || `Class ${sectionInfo.grade}` }}-{{ sectionInfo.section }}
          Attendance Details
        </h1>
      </div>
      <div class="header-actions">
        <button @click="exportSectionDetails" class="btn-export">
          <i class="fas fa-file-excel"></i> Export
        </button>
        <button @click="printSectionDetails" class="btn-print">
          <i class="fas fa-print"></i> Print
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="summary-cards">
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-users"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Students</span>
          <p class="stat-number">{{ students.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-check-circle"></i></div>
        <div class="card-content">
          <span class="stat-label">Present</span>
          <p class="stat-number">{{ presentCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-times-circle"></i></div>
        <div class="card-content">
          <span class="stat-label">Absent</span>
          <p class="stat-number">{{ absentCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-clock"></i></div>
        <div class="card-content">
          <span class="stat-label">Half Day</span>
          <p class="stat-number">{{ halfDayCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-percent"></i></div>
        <div class="card-content">
          <span class="stat-label">Attendance</span>
          <p class="stat-number">{{ attendancePercentage }}%</p>
        </div>
      </div>
    </div>

    <!-- Class Info -->
    <div class="class-info">
      <div class="info-grid">
        <div class="info-item">
          <span class="label">Grade</span>
          <span class="value">{{ sectionInfo.grade }}</span>
        </div>
        <div class="info-item">
          <span class="label">Section</span>
          <span class="value">{{ sectionInfo.section }}</span>
        </div>
        <div class="info-item">
          <span class="label">Date</span>
          <span class="value">{{ formattedDate }}</span>
        </div>
        <div class="info-item">
          <span class="label">Total Students</span>
          <span class="value">{{ students.length }}</span>
        </div>
        <div class="info-item">
          <span class="label">Attendance Rate</span>
          <span class="value" :style="{ color: attendanceColor }">
            {{ attendancePercentage }}%
          </span>
        </div>
      </div>
    </div>

    <!-- Students Table -->
    <div class="table-wrapper">
      <div class="table-header">
        <h2><i class="fas fa-clipboard-list"></i> Student Attendance List</h2>
        <div class="table-actions">
          <div class="filter-group">
            <select v-model="statusFilter" class="filter-select">
              <option value="all">All Students</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="half">Half Day</option>
            </select>
            <input
              type="text"
              v-model="searchQuery"
              placeholder="Search by name or roll..."
              class="search-input"
            />
          </div>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Roll No</th>
              <th>Student Name</th>
              <th>Status</th>
              <th>Remarks</th>
              <th>Marked At</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(student, index) in filteredStudents"
              :key="student.id"
              :class="getStatusClass(student.status)"
            >
              <td>{{ index + 1 }}</td>
              <td><strong>{{ student.roll_no }}</strong></td>
              <td>
                <div class="student-cell">
                  <div class="avatar">{{ getInitials(student.student_name) }}</div>
                  <span>{{ student.student_name }}</span>
                </div>
              </td>
              <td>
                <span class="status-badge" :class="getStatusBadgeClass(student.status)">
                  <i :class="getStatusIcon(student.status)"></i>
                  {{ student.status }}
                </span>
              </td>
              <td>{{ student.remarks || '—' }}</td>
              <td>{{ formatTime(student.marked_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-if="filteredStudents.length === 0" class="empty-state">
        <i class="fas fa-search"></i>
        <h3>No students found</h3>
        <p>Try adjusting your filters</p>
      </div>
    </div>

    <!-- Summary Footer -->
    <div class="summary-footer" v-if="students.length > 0">
      <div class="summary-stats">
        <span>Total: {{ students.length }}</span>
        <span class="present">Present: {{ presentCount }}</span>
        <span class="absent">Absent: {{ absentCount }}</span>
        <span class="half">Half Day: {{ halfDayCount }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'

const router = useRouter()
const route = useRoute()

// State
const students = ref([])
const sectionInfo = ref({
  grade: '',
  grade_id: '',
  grade_name: '',
  section: '',
  date: ''
})
const statusFilter = ref('all')
const searchQuery = ref('')
const isLoading = ref(false)

// Computed
const formattedDate = computed(() => {
  if (!sectionInfo.value.date) return ''
  const date = new Date(sectionInfo.value.date)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
})

const presentCount = computed(() => {
  return students.value.filter(s => s.status === 'Present').length
})

const absentCount = computed(() => {
  return students.value.filter(s => s.status === 'Absent').length
})

const halfDayCount = computed(() => {
  return students.value.filter(s =>
    s.status === 'Half First' || s.status === 'Half Second'
  ).length
})

const attendancePercentage = computed(() => {
  if (students.value.length === 0) return 0
  let points = 0
  students.value.forEach(s => {
    if (s.status === 'Present') points += 1
    else if (s.status === 'Half First' || s.status === 'Half Second') points += 0.5
  })
  return Math.round((points / students.value.length) * 100)
})

const attendanceColor = computed(() => {
  const percentage = attendancePercentage.value
  if (percentage >= 90) return '#10b981'
  if (percentage >= 75) return '#f59e0b'
  if (percentage >= 50) return '#f97316'
  return '#ef4444'
})

const filteredStudents = computed(() => {
  let filtered = students.value

  // Apply status filter
  if (statusFilter.value === 'present') {
    filtered = filtered.filter(s => s.status === 'Present')
  } else if (statusFilter.value === 'absent') {
    filtered = filtered.filter(s => s.status === 'Absent')
  } else if (statusFilter.value === 'half') {
    filtered = filtered.filter(s =>
      s.status === 'Half First' || s.status === 'Half Second'
    )
  }

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(s =>
      s.student_name.toLowerCase().includes(query) ||
      s.roll_no.toLowerCase().includes(query)
    )
  }

  return filtered
})

// Methods
const getInitials = (name) => {
  if (!name) return '?'
  return name.charAt(0).toUpperCase()
}

const getStatusClass = (status) => {
  if (status === 'Present') return 'row-present'
  if (status === 'Absent') return 'row-absent'
  if (status === 'Half First' || status === 'Half Second') return 'row-half'
  return ''
}

const getStatusBadgeClass = (status) => {
  if (status === 'Present') return 'present'
  if (status === 'Absent') return 'absent'
  if (status === 'Half First' || status === 'Half Second') return 'half'
  return ''
}

const getStatusIcon = (status) => {
  if (status === 'Present') return 'fas fa-check-circle'
  if (status === 'Absent') return 'fas fa-times-circle'
  if (status === 'Half First' || status === 'Half Second') return 'fas fa-clock'
  return ''
}

const formatTime = (timestamp) => {
  if (!timestamp) return '—'
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const goBack = () => {
  router.push('/attendance')
}

const exportSectionDetails = () => {
  if (students.value.length === 0) return

  let csv = "Roll No,Student Name,Status,Remarks,Marked At\n"
  students.value.forEach(s => {
    csv += `"${s.roll_no}","${s.student_name}","${s.status}","${s.remarks || ''}","${s.marked_at || ''}"\n`
  })

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `attendance_grade${sectionInfo.value.grade}_section${sectionInfo.value.section}_${sectionInfo.value.date}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const printSectionDetails = () => {
  window.print()
}

const fetchSectionDetails = async () => {
  try {
    isLoading.value = true

    const gradeId = route.query.grade_id
    const oldGrade = route.query.grade
    const section = route.query.section
    const date = route.query.date

    if ((!gradeId && !oldGrade) || !section || !date) {
      throw new Error('Missing required parameters')
    }

    /*
    |--------------------------------------------------------------------------
    | Store initial route information
    |--------------------------------------------------------------------------
    */

    sectionInfo.value = {
      grade: oldGrade || '',
      grade_id: gradeId || '',
      grade_name: '',
      section: section,
      date: date
    }

    /*
    |--------------------------------------------------------------------------
    | Fetch students
    |--------------------------------------------------------------------------
    */

    const response = await axios.get(
      `${BASE_API}/attendance/section-details.php`,
      {
        params: {
          grade_id: gradeId || '',
          grade: oldGrade || '',
          section: section,
          date: date
        }
      }
    )

    console.log('Section Details Response:', response.data)

    if (response.data.success) {

      students.value = response.data.data || []

      /*
      |--------------------------------------------------------------------------
      | IMPORTANT
      | Backend should return:
      |
      | grade_id   = 16
      | grade      = 2
      | grade_name = Grade 2
      |--------------------------------------------------------------------------
      */

      sectionInfo.value = {
        grade: response.data.grade ?? oldGrade ?? '',
        grade_id: response.data.grade_id ?? gradeId ?? '',
        grade_name: response.data.grade_name ?? '',
        section: response.data.section ?? section,
        date: response.data.attendance_date ?? date
      }

    } else {

      console.error(
        'Failed to fetch section details:',
        response.data.message
      )

      students.value = []

    }

  } catch (error) {

    console.error('Error fetching section details:', error)

    students.value = []

  } finally {

    isLoading.value = false

  }
}

// Lifecycle
onMounted(() => {
  fetchSectionDetails()
})
</script>

<style scoped>
.section-details-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
}

/* Header */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 14px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  padding: 8px 16px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.back-btn:hover {
  background: #f1f5f9;
  transform: translateX(-2px);
}

.title {
  font-size: 1.4rem;
  font-weight: 700;
  background: linear-gradient(135deg, #1e293b, #2d3a4f);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.title i {
  margin-right: 10px;
  color: #3b82f6;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-export {
  background: #10b981;
  color: white;
  border: none;
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 0.8rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn-export:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.btn-print {
  background: #6366f1;
  color: white;
  border: none;
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 0.8rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn-print:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #e2e8f0;
}

.card-icon {
  width: 44px;
  height: 44px;
  background: #eef2ff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #3b82f6;
}

.card-content {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.7rem;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

/* Class Info */
.class-info {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 24px;
  border: 1px solid #e2e8f0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-item .label {
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item .value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
  margin-top: 2px;
}

/* Table */
.table-wrapper {
  background: white;
  border-radius: 18px;
  padding: 0;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #e2e8f0;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
  gap: 12px;
}

.table-header h2 {
  font-size: 1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-select {
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  font-size: 0.8rem;
  background: white;
  cursor: pointer;
}

.search-input {
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  font-size: 0.8rem;
  outline: none;
  min-width: 200px;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.responsive-table {
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.modern-table th {
  text-align: left;
  padding: 12px 16px;
  background: #f8fafc;
  font-weight: 600;
  font-size: 0.75rem;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.modern-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.modern-table tbody tr {
  transition: background 0.2s;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

/* Row Status Colors */
.row-present {
  border-left: 3px solid #10b981;
}

.row-absent {
  border-left: 3px solid #ef4444;
}

.row-half {
  border-left: 3px solid #f59e0b;
}

/* Student Cell */
.student-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
  font-size: 0.75rem;
  text-transform: uppercase;
}

/* Status Badge */
.status-badge {
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.status-badge.present {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.absent {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.half {
  background: #fef3c7;
  color: #ca8a04;
}

/* Summary Footer */
.summary-footer {
  background: white;
  border-radius: 0 0 18px 18px;
  padding: 12px 20px;
  border-top: 1px solid #eef2ff;
  margin-top: 0;
}

.summary-stats {
  display: flex;
  gap: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.summary-stats .present {
  color: #15803d;
}

.summary-stats .absent {
  color: #dc2626;
}

.summary-stats .half {
  color: #ca8a04;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state i {
  font-size: 3rem;
  color: #cbd5e1;
  margin-bottom: 12px;
}

.empty-state h3 {
  font-size: 1.1rem;
  color: #475569;
  margin-bottom: 4px;
}

.empty-state p {
  color: #94a3b8;
}

/* Print Styles */
@media print {
  .section-details-container {
    background: white;
    padding: 20px;
  }

  .back-btn, .btn-export, .btn-print, .table-actions {
    display: none !important;
  }

  .header-actions {
    display: none !important;
  }

  .stat-card {
    break-inside: avoid;
    border: 1px solid #e2e8f0;
  }

  .modern-table tbody tr:hover {
    background: none;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .section-details-container {
    padding: 14px 18px;
  }

  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .title {
    font-size: 1.1rem;
  }

  .stat-number {
    font-size: 1.2rem;
  }

  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-group {
    flex-direction: column;
    width: 100%;
  }

  .filter-select, .search-input {
    width: 100%;
  }

  .table-header {
    flex-direction: column;
    align-items: stretch;
  }

  .table-actions {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }

  .header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: column;
  }

  .btn-export, .btn-print {
    width: 100%;
    justify-content: center;
  }
}
</style>
