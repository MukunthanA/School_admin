<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">
      <div class="title-section">
        <div class="icon-wrapper">
          <i class="fas fa-calendar-check"></i>
        </div>
        <h1 class="title">Attendance Management</h1>
      </div>
    </div>

    <ClassSetupPrompt
      v-if="setupLoaded"
      mode="banner"
      :academic-year-name="activeAcademicYearName"
      :has-active-year="hasActiveAcademicYear"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
    />
    <div class="attendance-reminder">

    <div class="reminder-header">
        <div>
            <i class="fas fa-bell"></i>
            <span>Attendance Reminder</span>
        </div>

        <span class="pending-badge">
            {{ totalPending }} Pending
        </span>
    </div>

    <p class="reminder-text">
        The following classes have not yet marked attendance for today.
    </p>
    <div class="main-pending-row">
      <div
        v-for="grade in pendingAttendance"
        :key="grade.grade_id"
        class="pending-row"
    >
        <i class="bi bi-mortarboard"></i><strong>{{ grade.grade_name }}</strong>
        →{{ grade.sections.map(s => 'Section '+s.section_name).join(', ') }}
    </div>

    </div>



    <div class="updated-time">
        🕒 Last Updated :
        {{ lastUpdated }}
    </div>

</div>

    <!-- Filters & Controls -->
    <div class="filters-bar">
      <div class="filter-group">
        <div class="date-picker-wrapper">
          <i class="fas fa-calendar-alt"></i>
          <input type="date" v-model="selectedDate" class="date-input" />
        </div>
        <select v-model="selectedGrade" class="filter-select">
    <option value="">Select Grade</option>

    <option
        v-for="grade in gradesList"
        :key="grade.id"
        :value="grade.id"
    >
        {{ grade.grade_name }}
    </option>
</select>
        <select
  v-model="selectedSection"
  class="filter-select"
  :disabled="!selectedGrade"
>
  <option value="">Select Section</option>

  <option
    v-for="section in filteredSectionsList"
    :key="section.id"
    :value="section.value"
  >
    Section {{ section.value }}
  </option>
</select>
        <button @click="loadStudents" class="btn-primary" :disabled="!selectedGrade || !selectedSection">
          <i class="fas fa-users"></i> Load
        </button>
        <button @click="exportToExcel" class="btn-primary" :disabled="studentsList.length === 0">
          <i class="fas fa-file-excel"></i> Export
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div v-if="studentsList.length > 0" class="cards-grid">
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-users"></i></div>
        <div class="card-content">
          <span class="stat-label">Total</span>
          <p class="stat-number">{{ studentsList.length }}</p>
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
  <div class="card-icon">
    <i class="fas fa-exclamation-triangle"></i>
  </div>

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

    <!-- Search -->
    <div v-if="studentsList.length > 0" class="search-bar">
      <i class="fas fa-search"></i>
      <input type="text" v-model="studentSearch" placeholder="Search by name or roll..." class="search-input" />
    </div>

    <!-- Attendance Table -->
    <div v-if="filteredStudentsList.length > 0" class="table-wrapper">
      <div class="table-header">
        <h2><i class="fas fa-clipboard-list"></i> Mark Attendance</h2>
        <div
  v-if="attendanceAlreadyMarked"
  class="attendance-alert" style="color: green;"
>
  <i class="fas fa-check-circle" ></i>

  Attendance Already Marked at

  <strong style="font-size: 12px;">{{ markedTime }}</strong>
</div>
        <div class="table-actions">
          <button @click="markAllPresent" class="btn-small">✅ All Present</button>
          <button @click="markAllAbsent" class="btn-small">❌ All Absent</button>

          <button @click="saveAttendance" class="btn-primary">💾 Save</button>
          <button @click="showWeekSummary" class="btn-secondary" :disabled="studentsList.length === 0">📊 Week</button>
          <button @click="showMonthSummary" class="btn-secondary" :disabled="studentsList.length === 0">📈 Month</button>
        </div>

      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in filteredStudentsList" :key="student.id">
              <td data-label="Roll No">{{ student.rollNo }}</td>
              <td data-label="Name">
                <div class="student-cell">
                  <div class="avatar">{{ student.name.charAt(0) }}</div>
                  <span>{{ student.name }}</span>
                </div>
              </td>
              <td data-label="Status">
  <div class="attendance-actions">

    <button
      class="status-btn present"
      :class="{ active: attendanceStatus[student.id] === 'Present' }"
      @click="attendanceStatus[student.id] = 'Present'"
    >
      Present
    </button>

    <button
      class="status-btn absent"
      :class="{ active: attendanceStatus[student.id] === 'Absent' }"
      @click="attendanceStatus[student.id] = 'Absent'"
    >
      Absent
    </button>

    <button
      class="status-btn half"
      :class="{ active: attendanceStatus[student.id] === 'Half First' }"
      @click="attendanceStatus[student.id] = 'Half First'"
    >
      1st Half
    </button>

    <button
      class="status-btn half"
      :class="{ active: attendanceStatus[student.id] === 'Half Second' }"
      @click="attendanceStatus[student.id] = 'Half Second'"
    >
      2nd Half
    </button>

  </div>
</td>
              <td data-label="Remarks">
                <input v-model="remarks[student.id]" type="text" placeholder="Reason" class="remarks-input" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Attendance History -->


    <!-- Calendar -->
    <div class="calendar-card">
      <div class="calendar-header">
        <button @click="prevMonth" class="icon-btn"><i class="fas fa-chevron-left"></i></button>
        <h3>{{ currentMonthName }} {{ currentYear }}</h3>
        <button @click="nextMonth" class="icon-btn"><i class="fas fa-chevron-right"></i></button>
      </div>
      <div class="calendar-grid">
        <div class="calendar-weekday" v-for="day in weekDays" :key="day">{{ day }}</div>
        <div
  v-for="day in calendarDays"
  :key="day.date"
  class="calendar-day"
  :class="{
    'other-month': !day.isCurrentMonth,
    'today': day.isToday,
    'has-attendance': day.hasAttendance
  }"
  @click="selectDateFromCalendar(day.date)"
>

  <!-- Water Fill -->
  <div
    v-if="day.hasAttendance"
    class="water-fill"
    :style="{ height: day.percentage + '%' }"
  ></div>

  <!-- Content -->
  <div class="calendar-content">
    <span class="day-number">
      {{ day.day }}
    </span>

    <div
      v-if="day.hasAttendance"
      class="calendar-info"
    >
      <div>{{ day.totalSections }} Sec</div>

      <div>
        {{ day.markedSections }}
        Marked
      </div>

      <div>
        {{ day.percentage }}%
      </div>
    </div>
  </div>

</div>
      </div>
    </div>

    <div v-if="attendanceHistory.length > 0" class="history-wrapper">
      <div class="section-header">
        <h2><i class="fas fa-history"></i> History</h2>
        <button @click="exportHistoryToExcel" class="btn-export small">📎 Export</button>
      </div>
      <div class="responsive-table">
        <table class="modern-table compact">
          <thead>
            <tr>
              <th>Date</th>
              <th>Grade</th>
              <th>Sec</th>
              <th>Pre</th>
              <th>Abs</th>
              <th>%</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in attendanceHistory" :key="record.date + record.grade + record.section">
              <td data-label="Date">{{ formatDate(record.date) }}</td>
              <td data-label="Grade">{{ record.grade }}</td>
              <td data-label="Sec">{{ record.section }}</td>
              <td data-label="Pre">{{ record.present }}</td>
              <td data-label="Abs">{{ record.absent }}</td>
              <td data-label="%">{{ record.percentage }}%</td>
              <td data-label="Actions" class="actions-cell">
                <button @click="viewHistoryDetails(record)" class="btn-icon-action view" title="View"><i class="fas fa-eye"></i></button>
                <button @click="editHistoryRecord(record)" class="btn-icon-action edit" title="Edit"><i class="fas fa-pencil-alt"></i></button>
                <button @click="deleteHistoryRecord(record)" class="btn-icon-action delete" title="Delete"><i class="fas fa-trash-alt"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Week Summary Modal -->
    <div v-if="showWeekModal" class="modal-overlay" @click.self="closeWeekModal">
      <div class="modal-content glass-modal">
        <div class="modal-header">
          <h2>Week Summary ({{ weekStart }} – {{ weekEnd }})</h2>
          <button class="modal-close" @click="closeWeekModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-card">
            <div class="info-row">
              <span class="info-label">Class Average</span>
              <span class="info-value" style="font-size:1.4rem; font-weight:700;">{{ classWeekAverage }}%</span>
            </div>
          </div>
          <div class="responsive-table">
            <table class="modern-table">
              <thead>
                <tr><th>Roll</th><th>Name</th><th>Present</th><th>Total</th><th>%</th></tr>
              </thead>
              <tbody>
                <tr v-for="stat in weekStats" :key="stat.studentId">
                  <td>{{ stat.rollNo }}</td>
                  <td>{{ stat.studentName }}</td>
                  <td>{{ stat.present }}</td>
                  <td>{{ stat.totalDays }}</td>
                  <td>{{ stat.percentage }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeWeekModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- Month Summary Modal -->
    <div v-if="showMonthModal" class="modal-overlay" @click.self="closeMonthModal">
      <div class="modal-content glass-modal">
        <div class="modal-header">
          <h2>Month Summary ({{ currentMonthName }} {{ currentYear }})</h2>
          <button class="modal-close" @click="closeMonthModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-card">
            <div class="info-row">
              <span class="info-label">Class Average</span>
              <span class="info-value" style="font-size:1.4rem; font-weight:700;">{{ classMonthAverage }}%</span>
            </div>
          </div>
          <div class="responsive-table">
            <table class="modern-table">
              <thead>
                <tr><th>Roll</th><th>Name</th><th>Present</th><th>Total</th><th>%</th></tr>
              </thead>
              <tbody>
                <tr v-for="stat in monthStats" :key="stat.studentId">
                  <td>{{ stat.rollNo }}</td>
                  <td>{{ stat.studentName }}</td>
                  <td>{{ stat.presentCount }}</td>
                  <td>{{ stat.totalDays }}</td>
                  <td>{{ stat.percentage }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeMonthModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- History Details Modal -->
    <div v-if="showHistoryModal" class="modal-overlay" @click.self="closeHistoryModal">
      <div class="modal-content glass-modal">
        <div class="modal-header">
          <h2>Details - {{ formatDate(selectedHistory?.date) }}</h2>
          <button class="modal-close" @click="closeHistoryModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-card">
            <div class="info-row"><span class="info-label">Grade</span><span class="info-value">{{ selectedHistory?.grade }}</span></div>
            <div class="info-row"><span class="info-label">Section</span><span class="info-value">{{ selectedHistory?.section }}</span></div>
            <div class="info-row"><span class="info-label">Present</span><span class="info-value">{{ selectedHistory?.present }}</span></div>
            <div class="info-row"><span class="info-label">Absent</span><span class="info-value">{{ selectedHistory?.absent }}</span></div>
            <div class="info-row"><span class="info-label">%</span><span class="info-value">{{ selectedHistory?.percentage }}%</span></div>
          </div>
          <div class="responsive-table">
            <table class="modern-table">
              <thead>
                <tr><th>Roll</th><th>Name</th><th>Status</th><th>Remarks</th></tr>
              </thead>
              <tbody>
                <tr v-for="detail in selectedHistory?.details" :key="detail.studentId">
                  <td>{{ detail.rollNo }}</td>
                  <td>{{ detail.studentName }}</td>
                  <td><span
  class="status-badge"
  :class="{
    present: detail.status === 'Present',
    absent: detail.status === 'Absent',
    half:
      detail.status === 'Half First' ||
      detail.status === 'Half Second'
  }"
>
  {{
    detail.status === 'Present'
      ? 'P'
      : detail.status === 'Absent'
      ? 'A'
      : 'H'
  }}
</span></td>
                  <td>{{ detail.remarks || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeHistoryModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toastMessage" class="toast" :class="toastType">
      <i :class="toastType === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
      {{ toastMessage }}
    </div>
  </div>

  <!-- detail calendar -->
   <!-- Calendar Details Modal -->

<div
  v-if="showCalendarModal"
  class="modal-overlay"
  @click.self="showCalendarModal = false"
>
  <div class="modal-content glass-modal">

    <div class="modal-header">
      <h2>
        Attendance Details -
        {{ formatDate(selectedCalendarDate) }}
      </h2>

      <button
        class="modal-close"
        @click="showCalendarModal = false"
      >
        &times;
      </button>
    </div>

    <div class="modal-body">

      <div class="responsive-table">

        <table class="modern-table">

          <thead>
            <tr>
              <th>Grade</th>
              <th>Section</th>
              <th>Present</th>
              <th>Absent</th>
              <th>%</th>
            </tr>
          </thead>

          <tbody>

            <tr
              v-for="item in calendarDateDetails"
              :key="item.grade + item.section"
            >
              <td>{{ item.grade }}</td>
              <td>{{ item.section }}</td>
              <td>{{ item.present }}</td>
              <td>{{ item.absent }}</td>
              <td>{{ item.percentage }}%</td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>

  </div>
</div>
</template>
<style scoped src="@/assets/common-head.css"></style>
<style scoped src="@/assets/common-styles.css"></style>
<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'
import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'

const setupLoaded = ref(false)
const hasActiveAcademicYear = ref(false)
const activeAcademicYearName = ref('')

const loadActiveAcademicYearStatus = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    const years = Array.isArray(res.data?.data) ? res.data.data : []
    const active = years.find(y => Number(y.is_active) === 1)
    hasActiveAcademicYear.value = Boolean(active)
    activeAcademicYearName.value = active?.academic_year || ''
  } catch (err) {
    console.error('Error loading academic years:', err)
    hasActiveAcademicYear.value = false
    activeAcademicYearName.value = ''
  }
}
import router from '@/router'
// Grades & Sections
const gradesList = ref([])


const filteredSectionsList = computed(() => {

    if (!selectedGrade.value) {
        return []
    }

    const activeGrade = gradesList.value.find(
        g => String(g.id) === String(selectedGrade.value)
    )

    if (!activeGrade) {
        return []
    }

    let allowedIds = []

    if (Array.isArray(activeGrade.section_ids)) {

        allowedIds = activeGrade.section_ids.map(item => {

            if (item && typeof item === 'object') {
                return String(item.section_id)
            }

            return String(item)
        })
    }

    console.log('Selected Grade ID:', selectedGrade.value)
    console.log('Active Grade:', activeGrade)
    console.log('Allowed Section IDs:', allowedIds)

    return sectionsList.value.filter(section =>
        allowedIds.includes(String(section.id))
    )
})


const loadGrades = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/grades/list.php`
)

    console.log('Grades API:', res.data)

    gradesList.value = res.data.data || []

  } catch (err) {
    console.error(err)
  }
}
const sectionsList = ref([])

const loadSections = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/sections/list.php`
)

    sectionsList.value = res.data.map(section => ({
      id: section.id,
      value: section.section_value,
      name: section.section_name
    }))

  } catch (err) {
    console.error(err)
  }
}

// Students Data

// Attendance Storage
const loadAttendanceRecords = () => { const stored = localStorage.getItem('attendanceRecords'); return stored ? JSON.parse(stored) : [] }
const saveAttendanceRecords = (records) => { localStorage.setItem('attendanceRecords', JSON.stringify(records)) }
let attendanceRecords = ref(loadAttendanceRecords())

// State
const selectedDate = ref(new Date().toISOString().split('T')[0])
const selectedGrade = ref('')
const selectedSection = ref('')
const studentsList = ref([])
const attendanceStatus = ref({})
const remarks = ref({})
const showHistoryModal = ref(false)
const selectedHistory = ref(null)
const toastMessage = ref('')
const toastType = ref('success')
const studentSearch = ref('')
const filteredStudentsList = computed(() => {
  if (!studentSearch.value) {
    return studentsList.value
  }

  const search = studentSearch.value.toLowerCase()

  return studentsList.value.filter(student =>
    student.name.toLowerCase().includes(search) ||
    student.rollNo.toLowerCase().includes(search)
  )
})
const showWeekModal = ref(false)
const showMonthModal = ref(false)
const weekStats = ref([])
const monthStats = ref([])
const weekStart = ref('')
const attendanceAlreadyMarked = ref(false)
const markedTime = ref('')
const weekEnd = ref('')
const classWeekAverage = ref(0)
const classMonthAverage = ref(0)
const currentDate = ref(new Date())
const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const attendancePercentage = computed(() => {

  if (!studentsList.value.length) return 0

  let attendancePoints = 0

  Object.values(attendanceStatus.value).forEach(status => {

    if (status === 'Present') {
      attendancePoints += 1
    }

    else if (
      status === 'Half First' ||
      status === 'Half Second'
    ) {
      attendancePoints += 0.5
    }
  })

  return Math.round(
    (attendancePoints / studentsList.value.length) * 100
  )
})
// Computed
const presentCount = computed(() =>
  Object.values(attendanceStatus.value)
    .filter(status =>
      status === 'Present'
    ).length
)

const absentCount = computed(() =>
  Object.values(attendanceStatus.value)
    .filter(status =>
      status === 'Absent'
    ).length
)

const halfDayCount = computed(() =>
  Object.values(attendanceStatus.value)
    .filter(status =>
      status === 'Half First' ||
      status === 'Half Second'
    ).length
)
const viewHistoryDetails = async (record) => {

  const res = await axios.get(
      `${BASE_API}/attendance/details.php`,
      {
        params: {
          date: record.date,
          grade: record.grade,
          section: record.section
        }
      }
    )

  selectedHistory.value = res.data
  showHistoryModal.value = true
}
const attendanceHistory = ref([])

const loadHistory = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/attendance/history.php`
)

    attendanceHistory.value = res.data.data || []

  } catch (error) {

    console.error(error)

  }

}
// Calendar
const calendarAttendance = ref([])

const loadCalendarAttendance = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/attendance/calendar.php`
)

    calendarAttendance.value = res.data.data || []

  } catch (err) {

    console.error(err)

  }

}

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
const currentMonthName = computed(() => currentDate.value.toLocaleString('default', { month: 'short' }))
const currentYear = computed(() => currentDate.value.getFullYear())
const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear(), month = currentDate.value.getMonth()
  const firstDayOfMonth = new Date(year, month, 1), startDay = firstDayOfMonth.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()
  const days = []
  for (let i = startDay - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, daysInPrevMonth - i)
    days.push({ date: formatLocalDate(date), day: daysInPrevMonth - i, isCurrentMonth: false, isToday: false, hasAttendance: attendanceRecords.value.some(r => r.date === formatLocalDate(date)) })
  }
  const todayStr = new Date().toISOString().split('T')[0]
  for (let i = 1; i <= daysInMonth; i++) {

  const date = new Date(year, month, i)
  const dateStr = formatLocalDate(date)

  const attendanceInfo =
    calendarAttendance.value.find(
      item => item.date === dateStr
    )

  days.push({
    date: dateStr,
    day: i,
    isCurrentMonth: true,
    isToday: dateStr === todayStr,

    hasAttendance: !!attendanceInfo,

    totalSections:
  attendanceInfo?.total_sections || 0,

markedSections:
  attendanceInfo?.marked_sections || 0,

    percentage: attendanceInfo?.percentage || 0
  })
}
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(year, month + 1, i)
    days.push({ date: formatLocalDate(date), day: i, isCurrentMonth: false, isToday: false, hasAttendance: false })
  }
  return days
})
const loadSavedAttendance = async () => {

  try {

    const res = await axios.get(
        `${BASE_API}/attendance/list.php`,
        {
          params: {
            date: selectedDate.value,
            grade: selectedGrade.value,
            section: selectedSection.value
          }
        }
      )

    console.log("Saved Attendance:", res.data)

    if (!res.data.alreadyMarked) {

      attendanceAlreadyMarked.value = false
      return

    }

    attendanceAlreadyMarked.value = true
    markedTime.value = res.data.marked_time

    // Reset all students as Present first
    studentsList.value.forEach(student => {

      attendanceStatus.value[String(student.id)] = 'Present'
      remarks.value[String(student.id)] = ''

    })

    // Absent Students
    if (res.data.absent_students) {

      res.data.absent_students.forEach(item => {

        const id = String(item[0])

        attendanceStatus.value[id] = 'Absent'
        remarks.value[id] = item[1] || ''

      })

    }

    // Half Day Students
    if (res.data.halfday_students) {

      res.data.halfday_students.forEach(item => {

        const id = String(item[0])

        attendanceStatus.value[id] =
          item[1] === 'first-half'
            ? 'Half First'
            : 'Half Second'

        remarks.value[id] = item[2] || ''

      })

    }

    console.log("Status Loaded:", attendanceStatus.value)

  } catch (err) {

    attendanceAlreadyMarked.value = false

    console.error(err)

  }

}
// Methods
const loadStudents = async () => {
    try {

        const res = await axios.post(
            `${BASE_API}/students/filter.php`,
            {
                grade: selectedGrade.value,
                section: selectedSection.value
            }
        )

        console.log("Students Response:", res.data)

        if (res.data.success) {

            studentsList.value = res.data.data.map(student => ({
                id: String(student.id),
                name: student.name,
                rollNo: student.roll_no,
                grade: student.grade,
                section: student.section
            }))

            attendanceStatus.value = {}
            remarks.value = {}

            studentsList.value.forEach(student => {
                attendanceStatus.value[student.id] = 'Present'
                remarks.value[student.id] = ''
            })

            await loadSavedAttendance()

            console.log("Loaded Students:", studentsList.value)

        } else {

            studentsList.value = []

        }

    } catch (error) {

        console.error("Load Students Error:", error)
        studentsList.value = []

    }
}


const getStatus = (studentId) =>
  attendanceStatus.value[studentId] || 'Present'

const markAllAbsent = () => { studentsList.value.forEach(s => { attendanceStatus.value[s.id] = 'Absent' }); showToast('All marked absent', 'success') }
const saveAttendance = async () => {

  const presentStudents = []
const absentStudents = []
const halfdayStudents = []

studentsList.value.forEach(student => {

  const status = attendanceStatus.value[student.id]
  const remark = remarks.value[student.id] || ''

  if (status === 'Present') {

    presentStudents.push(student.id)

  } else if (status === 'Absent') {

    absentStudents.push([
      student.id,
      remark
    ])
  } else if (
    status === 'Half First' ||
    status === 'Half Second'
  ) {

    halfdayStudents.push([
      student.id,
      status === 'Half First'
        ? 'first-half'
        : 'second-half',
      remark
    ])

  }

})

const payload = {
  attendance_date: selectedDate.value,
  grade: selectedGrade.value,
  section: selectedSection.value,

  present_students: presentStudents,

  absent_students: absentStudents,

  halfday_students: halfdayStudents
}

  try {

    const res = await axios.post(
  `${BASE_API}/attendance/save.php`,
  payload
)

    console.log(res.data)

    if (res.data.success) {
      showToast('Attendance Saved', 'success')
    } else {
      showToast(res.data?.message || 'Save Failed', 'error')
    }

  } catch (err) {
    console.error(err)
    showToast('Save Failed', 'error')
  }
}

const closeHistoryModal = () => { showHistoryModal.value = false; selectedHistory.value = null }
const editHistoryRecord = (record) => { selectedGrade.value = record.grade.toString(); selectedSection.value = record.section; selectedDate.value = record.date; loadStudents(); showToast('Loaded for editing', 'success') }
const deleteHistoryRecord = (record) => {
  if (confirm(`Delete record for ${formatDate(record.date)}?`)) {
    const index = attendanceRecords.value.findIndex(r => r.date === record.date && r.grade === record.grade && r.section === record.section)
    if (index !== -1) { attendanceRecords.value.splice(index, 1); saveAttendanceRecords(attendanceRecords.value); showToast('Deleted', 'success'); currentDate.value = new Date(currentDate.value); if (selectedGrade.value && selectedSection.value) loadStudents() }
  }
}
const formatDate  = (date) => {
  if (!date || date === '0000-00-00 00:00:00') {
    return '—'
  }

  // Handle MySQL datetime:
  // 2026-08-11 13:30:03
  const normalized = String(date).replace(' ', 'T')

  const parsedDate = new Date(normalized)

  if (isNaN(parsedDate.getTime())) {
    return '—'
  }

  return parsedDate.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })
}
const showToast = (message, type = 'success') => { toastMessage.value = message; toastType.value = type; setTimeout(() => { toastMessage.value = '' }, 3000) }
const prevMonth = () => { currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1) }
const nextMonth = () => { currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1) }
// Replace the existing selectDateFromCalendar function with:
const selectDateFromCalendar = (date) => {
  // Navigate to the calendar details page with the date as query parameter
  router.push({
    path: '/AttendanceHistory/calendar-details',
    query: { date: date }
  })
}
const exportToExcel = () => {
  if (filteredStudentsList.value.length === 0) return
  let csv = "Roll No,Name,Status,Remarks\n"
  filteredStudentsList.value.forEach(s => { csv += `"${s.rollNo}","${s.name}","${getStatus(s.id)}","${remarks.value[s.id] || ''}"\n` })
  downloadCSV(csv, `attendance_${selectedDate.value}_g${selectedGrade.value}_${selectedSection.value}.csv`)
}
const exportHistoryToExcel = () => {
  let csv = "Date,Grade,Section,Present,Absent,Total,Percentage\n"
  attendanceHistory.value.forEach(r => { csv += `"${r.date}",${r.grade},${r.section},${r.presentCount},${r.absentCount},${r.totalStudents},${r.percentage}\n` })
  downloadCSV(csv, `attendance_history.csv`)
}
const downloadCSV = (csv, filename) => { const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url) }
const showWeekSummary = () => {
  if (!selectedGrade.value || !selectedSection.value) { showToast('Load a class first', 'error'); return }
  const date = new Date(selectedDate.value), dayOfWeek = date.getDay()
  const start = new Date(date); start.setDate(date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1))
  const end = new Date(start); end.setDate(start.getDate() + 6)
  weekStart.value = start.toISOString().split('T')[0]; weekEnd.value = end.toISOString().split('T')[0]
  const gradeNum = parseInt(selectedGrade.value), section = selectedSection.value
  const records = attendanceRecords.value.filter(r => r.grade === gradeNum && r.section === section && r.date >= weekStart.value && r.date <= weekEnd.value)
  const statsMap = new Map()
  studentsList.value.forEach(s => { statsMap.set(s.id, { studentId: s.id, studentName: s.name, rollNo: s.rollNo, presentCount: 0, totalDays: 0 }) })
  records.forEach(record => { record.details.forEach(d => { const stat = statsMap.get(d.studentId); if (stat) { stat.totalDays++; if (d.status === 'Present')
    stat.presentCount += 1

else if (
    d.status === 'Half First' ||
    d.status === 'Half Second'
)
    stat.presentCount += 0.5 } }) })
  const statsArray = Array.from(statsMap.values())
  let totalPresent = 0, totalPossible = 0
  statsArray.forEach(stat => { totalPresent += stat.presentCount; totalPossible += stat.totalDays })
  classWeekAverage.value = totalPossible === 0 ? 0 : Math.round((totalPresent / totalPossible) * 100)
  weekStats.value = statsArray.map(stat => ({ ...stat, percentage: stat.totalDays === 0 ? 0 : Math.round((stat.presentCount / stat.totalDays) * 100) }))
  showWeekModal.value = true
}
const closeWeekModal = () => { showWeekModal.value = false }
const showMonthSummary = () => {
  if (!selectedGrade.value || !selectedSection.value) { showToast('Load a class first', 'error'); return }
  const year = currentDate.value.getFullYear(), month = currentDate.value.getMonth()
  const monthStart = new Date(year, month, 1).toISOString().split('T')[0], monthEnd = new Date(year, month + 1, 0).toISOString().split('T')[0]
  const gradeNum = parseInt(selectedGrade.value), section = selectedSection.value
  const records = attendanceRecords.value.filter(r => r.grade === gradeNum && r.section === section && r.date >= monthStart && r.date <= monthEnd)
  const statsMap = new Map()
  studentsList.value.forEach(s => { statsMap.set(s.id, { studentId: s.id, studentName: s.name, rollNo: s.rollNo, presentCount: 0, totalDays: 0 }) })
  records.forEach(record => { record.details.forEach(d => { const stat = statsMap.get(d.studentId); if (stat) { stat.totalDays++; if (d.status === 'Present')
    stat.presentCount += 1

else if (
    d.status === 'Half First' ||
    d.status === 'Half Second'
)
    stat.presentCount += 0.5 } }) })
  const statsArray = Array.from(statsMap.values())
  let totalPresent = 0, totalPossible = 0
  statsArray.forEach(stat => { totalPresent += stat.presentCount; totalPossible += stat.totalDays })
  classMonthAverage.value = totalPossible === 0 ? 0 : Math.round((totalPresent / totalPossible) * 100)
  monthStats.value = statsArray.map(stat => ({ ...stat, percentage: stat.totalDays === 0 ? 0 : Math.round((stat.presentCount / stat.totalDays) * 100) }))
  showMonthModal.value = true
}
const closeMonthModal = () => { showMonthModal.value = false }
const pendingAttendance = ref([])
const lastUpdated = ref('')

const loadPendingAttendance = async () => {
    try {

        const res = await axios.get(
            `${BASE_API}/attendance/pending_sections.php`,
            {
                params: {
                    date: selectedDate.value
                }
            }
        )

        if (res.data.success) {
            pendingAttendance.value = res.data.data
            lastUpdated.value = res.data.updated_at || ''
        }

    } catch (err) {
        console.error(err)
    }
}
onMounted(async () => {
  await Promise.allSettled([loadActiveAcademicYearStatus(), loadGrades(), loadSections()])
  setupLoaded.value = true
  loadHistory()
  loadCalendarAttendance()
  loadPendingAttendance()
})
const showCalendarModal = ref(false)

const selectedCalendarDate = ref('')

const calendarDateDetails = ref([])




</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }

.admin-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
  position: relative;
}


/* Buttons */

.icon-btn { background: none; border: none; font-size: 1.1rem; cursor: pointer; padding: 7px; border-radius: 24px; color: #64748b; }

/* Filters Bar */
.filters-bar { background: white; border-radius: 18px; padding: 14px 18px; margin-bottom: 24px; }
.filter-group { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.date-picker-wrapper { display: flex; align-items: center; background: #f1f5f9; border-radius: 28px; padding: 0 14px; gap: 8px; }
.date-input { background: transparent; border: none; padding: 9px 0; outline: none; font-family: inherit; font-size: 0.8rem; }
.filter-select { padding: 8px 14px; border-radius: 28px; border: 1px solid #e2e8f0; background: white; font-weight: 500; cursor: pointer; font-size: 0.8rem; min-width: 110px; }

/* Cards */
.cards-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 24px; }
@media (max-width: 700px) { .cards-grid { grid-template-columns: repeat(2, 1fr); } }
.stat-card { background: white; border-radius: 18px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; }
.card-icon { width: 44px; height: 44px; background: #eef2ff; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; color: #3b82f6; }
.card-content { display: flex; flex-direction: column; }
.stat-label { font-size: 0.65rem; font-weight: 500; color: #64748b; }
.stat-number { font-size: 1.5rem; font-weight: 700; color: #0f172a; line-height: 1.2; }

/* Search Bar */
.search-bar { background: white; border-radius: 34px; padding: 8px 18px; margin-bottom: 18px; display: flex; align-items: center; gap: 10px; }
.search-bar i { font-size: 0.9rem; color: #94a3b8; }
.search-input { flex: 1; border: none; padding: 9px 0; outline: none; font-size: 0.8rem; }

/* Tables */
.table-wrapper, .history-wrapper { background: white; border-radius: 18px; padding: 14px 0; margin-bottom: 24px; overflow: hidden; }
.table-header { display: flex; justify-content: space-between; align-items: center; padding: 0 18px 14px 18px; border-bottom: 1px solid #eef2ff; flex-wrap: wrap; gap: 12px; }
.table-header h2 { font-size: 0.95rem; font-weight: 600; }
.table-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.section-header { display: flex; justify-content: space-between; align-items: center; padding: 0 18px 14px 18px; }
.section-header h2 { font-size: 0.95rem; font-weight: 600; display: inline-flex; align-items: center; gap: 7px; }
.responsive-table { overflow-x: auto; }
.modern-table { width: 100%; border-collapse: collapse; font-size: 0.75rem; }
.modern-table th { text-align: left; padding: 12px 14px; background: #f8fafc; font-weight: 600; font-size: 0.7rem; color: #475569; }
.modern-table td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; }
.modern-table.compact td { padding: 8px 14px; }
.student-cell { display: flex; align-items: center; gap: 10px; }
.avatar { width: 30px; height: 30px; background: linear-gradient(135deg, #3b82f6, #2563eb); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 0.75rem; text-transform: uppercase; }
.status-toggle { cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; transition: transform 0.1s; }
.status-toggle:hover { transform: scale(1.05); }
.present-icon { color: #10b981; }
.absent-icon { color: #ef4444; }
.remarks-input { padding: 5px 10px; border: 1px solid #e2e8f0; border-radius: 16px; width: 100%; max-width: 150px; font-size: 0.7rem; }
.actions-cell { display: flex; gap: 5px; }
.status-badge { padding: 3px 8px; border-radius: 18px; font-size: 0.7rem; font-weight: 600; display: inline-block; }
.status-badge.present { background: #dbeafe; color: #1e40af; }
.status-badge.absent { background: #fee2e2; color: #dc2626; }

/* Calendar */
.calendar-card { background: white; border-radius: 18px; padding: 16px; margin-top: 24px; }
.calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.calendar-header h3 { font-size: 0.95rem; font-weight: 600; }
.calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
.calendar-weekday { text-align: center; font-weight: 600; color: #64748b; padding: 7px; font-size: 0.75rem; }
.calendar-day{
  aspect-ratio:1!important;
  height:150px;
  display:flex!important;
  align-items:center!important;
  justify-content:center!important;
  background:#f9fafb!important;
  border-radius:10px!important;
  cursor:pointer!important;
  position:relative!important;
  overflow:hidden!important;
}
.calendar-day:hover { background: #eef2ff!important; }
.other-month { opacity: 0.4; }
.today { background: #dbeafe; border: 1px solid #3b82f6; }
.has-attendance { background: #e0e7ff; }
.day-number { font-size: 0.8rem; font-weight: 500; }
.attendance-dot { position: absolute; bottom: 3px; font-size: 0.6rem; color: #10b981; }

/* Modals */
.modal-overlay { position: fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1100; }
.glass-modal { background: white; border-radius: 24px; width: 90%; max-width: 750px; max-height: 80vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1px solid #eef2ff; }
.modal-header h2 { font-size: 1rem; font-weight: 600; }
.modal-close { font-size: 22px; background: none; border: none; cursor: pointer; color: #64748b; }
.modal-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { padding: 14px 18px; background: #f9fafb; display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid #eef2ff; }
.info-card { background: #f9fafb; border-radius: 16px; padding: 12px; }
.info-row { display: flex; padding: 6px 0; border-bottom: 1px solid #eef2ff; font-size: 0.75rem; }
.info-label { font-weight: 600; width: 110px; color: #475569; }
.info-value { color: #1e293b; }

/* Toast */
.toast { position: fixed; bottom: 24px; right: 24px; background: white; padding: 10px 20px; border-radius: 34px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 10px; z-index: 1200; font-size: 0.8rem; }
.toast.success { border-left: 3px solid #10b981; color: #10b981; }
.toast.error { border-left: 3px solid #ef4444; color: #ef4444; }

/* Responsive */
@media (max-width: 768px) {
  .admin-container { padding: 14px 18px; }
  .filter-group { flex-direction: column; align-items: stretch; }
  .filter-select, .date-picker-wrapper, .btn-primary, .btn-export { width: 100%; }
  .table-actions { flex-direction: column; align-items: stretch; }
  .calendar-grid { gap: 3px; }
}
.attendance-chip{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:8px 14px;
  border-radius:20px;
  cursor:pointer;
  font-size:13px;
  font-weight:600;
  min-width:130px;
  justify-content:center;
  transition:.2s;
}

.attendance-chip:hover{
  transform:scale(1.03);
}

.attendance-chip.present{
  background:#dcfce7;
  color:#15803d;
}

.attendance-chip.absent{
  background:#fee2e2;
  color:#dc2626;
}

.attendance-chip.half{
  background:#fef3c7;
  color:#ca8a04;
}

.status-badge.half {
  background: #fef3c7;
  color: #ca8a04;
}

.water-fill{
  position:absolute;
  left:0;
  bottom:0;
  width:100%;

  background:linear-gradient(
    to top,
    rgba(37,99,235,.55),
    rgba(96,165,250,.35)
  );

  transition:height .8s ease;

  overflow:hidden;

  z-index:1;
}
.water-fill::before{
  content:"";
  position:absolute;

  width:200%;
  height:40px;

  left:-50%;
  top:-20px;

  background:rgba(255,255,255,.35);

  border-radius:45%;

  animation:wave 4s linear infinite;
}
.btn-small{
  background-color: rgb(223, 223, 223);
  border: 1px solid rgba(128, 128, 128, 0.567);
  border-radius: 20px;
  padding: 4px 7px;
}
.water-fill::after{
  content:"";
  position:absolute;

  width:220%;
  height:45px;

  left:-60%;
  top:-25px;

  background:rgba(255,255,255,.2);

  border-radius:40%;

  animation:waveReverse 6s linear infinite;
}
@keyframes wave{
  0%{
    transform:translateX(0) rotate(0deg);
  }

  50%{
    transform:translateX(-15%) rotate(2deg);
  }

  100%{
    transform:translateX(-30%) rotate(0deg);
  }
}

@keyframes waveReverse{
  0%{
    transform:translateX(0) rotate(0deg);
  }

  50%{
    transform:translateX(15%) rotate(-2deg);
  }

  100%{
    transform:translateX(30%) rotate(0deg);
  }
}
.has-attendance .water-fill{
  animation:tankShake 3s ease-in-out infinite;
}

@keyframes tankShake{
  0%,100%{
    transform:translateX(0);
  }

  25%{
    transform:translateX(-2px);
  }

  50%{
    transform:translateX(2px);
  }

  75%{
    transform:translateX(-1px);
  }
}
.main-pending-row{
display: flex;
gap: 15px;
flex-wrap: wrap;}
.calendar-content{
  position:relative;
  z-index:2;

  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;

  text-align:center;
}

.calendar-info{
  margin-top:8px;
  font-size:14px;
  font-weight:600;
  line-height:1.3;
}

.attendance-actions{
  display:flex;
  gap:8px;
  flex-wrap:wrap;
}

.status-btn{
  border:none;
  padding:6px 12px;
  border-radius:20px;
  cursor:pointer;
  font-size:12px;
  font-weight:600;
  opacity:.4;
  transition:.2s;
}

.status-btn.active{
  opacity:1;
  transform:scale(1.05);
}

.status-btn.present{
  background:#dcfce7;
  color:#15803d;
}

.status-btn.absent{
  background:#fee2e2;
  color:#dc2626;
}

.status-btn.half{
  background:#fef3c7;
  color:#ca8a04;
}
.attendance-reminder{
    background:#ffffff;
    border:1px solid #e5e7eb;
    border-left:5px solid #f59e0b;
    border-radius:16px;
    padding:18px 22px;
    margin-bottom:24px;
    box-shadow:0 8px 20px rgba(0,0,0,.05);
}

.reminder-header{
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:12px;
}

.reminder-header div{
    display:flex;
    align-items:center;
    gap:10px;
    font-size:20px;
    font-weight:700;
    color:#111827;
}

.reminder-header i{
    color:#f59e0b;
    font-size:22px;
}

.pending-badge{
    background:#fee2e2;
    color:#dc2626;
    padding:6px 16px;
    border-radius:30px;
    font-size:14px;
    font-weight:700;
}

.reminder-text{
    color:#64748b;
    margin-bottom:14px;
    font-size:15px;
}

.pending-row{
    display:flex;
    align-items:center;
    margin-bottom:10px;
    padding:5px;
    font-size:15px;
    color:#1f2937;
    background-color: white;
    border: 1px solid lightgray;
    border-radius: 10px;
    line-height:1.6;
}
.pending-row i{
  color: orange;
  padding: 5px;
  background-color: #f1e6ba76;
  font-size: 18px;
  width: 38px;
  align-items: center;
  text-align: center;
  border-radius: 50%;
}

.pending-row strong{
    margin:0 6px;
    color:#111827;
}

.updated-time{
    margin-top:16px;
    padding-top:14px;
    border-top:1px solid #e5e7eb;
    color:#6b7280;
    font-size:14px;
    display:flex;
    align-items:center;
    gap:8px;
}
</style>
