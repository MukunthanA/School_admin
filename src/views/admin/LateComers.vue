<template>
  <div class="late-comers-container">
    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-clock"></i>
    </div>

    <h1 class="title">
      Late Comers Management
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYearName }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      @click="openAddModal"
    >
      <i class="fas fa-plus-circle"></i>
      Add Late Comer
    </button>

    <button
      class="btn-primary"
      style="background:#10b981;"
      @click="exportReport"
    >
      <i class="fas fa-file-export"></i>
      Export Report
    </button>

  </div>

</div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-info">
          <span class="stat-label">Total Late Comers</span>
          <p class="stat-number">{{ totalLateComers }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-info">
          <span class="stat-label">This Week</span>
          <p class="stat-number">{{ thisWeekCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-calendar-day"></i></div>
        <div class="stat-info">
          <span class="stat-label">Today</span>
          <p class="stat-number">{{ todayCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="stat-info">
          <span class="stat-label">Frequent Offenders</span>
          <p class="stat-number">{{ frequentOffenders }}</p>
        </div>
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="searchQuery" type="text" placeholder="Search by name or roll no..." class="search-input" />
      </div>
      <select v-model="filterGrade" class="filter-select" @change="onFilterChange">
        <option value="all">All Grades</option>
        <option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option>
      </select>
      <select v-model="filterSection" class="filter-select" @change="onFilterChange">
        <option value="all">All Sections</option>
        <option v-for="section in filteredSectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option>
      </select>
      <select v-model="dateFilterType" class="filter-select">
  <option value="day">Day</option>
  <option value="week">Week</option>
  <option value="month">Month</option>
</select>

<VueDatePicker
    v-model="selectedDate"
    :week-picker="dateFilterType === 'week'"
    :month-picker="dateFilterType === 'month'"
    :enable-time-picker="false"
    model-type="yyyy-MM-dd"
    auto-apply
    placeholder="Select Date"
/>
      <button @click="clearFilters" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear Filters
      </button>
    </div>

    <!-- Late Comers Table -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-list"></i> Late Comers List</h2>
        <span class="table-count">{{ filteredLateComers.length }} records</span>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Student Name</th>
              <th>Roll No</th>
              <th>Grade</th>
              <th>Section</th>
              <th>Date</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(record, index) in paginatedLateComers" :key="record.id">
              <td>{{ index + 1 + (currentPage - 1) * pageSize }}</td>
              <td>
                <div class="student-name-cell">
                  <div class="avatar-placeholder">{{ record.student_name?.charAt(0) || '?' }}</div>
                  <span>{{ record.student_name }}</span>
                </div>
              </td>
              <td>{{ record.roll_no || '—' }}</td>
              <td>{{ record.grade }}</td>
              <td>{{ record.section }}</td>
              <td>{{ formatDate(record.date) }}</td>
              <td>
                <span class="time-badge" :class="getTimeClass(record.time)">
                  {{ record.time }}
                </span>
              </td>
              <td>{{ record.reason || '—' }}</td>
              <td class="actions-cell">
                <button class="btn-icon edit" @click="openEditModal(record)" title="Edit">
                  <i class="fas fa-pencil-alt"></i>
                </button>
                <button class="btn-icon delete" @click="deleteRecord(record.id)" title="Delete">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </td>
            </tr>
            <tr v-if="paginatedLateComers.length === 0">
              <td colspan="9" class="empty-state">No late comers records found</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-container" v-if="totalPages > 1">
        <button class="page-btn" @click="prevPage" :disabled="currentPage === 1">
          <i class="fas fa-chevron-left"></i>
        </button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button class="page-btn" @click="nextPage" :disabled="currentPage === totalPages">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <!-- Add/Edit Modal -->
<div v-if="showModal" class="modal-overlay" @click.self="closeModal">
  <div class="modal-content">
    <div class="modal-header">
      <h2><i class="fas fa-clock"></i> {{ isEditing ? 'Edit' : 'Add' }} Late Comer Record</h2>
      <button class="modal-close" @click="closeModal">&times;</button>
    </div>
    <div class="modal-body">
      <!-- Step 1: Select Grade -->
      <div class="form-group">
        <label>Grade *</label>
        <select v-model="form.grade" @change="onGradeChangeForStudents">
          <option value="">Select Grade</option>
          <option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option>
        </select>
      </div>

      <!-- Step 2: Select Section -->
      <div class="form-group">
        <label>Section *</label>
        <select v-model="form.section" @change="onSectionChangeForStudents">
          <option value="">Select Section</option>
          <option v-for="section in modalSectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option>
        </select>
      </div>

      <!-- Step 3: Select Student (Auto-fetches roll number) -->
      <div class="form-group">
        <label>Select Student *</label>
        <select v-model="form.student_id" @change="onStudentSelect">
          <option value="">Select Student</option>
          <option v-for="student in filteredStudentsList" :key="student.id" :value="student.id">
            {{ student.name }} ({{ student.roll_no || 'No Roll No' }})
          </option>
        </select>
      </div>

      <!-- Auto-filled fields -->
      <div class="form-row">
        <div class="form-group">
          <label>Student Name</label>
          <input v-model="form.student_name" type="text" readonly disabled style="background:#f1f5f9;cursor:not-allowed;" />
        </div>
        <div class="form-group">
          <label>Roll No</label>
          <input v-model="form.roll_no" type="text" readonly disabled style="background:#f1f5f9;cursor:not-allowed;" />
        </div>
      </div>

      <!-- Date and Time -->
      <div class="form-row">
        <div class="form-group">
          <label>Date *</label>
          <input v-model="form.date" type="date" />
        </div>
        <div class="form-group">
          <label>Time *</label>
          <input v-model="form.time" type="time" />
        </div>
      </div>

      <!-- Reason -->
      <div class="form-group">
        <label>Reason (Optional)</label>
        <input v-model="form.reason" type="text" placeholder="e.g., Bus delay, Traffic" />
      </div>
    </div>
    <div class="modal-footer">
      <button @click="closeModal" class="btn-cancel">Cancel</button>
      <button @click="saveRecord" class="btn-primary">Save Record</button>
    </div>
  </div>
</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'
import { VueDatePicker } from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'

// ==================== STATE ====================
const lateComers = ref([])
const gradesList = ref([])
const sectionsList = ref([])
const studentsList = ref([]) // All students da the current academic year
const academicYears = ref([])
const activeAcademicYearName = ref('')
const activeAcademicYearId = ref('')

// Filters
const filterGrade = ref('all')
const filterSection = ref('all')
const selectedDate = ref(null)
const dateFilterType = ref('day')
const searchQuery = ref('')

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)

// Modal
const showModal = ref(false)
const isEditing = ref(false)
const form = ref({
  id: null,
  student_id: '',
  student_name: '',
  roll_no: '',
  grade: '',
  section: '',
  date: '',
  time: '',
  reason: ''
})

// ==================== COMPUTED ====================

// Filtered students based on selected grade and section
const filteredStudentsList = computed(() => {
  if (!form.value.grade || !form.value.section) return []

  return studentsList.value.filter(student => {
    const gradeMatch = Number(student.grade) === Number(form.value.grade)
    const sectionMatch = student.section === form.value.section
    return gradeMatch && sectionMatch
  })
})

const modalSectionsList = computed(() => {
  if (!form.value.grade) return sectionsList.value

  const grade = gradesList.value.find(g => Number(g.value) === Number(form.value.grade))
  if (!grade) return sectionsList.value

  let sectionIds = []
  if (Array.isArray(grade.sections)) {
    sectionIds = grade.sections.map(item => {
      if (item && typeof item === 'object') return String(item.section_id)
      return String(item)
    })
  }
  return sectionsList.value.filter(s => sectionIds.includes(String(s.id)))
})

const filteredSectionsList = computed(() => {
  if (filterGrade.value === 'all') return sectionsList.value

  const grade = gradesList.value.find(g => Number(g.value) === Number(filterGrade.value))
  if (!grade) return sectionsList.value

  let sectionIds = []
  if (Array.isArray(grade.sections)) {
    sectionIds = grade.sections.map(item => {
      if (item && typeof item === 'object') return String(item.section_id)
      return String(item)
    })
  }
  return sectionsList.value.filter(s => sectionIds.includes(String(s.id)))
})

const filteredLateComers = computed(() => {
  let list = [...lateComers.value]

  // Search filter
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(item =>
      item.student_name?.toLowerCase().includes(q) ||
      item.roll_no?.toLowerCase().includes(q)
    )
  }

  // Grade filter
  if (filterGrade.value !== 'all') {
    list = list.filter(item => Number(item.grade) === Number(filterGrade.value))
  }

  // Section filter
  if (filterSection.value !== 'all') {
    list = list.filter(item => item.section === filterSection.value)
  }

  // Date filter
// Date Picker Filter
if (selectedDate.value) {

    if (dateFilterType.value === 'day') {

        list = list.filter(item =>
            item.date === selectedDate.value
        )

    }

    else if (dateFilterType.value === 'month') {

        const month = selectedDate.value.substring(0,7)

        list = list.filter(item =>
            item.date.startsWith(month)
        )

    }

    else if (dateFilterType.value === 'week') {

        const selected = new Date(selectedDate.value)

        const start = new Date(selected)
        start.setDate(selected.getDate() - selected.getDay())

        const end = new Date(start)
        end.setDate(start.getDate() + 6)

        list = list.filter(item => {

            const d = new Date(item.date)

            return d >= start && d <= end

        })

    }

}

  // Sort by date descending (newest first)
  list.sort((a, b) => new Date(b.date) - new Date(a.date))

  return list
})

const paginatedLateComers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredLateComers.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredLateComers.value.length / pageSize.value)
})

const totalLateComers = computed(() => lateComers.value.length)
const thisWeekCount = computed(() => {
  const today = new Date()
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekStr = weekAgo.toISOString().split('T')[0]
  return lateComers.value.filter(item => item.date >= weekStr).length
})
const todayCount = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return lateComers.value.filter(item => item.date === today).length
})
const frequentOffenders = computed(() => {
  const countMap = {}
  lateComers.value.forEach(item => {
    const key = item.student_name + '|' + item.grade + '|' + item.section
    countMap[key] = (countMap[key] || 0) + 1
  })
  return Object.values(countMap).filter(c => c >= 3).length
})

// ==================== METHODS ====================

const formatDate = (date) => {
  if (!date) return '—'
  const d = new Date(date + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const getTimeClass = (time) => {
  if (!time) return ''
  const [hours] = time.split(':').map(Number)
  if (hours < 8) return 'early'
  if (hours < 9) return 'on-time'
  if (hours < 10) return 'slightly-late'
  return 'very-late'
}

const loadAcademicYears = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    academicYears.value = res.data.data || []
    const active = academicYears.value.find(y => Number(y.is_active) === 1)
    if (active) {
      activeAcademicYearName.value = active.academic_year
      activeAcademicYearId.value = active.id
    }
  } catch (err) {
    console.error(err)
  }
}

const loadGrades = async () => {
  try {
    const res = await axios.get(`${BASE_API}/grades/list.php`)
    gradesList.value = (res.data.data || res.data).map(g => ({
      id: g.id,
      value: Number(g.grade_value),
      name: g.grade_name,
      sections: g.section_ids || ''
    }))
  } catch (err) {
    console.error(err)
  }
}

const loadSections = async () => {
  try {
    const res = await axios.get(`${BASE_API}/sections/list.php`)
    sectionsList.value = res.data.map(s => ({
      id: s.id,
      value: s.section_value,
      name: s.section_name
    }))
  } catch (err) {
    console.error(err)
  }
}

const loadStudents = async () => {
  try {
    const res = await axios.get(`${BASE_API}/students/list.php`)
    // Filter students by active academic year
    studentsList.value = res.data
      .filter(s => String(s.academic_year) === String(activeAcademicYearId.value))
      .map(s => ({
        id: s.id,
        name: s.name,
        roll_no: s.roll_no,
        grade: s.grade,
        section: s.section,
        academic_year: s.academic_year
      }))
  } catch (err) {
    console.error(err)
  }
}

const loadLateComers = async () => {
  try {
    const res = await axios.get(`${BASE_API}/late_comers/list.php`)
    lateComers.value = res.data.data || []
  } catch (err) {
    console.error(err)
  }
}

const saveRecord = async () => {
  if (!form.value.student_id || !form.value.grade || !form.value.section || !form.value.date || !form.value.time) {
    alert('Please select a student and fill all required fields')
    return
  }

  try {
    const url = isEditing.value
      ? `${BASE_API}/late_comers/update.php`
      : `${BASE_API}/late_comers/create.php`

    const payload = {
      id: form.value.id,
      student_id: form.value.student_id,
      student_name: form.value.student_name,
      roll_no: form.value.roll_no,
      grade: form.value.grade,
      section: form.value.section,
      date: form.value.date,
      time: form.value.time,
      reason: form.value.reason || ''
    }

    const res = await axios.post(url, payload)
    if (res.data?.success) {
      await loadLateComers()
      closeModal()
      alert(isEditing.value ? 'Record updated successfully' : 'Record added successfully')
    } else {
      alert(res.data?.message || 'Failed to save record')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to save record')
  }
}

const deleteRecord = async (id) => {
  if (!confirm('Delete this late comers record?')) return
  try {
    const res = await axios.post(`${BASE_API}/late_comers/delete.php`, { id })
    if (res.data?.success) {
      await loadLateComers()
      alert('Record deleted successfully')
    } else {
      alert(res.data?.message || 'Failed to delete record')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to delete record')
  }
}

const openAddModal = () => {
  isEditing.value = false
  form.value = {
    id: null,
    student_id: '',
    student_name: '',
    roll_no: '',
    grade: filterGrade.value !== 'all' ? filterGrade.value : '',
    section: filterSection.value !== 'all' ? filterSection.value : '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    reason: ''
  }
  showModal.value = true
}

const openEditModal = (record) => {
  isEditing.value = true
  form.value = { ...record }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  isEditing.value = false
}

const onFilterChange = () => {
  currentPage.value = 1
}

const onGradeChangeForStudents = () => {
  // Reset section and student when grade changes
  form.value.section = ''
  form.value.student_id = ''
  form.value.student_name = ''
  form.value.roll_no = ''
}

const onSectionChangeForStudents = () => {
  // Reset student when section changes
  form.value.student_id = ''
  form.value.student_name = ''
  form.value.roll_no = ''
}

const onStudentSelect = () => {
  const selectedStudent = studentsList.value.find(s => String(s.id) === String(form.value.student_id))
  if (selectedStudent) {
    form.value.student_name = selectedStudent.name
    form.value.roll_no = selectedStudent.roll_no || ''
    // Auto-fill grade and section if not already set
    if (!form.value.grade) {
      form.value.grade = selectedStudent.grade
    }
    if (!form.value.section) {
      form.value.section = selectedStudent.section
    }
  }
}

const clearFilters = () => {
  filterGrade.value = 'all'
  filterSection.value = 'all'
  selectedDate.value = null
dateFilterType.value = 'day'
  searchQuery.value = ''
  currentPage.value = 1
}

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const exportReport = () => {
  const data = filteredLateComers.value
  if (!data.length) {
    alert('No data to export')
    return
  }

  let csv = 'S.No,Student Name,Roll No,Grade,Section,Date,Time,Reason\n'
  data.forEach((item, index) => {
    csv += `${index + 1},"${item.student_name}","${item.roll_no || ''}",${item.grade},${item.section},${item.date},${item.time},"${item.reason || ''}"\n`
  })

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `late_comers_report_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ==================== WATCHERS ====================
watch(filterGrade, () => {
  filterSection.value = 'all'
})

// ==================== LIFECYCLE ====================
onMounted(async () => {
  await loadAcademicYears()
  await loadGrades()
  await loadSections()
  await loadStudents()
  await loadLateComers()
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

.late-comers-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  max-width: 100%;
  margin: 0 auto;
  padding: 19px 26px 19px 38px;
  background: #f8fafc;
  min-height: 100vh;
}


.btn-cancel {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
  color: #1e293b;
}
.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 0.96rem;
  cursor: pointer;
  padding: 5px;
  border-radius: 24px;
  transition: 0.2s;
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.btn-icon.edit {
  color: #f59e0b;
}
.btn-icon.edit:hover {
  background: #fef3c7;
  transform: scale(1.1);
}
.btn-icon.delete {
  color: #ef4444;
}
.btn-icon.delete:hover {
  background: #fee2e2;
  transform: scale(1.1);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 26px;
}
@media (max-width: 700px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
.stat-card {
  background: white;
  border-radius: 22px;
  padding: 16px 14px;
  display: flex;
  align-items: center;
  gap: 13px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.05);
  border: 1px solid rgba(203,213,225,0.4);
  transition: 0.2s;
}
.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 13px 22px rgba(0,0,0,0.08);
}
.stat-icon {
  font-size: 1.6rem;
  background: #eef2ff;
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24px;
  color: #3b82f6;
}
.stat-info {
  display: flex;
  flex-direction: column;
}
.stat-label {
  font-size: 0.65rem;
  color: #64748b;
}
.stat-number {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
}

/* Filters Bar */
.filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
  margin-bottom: 22px;
  background: white;
  padding: 13px 16px;
  border-radius: 22px;
  align-items: center;
}
.search-wrapper {
  flex: 2;
  min-width: 160px;
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-radius: 32px;
  padding: 0 13px;
  gap: 6px;
}
.search-icon {
  color: #64748b;
}
.search-input {
  background: transparent;
  border: none;
  padding: 10px 0;
  width: 100%;
  outline: none;
}
.filter-select {
  padding: 8px 13px;
  border-radius: 32px;
  border: 1px solid #e2e8f0;
  background: white;
  font-weight: 500;
  cursor: pointer;
}

/* Table */
.table-container {
  background: white;
  border-radius: 22px;
  padding: 16px 0;
  margin-top: 22px;
  overflow-x: auto;
  box-shadow: 0 10px 24px rgba(0,0,0,0.05);
}
.table-header {
  display: flex;
  justify-content: space-between;
  padding: 0 19px 14px 19px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
}
.table-header h2 {
  font-size: 1.12rem;
  font-weight: 600;
  -webkit-text-fill-color: #0f172a;
}
.table-count {
  background: #eef2ff;
  padding: 4px 10px;
  border-radius: 32px;
  font-size: 0.68rem;
  font-weight: 500;
}
.responsive-table {
  overflow-x: auto;
}
.modern-table {
  width: 100%;
  border-collapse: collapse;
}
.modern-table th,
.modern-table td {
  padding: 13px 14px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}
.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #1e293b;
}
.student-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.avatar-placeholder {
  width: 27px;
  height: 27px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  text-transform: uppercase;
}
.actions-cell {
  display: flex;
  gap: 6px;
}
.empty-state {
  text-align: center;
  padding: 38px;
  color: #64748b;
}

/* Time Badge */
.time-badge {
  padding: 3px 10px;
  border-radius: 24px;
  font-size: 0.7rem;
  font-weight: 600;
}
.time-badge.early {
  background: #dcfce7;
  color: #15803d;
}
.time-badge.on-time {
  background: #dbeafe;
  color: #1e40af;
}

.time-badge.slightly-late {
  background: #fef3c7;
  color: #d97706;
}

.time-badge.very-late {
  background: #fee2e2;
  color: #dc2626;
}

/* Pagination */
.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  padding: 16px 19px 6px 19px;
}
.page-btn {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 6px 12px;
  border-radius: 24px;
  cursor: pointer;
  transition: 0.2s;
}
.page-btn:hover:not(:disabled) {
  background: #dbeafe;
}
.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.page-info {
  font-size: 0.8rem;
  font-weight: 500;
  color: #475569;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}
.modal-content {
  background: white;
  width: 90%;
  max-width: 520px;
  border-radius: 26px;
  overflow-y: auto;
  max-height: 90vh;
  animation: fadeSlide 0.2s ease;
}
@keyframes fadeSlide {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 19px;
  background: #f9fafb;
  border-bottom: 1px solid #eef2ff;
}
.modal-header h2 {
  font-size: 1rem;
  font-weight: 600;
  -webkit-text-fill-color: #0f172a;
}
.modal-close {
  font-size: 22px;
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
}
.modal-body {
  padding: 19px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.form-row {
  display: flex;
  gap: 13px;
  flex-wrap: wrap;
}
.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.form-group label {
  font-weight: 600;
  font-size: 0.68rem;
  color: #1e293b;
}
.form-group input,
.form-group select {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
}
.modal-footer {
  padding: 13px 19px;
  background: #f9fafb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 768px) {
  .late-comers-container {
    padding: 13px 16px;
  }
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-wrapper,
  .filter-select,
  .btn-clear {
    width: 100%;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
