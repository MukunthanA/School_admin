<template>
  <div class="calendar-details-container">
    <div class="header">
      <div class="title-section">

        <button @click="goBack" class="back-btn">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <div class="icon-wrapper">
          <i class="fas fa-calendar-day"></i>
        </div>
        <h1 class="title">

          Attendance Details - {{ formattedDate }}
        </h1>
      </div>
    </div>

    <div class="summary-cards" v-if="details.length > 0">
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-chalkboard-teacher"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Sections</span>
          <p class="stat-number">{{ details.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-check-circle"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Present</span>
          <p class="stat-number">{{ totalPresent }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-times-circle"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Absent</span>
          <p class="stat-number">{{ totalAbsent }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-percent"></i></div>
        <div class="card-content">
          <span class="stat-label">Avg Attendance</span>
          <p class="stat-number">{{ averagePercentage }}%</p>
        </div>
      </div>
    </div>

    <div class="table-wrapper" v-if="details.length > 0">
      <div class="table-header">
        <h2><i class="fas fa-clipboard-list"></i> Section-wise Details</h2>
        <div class="table-actions">
          <button @click="exportDetails" class="btn-export">
            <i class="fas fa-file-excel"></i> Export
          </button>
        </div>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Grade</th>
              <th>Section</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Half Day</th>
              <th>Total</th>
              <th>Percentage</th>
              <th>Marked By</th>
              <th>Marked Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in details" :key="item.grade + item.section">
              <td>{{ index + 1 }}</td>
              <td><span class="grade-badge">{{ item.grade }}</span></td>
              <td><span class="section-badge">{{ item.section }}</span></td>
              <td><span class="badge present">{{ item.present }}</span></td>
              <td><span class="badge absent">{{ item.absent }}</span></td>
              <td><span class="badge half">{{ item.halfday || 0 }}</span></td>
              <td>{{ item.total || item.present + item.absent }}</td>
              <td>
                <span class="percentage-badge" :class="getPercentageClass(item.percentage)">
                  {{ item.percentage }}%
                </span>
              </td>
              <td>
                <span v-if="item.marked_by" class="teacher-badge">
                  <i class="fas fa-user-tie"></i>
                  {{ item.marked_by.teacher_name }}
                </span>
                <span v-else class="not-marked">—</span>
              </td>
              <td>
                <span v-if="item.marked_time" class="time-badge">
                  <i class="fas fa-clock"></i>
                  {{ item.marked_time }}
                </span>
                <span v-else class="not-marked">—</span>
              </td>
              <td>
                <button @click="viewSectionDetails(item)" class="btn-small">
                  <i class="fas fa-eye"></i> View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Absent Students List -->
    <div class="absent-students-wrapper" v-if="absentStudents.length > 0">
      <div class="absent-header">
        <h2><i class="fas fa-user-times"></i> Absent Students List</h2>
        <span class="absent-count-badge">{{ absentStudents.length }} Students</span>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Roll No</th>
              <th>Student Name</th>
              <th>Grade</th>
              <th>Section</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(student, index) in absentStudents" :key="student.id">
              <td>{{ index + 1 }}</td>
              <td><strong>{{ student.roll_no }}</strong></td>
              <td>
                <div class="student-cell">
                  <div class="avatar absent-avatar">{{ getInitials(student.name) }}</div>
                  <span>{{ student.name }}</span>
                </div>
              </td>
              <td>{{ student.grade }}</td>
              <td>{{ student.section }}</td>
              <td>{{ student.remark || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else-if="details.length === 0" class="empty-state">
      <i class="fas fa-calendar-times"></i>
      <h3>No Attendance Records</h3>
      <p>No attendance was marked on {{ formattedDate }}</p>
    </div>
  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'

const router = useRouter()
const route = useRoute()
const details = ref([])
const absentStudents = ref([])
const selectedDate = ref('')
const isLoading = ref(false)

const formattedDate = computed(() => {
  if (!selectedDate.value) return ''
  const date = new Date(selectedDate.value)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
})

const totalPresent = computed(() => {
  return details.value.reduce((sum, item) => sum + (item.present || 0), 0)
})

const totalAbsent = computed(() => {
  return details.value.reduce((sum, item) => sum + (item.absent || 0), 0)
})

const totalHalfDay = computed(() => {
  return details.value.reduce((sum, item) => sum + (item.halfday || 0), 0)
})

const averagePercentage = computed(() => {
  if (details.value.length === 0) return 0
  const total = details.value.reduce((sum, item) => sum + (item.percentage || 0), 0)
  return Math.round(total / details.value.length)
})

const getInitials = (name) => {
  if (!name) return '?'
  return name.charAt(0).toUpperCase()
}

const getPercentageClass = (percentage) => {
  if (percentage >= 90) return 'high'
  if (percentage >= 75) return 'medium'
  if (percentage >= 50) return 'low'
  return 'very-low'
}

const goBack = () => {
  router.push('/attendance')
}

const viewSectionDetails = (item) => {
  router.push({
    path: '/attendance/section-details',
    query: {
      // IMPORTANT:
      // Send grade ID to section-details API
      grade_id: item.grade_id,

      // Send grade value also for display/fallback
      grade: item.grade,

      section: item.section,
      date: selectedDate.value
    }
  })
}

const exportDetails = () => {
  if (details.value.length === 0) return

  let csv = "Grade,Section,Present,Absent,Half Day,Total,Percentage,Marked By,Marked Time\n"
  details.value.forEach(item => {
    const total = item.total || item.present + item.absent + (item.halfday || 0)
    const teacherName = item.marked_by?.teacher_name || 'Not Marked'
    const markedTime = item.marked_time || 'Not Marked'
    csv += `"${item.grade}","${item.section}",${item.present || 0},${item.absent || 0},${item.halfday || 0},${total},${item.percentage || 0}%,"${teacherName}","${markedTime}"\n`
  })

  // Add absent students
  if (absentStudents.value.length > 0) {
    csv += "\n\nAbsent Students List\n"
    csv += "Roll No,Student Name,Grade,Section,Remarks\n"
    absentStudents.value.forEach(student => {
      csv += `"${student.roll_no}","${student.name}","${student.grade}","${student.section}","${student.remark || ''}"\n`
    })
  }

  downloadCSV(csv, `attendance_details_${selectedDate.value}.csv`)
}

const downloadCSV = (csv, filename) => {
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const fetchDetails = async () => {
  try {
    isLoading.value = true
    const date = route.query.date
    if (!date) {
      router.push('/attendance')
      return
    }
    selectedDate.value = date

    const res = await axios.get(`${BASE_API}/attendance/date-details.php`, {
      params: { date }
    })

    details.value = res.data.data || []
    absentStudents.value = res.data.absent_students || []

    console.log('Details:', details.value)
    console.log('Absent Students:', absentStudents.value)
  } catch (err) {
    console.error('Error fetching details:', err)
    details.value = []
    absentStudents.value = []
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchDetails()
})
</script>

<style scoped>
.calendar-details-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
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

/* Table Wrapper */
.table-wrapper,
.absent-students-wrapper {
  background: white;
  border-radius: 18px;
  padding: 0;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #e2e8f0;
  margin-bottom: 24px;
}

.table-header,
.absent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
  gap: 12px;
}

.table-header h2,
.absent-header h2 {
  font-size: 1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.absent-count-badge {
  background: #fee2e2;
  color: #dc2626;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.table-actions {
  display: flex;
  gap: 10px;
}

.btn-export {
  background: #10b981;
  color: white;
  border: none;
  padding: 7px 16px;
  border-radius: 20px;
  font-size: 0.8rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s;
}

.btn-export:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.btn-small {
  background: #eef2ff;
  border: none;
  padding: 5px 12px;
  border-radius: 16px;
  font-size: 0.75rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s;
}

.btn-small:hover {
  background: #dbeafe;
}

/* Table */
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
  font-size: 0.7rem;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.modern-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

/* Badges */
.badge {
  padding: 3px 10px;
  border-radius: 14px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
  text-align: center;
  min-width: 30px;
}

.badge.present {
  background: #dcfce7;
  color: #15803d;
}

.badge.absent {
  background: #fee2e2;
  color: #dc2626;
}

.badge.half {
  background: #fef3c7;
  color: #ca8a04;
}

.grade-badge {
  background: #dbeafe;
  color: #1e40af;
  padding: 3px 10px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.75rem;
}

.section-badge {
  background: #f1f5f9;
  color: #475569;
  padding: 3px 10px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.75rem;
}

.percentage-badge {
  padding: 3px 10px;
  border-radius: 14px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
  min-width: 50px;
  text-align: center;
}

.percentage-badge.high {
  background: #dcfce7;
  color: #15803d;
}

.percentage-badge.medium {
  background: #fef3c7;
  color: #ca8a04;
}

.percentage-badge.low {
  background: #fee2e2;
  color: #dc2626;
}

.percentage-badge.very-low {
  background: #fecaca;
  color: #991b1b;
}

/* Teacher Badges */
.teacher-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 14px;
  font-size: 0.7rem;
  font-weight: 500;
}

.teacher-badge i {
  font-size: 0.65rem;
}

.time-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: #f1f5f9;
  color: #475569;
  border-radius: 14px;
  font-size: 0.7rem;
}

.time-badge i {
  font-size: 0.6rem;
}

.not-marked {
  color: #94a3b8;
  font-size: 0.8rem;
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
  flex-shrink: 0;
}

.avatar.absent-avatar {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
}

.empty-state i {
  font-size: 4rem;
  color: #cbd5e1;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 1.2rem;
  color: #475569;
  margin-bottom: 8px;
}

.empty-state p {
  color: #94a3b8;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 18px;
}

.loading-state i {
  font-size: 2rem;
  color: #3b82f6;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive */
@media (max-width: 1200px) {
  .modern-table {
    font-size: 0.7rem;
  }

  .modern-table th,
  .modern-table td {
    padding: 8px 12px;
  }
}

@media (max-width: 768px) {
  .calendar-details-container {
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

  .table-header,
  .absent-header {
    flex-direction: column;
    align-items: stretch;
  }

  .table-actions {
    width: 100%;
  }

  .btn-export {
    width: 100%;
    justify-content: center;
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

  .title-section {
    flex-wrap: wrap;
  }

  .back-btn {
    width: 100%;
    justify-content: center;
  }
}

/* Print Styles */
@media print {
  .calendar-details-container {
    background: white;
    padding: 20px;
  }

  .back-btn,
  .btn-export,
  .table-actions {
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
</style>
