<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">
      <div class="title-row">
        <div class="icon-wrapper">
          <i class="fas fa-file-alt"></i>
        </div>
        <h1 class="title">

          Exam Results Management
        </h1>
        <span class="active-year-badge">
          <i class="fas fa-calendar-alt"></i>
          {{ activeAcademicYearName }}
        </span>
      </div>
      <div class="header-actions">
        <!-- <button class="btn-primary" @click="openAddExamModal">
          <i class="fas fa-plus-circle"></i> Create Exam
        </button> -->
        <button class="btn-primary" style="background: #10b981;" @click="openPublishModal">
          <i class="fas fa-upload"></i> Publish Results
        </button>
        <button class="btn-settings" @click="showSettings = true">
          <i class="fas fa-cog"></i> Settings
        </button>
      </div>
    </div>

    <ClassSetupPrompt
      v-if="setupLoaded"
      mode="banner"
      :academic-year-name="activeAcademicYearName"
      :has-active-year="academicYears.some(y => Number(y.is_active) === 1)"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
    />

    <!-- Stats Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-calendar-check"></i></div>
        <div class="stat-info">
          <h3>Total Exams</h3>
          <p class="stat-number">{{ exams.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-file-signature"></i></div>
        <div class="stat-info">
          <h3>Results Published</h3>
          <p class="stat-number">{{ publishedResults.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-info">
          <h3>Total Students</h3>
          <p class="stat-number">{{ students.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-percent"></i></div>
        <div class="stat-info">
          <h3>Pass Percentage</h3>
          <p class="stat-number">{{ overallPassPercentage }}%</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="search" type="text" placeholder="Search exam..." class="search-input" />
      </div>
      <select v-model="filterGrade" class="filter-select">
        <option value="all">All Grades</option>
        <option v-for="grade in gradesList" :key="grade.id" :value="grade.value">
          Grade {{ grade.value }}
        </option>
      </select>
      <select v-model="filterExamType" class="filter-select">
        <option value="all">All Exam Types</option>
        <option value="Quarterly">Quarterly</option>
        <option value="Half Yearly">Half Yearly</option>
        <option value="Annual">Annual</option>
        <option value="Unit Test">Unit Test</option>
        <option value="Pre-Board">Pre-Board</option>
      </select>
      <button @click="clearFilters" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear
      </button>
    </div>

    <!-- Exam List -->
    <div class="exams-section">
      <div class="section-header">
        <h2><i class="fas fa-list"></i> Exams</h2>
        <span class="section-hint">{{ filteredExams.length }} exams found</span>
      </div>

      <div class="exams-grid">
        <div
          v-for="exam in filteredExams"
          :key="exam.id"
          class="exam-card"
          @click="viewExam(exam)"
        >
          <div class="exam-header">
            <h3>{{ exam.exam_name }}</h3>
            <span
  :class="[
    'status-badge',
    Number(exam.publish) === 1
      ? 'Published'
      : 'Draft'
  ]"
>
  {{ Number(exam.publish) === 1 ? 'Published' : 'Draft' }}
</span>
          </div>
          <div class="exam-details">
            <span><i class="fas fa-calendar"></i> {{ exam.exam_date }}</span>
            <span><i class="fas fa-chalkboard"></i> {{ exam.grade || 'All Grades' }}</span>
            <span><i class="fas fa-layer-group"></i> {{ exam.sections || 'All Sections' }}</span>
          </div>
          <div class="exam-meta">
            <span class="student-count">
              <i class="fas fa-users"></i> {{ exam.student_count || 0 }} Students
            </span>

          </div>
          <div class="exam-actions">
            <button class="btn-icon view" @click.stop="viewExam(exam)">
              <i class="fas fa-eye"></i>
            </button>
            <!-- <button class="btn-icon edit" @click.stop="editExam(exam)">
              <i class="fas fa-pencil-alt"></i>
            </button>
            <button class="btn-icon delete" @click.stop="deleteExam(exam.id)">
              <i class="fas fa-trash-alt"></i>
            </button> -->
            <button class="btn-icon publish" @click.stop="publishResults(exam)">
              <i class="fas fa-upload"></i>
            </button>
          </div>
        </div>
        <div v-if="filteredExams.length === 0" class="empty-state">
          <i class="fas fa-file-alt"></i>
          <p>No exams found</p>
          <!-- <button class="btn-primary" @click="openAddExamModal">
            <i class="fas fa-plus"></i> Create Exam
          </button> -->
        </div>
      </div>
    </div>

    <!-- ==================== EXAM DETAIL VIEW ==================== -->
    <div v-if="selectedExam" class="exam-detail-view">
      <div class="detail-header">
        <button class="back-btn" @click="selectedExam = null">
          <i class="fas fa-arrow-left"></i> Back to Exams
        </button>
        <div class="detail-actions">
          <button class="btn-primary" @click="exportResults">
            <i class="fas fa-file-download"></i> Export
          </button>
          <button class="btn-primary" style="background: #10b981;" @click="printResults">
            <i class="fas fa-print"></i> Print
          </button>
          <button class="btn-primary" style="background: #8b5cf6;" @click="saveAllMarks">
            <i class="fas fa-save"></i> Save All Marks
          </button>
        </div>
      </div>

      <div class="detail-content">
        <div class="exam-info-header">
          <h2>{{ selectedExam.exam_name }}</h2>
          <div class="exam-info-meta">
            <span><i class="fas fa-calendar"></i> {{ selectedExam.exam_date }}</span>
            <span><i class="fas fa-chalkboard"></i> {{ selectedExam.grade || 'All Grades' }}</span>
            <span><i class="fas fa-layer-group"></i> {{ selectedExam.sections || 'All Sections' }}</span>
            <span :class="['status-badge', selectedExam.status || 'Draft']">
              {{ selectedExam.status || 'Draft' }}
            </span>
          </div>
        </div>

        <!-- Grade Tabs -->
        <div class="grade-tabs" v-if="selectedExam.gradeData && selectedExam.gradeData.length > 0">
          <button
            v-for="grade in selectedExam.gradeData"
            :key="grade.grade_id"
            class="grade-tab"
            :class="{ active: selectedGradeForExam === grade.grade_id }"
            @click="selectGrade(grade.grade_id)"
          >
            {{ grade.grade_name }}
          </button>
        </div>

        <!-- Section Tabs -->
        <div class="section-tabs" v-if="currentGradeData && currentGradeData.sections && currentGradeData.sections.length > 0">
          <button
            v-for="section in currentGradeData.sections"
            :key="section.section_id"
            class="section-tab"
            :class="{
              active: selectedSectionForExam === section.section_id,
              incomplete: hasIncompleteMarks(section.section_id),
              complete: !hasIncompleteMarks(section.section_id)
            }"
            @click="selectSection(section.section_id)"
          >
            {{ section.section_name }}
          </button>
        </div>

        <!-- Main Content -->
        <div class="exam-content">
          <!-- Subject Selector -->
          <div class="subject-selector" v-if="currentSectionSubjects.length > 0">
            <label>Select Subject:</label>
            <select v-model="selectedSubject" class="subject-select">
              <option v-for="sub in currentSectionSubjects" :key="sub.subject" :value="sub.subject">
                {{ sub.subject }}
              </option>
            </select>
            <span class="max-marks-badge">Max Marks: {{ getMaxMarks() }}</span>
          </div>

          <!-- Students Table with Marks Entry -->
          <div class="marks-table-container">
            <div class="table-header-info">
              <span class="student-count-label">
                <i class="fas fa-users"></i> {{ currentSectionStudents.length }} Students
              </span>
              <span class="subject-count-label">
                <i class="fas fa-book"></i> {{ currentSectionSubjects.length }} Subjects
              </span>
            </div>

            <table class="modern-table">
              <thead>
                <tr>
                  <th @click="sortTable('sno')" class="sortable">
                    S.No
                    <!-- {{ sortKey === 'sno' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }} -->
                  </th>

                  <th @click="sortTable('roll_no')" class="sortable">
                    Roll No
                    <!-- {{ sortKey === 'roll_no' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }} -->
                  </th>

                  <th @click="sortTable('name')" class="sortable">
                    Student Name
                    <span class="sort-arrow">{{ sortKey === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }}</span>

                  </th>

                  <th
  v-for="sub in currentSectionSubjects"
  :key="sub.subject"
  class="subject-header sortable"
  :class="{
    'selected-subject-column':
      selectedSubject === sub.subject
  }"
  @click="sortTable(sub.subject)"
>
  {{ sub.subject }}

  <span class="sort-arrow">
    {{
      sortKey === sub.subject
        ? (sortOrder === 'asc' ? '▲' : '▼')
        : '⇅'
    }}
  </span>

  <span
    class="subject-date"
    v-if="sub.date"
  >
    {{ sub.date }}
  </span>
</th>

                  <th @click="sortTable('total')" class="sortable">
                    Total
                    <span class="sort-arrow">{{ sortKey === 'total' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }}</span>

                  </th>

                  <th @click="sortTable('percentage')" class="sortable">
                    Percentage
                    <span class="sort-arrow">{{ sortKey === 'percentage' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }}</span>

                  </th>

                  <th @click="sortTable('grade')" class="sortable">
                    Grade
                    <span class="sort-arrow">{{ sortKey === 'grade' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }}</span>

                  </th>

                  <th @click="sortTable('result')" class="sortable">
                    Result
                    <span class="sort-arrow">{{ sortKey === 'result' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅' }}</span>

                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(student, index) in currentSectionStudents" :key="student.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ student.roll_no }}</td>
                  <td>{{ student.name }}</td>
                  <td
  v-for="sub in currentSectionSubjects"
  :key="sub.subject"
  :class="{
    'selected-subject-column':
      selectedSubject === sub.subject
  }"
>
  <input
    type="text"
    v-model="student.marks[sub.subject]"
    class="marks-input"
    @input="validateMark(student, sub)"
    @change="updateMarks(student)"
    @focus="selectStudent(student)"
    placeholder="Mark / A / S"
  />
</td>
                  <td>{{ getTotalMarks(student) }}</td>
                  <td>{{ getPercentage(student) }}%</td>
                  <td>{{ getOverallGrade(student) }}</td>
                  <td>
                    <span :class="['status-badge', getOverallResult(student)]">
                      {{ getOverallResult(student) }}
                    </span>
                  </td>
                </tr>
                <tr v-if="currentSectionStudents.length === 0">
                  <td colspan="20" class="empty-state">No students found for this section</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Student-wise Result Summary -->
          <div class="student-summary" v-if="selectedStudent">
            <h4>Student Result Summary</h4>
            <div class="summary-grid">
              <div class="summary-item">
                <span class="label">Name:</span>
                <span class="value">{{ selectedStudent.name }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Roll No:</span>
                <span class="value">{{ selectedStudent.roll_no }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Total Marks:</span>
                <span class="value">{{ getTotalMarks(selectedStudent) }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Percentage:</span>
                <span class="value">{{ getPercentage(selectedStudent) }}%</span>
              </div>
              <div class="summary-item">
                <span class="label">Grade:</span>
                <span class="value grade-value">{{ getOverallGrade(selectedStudent) }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Result:</span>
                <span :class="['status-badge', getOverallResult(selectedStudent)]">
                  {{ getOverallResult(selectedStudent) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>


<div
  v-if="showPublishModal"
  class="modal-overlay"
  @click.self="showPublishModal = false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>
        <i class="fas fa-upload"></i>
        Publish Results
      </h2>

      <button
        class="modal-close"
        @click="showPublishModal = false"
      >
        &times;
      </button>
    </div>

    <div class="modal-body">

      <!-- Select Exam -->
      <div class="form-group">
        <label>Select Exam</label>

        <select v-model="publishExamId">
          <option
            v-for="exam in exams"
            :key="exam.id"
            :value="exam.id"
          >
            {{ exam.exam_name }}
          </option>
        </select>
      </div>

    </div>

    <div class="modal-footer">

      <button
        @click="showPublishModal = false"
        class="btn-cancel"
      >
        Cancel
      </button>

      <button
        @click="confirmPublish"
        class="btn-primary"
      >
        <i class="fas fa-upload"></i>
        Publish
      </button>

    </div>

  </div>
</div>

    <!-- Settings Modal -->
    <div v-if="showSettings" class="modal-overlay" @click.self="showSettings = false">
      <div class="modal-content settings-modal">
        <div class="modal-header">
          <h2><i class="fas fa-cogs"></i> Exam Settings</h2>
          <button class="modal-close" @click="showSettings = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Grading System</label>
            <div class="grading-rules">
              <div v-for="(rule, index) in gradingRules" :key="index" class="grading-rule">
                <input v-model.number="rule.from" type="number" placeholder="From %" />
                <input v-model.number="rule.to" type="number" placeholder="To %" />
                <input v-model="rule.grade" placeholder="Grade" />
                <button class="btn-icon delete" @click="removeGradingRule(index)">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <button class="btn-small btn-primary" @click="addGradingRule">
                <i class="fas fa-plus"></i> Add Rule
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>Pass Mark Per Subject</label>
              <input
                v-model.number="passMark"
                type="number"
                min="0"
              />
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showSettings = false" class="btn-cancel">Cancel</button>
          <button @click="saveSettings" class="btn-primary">Save Settings</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'
import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'

const setupLoaded = ref(false)
// ==================== STATE ====================
const search = ref('')
const filterGrade = ref('all')
const filterExamType = ref('all')
const selectedExam = ref(null)
const selectedSubject = ref('')

// const showExamModal = ref(false)
const showPublishModal = ref(false)
const showSettings = ref(false)
// const examModalTitle = ref('')
const publishExamId = ref(null)

const isLoading = ref(false)

// Grade and Section selection
const selectedGradeForExam = ref(null)
const selectedSectionForExam = ref(null)
const selectedStudent = ref(null)

// ==================== DATA ====================
const exams = ref([])
const gradesList = ref([])
const sectionsList = ref([])
const students = ref([])
const academicYears = ref([])
const sortKey = ref('')
const sortOrder = ref('asc')
// ==================== FORMS ====================

function sortTable(key) {

  if (sortKey.value === key) {

    sortOrder.value =
      sortOrder.value === 'asc'
        ? 'desc'
        : 'asc'

  } else {

    sortKey.value = key
    sortOrder.value = 'asc'

  }

}
// const examForm = ref({
//   id: null,
//   exam_name: '',
//   exam_type: 'Quarterly',
//   exam_date: '',
//   grade: '',
//   sections: '',
//   max_marks: 100,
//   academic_year_id: null,
//   subjects: [{ subject_name: '' }]
// })


const gradingRules = ref([])

const passMark = ref(35)

// ==================== COMPUTED ====================
const filteredExams = computed(() => {
  let result = exams.value
  if (search.value) {
    result = result.filter(e => e.exam_name?.toLowerCase().includes(search.value.toLowerCase()))
  }
  if (filterGrade.value !== 'all') {
    result = result.filter(e => String(e.grade) === String(filterGrade.value))
  }
  if (filterExamType.value !== 'all') {
    result = result.filter(e => e.exam_type === filterExamType.value)
  }
  return result
})

const currentGradeData = computed(() => {
  if (!selectedExam.value || !selectedGradeForExam.value) return null
  return selectedExam.value.gradeData?.find(g => g.grade_id === selectedGradeForExam.value)
})
function applySecondarySubjects() {

  currentSectionStudents.value.forEach(student => {

    if (!student.marks) {
      student.marks = {}
    }

    currentSectionSubjects.value.forEach(subject => {

      if (
        subject.is_secondary === true ||
        subject.is_secondary === 1
      ) {

        if (
          !student.marks[subject.subject] ||
          student.marks[subject.subject] === ''
        ) {

          student.marks[subject.subject] = 'S'

        }

      }

    })

  })

}
const currentSectionSubjects = computed(() => {

  if (
    !currentGradeData.value ||
    !selectedSectionForExam.value
  ) {
    return []
  }

  const section =
    currentGradeData.value.sections?.find(
      s =>
        String(s.section_id) ===
        String(selectedSectionForExam.value)
    )

  console.log(
    'RAW SUBJECTS:',
    section?.subjects
  )

  return section?.subjects || []

})

const currentSectionStudents = computed(() => {

  let filtered = students.value.filter(s => {

    return (
      String(s.grade_id) === String(selectedGradeForExam.value) &&
      String(s.section_id) === String(selectedSectionForExam.value)
    )

  })

  if (!sortKey.value) {
    return filtered
  }

  return [...filtered].sort((a, b) => {

    let valA
    let valB

    // Subject Sorting
    const isSubject = currentSectionSubjects.value.find(
      sub => sub.subject === sortKey.value
    )

    if (isSubject) {

      valA = a.marks?.[sortKey.value]
      valB = b.marks?.[sortKey.value]

      // Absent = -1
      if (valA === 'A') valA = -1
      else if (valA === 'S') valA = 9999
      else valA = Number(valA) || 0

      if (valB === 'A') valB = -1
      else if (valB === 'S') valB = 9999
      else valB = Number(valB) || 0

    } else {

      switch (sortKey.value) {

        case 'sno':
          valA = filtered.indexOf(a)
          valB = filtered.indexOf(b)
          break

        case 'roll_no':
          valA = Number(a.roll_no) || 0
          valB = Number(b.roll_no) || 0
          break

        case 'name':
          valA = a.name?.toLowerCase() || ''
          valB = b.name?.toLowerCase() || ''
          break

        case 'total':
          valA = getTotalMarks(a)
          valB = getTotalMarks(b)
          break

        case 'percentage':
          valA = getPercentage(a)
          valB = getPercentage(b)
          break

        case 'grade':
          valA = getOverallGrade(a)
          valB = getOverallGrade(b)
          break

        case 'result':
          valA = getOverallResult(a)
          valB = getOverallResult(b)
          break

        default:
          return 0

      }

    }

    if (valA < valB) {
      return sortOrder.value === 'asc' ? -1 : 1
    }

    if (valA > valB) {
      return sortOrder.value === 'asc' ? 1 : -1
    }

    return 0

  })

})


const publishedResults = computed(() => {
    return exams.value.filter(e => e.status === 'Published')
})

const overallPassPercentage = computed(() => {
  if (publishedResults.value.length === 0) return 0
  let totalPass = 0
  let totalStudents = 0
  publishedResults.value.forEach(exam => {
    // Calculate pass percentage for this exam
    const examStudents = students.value.filter(s => String(s.grade) === String(exam.grade))
    totalPass += examStudents.filter(s => {
      const marks = exam.marks?.[s.id] || {}
      const total = exam.subjects?.reduce((sum, sub) => sum + (Number(marks[sub.subject]) || 0), 0) || 0
      const maxTotal = (exam.subjects?.length || 1) * (exam.max_marks || 100)
      const percentage = maxTotal > 0 ? (total / maxTotal) * 100 : 0
      return percentage >= passMark.value
    }).length
    totalStudents += examStudents.length
  })
  return totalStudents > 0 ? Math.round((totalPass / totalStudents) * 100) : 0
})

const activeAcademicYearName = computed(() => {
  const activeYear = academicYears.value.find(y => Number(y.is_active) === 1)
  return activeYear?.academic_year || '2024-2025'
})

// ==================== API METHODS ====================

const loadExams = async () => {
  isLoading.value = true

  try {
    const response = await axios.get(
      `${BASE_API}/exams/exam_result_list.php`
    )

    const raw = response.data.data || []

    exams.value = raw.map(exam => {

      // ==================================================
      // PARSE GRADE DATA
      // ==================================================

      const gradeData = (() => {

  try {

    const parsed = JSON.parse(
      exam.subjects_json || '[]'
    )

    return Array.isArray(parsed)
      ? parsed
      : []

  } catch (e) {

    console.error(
      'subjects_json parse error:',
      e
    )

    return []

  }

})()


      // ==================================================
      // GRADE IDS
      // ==================================================

      const gradeIds = [
        ...new Set(
          gradeData
            .map(grade => grade.grade_id ? String(grade.grade_id) : '')
            .filter(Boolean)
        )
      ]


      // ==================================================
      // SECTION IDS
      // ==================================================

      const sectionIds = [
        ...new Set(
          gradeData.flatMap(grade =>
            (grade.sections || [])
              .map(section =>
                section.section_id ? String(section.section_id) : ''
              )
              .filter(Boolean)
          )
        )
      ]


      // ==================================================
      // SUBJECT COUNT
      //
      // Count subjects separately for each grade.
      //
      // Same subject in multiple sections of the



      // ==================================================
      // GRADE + SECTION COMBINATIONS
      // ==================================================

      const examGradeSections = new Set()


      gradeData.forEach(grade => {

        const gradeId =
          grade.grade_id ? String(grade.grade_id) : ''

        if (!gradeId) {
          return
        }


        ;(grade.sections || []).forEach(section => {

          const sectionId =
            section.section_id ? String(section.section_id) : ''

          if (!sectionId) {
            return
          }


          examGradeSections.add(
            `${gradeId}-${sectionId}`
          )

        })

      })


      // ==================================================
      // STUDENT COUNT
      // ==================================================

      const studentCount =
        students.value.filter(student => {

          const gradeId =
            student.grade_id ? String(student.grade_id) : ''

          const sectionId =
            student.section_id ? String(student.section_id) : ''


          if (
            !gradeId ||
            !sectionId
          ) {
            return false
          }


          return examGradeSections.has(
            `${gradeId}-${sectionId}`
          )

        }).length


      // ==================================================
      // MARKS
      // ==================================================

      let examMarks = {}

      if (exam.marks) {

        try {

          examMarks =
            typeof exam.marks === 'string'
              ? JSON.parse(exam.marks)
              : exam.marks

        } catch (e) {

          console.error(
            'marks parse error:',
            e
          )

          examMarks = {}

        }

      }


      // ==================================================
      // DEBUG
      // ==================================================

      console.log(
        'Exam:',
        exam.exam_name
      )

      console.log(
        'Grades:',
        gradeIds
      )

      console.log(
        'Sections:',
        sectionIds
      )

      console.log(
        'Grade Sections:',
        [...examGradeSections]
      )

      console.log(
        'Students:',
        studentCount
      )




      // ==================================================
      // RETURN
      // ==================================================

      return {

        id:
          exam.id,

        exam_name:
          exam.exam_name ||
          exam.exam_title ||
          'Exam',

        exam_date:
          exam.exam_date ||
          new Date()
            .toISOString()
            .split('T')[0],

        grade:
          gradeIds.join(', '),

        grade_ids:
          gradeIds,

        sections:
          sectionIds.join(', '),

        section_ids:
          sectionIds,

        // IMPORTANT:
        // gradeData is retained because other
        // functions may use it.

        gradeData:
          gradeData,

        student_count:
          studentCount,

        max_marks:
          Number(exam.max_marks) || 100,


         publish: Number(exam.publish) || 0,

        status:
            Number(exam.publish) === 1
                ? 'Published'
                : 'Draft',

        academic_year:
          exam.academic_year ||
          '2024-2025',

        marks:
          examMarks

      }

    })


    console.log(
      'Final Exams:',
      exams.value
    )

  } catch (error) {

    console.error(
      'Error loading exams:',
      error
    )


    const data =
      localStorage.getItem('examResults')


    if (data) {

      try {

        exams.value =
          JSON.parse(data)

      } catch (e) {

        console.error(
          'Error parsing local exam results:',
          e
        )

        exams.value = []

      }

    }

  } finally {

    isLoading.value = false
  }
}

const loadGrades = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/grades/list.php`
)
    gradesList.value = (res.data.data || res.data).map(g => ({
      id: g.id,
      value: Number(g.grade_value),
      name: g.grade_name,
      sections: g.section_ids || ''
    }))
  } catch (err) {
    console.error('Error loading grades:', err)
  }
}

const loadSections = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/sections/list.php`
)
    sectionsList.value = res.data.map(s => ({
      id: s.id,
      value: s.section_value,
      name: s.section_name
    }))
  } catch (err) {
    console.error('Error loading sections:', err)
  }
}

const loadStudents = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/students/list.php`
)

    students.value = (res.data || []).map(s => ({

      id: s.id,

      name: s.name,

      roll_no: s.roll_no,

      // your API returns grade and section
      grade_value: Number(s.grade),
grade_id: s.grade_id,

      section_name: s.section,

      section_id: getSectionId(s.section),

      marks: {}

    }))

    console.log(
      'Students Loaded',
      students.value
    )

  } catch (err) {

    console.error(err)

  }

}

function getSectionId(sectionValue) {

  const section = sectionsList.value.find(
    s =>
      String(s.value)
        .trim()
        .toUpperCase()
      ===
      String(sectionValue)
        .trim()
        .toUpperCase()
  )

  return section
    ? section.id
    : ''
}

const loadAcademicYears = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/academic_years/list.php`
)
    academicYears.value = res.data.data || []
  } catch (err) {
    console.error('Error loading academic years:', err)
  }
}

// ==================== HELPER METHODS ====================

function getMaxMarks() {

  if (selectedSubjectData.value) {

    return Number(
      selectedSubjectData.value.max_mark ??
      selectedSubjectData.value.max_marks
    ) || Number(
      currentGradeData.value?.max_mark
    ) || 100
  }

  return Number(
    currentGradeData.value?.max_mark
  ) || 100
}



function getTotalMarks(student) {

  let total = 0

  currentSectionSubjects.value.forEach(
    sub => {

      const mark =
        student.marks?.[sub.subject]

      if (
        mark === 'S'
      ) {
        return
      }

      if (
        mark === 'A'
      ) {
        return
      }

      total +=
        Number(mark) || 0

    }
  )





  return total
}
function getPercentage(student) {

  let total = 0
  let count = 0

  currentSectionSubjects.value.forEach(
    sub => {

      const mark =
        student.marks?.[sub.subject]

      // Ignore Secondary Subject
      if (mark === 'S') {
        return
      }

      count++

      if (mark === 'A') {
        return
      }

      total +=
        Number(mark) || 0

    }
  )

  const maxTotal =
    count * getMaxMarks()

  return maxTotal > 0
    ? Math.round(
        (total / maxTotal) * 100
      )
    : 0
}

const selectedSubjectData = computed(() => {

  const selected = String(
    selectedSubject.value || ''
  ).trim().toLowerCase()

  if (!selected) {
    return null
  }

  return currentSectionSubjects.value.find(sub => {

    const subjectName = String(
      sub.subject || ''
    ).trim().toLowerCase()

    return subjectName === selected

  }) || null
})

function getOverallGrade(student) {

  if (
    getOverallResult(student)
    === 'Fail'
  ) {
    return 'F'
  }

  const percentage =
    getPercentage(student)

  const rule =
    gradingRules.value.find(
      r =>
        percentage >= r.from &&
        percentage <= r.to
    )

  return rule?.grade || 'F'
}
function getOverallResult(student) {

  const hasFailedSubject =
    currentSectionSubjects.value.some(
      sub => {

        const mark =
          student.marks?.[sub.subject]

        // Ignore secondary subjects
        if (mark === 'S') {
          return false
        }

        // Absent = Fail
        if (mark === 'A') {
          return true
        }

        return (
          Number(mark) <
          passMark.value
        )

      }
    )

  return hasFailedSubject
    ? 'Fail'
    : 'Pass'
}
// ==================== UI METHODS ====================

function selectGrade(gradeId) {

  selectedGradeForExam.value =
    String(gradeId)

  const gradeData =
    selectedExam.value.gradeData?.find(
      g =>
        String(g.grade_id) ===
        String(gradeId)
    )

  if (
    gradeData?.sections?.length > 0
  ) {

    selectedSectionForExam.value =
      String(
        gradeData.sections[0].section_id
      )

  }

  setTimeout(() => {

    applySecondarySubjects()

  }, 100)

}

function selectSection(sectionId) {

  selectedSectionForExam.value =
    String(sectionId)

  if (currentSectionSubjects.value?.length > 0) {

    selectedSubject.value =
      currentSectionSubjects.value[0].subject

  }

  applySecondarySubjects()

}
function selectStudent(student) {
  selectedStudent.value = student
}

async function viewExam(exam) {

  selectedExam.value = {
    ...exam,
    marks: exam.marks || {}
  }

  selectedStudent.value = null

  // Select first grade
  if (
    selectedExam.value.gradeData &&
    selectedExam.value.gradeData.length > 0
  ) {

    const firstGrade =
      selectedExam.value.gradeData[0]

    selectedGradeForExam.value =
      String(firstGrade.grade_id)

    if (
      firstGrade.sections &&
      firstGrade.sections.length > 0
    ) {

      selectedSectionForExam.value =
        String(
          firstGrade.sections[0].section_id
        )

    }

  }

  await new Promise(resolve =>
    setTimeout(resolve, 100)
  )

  if (
    currentSectionSubjects.value &&
    currentSectionSubjects.value.length > 0
  ) {

    selectedSubject.value =
      currentSectionSubjects.value[0].subject

  }

  // Load saved marks
  await loadSavedResults(
    selectedExam.value.id
  )
applySecondarySubjects()
  console.log(
    'Current Subjects:',
    currentSectionSubjects.value
  )

  currentSectionStudents.value.forEach(
    student => {

      if (!student.marks) {
        student.marks = {}
      }

      currentSectionSubjects.value.forEach(
        sub => {

          console.log(
            'Subject:',
            sub.subject,
            'Secondary:',
            sub.is_secondary
          )

          if (sub.is_secondary) {

  if (
    student.marks[sub.subject] === undefined ||
    student.marks[sub.subject] === ''
  ) {

    student.marks[sub.subject] = 'S'

  }

}

        }
      )

    }
  )

  console.log(
    'Exam Loaded:',
    selectedExam.value
  )

}


async function loadSavedResults(
  examId
) {

  try {

    const res = await axios.get(
  `${BASE_API}/exams/get_results.php?exam_id=${examId}`
)

    const results =
      res.data.data || []

    results.forEach(result => {

      const student =
        students.value.find(
          s =>
            String(s.id)
            ===
            String(result.student_id)
        )

      if (student) {

        student.marks =
          result.marks_json || {}

      }

    })

  } catch (err) {

    console.error(err)

  }

}

// function editExam(exam) {
//   examModalTitle.value = 'Edit Exam'
//   examForm.value = {
//     ...exam,
//     subjects: exam.subjects ? [...exam.subjects] : [{ subject_name: '' }]
//   }
//   showExamModal.value = true
// }

// async function deleteExam(id) {
//   if (!confirm('Delete this exam?')) return
//   exams.value = exams.value.filter(e => e.id !== id)
//   localStorage.setItem('examResults', JSON.stringify(exams.value))
//   alert('Exam deleted successfully!')
// }

async function publishResults(exam) {
  publishExamId.value = exam.id
  showPublishModal.value = true
}

async function confirmPublish() {

  if (!publishExamId.value) {
    alert('Please select an exam')
    return
  }

  try {

    isLoading.value = true

    const res = await axios.post(
      `${BASE_API}/exams/publish.php`,
      {
        exam_id: publishExamId.value
      }
    )

    if (res.data.success) {

      // Update only the selected exam in Vue
      const exam = exams.value.find(
        e => String(e.id) === String(publishExamId.value)
      )

      if (exam) {
        exam.publish = 1
        exam.status = 'Published'
        exam.published_at = new Date().toISOString()
      }

      alert('Results published successfully!')

      showPublishModal.value = false

      // Reload from database
      await loadExams()

    } else {

      alert(
        res.data.message ||
        'Failed to publish results'
      )

    }

  } catch (error) {

    console.error(
      'Publish error:',
      error
    )

    alert(
      error.response?.data?.message ||
      'Failed to publish results'
    )

  } finally {

    isLoading.value = false

  }
}

function updateMarks(student) {
  selectedStudent.value = student
}
function validateMark(student, subject) {

  let value =
    student.marks[subject.subject]

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return
  }

  value =
    String(value)
      .trim()
      .toUpperCase()

  // Allow A and S
  if (
    value === 'A' ||
    value === 'S'
  ) {

    student.marks[subject.subject] =
      value

    return

  }

  let num = Number(value)

  if (isNaN(num)) {

    student.marks[subject.subject] = ''

    return

  }

  if (num < 0) {
    num = 0
  }

  if (num > getMaxMarks()) {
    num = getMaxMarks()
  }

  student.marks[subject.subject] = num

}

async function saveAllMarks() {

  if (!selectedExam.value) return

  try {

    const payload = {

      exam_id:
        selectedExam.value.id,

      grade_id:
        selectedGradeForExam.value,

      section_id:
        selectedSectionForExam.value,

      students:
        currentSectionStudents.value.map(
          student => ({

            student_id:
              student.id,

            marks:
              student.marks,

            total_marks:
              getTotalMarks(student),

            percentage:
              getPercentage(student),

            grade:
              getOverallGrade(student),

            result:
              getOverallResult(student)

          })
        )

    }

    const res = await axios.post(
  `${BASE_API}/exams/save_results.php`,
  payload
)

    if (res.data.success) {

      alert(
        'Results saved successfully'
      )

    } else {
      alert(
        res.data?.message ||
        'Failed to save results'
      )
    }

  } catch (err) {

    console.error(err)

    alert(
      'Failed to save results'
    )

  }

}

// function addSubject() {
//   examForm.value.subjects.push({ subject_name: '' })
// }

// function removeSubject(index) {
//   examForm.value.subjects.splice(index, 1)
// }

function addGradingRule() {
  gradingRules.value.push({ from: 0, to: 0, grade: '' })
}

function removeGradingRule(index) {
  gradingRules.value.splice(index, 1)
}

// function openAddExamModal() {
//   const activeYear = academicYears.value.find(y => Number(y.is_active) === 1)

//   examModalTitle.value = 'Create New Exam'
//   examForm.value = {
//     id: null,
//     exam_name: '',
//     exam_type: 'Quarterly',
//     exam_date: new Date().toISOString().split('T')[0],
//     grade: gradesList.value[0]?.value || '',
//     sections: '',
//     max_marks: 100,
//     academic_year_id: activeYear?.id || null,
//     subjects: [{ subject_name: '' }]
//   }
//   showExamModal.value = true
// }

function openPublishModal() {
  if (exams.value.length === 0) {
    alert('No exams to publish. Create an exam first.')
    return
  }
  publishExamId.value = exams.value[0]?.id
  showPublishModal.value = true
}

// async function saveExam() {
//   if (!examForm.value.exam_name || !examForm.value.exam_date || !examForm.value.grade) {
//     alert('Please fill all required fields')
//     return
//   }

//   if (examForm.value.subjects.some(s => !s.subject_name?.trim())) {
//     alert('Please enter all subject names')
//     return
//   }

//   try {
//     if (examForm.value.id) {
//       const index = exams.value.findIndex(e => e.id === examForm.value.id)
//       if (index !== -1) {
//         exams.value[index] = { ...examForm.value, subjects: examForm.value.subjects }
//       }
//     } else {
//       exams.value.push({
//         id: Date.now(),
//         ...examForm.value,
//         status: 'Draft',
//         marks: {}
//       })
//     }

//     localStorage.setItem('examResults', JSON.stringify(exams.value))
//     closeExamModal()
//     alert(examForm.value.id ? 'Exam updated successfully!' : 'Exam created successfully!')
//   } catch (error) {
//   console.error('Error saving exam:', error)
//   alert('Error saving exam')
// }
// }

// function closeExamModal() {
//   showExamModal.value = false
//   examForm.value = {
//     id: null,
//     exam_name: '',
//     exam_type: 'Quarterly',
//     exam_date: '',
//     grade: '',
//     sections: '',
//     max_marks: 100,
//     academic_year_id: null,
//     subjects: [{ subject_name: '' }]
//   }
// }

function clearFilters() {
  search.value = ''
  filterGrade.value = 'all'
  filterExamType.value = 'all'
}

// ==================== EXPORT METHODS ====================

function exportResults() {
  const csv = generateCSV()
  downloadFile(
  csv,
  `${selectedExam.value.exam_name}_ALL_STUDENTS.csv`
)
}



function generateCSV() {

  if (!selectedExam.value) return ''

  let csv =
    'Grade,Section,S.No,Roll No,Student Name'

  // Collect all subjects from all sections
  const allSubjects = []

  selectedExam.value.gradeData.forEach(grade => {

    grade.sections.forEach(section => {

      section.subjects.forEach(sub => {

        if (
          !allSubjects.find(
            s => s.subject === sub.subject
          )
        ) {
          allSubjects.push(sub)
        }

      })

    })

  })

  allSubjects.forEach(sub => {
    csv += `,${sub.subject}`
  })

  csv += ',Total,Percentage,Grade,Result\n'

  let serial = 1

  selectedExam.value.gradeData.forEach(grade => {

    grade.sections.forEach(section => {

      const sectionStudents =
        students.value.filter(
          student =>
            String(student.grade_id) === String(grade.grade_id) &&
            String(student.section_id) === String(section.section_id)
        )

      sectionStudents.forEach(student => {

        csv += `${grade.grade_name},${section.section_name},${serial},${student.roll_no},${student.name}`

        allSubjects.forEach(sub => {

          csv += `,${
            student.marks?.[sub.subject] || '-'
          }`

        })

        csv += `,${
          getTotalMarks(student)
        },${
          getPercentage(student)
        }%,${
          getOverallGrade(student)
        },${
          getOverallResult(student)
        }\n`

        serial++

      })

    })

  })

  return csv

}



function downloadFile(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function printResults() {
  window.print()
}

// ==================== SETTINGS METHODS ====================

async function saveSettings() {

  try {

    const res = await axios.post(
      `${BASE_API}/exam_settings/save.php`,
      {
        gradingRules: gradingRules.value,
        passMark: passMark.value
      }
    )

    if (res.data.success) {

      alert('Settings saved successfully!')
      showSettings.value = false

    } else {

      alert('Failed to save settings')

    }

  } catch (err) {

    console.error(err)
    alert('Error saving settings')

  }

}
async function loadSettings() {

  try {

    const res = await axios.get(
      `${BASE_API}/exam_settings/get.php`
    )

    if (res.data.success) {

      gradingRules.value =
        res.data.gradingRules || []

      passMark.value =
  Number(res.data.passMark || 35)

    }

  } catch (err) {

    console.error(err)

  }

}
function hasIncompleteMarks(sectionId) {

  const sectionStudents = students.value.filter(
    s =>
      String(s.grade_id) === String(selectedGradeForExam.value) &&
      String(s.section_id) === String(sectionId)
  )

  const section =
    currentGradeData.value?.sections?.find(
      s => String(s.section_id) === String(sectionId)
    )

  const subjects = section?.subjects || []

  return sectionStudents.some(student => {

    return subjects.some(subject => {

      const mark = student.marks?.[subject.subject]

      return (
        mark === undefined ||
        mark === null ||
        mark === ''
      )

    })

  })

}


// ==================== LIFE CYCLE ====================
onMounted(async () => {
  await loadAcademicYears()
  await loadGrades()
  await loadSections()
  setupLoaded.value = true
  await loadStudents()
  await loadExams()
  await loadSettings()
  loadSettings()
  console.log('Exam Results Management mounted')
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }

.admin-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  padding: 20px 28px;
  background: #f8fafc;
  min-height: 100vh;
}




.btn-settings:hover { background: #e2e8f0; }

.btn-clear {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 6px 14px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn-clear:hover { background: #e2e8f0; }

.btn-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 0.8rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 24px;
  transition: 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-icon.view { color: #3b82f6; }
.btn-icon.view:hover { background: #eef2ff; transform: scale(1.1); }
.btn-icon.edit { color: #f59e0b; }
.btn-icon.edit:hover { background: #fef3c7; transform: scale(1.1); }
.btn-icon.delete { color: #ef4444; }
.btn-icon.delete:hover { background: #fee2e2; transform: scale(1.1); }
.btn-icon.publish { color: #10b981; }
.btn-icon.publish:hover { background: #d1fae5; transform: scale(1.1); }

/* Stats Cards */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(176px, 1fr));
  gap: 18px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  border-radius: 22px;
  padding: 16px 14px;
  display: flex;
  align-items: center;
  gap:8px;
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

.stat-info h3 {
  font-size: 0.72rem;
  font-weight: 500;
  color: #475569;
  margin-bottom: 5px;
}

.stat-number {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
}

.search-icon { color: #64748b; }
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

/* Exams Section */
.exams-section {
  margin-top: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 22px 0 13px 0;
  flex-wrap: wrap;
  gap: 10px;
}

.section-header h2 {
  font-size: 1.04rem;
  font-weight: 600;
  margin: 0;
}

.section-hint {
  font-size: 0.64rem;
  color: #64748b;
}

/* Exam Cards */
.exams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 18px;
}

.exam-card {
  background: white;
  border-radius: 18px;
  padding: 18px 20px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer;
}

.exam-card:hover {
  transform: translateY(-4px);
  border-color: #3b82f6;
  box-shadow: 0 8px 20px rgba(59,130,246,0.12);
}

.exam-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.exam-header h3 {
  font-size: 1.04rem;
  font-weight: 600;
  color: #0f172a;
}

.status-badge {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.6rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.Published {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.Draft {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.Pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.Pass {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.Fail {
  background: #fee2e2;
  color: #991b1b;
}

.exam-details {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: #64748b;
}

.exam-details i {
  margin-right: 4px;
}

.exam-meta {
  display: flex;
  gap: 16px;
  margin-top: 10px;
  font-size: 0.72rem;
  color: #3b82f6;
}

.exam-actions {
  display: flex;
  gap: 4px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
  justify-content: flex-end;
}

/* Exam Detail View */
.exam-detail-view {
  margin-top: 20px;
  background: white;
  border-radius: 26px;
  padding: 20px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.05);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 10px;
}

.back-btn {
  background: none;
  border: none;
  font-size: 0.9rem;
  font-weight: 500;
  color: #3b82f6;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.back-btn:hover { text-decoration: underline; }

.detail-actions {
  display: flex;
  gap: 10px;
}

.exam-info-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.exam-info-header h2 {
  font-size: 1.4rem;
  font-weight: 700;
}

.exam-info-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 0.85rem;
  color: #64748b;
}

/* Grade & Section Tabs */
.grade-tabs, .section-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.grade-tab, .section-tab {
  padding: 8px 20px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.grade-tab:hover, .section-tab:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.grade-tab.active, .section-tab.active {
  border-color: #3b82f6;
  background: #3b82f6;
  color: white;
}

.subject-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #eef2ff;
  margin-bottom: 16px;
}

.subject-selector label {
  font-weight: 600;
  font-size: 0.85rem;
}

.subject-select {
  padding: 6px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  font-size: 0.85rem;
}

.max-marks-badge {
  background: #eef2ff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  color: #3b82f6;
  font-weight: 600;
}

/* Tables */
.modern-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}

.modern-table th,
.modern-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #475569;
  font-size: 0.78rem;
  position: sticky;
  top: 0;
  z-index: 10;
}

.modern-table td {
  font-size: 0.82rem;
}

.modern-table .top-rank {
  background: #fefce8;
}

.subject-header {
  min-width: 80px;
}

.subject-date {
  display: block;
  font-size: 0.6rem;
  font-weight: 400;
  color: #94a3b8;
}

.table-header-info {
  display: flex;
  gap: 20px;
  padding: 8px 0 12px 0;
  font-size: 0.8rem;
  color: #64748b;
}

.table-header-info i {
  margin-right: 4px;
}

.marks-input {
  width: 65px;
  padding: 4px 6px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  text-align: center;
  font-size: 0.8rem;
}

.marks-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59,130,246,0.1);
}

.marks-input::-webkit-inner-spin-button {
  opacity: 1;
}

/* Student Summary */
.student-summary {
  margin-top: 20px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #eef2ff;
}

.student-summary h4 {
  font-size: 0.9rem;
  margin-bottom: 12px;
  color: #0f172a;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-item .label {
  font-weight: 500;
  color: #64748b;
  font-size: 0.8rem;
}

.summary-item .value {
  font-weight: 600;
  color: #0f172a;
  font-size: 0.85rem;
}

.summary-item .grade-value {
  color: #3b82f6;
  font-size: 1rem;
}

/* Modals */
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
  max-width: 600px;
  border-radius: 26px;
  overflow-y: auto;
  max-height: 90vh;
  animation: fadeSlide 0.2s ease;
}

.settings-modal { max-width: 520px; }
.wide-modal { max-width: 720px; }

@keyframes fadeSlide {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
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
  min-width: 140px;
}

.form-group label {
  font-weight: 600;
  font-size: 0.75rem;
  color: #334155;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
  font-size: 0.85rem;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
}

.subjects-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.subject-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.subject-item input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

.publish-options {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.publish-options label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 400;
  cursor: pointer;
}

.grading-rules {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.grading-rule {
  display: flex;
  gap: 8px;
  align-items: center;
}

.grading-rule input {
  padding: 4px 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  width: 50%;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #64748b;
  grid-column: 1 / -1;
}

.empty-state i {
  font-size: 2.4rem;
  color: #cbd5e1;
  display: block;
  margin-bottom: 8px;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-container { padding: 13px 16px; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper { width: 100%; }
  .header { flex-direction: column; align-items: stretch; }
  .header-actions { flex-wrap: wrap; }
  .cards-grid { grid-template-columns: 1fr 1fr; }
  .exams-grid { grid-template-columns: 1fr; }
  .form-row { flex-direction: column; }
  .form-group { min-width: 100%; }
  .modern-table { font-size: 0.7rem; }
  .modern-table th, .modern-table td { padding: 6px 8px; }
  .marks-input { width: 50px; }
  .grade-tabs, .section-tabs { gap: 4px; }
  .grade-tab, .section-tab { padding: 6px 12px; font-size: 0.75rem; }
  .summary-grid { grid-template-columns: 1fr; }
}

@media (max-width: 480px) {
  .admin-container { padding: 10px 13px; }
  .cards-grid { grid-template-columns: 1fr 1fr;gap:10px; }
  .exam-card { padding: 14px; }
  .subject-selector { flex-wrap: wrap; }
}
.sort-arrow {
  color: #2563eb;
  font-size: 12px;
  margin-left: 5px;
  font-weight: bold;
}
.subject-date{
  color: #2563eb;
}
.section-tab.incomplete {
  /* background: #ff63636d !important; */
  color: rgb(235, 52, 52) !important;
  border-color: #e35858de !important;
}



.section-tab.complete {
  background: #ffffff6b !important;
  color: #16a34a !important;
  border-color: #16a34a !important;
}

.section-tab.active {
  box-shadow: 0 0 0 3px rgba(59,130,246,.2);
}
/* Selected Subject Column */
.modern-table th.selected-subject-column {
  background: #dbeafe !important;
  color: #1d4ed8 !important;
  font-weight: 700;
  border-left: 2px solid #3b82f6;
  border-right: 2px solid #3b82f6;
}

.modern-table td.selected-subject-column {
  background: #eff6ff !important;
  border-left: 2px solid #3b82f6;
  border-right: 2px solid #3b82f6;
}

.modern-table td.selected-subject-column .marks-input {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.15);
}
</style>
