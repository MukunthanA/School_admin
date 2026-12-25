<template>
  <div class="timetable-container">
    <!-- Hero Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-chalkboard-user"></i>
    </div>

    <h1 class="title">
      Teacher Schedule
    </h1>

    <span class="active-year-badge">
  <i class="fas fa-calendar-alt"></i>
  {{ activeAcademicYear || 'No Active Academic Year' }}
</span>

  </div>

  <div class="header-actions">
  </div>

</div>

    <!-- Teacher Selection Card -->
    <div class="selection-card">
      <div class="selection-header">
        <i class="fas fa-chalkboard-user"></i>
        <h3>Select Teacher</h3>
      </div>
      <div class="selection-body">
        <div class="search-wrapper">
          <i class="fas fa-search"></i>
          <input v-model="teacherSearch" type="text" placeholder="Search..." class="search-input" />
        </div>
        <select v-model="selectedTeacherId" class="premium-select">
          <option value="">Choose teacher</option>
          <option v-for="teacher in filteredTeachersList" :key="teacher.id" :value="teacher.id">
            {{ teacher.name }} ({{ teacher.subject }})
          </option>
        </select>
      </div>
    </div>

    <!-- Teacher Info & Tabs -->
    <div v-if="selectedTeacher" class="profile-tabs-container">
      <div class="action-bar">
        <button @click="clearSelection" class="back-button">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <div class="bulk-actions">
          <button @click="openCopyModal" class="bulk-button"><i class="fas fa-copy"></i> Copy</button>
          <!-- <button @click="openDayBulkModal" class="bulk-button pattern"><i class="fas fa-edit"></i> Bulk Day</button> -->
          <button @click="resetTimetable" class="bulk-button reset"><i class="fas fa-trash-alt"></i> Reset</button>
        </div>
      </div>

      <div class="profile-card">
        <div class="profile-avatar">{{ selectedTeacher.name.charAt(0) }}</div>
        <div class="profile-details">
          <div class="profile-header-actions">
            <h2>{{ selectedTeacher.name }}</h2>
            <div class="profile-actions">
              <button @click="openEditTeacherModal" class="icon-btn edit"><i class="fas fa-edit"></i></button>
              <button @click="deleteTeacher" class="icon-btn delete"><i class="fas fa-trash-alt"></i></button>
            </div>
          </div>
          <div class="profile-meta">
            <span class="meta-badge"><i class="fas fa-book"></i> {{ selectedTeacher.subject }}</span>
            <span class="meta-badge"><i class="fas fa-building"></i> {{ selectedTeacher.department }}</span>
            <span class="meta-badge"><i class="fas fa-briefcase"></i> {{ selectedTeacher.experience }}y</span>
          </div>
          <div class="profile-contact">
            <span><i class="fas fa-envelope"></i> {{ selectedTeacher.email || 'No email' }}</span>
            <span><i class="fas fa-phone-alt"></i> {{ selectedTeacher.phone || 'No phone' }}</span>
          </div>
        </div>
      </div>

      <div class="premium-tabs">
        <button class="tab-btn" :class="{ active: activeTab === 'timetable' }" @click="activeTab = 'timetable'">
          <i class="fas fa-calendar-week"></i> Timetable
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'exam' }" @click="activeTab = 'exam'">
          <i class="fas fa-chalkboard"></i> Exam Duty
        </button>
      </div>

      <!-- Timetable Card -->
      <div v-if="activeTab === 'timetable'" class="content-card timetable-card">
        <div class="card-header timetable-card-header">
          <div class="timetable-title-group">
            <div class="timetable-header-icon">
              <i class="fas fa-calendar-week"></i>
            </div>
            <div>
              <h3>Teaching Schedule</h3>
              <p class="timetable-subtitle">
                {{ weekDays.length }} {{ weekDays.length === 1 ? 'day' : 'days' }} &bull; {{ periods.length }} {{ periods.length === 1 ? 'period' : 'periods' }}
              </p>
            </div>
          </div>

          <button @click="openAddTimetableEntry" class="small-add-btn">
            <i class="fas fa-plus"></i> Add
          </button>
        </div>

        <div class="table-responsive timetable-scroll-wrap">
          <table class="premium-table timetable-table">
            <thead>
              <tr>
                <th class="corner-header">
                  <span>Day / Time</span>
                </th>
                <th v-for="period in periods" :key="period.time" class="period-header">
                  <div class="period-content">
                    <div class="period-meta">
                      <span v-if="period.period" class="period-label">Period {{ period.period }}</span>
                      <span class="period-time-pill">
                        <i class="far fa-clock"></i>
                        {{ period.time }}
                      </span>
                    </div>
                    <button
                      class="edit-period-btn"
                      @click="openEditPeriod(period)"
                      title="Edit Time"
                    >
                      <i class="fas fa-pen"></i>
                    </button>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="day in weekDays" :key="day">
                <td class="day-cell">
                  <div class="day-header">
                    <div class="day-name-wrap">
                      <span class="day-indicator"></span>
                      <strong>{{ day }}</strong>
                    </div>
                    <button
                      class="edit-day-btn"
                      @click="openEditDay(day)"
                      title="Edit Day"
                    >
                      <i class="fas fa-pen"></i>
                    </button>
                  </div>
                </td>

                <td v-for="period in periods" :key="period.time" class="subject-cell">
                  <div
                    v-if="getSlotInfo(day, period.period).className !== 'Free'"
                    :class="[
                      'slot-card',
                      getSlotInfo(day, period.period).available ? 'slot-assigned' : 'slot-absent'
                    ]"
                  >
                    <div class="slot-card-body">
                      <div class="class-name">
                        {{ getSlotInfo(day, period.period).className }}
                      </div>

                      <div
                        v-if="getSlotInfo(day, period.period).subject"
                        class="slot-subject-chip"
                      >
                        <i class="fas fa-book-open"></i>
                        <span>{{ getSlotInfo(day, period.period).subject }}</span>
                      </div>

                      <div v-if="!getSlotInfo(day, period.period).available" class="substitute-info">
                        <span class="absent-badge"><i class="fas fa-user-slash"></i> Absent</span>
                        <span class="substitute-name">➜ {{ getSubstituteName(getSlotInfo(day, period.period).substituteId) }}</span>
                      </div>
                    </div>

                    <div class="cell-actions">
                      <button @click="openEditSlot(day, period.period)" class="cell-icon" title="Edit Slot">
                        <i class="fas fa-pen"></i>
                      </button>
                      <button @click="deleteSlot(day, period.period)" class="cell-icon delete-icon" title="Delete Slot">
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </div>

                  <button
                    v-else
                    type="button"
                    class="slot-card slot-free"
                    @click="openEditSlot(day, period.period)"
                    title="Assign or edit period"
                  >
                    <span class="slot-free-pill">Free</span>
                    <span class="slot-free-hint">
                      <i class="fas fa-pen"></i> Edit
                    </span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Exam Duty Card -->
      <div v-if="activeTab === 'exam'" class="content-card">
        <div class="card-header">
          <i class="fas fa-calendar-alt"></i>
          <h3>Exam Duties</h3>
          <button @click="openAddExamModal" class="small-add-btn"><i class="fas fa-plus"></i> Add</button>
        </div>
        <div class="table-responsive">

  <table class="premium-table exam-table-view">

    <thead>
      <tr>
        <th>Subject</th>
        <th>Date</th>
        <th>Time</th>
        <th>Hall</th>
        <th>Grade</th>
        <th>Section</th>
      </tr>
    </thead>

    <tbody>

      <template
        v-for="(group, examTitle) in groupedTeacherExams"
        :key="examTitle"
      >

        <!-- Exam Header -->
        <tr class="exam-group-row">
          <td colspan="6">

            <div class="exam-group-title">
              📋 {{ examTitle }}
            </div>

          </td>
        </tr>

        <!-- Subjects -->

        <tr
          v-for="exam in group"
          :key="exam.exam_id + exam.subject"
        >
          <td>{{ exam.subject }}</td>
          <td>{{ exam.date }}</td>
          <td>{{ exam.time }}</td>
          <td>{{ exam.hall }}</td>
          <td>Grade {{ exam.grade_id }}</td>
          <td>Section {{ exam.section_id }}</td>
        </tr>

      </template>

    </tbody>

  </table>

</div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-schedule-guide">
      <div class="guide-header">
        <i class="fas fa-chalkboard-user"></i>
        <h2>Teacher Timetable Center</h2>
        <p>Select a teacher to view schedule & exam duties</p>
      </div>
      <div class="schedule-preview-grid">
        <div class="preview-card">
          <div class="preview-icon"><i class="fas fa-table"></i></div>
          <h3>Timetable Preview</h3>
          <div class="sample-table-mini">
            <div class="sample-row"><span>Time</span><span>Mon</span><span>Tue</span></div>
            <div class="sample-row"><span>8-9</span><span>G1A</span><span>G2A</span></div>
            <div class="sample-row"><span>9-10</span><span>G3B</span><span>Free</span></div>
          </div>
          <p class="preview-note">Select teacher for full schedule</p>
        </div>
        <div class="preview-card">
          <div class="preview-icon"><i class="fas fa-chalkboard"></i></div>
          <h3>Exam Preview</h3>
          <div class="exam-sample">
            <div class="exam-sample-item"><span class="exam-subj">Mid-Term Math</span><span>10 Jun</span></div>
          </div>
          <p class="preview-note">Manage duties with add/edit/delete</p>
        </div>
        <div class="preview-card">
          <div class="preview-icon"><i class="fas fa-lightbulb"></i></div>
          <h3>Tips</h3>
          <ul class="tips-list">
            <li><i class="fas fa-check-circle"></i> Edit any slot → set availability</li>
            <li><i class="fas fa-check-circle"></i> "Absent" shows substitute</li>
            <li><i class="fas fa-check-circle"></i> Use Copy to clone schedule</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Edit Teacher Modal -->
    <div v-if="showTeacherModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Edit Teacher</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Name</label>
            <input v-model="editTeacherForm.name" placeholder="Name" />
          </div>
          <div class="modal-field-row">
            <div class="modal-field">
              <label>Subject</label>
              <input v-model="editTeacherForm.subject" placeholder="Subject" />
            </div>
            <div class="modal-field">
              <label>Department</label>
              <input v-model="editTeacherForm.department" placeholder="Dept" />
            </div>
          </div>
          <div class="modal-field-row">
            <div class="modal-field">
              <label>Experience (Years)</label>
              <input v-model="editTeacherForm.experience" placeholder="Experience" type="number" />
            </div>
            <div class="modal-field">
              <label>Phone</label>
              <input v-model="editTeacherForm.phone" placeholder="Phone" />
            </div>
          </div>
          <div class="modal-field">
            <label>Email</label>
            <input v-model="editTeacherForm.email" placeholder="Email" />
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="saveTeacherEdit" class="save-btn">Save</button>
        </div>
      </div>
    </div>

    <!-- Copy Modal -->
    <div v-if="showCopyModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Copy from Teacher</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Source</label>
            <select v-model="copySourceTeacherId" class="premium-select">
              <option value="">Select</option>
              <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id" :disabled="teacher.id === selectedTeacher?.id">
                {{ teacher.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="copyFromTeacher" class="save-btn">Copy</button>
        </div>
      </div>
    </div>

    <!-- Edit Slot Modal -->
    <div v-if="showSlotModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Edit Slot - {{ editSlotData.day }} (Period {{ editSlotData.period }})</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Class Name</label>
            <input v-model="editSlotData.className" placeholder="Class name" />
          </div>

          <label class="checkbox-toggle-row">
            <input type="checkbox" v-model="editSlotData.available" />
            <span>Available</span>
          </label>

          <div v-if="!editSlotData.available" class="modal-field">
            <label>Substitute</label>
            <select v-model="editSlotData.substituteId" class="premium-select">
              <option :value="null">Select</option>
              <option v-for="teacher in otherTeachersList" :key="teacher.id" :value="teacher.id">
                {{ teacher.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="saveSlotEdit" class="save-btn">Save</button>
        </div>
      </div>
    </div>

    <!-- Edit Period Modal -->
    <div v-if="showPeriodModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Edit Period</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Period Time</label>
            <input v-model="editPeriodForm.time" placeholder="e.g., 8:00 - 9:00" />
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="savePeriodEdit" class="save-btn">Save</button>
        </div>
      </div>
    </div>

    <!-- Edit Day Modal -->
    <div v-if="showDayModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Rename Day</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Day Name</label>
            <input v-model="editDayForm.newName" placeholder="Day name" />
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="saveDayEdit" class="save-btn">Save</button>
        </div>
      </div>
    </div>

    <!-- Exam Modal -->
    <div v-if="showExamModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>{{ examModalTitle }} Exam Duty</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <div class="modal-field">
            <label>Exam Name</label>
            <input v-model="examForm.examName" placeholder="Exam Name" />
          </div>
          <div class="modal-field-row">
            <div class="modal-field">
              <label>Date</label>
              <input v-model="examForm.date" type="date" />
            </div>
            <div class="modal-field">
              <label>Time</label>
              <input v-model="examForm.time" placeholder="Time" />
            </div>
          </div>
          <div class="modal-field-row">
            <div class="modal-field">
              <label>Venue</label>
              <input v-model="examForm.venue" placeholder="Venue" />
            </div>
            <div class="modal-field">
              <label>Role</label>
              <input v-model="examForm.role" placeholder="Role" />
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeModals" class="cancel-btn">Cancel</button>
          <button @click="saveExam" class="save-btn">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import axios from "axios"
import { ref, computed, onMounted, watch } from "vue"
import BASE_API from '@/config/api'
const teachers = ref([])
const loadTeachers = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/teachers/list.php`
)

    teachers.value = res.data

  } catch (err) {
    console.error("Teacher Load Error", err)
  }
}
// Timetable Structure
const periods = ref([
  { period: 1, time: '8-9' }, { period: 2, time: '9-10' }, { period: 3, time: '10-11' },
  { period: 4, time: '11-12' }, { period: 5, time: '12-1' }, { period: 6, time: '1-2' }, { period: 7, time: '2-3' }
])
const weekDays = ref([
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday'
])

// const createSlot = (className, available = true, substituteId = null) => ({ className: className || 'Free', available, substituteId })

const teacherTimetableData = ref([])

const examDutyData = ref([])
const loadExamDuty = async (teacherId) => {
  try {

    const res = await axios.get(
  `${BASE_API}/exams/teacher_list.php?teacher_id=${teacherId}`
)

    examDutyData.value = res.data.data || []

    console.log("Teacher Exam Duty", examDutyData.value)

  } catch (err) {

    console.error("Exam Duty Error", err)

    examDutyData.value = []
  }
}
// State
const teacherSearch = ref('')
const selectedTeacherId = ref('')
const activeTab = ref('timetable')
const showTeacherModal = ref(false)
const showSlotModal = ref(false)
const showPeriodModal = ref(false)
const showDayModal = ref(false)
const showExamModal = ref(false)
const showCopyModal = ref(false)
const showDayBulkModal = ref(false)
const editTeacherForm = ref({})
const editSlotData = ref({ day: '', period: null, className: '', available: true, substituteId: null })
const editPeriodForm = ref({ periodIdx: null, time: '' })
const editDayForm = ref({ oldName: '', newName: '' })
const examForm = ref({ examName: '', date: '', time: '', venue: '', role: '' })
let editingExamIndex = null
const copySourceTeacherId = ref('')

watch(selectedTeacherId, async (teacherId) => {

  if (!teacherId) {

    teacherTimetableData.value = []
    examDutyData.value = []

    return
  }

  try {

    const timetableRes = await axios.get(
  `${BASE_API}/teacher_timetable/list.php?teacher_id=${teacherId}`
)

    teacherTimetableData.value = timetableRes.data

    await loadExamDuty(teacherId)

  } catch (err) {

    console.error(err)
  }
})
const examModalTitle = computed(() => editingExamIndex === null ? 'Add' : 'Edit')
const selectedTeacher = computed(() => teachers.value.find(t => t.id == selectedTeacherId.value))
const filteredTeachersList = computed(() => {
  if (!teacherSearch.value) return teachers.value
  const q = teacherSearch.value.toLowerCase()
  return teachers.value.filter(t => t.name.toLowerCase().includes(q))
})

const otherTeachersList = computed(() => teachers.value.filter(t => t.id !== selectedTeacher.value?.id))

const getSlotInfo = (day, period) => {

  const row = teacherTimetableData.value.find(
    item =>
      item.day_name === day &&
      Number(item.period_no) === Number(period)
  )

  if (!row) {
    return {
      className: "Free",
      subject: "",
      available: true
    }
  }

  return {
    className: `${row.grade_name} - ${row.section_name}`,
    subject: row.subject_name,
    available: true
  }
}
const getSubstituteName = (subId) => {
  if (!subId) return ''
  const sub = teachers.value.find(t => t.id == subId)
  return sub ? `${sub.name}` : 'Unknown'
}


const clearSelection = () => { selectedTeacherId.value = ''; teacherSearch.value = ''; activeTab.value = 'timetable' }
const openEditTeacherModal = () => { editTeacherForm.value = { ...selectedTeacher.value }; showTeacherModal.value = true }
const saveTeacherEdit = () => {
  const idx = teachers.value.findIndex(t => t.id === selectedTeacher.value.id)
  if (idx !== -1) { teachers.value[idx] = { ...editTeacherForm.value, id: selectedTeacher.value.id }; selectedTeacherId.value = selectedTeacher.value.id }
  closeModals()
}
const deleteTeacher = () => {
  if (confirm(`Delete ${selectedTeacher.value.name}?`)) {
    teachers.value = teachers.value.filter(t => t.id !== selectedTeacher.value.id)
    // delete teacherTimetable.value[selectedTeacher.value.id]
    delete examDutyData.value[selectedTeacher.value.id]
    clearSelection()
  }
}
const openCopyModal = () => { copySourceTeacherId.value = ''; showCopyModal.value = true }
const copyFromTeacher = () => {
  alert("Copy feature not implemented yet")
  closeModals()
}
const resetTimetable = () => {
  alert("Reset feature not implemented yet")
}

const openEditSlot = (day, period) => {
  const slot = getSlotInfo(day, period)
  editSlotData.value = { day, period, className: slot.className, available: slot.available, substituteId: slot.substituteId }
  showSlotModal.value = true
}
const saveSlotEdit = () => {
  alert("Edit slot feature not implemented yet")
  closeModals()
}
const deleteSlot = () => {
  alert("Delete slot feature not implemented yet")
}
const openEditPeriod = (period) => { editPeriodForm.value = { periodIdx: period.period, time: period.time }; showPeriodModal.value = true }
const savePeriodEdit = () => {
  const idx = periods.value.findIndex(p => p.period === editPeriodForm.value.periodIdx)
  if (idx !== -1) periods.value[idx].time = editPeriodForm.value.time
  closeModals()
}
const openEditDay = (day) => { editDayForm.value = { oldName: day, newName: day }; showDayModal.value = true }
const saveDayEdit = () => {
  const idx = weekDays.value.findIndex(
    d => d === editDayForm.value.oldName
  )

  if (idx !== -1) {
    weekDays.value[idx] = editDayForm.value.newName
  }

  closeModals()
}
const openAddTimetableEntry = () => { alert('Click edit icon on any cell') }
const openAddExamModal = () => { editingExamIndex = null; examForm.value = { examName: '', date: '', time: '', venue: '', role: '' }; showExamModal.value = true }


const closeModals = () => {
  showTeacherModal.value = false; showSlotModal.value = false; showPeriodModal.value = false
  showDayModal.value = false; showExamModal.value = false; showCopyModal.value = false; showDayBulkModal.value = false
}
const teacherExamDuty = computed(
  () => examDutyData.value || []
)
const groupedTeacherExams = computed(() => {

  const groups = {}

  teacherExamDuty.value.forEach(exam => {

    const title =
      exam.exam_title || "Exam"

    if (!groups[title]) {
      groups[title] = []
    }

    groups[title].push(exam)

  })

  return groups

})

const activeAcademicYearId = ref(null)

const activeAcademicYear = ref('')

const academicYears = ref([])

const loadActiveAcademicYear = async () => {

  try {

    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    console.log('ACADEMIC YEAR RESPONSE:', res.data)

    if (!res.data || !res.data.success) {

      console.error(
        'Failed to load academic years:',
        res.data?.message
      )

      return

    }

    academicYears.value = Array.isArray(res.data.data)
      ? res.data.data
      : []

    const activeYear = academicYears.value.find(
      item =>
        Number(item.is_active) === 1 ||
        item.is_active === true ||
        item.is_active === '1'
    )

    if (activeYear) {

      activeAcademicYearId.value = activeYear.id

      activeAcademicYear.value =
        activeYear.academic_year ||
        activeYear.name ||
        ''

    } else {

      console.warn('No active academic year found')

      activeAcademicYearId.value = null

      activeAcademicYear.value = ''

    }

    console.log(
      'ACTIVE ACADEMIC YEAR:',
      activeAcademicYear.value
    )

  } catch (error) {

    console.error(
      'LOAD ACTIVE ACADEMIC YEAR ERROR:',
      error
    )

    activeAcademicYearId.value = null

    activeAcademicYear.value = ''

  }

}
onMounted(async () => {
 await loadActiveAcademicYear()
  await loadTeachers()

  if (teachers.value.length > 0) {

    selectedTeacherId.value =
      teachers.value[0].id

  }

})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

.timetable-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

/* Hero Section */
.hero-section {
  border-radius: 24px;
  padding: 24px 32px;
  margin-bottom: 0px;
  color: #1e293b;
}
.hero-content { display: flex; align-items: center; gap: 18px; }
.hero-icon {
  width: 58px; height: 58px;
  background: rgba(59,130,246,0.2);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
  color: #60a5fa;
}
.hero-text h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 5px; }
.hero-text p { font-size: 0.8rem; color: #94a3b8; }

/* Selection Card */
.selection-card {
  background: white;
  border-radius: 20px;
  padding: 20px 24px;
  margin-bottom: 28px;
  border: 1px solid #eef2ff;
}
.selection-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid #eef2ff; }
.selection-header i { font-size: 1.3rem; color: #3b82f6; }
.selection-header h3 { font-size: 1rem; font-weight: 600; color: #1e293b; }
.selection-body { display: flex; gap: 18px; flex-wrap: wrap; }
.search-wrapper {
  flex: 2; min-width: 200px;
  display: flex; align-items: center; background: #f1f5f9; border-radius: 34px; padding: 0 16px; gap: 10px;
}
.search-input { background: transparent; border: none; padding: 10px 0; width: 100%; outline: none; font-size: 0.8rem; }
.premium-select {
  flex: 1; min-width: 180px; padding: 10px 16px; border-radius: 34px; border: 1px solid #e2e8f0;
  background: white; font-weight: 500; font-size: 0.8rem; cursor: pointer;
}

/* Action Bar */
.action-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
.back-button { background: #eef2ff; border: none; padding: 7px 14px; border-radius: 28px; font-size: 0.75rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; color: #1e40af; }
.bulk-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.bulk-button { background: #f1f5f9; border: none; padding: 7px 14px; border-radius: 28px; font-size: 0.75rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }
.bulk-button.reset { color: #dc2626; }
.bulk-button.pattern { color: #10b981; }

/* Profile Card */
.profile-card {
  background: white; border-radius: 22px; padding: 20px 24px; margin-bottom: 24px;
  display: flex; align-items: center; gap: 20px; flex-wrap: wrap; border: 1px solid #eef2ff;
}
.profile-avatar {
  width: 70px; height: 70px; background: linear-gradient(135deg, #3b82f6, #1e40af);
  border-radius: 22px; display: flex; align-items: center; justify-content: center;
  font-size: 2rem; font-weight: bold; color: white;
}
.profile-details h2 { font-size: 1.3rem; font-weight: 700; color: #0f172a; margin-bottom: 10px; }
.profile-header-actions { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.profile-actions { display: flex; gap: 8px; }
.icon-btn { background: none; border: none; cursor: pointer; font-size: 0.9rem; padding: 5px; border-radius: 22px; }
.icon-btn.edit { color: #3b82f6; }
.icon-btn.delete { color: #ef4444; }
.profile-meta { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
.meta-badge { background: #eef2ff; padding: 4px 12px; border-radius: 28px; font-size: 0.7rem; font-weight: 500; color: #1e40af; display: inline-flex; align-items: center; gap: 5px; }
.profile-contact { display: flex; flex-wrap: wrap; gap: 16px; font-size: 0.7rem; color: #475569; }

/* Tabs */
.premium-tabs {
  display: flex; gap: 10px; margin-bottom: 24px; background: white; padding: 6px; border-radius: 44px; width: fit-content;
}
.tab-btn {
  background: transparent; border: none; padding: 8px 22px; border-radius: 34px;
  font-size: 0.8rem; font-weight: 600; color: #64748b; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
}
.tab-btn.active { background: #3b82f6; color: white; }

/* Content Cards */
.content-card {
  background: white;
  border-radius: 20px;
  padding: 22px;
  margin-bottom: 28px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
}
.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}
.card-header i { font-size: 14px; color: #2563eb; }
.card-header h3 { font-size: 1.05rem; font-weight: 700; color: #0f172a; margin: 0; }
.timetable-card-header {
  justify-content: space-between;
}
.timetable-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}
.timetable-header-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.timetable-header-icon i {
  font-size: 16px;
  color: #2563eb;
}
.timetable-subtitle {
  margin: 2px 0 0;
  font-size: 0.76rem;
  color: #64748b;
  font-weight: 500;
}
.small-add-btn {
  margin-left: auto;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border: none;
  color: white;
  padding: 8px 15px;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.small-add-btn i {
  color: #ffffff;
  font-size: 11px;
}
.small-add-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
}

/* Tables */
.table-responsive { overflow-x: auto; }
.timetable-scroll-wrap {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #ffffff;
  overflow-x: hidden;
}
.premium-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.75rem;
}
.timetable-table {
  table-layout: fixed;
  width: 100%;
}
.premium-table th, .premium-table td {
  padding: 6px 5px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}
.premium-table th {
  background: #f8fafc;
  font-weight: 600;
  font-size: 0.72rem;
  color: #475569;
}
.timetable-table th + th,
.timetable-table td + td {
  border-left: 1px solid #f1f5f9;
}
.timetable-table tbody tr:last-child td {
  border-bottom: none;
}
.timetable-table .corner-header {
  width: 118px;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 10px 10px;
  border-right: 1px solid #e2e8f0;
}
.timetable-table .day-cell {
  width: 118px;
  background: #f8fafc;
  font-weight: 600;
  padding: 6px 8px;
  border-right: 1px solid #e2e8f0;
}
.timetable-table .subject-cell {
  text-align: center;
  padding: 5px 4px;
  vertical-align: middle;
}
.subject-badge { background: #dbeafe; padding: 3px 10px; border-radius: 22px; font-size: 0.7rem; font-weight: 500; color: #1e40af; }
.action-icons { display: flex; gap: 6px; justify-content: center; }
.empty-state-cell { text-align: center; padding: 30px; color: #64748b; }

/* Slot styles */
.period-header {
  position: relative;
  padding: 8px 4px !important;
  text-align: center !important;
}
.period-content {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.period-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  max-width: 100%;
}
.period-label {
  font-size: 0.58rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}
.period-time-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #1e293b;
  font-size: 0.65rem;
  font-weight: 700;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.period-time-pill i {
  font-size: 0.58rem;
  color: #2563eb;
  flex-shrink: 0;
}
.day-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
}
.day-name-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #0f172a;
  font-size: 0.76rem;
  min-width: 0;
  width: 100%;
}
.day-name-wrap strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.day-indicator {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #3b82f6;
  flex-shrink: 0;
}
.edit-period-btn,
.edit-day-btn {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 6px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 0.62rem;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease, background-color 0.16s ease;
}
.edit-period-btn {
  position: absolute;
  top: -3px;
  right: -2px;
}
.edit-day-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
}
.period-header:hover .edit-period-btn,
.day-cell:hover .edit-day-btn {
  opacity: 1;
  pointer-events: auto;
}
.edit-period-btn:hover,
.edit-day-btn:hover {
  background: #dbeafe;
}
.slot-card {
  position: relative;
  width: 100%;
  min-height: 46px;
  border-radius: 9px;
  padding: 6px 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.16s ease;
  overflow: hidden;
}
.slot-assigned {
  background: linear-gradient(135deg, #f8faff 0%, #eff6ff 100%);
  border: 1px solid #dbeafe;
  border-left: 3px solid #2563eb;
}
.slot-assigned:hover {
  border-color: #93c5fd;
  box-shadow: 0 3px 10px rgba(37, 99, 235, 0.1);
}
.slot-absent {
  background: linear-gradient(135deg, #fff5f5 0%, #fef2f2 100%);
  border: 1px solid #fecaca;
  border-left: 3px solid #dc2626;
}
.slot-card-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  width: 100%;
  min-width: 0;
}
.class-name {
  font-weight: 700;
  display: block;
  font-size: 0.72rem;
  color: #1e3a8a;
  line-height: 1.2;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.slot-subject-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #ffffff;
  border: 1px solid #dbeafe;
  color: #475569;
  font-size: 0.62rem;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.slot-subject-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.slot-subject-chip i {
  font-size: 0.58rem;
  color: #3b82f6;
  flex-shrink: 0;
}
.slot-free {
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  cursor: pointer;
}
.slot-free:hover {
  background: #eff6ff;
  border-color: #60a5fa;
  color: #2563eb;
}
.slot-free-pill {
  font-size: 0.72rem;
  font-weight: 600;
  color: #94a3b8;
}
.slot-free-hint {
  display: none;
  font-size: 0.72rem;
  font-weight: 600;
  align-items: center;
  gap: 4px;
}
.slot-free:hover .slot-free-pill {
  display: none;
}
.slot-free:hover .slot-free-hint {
  display: inline-flex;
}
.cell-actions {
  position: absolute;
  top: 5px;
  right: 5px;
  display: flex;
  gap: 3px;
  opacity: 0;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  padding: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);
  transition: opacity 0.15s ease;
}
.slot-assigned:hover .cell-actions,
.slot-absent:hover .cell-actions {
  opacity: 1;
  pointer-events: auto;
}
.cell-icon {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 0.66rem;
  color: #2563eb;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.cell-icon:hover { background: #eff6ff; }
.cell-icon.delete-icon { color: #ef4444; }
.cell-icon.delete-icon:hover { background: #fee2e2; }
.substitute-info { margin-top: 3px; display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 0.65rem; flex-wrap: wrap; }
.absent-badge { background: #fee2e2; color: #b91c1c; padding: 2px 6px; border-radius: 18px; font-size: 0.65rem; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
.substitute-name { color: #d97706; font-weight: 500; font-size: 0.65rem; }

/* Empty State */
.empty-schedule-guide {
  background: white; border-radius: 28px; padding: 28px 24px; border: 1px solid #eef2ff;
}
.guide-header { text-align: center; margin-bottom: 32px; }
.guide-header i { font-size: 2.3rem; color: #3b82f6; background: #eef2ff; padding: 14px; border-radius: 44px; margin-bottom: 14px; display: inline-block; }
.guide-header h2 { font-size: 1.3rem; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
.guide-header p { font-size: 0.8rem; color: #475569; }
.schedule-preview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }
.preview-card { background: #fefefe; border-radius: 20px; padding: 16px; border: 1px solid #f0f2f5; }
.preview-icon { font-size: 1.5rem; color: #3b82f6; margin-bottom: 10px; }
.preview-card h3 { font-size: 0.9rem; font-weight: 600; margin-bottom: 10px; }
.sample-table-mini { background: #f8fafc; border-radius: 14px; padding: 10px; margin-bottom: 10px; font-size: 0.7rem; }
.sample-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; padding: 4px 0; }
.preview-note { font-size: 0.7rem; color: #5b6e8c; margin-top: 8px; }
.exam-sample { background: #fff7ed; border-radius: 14px; padding: 6px 10px; margin-bottom: 10px; }
.exam-sample-item { display: flex; justify-content: space-between; padding: 5px 0; font-size: 0.7rem; }
.tips-list { list-style: none; padding: 0; }
.tips-list li { margin-bottom: 8px; font-size: 0.75rem; display: flex; align-items: center; gap: 6px; }
.tips-list i { color: #10b981; }

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 1000;
}
.modal-container {
  background: #ffffff;
  border-radius: 18px;
  padding: 22px 24px;
  width: 100%;
  max-width: 460px;
  max-height: 88vh;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.18);
}
.modal-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}
.modal-header-row h3 {
  margin: 0;
  padding-bottom: 0;
  border-bottom: none;
}
.modal-container h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 14px 0;
}
.modal-field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.modal-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.modal-field label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
}
.modal-container input:not([type="checkbox"]):not([type="radio"]),
.modal-container select {
  padding: 10px 13px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  width: 100%;
  box-sizing: border-box;
  font-size: 0.85rem;
  font-family: inherit;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}
.modal-container input:not([type="checkbox"]):not([type="radio"]):focus,
.modal-container select:focus {
  outline: none;
  background: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}
.checkbox-toggle-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 13px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  cursor: pointer;
}
.checkbox-toggle-row input[type="checkbox"] {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: #2563eb;
  cursor: pointer;
  flex-shrink: 0;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
}
.save-btn, .cancel-btn {
  padding: 9px 18px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.82rem;
  transition: all 0.15s ease;
}
.save-btn {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.22);
}
.save-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
}
.cancel-btn {
  background: #ffffff;
  color: #475569;
  border: 1px solid #cbd5e1;
}
.cancel-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Responsive */
@media (max-width: 768px) {
  .timetable-container { padding: 14px 18px; }
  .hero-section { padding: 16px 24px; }
  .hero-content { flex-direction: column; text-align: center; }
  .selection-body { flex-direction: column; }
  .profile-card { flex-direction: column; text-align: center; }
  .profile-meta { justify-content: center; }
  .premium-tabs { width: 100%; justify-content: center; }
  .action-bar { flex-direction: column; align-items: stretch; }
  .timetable-scroll-wrap { overflow-x: auto; }
  .timetable-table { table-layout: auto; }
  .timetable-table .corner-header,
  .timetable-table .day-cell,
  .timetable-table .subject-cell,
  .period-header { min-width: 110px; }
  .modal-field-row { grid-template-columns: 1fr; }
}
</style>
