<template>
  <div class="promotion-page">
<!-- Back Button -->
    <button
      class="back-btn"
      @click="goBack"
    >
      <i class="fas fa-arrow-left"></i>
      <span>Back to Students</span>
    </button>
    <!-- ================= HEADER ================= -->
    <div class="header">

  <div class="title-row">




    <!-- Title -->
    <div class="icon-wrapper">
      <i class="fas fa-arrow-up"></i>
    </div>

    <h1 class="title">
      Student Promotion
    </h1>


  </div>


  <div class="header-actions">

  </div>

</div>


    <!-- ================= MAIN ================= -->
    <main class="promotion-content">

      <!-- ================= STEP 1 ================= -->
      <section class="promotion-card">

        <div class="card-heading">
          <div class="heading-icon">
            <i class="fas fa-calendar-alt"></i>
          </div>

          <div>
            <h2>Academic Year</h2>
            <p>Select the academic year from which students will be promoted.</p>
          </div>
        </div>


        <div class="form-grid">

          <!-- FROM YEAR -->
          <div class="form-group">

            <label>
              From Academic Year
              <span>*</span>
            </label>

            <select
              v-model="promotionForm.fromAcademicYearId"
              @change="onFromYearChange"
              class="form-control"
            >

              <option value="">
                Select Academic Year
              </option>

              <option
                v-for="year in academicYears"
                :key="year.id"
                :value="String(year.id)"
              >
                {{ year.academic_year }}
              </option>

            </select>

          </div>


          <!-- TO YEAR -->
          <div class="form-group">

            <label>
              To Academic Year
              <span>*</span>
            </label>

            <select
  v-model="promotionForm.toAcademicYearId"
  @change="onToYearChange"
  class="form-control"
>

              <option value="">
                Select Academic Year
              </option>

              <option
                v-for="year in availableToYears"
                :key="year.id"
                :value="String(year.id)"
              >
                {{ year.academic_year }}
              </option>

            </select>

          </div>

        </div>

      </section>
<section class="promotion-card">

  <div class="card-heading">
    <div class="heading-icon">
      <i class="fas fa-layer-group"></i>
    </div>

    <div>
      <h2>Promotion Type</h2>
      <p>Choose whether to promote selected students or the entire grade.</p>
    </div>
  </div>

  <div class="promotion-mode">

    <label
      class="mode-option"
      :class="{ active: promotionMode === 'students' }"
    >
      <input
        type="radio"
        value="students"
        v-model="promotionMode"
        @change="resetStudents"
      />

      <div class="mode-icon">
        <i class="fas fa-user-check"></i>
      </div>

      <div class="mode-content">
        <strong>Selected Students</strong>
        <span>
          Select individual students and promote them.
        </span>
      </div>

      <i
        v-if="promotionMode === 'students'"
        class="fas fa-check-circle mode-check"
      ></i>
    </label>


    <label
      class="mode-option"
      :class="{ active: promotionMode === 'grade' }"
    >
      <input
        type="radio"
        value="grade"
        v-model="promotionMode"
        @change="resetStudents"
      />

      <div class="mode-icon grade-mode-icon">
        <i class="fas fa-users"></i>
      </div>

      <div class="mode-content">
        <strong>Entire Grade</strong>
        <span>
          Promote all students from every section of the grade.
        </span>
      </div>

      <i
        v-if="promotionMode === 'grade'"
        class="fas fa-check-circle mode-check"
      ></i>
    </label>

  </div>

</section>


      <!-- ================= STEP 2 ================= -->
      <section class="promotion-card">

        <div class="card-heading">

          <div class="heading-icon grade-icon">
            <i class="fas fa-graduation-cap"></i>
          </div>

          <div>
            <h2>Promotion Setup</h2>
            <p>Select the current and target grade and section.</p>
          </div>

        </div>


        <div class="promotion-flow">

          <!-- FROM -->
          <div class="promotion-side">

            <div class="side-label">
              <i class="fas fa-sign-in-alt"></i>
              Current
            </div>


            <div class="form-group">

              <label>
                From Grade
                <span>*</span>
              </label>

              <select
                v-model="promotionForm.fromGradeId"
                @change="onFromGradeChange"
                class="form-control"
              >

                <option value="">
                  Select Grade
                </option>

                <option
  v-for="grade in sourceGrades"
  :key="grade.id"
  :value="String(grade.id)"
>
  {{ grade.name || `Grade ${grade.value}` }}
</option>

              </select>

            </div>


            <div
  v-if="promotionMode === 'students'"
  class="form-group"
>

              <label>
                From Section
                <span>*</span>
              </label>

              <select
  v-model="promotionForm.fromSectionId"
  class="form-control"
>
  <option value="">
    Select Section
  </option>

  <option
    v-for="section in sourceSections"
    :key="section.id"
    :value="String(section.id)"
  >
    {{ section.section_name || `Section ${section.section_value}` }}
  </option>
</select>

            </div>

          </div>



          <!-- ARROW -->
          <div class="promotion-arrow">

            <i class="fas fa-arrow-right"></i>

          </div>



          <!-- TO -->
          <div class="promotion-side target-side">

            <div class="side-label target-label">
              <i class="fas fa-arrow-up"></i>
              Promotion Target
            </div>


            <div class="form-group">

              <label>
                To Grade
                <span>*</span>
              </label>

              <select
                v-model="promotionForm.toGradeId"
                @change="onToGradeChange"
                class="form-control"
              >

                <option value="">
                  Select Grade
                </option>

                <option
  v-for="grade in targetGrades"
  :key="grade.id"
  :value="String(grade.id)"
>
  {{ grade.name || `Grade ${grade.value}` }}
</option>

              </select>

            </div>


            <div
              v-if="promotionMode === 'students'"
              class="form-group"
            >

              <label>
                To Section
                <span>*</span>
              </label>

              <select
                v-model="promotionForm.toSectionId"
                class="form-control"
              >
                <option value="">
                  Select Section
                </option>

                <option
                  v-for="section in targetSections"
                  :key="section.id"
                  :value="String(section.id)"
                >
                  {{ section.section_name || section.section_value || `Section ${section.value}` }}
                </option>
              </select>
            </div>
            <div
  v-else
  class="summary-flow"
>
  <div class="summary-item">

    <span>Promotion Scope</span>

    <strong>
      Entire Grade
    </strong>

  </div>

  <div class="summary-arrow">
    <i class="fas fa-arrow-right"></i>
  </div>

  <div class="summary-item target">

    <span>Students</span>

    <strong>
      {{ selectedStudentIds.length }}
      Students
    </strong>

  </div>
</div>

          </div>

        </div>


        <!-- LOAD BUTTON -->

        <div class="load-action">

          <button
            class="load-btn"
            @click="loadPromotionStudents"
            :disabled="loadingStudents"
          >

            <i
              v-if="loadingStudents"
              class="fas fa-spinner fa-spin"
            ></i>

            <i
              v-else
              class="fas fa-users"
            ></i>

            {{ loadingStudents ? 'Loading Students...' : 'Load Students' }}

          </button>

        </div>

      </section>






      <!-- ================= STUDENT LIST ================= -->
      <section
        v-if="studentsLoaded"
        class="promotion-card students-card"
      >

        <div class="students-header">

          <div class="card-heading no-margin">

            <div class="heading-icon student-icon">
              <i class="fas fa-users"></i>
            </div>

            <div>

              <h2>Students</h2>

              <p>
                Select the students you want to promote.
              </p>

            </div>

          </div>


          <div class="count-summary">

            <div class="count-box">
              <strong>{{ promotionStudents.length }}</strong>
              <span>Total</span>
            </div>

            <div class="count-box selected-count">
              <strong>{{ selectedStudentIds.length }}</strong>
              <span>Selected</span>
            </div>

          </div>

        </div>


        <!-- SEARCH -->

        <div class="student-toolbar">

          <div class="search-box">

            <i class="fas fa-search"></i>

            <input
              v-model="studentSearch"
              type="text"
              placeholder="Search student by name or roll number..."
            />

          </div>


          <div class="toolbar-actions">

            <button
              class="select-action"
              @click="selectAllStudents"
              v-if="filteredPromotionStudents.length"
            >
              <i class="fas fa-check-double"></i>
              Select All
            </button>

            <button
              class="clear-action"
              @click="clearSelection"
              v-if="selectedStudentIds.length"
            >
              <i class="fas fa-xmark"></i>
              Clear
            </button>

          </div>

        </div>



        <!-- STUDENT TABLE -->

        <div
          v-if="filteredPromotionStudents.length"
          class="student-table-wrapper"
        >

          <table class="student-table">

            <thead>

              <tr>

                <th class="checkbox-column">

                  <input
                    type="checkbox"
                    class="custom-checkbox"
                    :checked="allFilteredSelected"
                    @change="toggleAllFiltered"
                  />

                </th>

                <th>#</th>

                <th>Student</th>

                <th>Roll No</th>

                <th>Current Grade</th>

                <th>Section</th>

                <th>Student Type</th>

              </tr>

            </thead>


            <tbody>

              <tr
                v-for="(student, index) in filteredPromotionStudents"
                :key="student.id"
                :class="{
                  selected: isStudentSelected(student.id)
                }"
                @click="toggleStudent(student.id)"
              >

                <td
                  class="checkbox-column"
                  @click.stop
                >

                  <input
                    type="checkbox"
                    class="custom-checkbox"
                    :checked="isStudentSelected(student.id)"
                    @change="toggleStudent(student.id)"
                  />

                </td>


                <td>
                  {{ index + 1 }}
                </td>


                <td>

                  <div class="student-name">

                    <div class="student-avatar">
                      {{ getInitial(student.name) }}
                    </div>

                    <div>
                      <strong>
                        {{ student.name }}
                      </strong>

                      <small>
                        {{ student.student_code || 'No Student Code' }}
                      </small>
                    </div>

                  </div>

                </td>


                <td>
                  {{ student.roll_no || student.rollNo || '—' }}
                </td>


                <td>
                  Grade {{ student.grade }}
                </td>


                <td>
                  {{ student.section || '—' }}
                </td>


                <td>

                  <span
                    class="student-type"
                    :class="student.student_type === 'New Admission'
                      ? 'new-type'
                      : 'continuing-type'"
                  >
                    {{ student.student_type || 'Continuing' }}
                  </span>

                </td>

              </tr>

            </tbody>

          </table>

        </div>


        <!-- EMPTY -->

        <div
          v-else
          class="empty-students"
        >

          <div class="empty-icon">
            <i class="fas fa-user-slash"></i>
          </div>

          <h3>No Students Found</h3>

          <p>
            No students are available for the selected
            academic year, grade and section.
          </p>

        </div>

      </section>



      <!-- ================= PROMOTION SUMMARY ================= -->
      <section
        v-if="studentsLoaded && selectedStudentIds.length"
        class="promotion-card summary-card"
      >

        <div class="card-heading">

          <div class="heading-icon summary-icon">
            <i class="fas fa-clipboard-check"></i>
          </div>

          <div>

            <h2>Promotion Summary</h2>

            <p>
              Review the promotion before completing the operation.
            </p>

          </div>

        </div>


        <div class="summary-flow">

          <div class="summary-item">

            <span>Academic Year</span>

            <strong>
              {{ getYearName(promotionForm.fromAcademicYearId) }}
            </strong>

          </div>


          <div class="summary-arrow">
            <i class="fas fa-arrow-right"></i>
          </div>


          <div class="summary-item target">

            <span>Academic Year</span>

            <strong>
              {{ getYearName(promotionForm.toAcademicYearId) }}
            </strong>

          </div>

        </div>


        <div class="summary-flow">

          <div class="summary-item">

            <span>Current Grade</span>

            <strong>
              Grade {{ getGradeValue(promotionForm.fromGradeId) }}
            </strong>

          </div>


          <div class="summary-arrow">
            <i class="fas fa-arrow-right"></i>
          </div>


          <div class="summary-item target">

            <span>Target Grade</span>

            <strong>
              Grade {{ getGradeValue(promotionForm.toGradeId) }}
            </strong>

          </div>

        </div>


        <div class="summary-flow">

          <div class="summary-item">

            <span>Current Section</span>

            <strong>
              Section {{ getSectionValue(promotionForm.fromSectionId) }}
            </strong>

          </div>


          <div class="summary-arrow">
            <i class="fas fa-arrow-right"></i>
          </div>


          <div class="summary-item target">

            <span>Target Section</span>

            <strong>
              Section {{ getSectionValue(promotionForm.toSectionId) }}
            </strong>

          </div>

        </div>


        <div class="selected-summary">

          <div class="selected-summary-icon">
            <i class="fas fa-users"></i>
          </div>

          <div>

            <span>Students Selected</span>

            <strong>
              {{ selectedStudentIds.length }}
            </strong>

          </div>

        </div>


        <div class="summary-actions">

          <button
            class="cancel-btn"
            @click="clearSelection"
          >
            <i class="fas fa-times"></i>
            Clear Selection
          </button>


          <button
            class="promote-btn"
            @click="openPromotionConfirmation"
            :disabled="promoting"
          >

            <i class="fas fa-arrow-up"></i>

            Promote
            {{ selectedStudentIds.length }}
            Students

          </button>

        </div>

      </section>

    </main>



    <!-- ================= CONFIRMATION MODAL ================= -->

    <div
      v-if="showConfirmation"
      class="modal-overlay"
      @click.self="showConfirmation = false"
    >

      <div class="confirmation-modal">

        <div class="confirmation-icon">
          <i class="fas fa-arrow-up"></i>
        </div>


        <h2>Confirm Student Promotion</h2>

        <p>
          Are you sure you want to promote
          <strong>{{ selectedStudentIds.length }}</strong>
          selected student(s)?
        </p>


        <div class="confirm-details">

          <div>

            <span>From</span>

            <strong>
              {{ getYearName(promotionForm.fromAcademicYearId) }}
              <br>
              Grade {{ getGradeValue(promotionForm.fromGradeId) }}
              -
              Section {{ getSectionValue(promotionForm.fromSectionId) }}
            </strong>

          </div>


          <i class="fas fa-arrow-right"></i>


          <div>

            <span>To</span>

            <strong>
              {{ getYearName(promotionForm.toAcademicYearId) }}
              <br>
              Grade {{ getGradeValue(promotionForm.toGradeId) }}
              -
              Section {{ getSectionValue(promotionForm.toSectionId) }}
            </strong>

          </div>

        </div>


        <div class="confirmation-warning">

          <i class="fas fa-circle-info"></i>

          <span>
            The selected students will be created/updated
            for the target academic year.
          </span>

        </div>


        <div class="modal-actions">

          <button
            class="modal-cancel"
            @click="showConfirmation = false"
            :disabled="promoting"
          >
            Cancel
          </button>


          <button
            class="modal-confirm"
            @click="promoteStudents"
            :disabled="promoting"
          >

            <i
              v-if="promoting"
              class="fas fa-spinner fa-spin"
            ></i>

            <i
              v-else
              class="fas fa-check"
            ></i>

            {{ promoting ? 'Promoting...' : 'Confirm Promotion' }}

          </button>

        </div>

      </div>

    </div>


    <!-- ================= SUCCESS MODAL ================= -->

    <div
      v-if="showSuccess"
      class="modal-overlay"
    >

      <div class="success-modal">

        <div class="success-icon">
          <i class="fas fa-check"></i>
        </div>

        <h2>Promotion Completed</h2>

        <p>
          {{ successMessage }}
        </p>

        <button
          class="success-btn"
          @click="finishPromotion"
        >
          <i class="fas fa-arrow-left"></i>
          Back to Student Management
        </button>

      </div>

    </div>

  </div>
</template>

<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>

import {
  ref,
  computed,
  onMounted
} from 'vue'

import axios from 'axios'

import { useRouter } from 'vue-router'
import BASE_API from '@/config/api.js'

// ======================================================
// ROUTER
// ======================================================

const router = useRouter()


// ======================================================
// API
// ======================================================
const onToYearChange = async () => {

  promotionForm.value.toGradeId = ''
  promotionForm.value.toSectionId = ''

  targetGrades.value = []

  resetStudents()

  if (!promotionForm.value.toAcademicYearId) {
    return
  }

  targetGrades.value =
    await loadPromotionGrades(
      promotionForm.value.toAcademicYearId
    )

  console.log(
    'TO YEAR GRADES:',
    targetGrades.value
  )
}


// ======================================================
// STATE
// ======================================================

const academicYears = ref([])

// Grades loaded for the FROM academic year
const sourceGrades = ref([])

// Grades loaded for the TO academic year
const targetGrades = ref([])

// All sections
const sections = ref([])

const promotionStudents = ref([])

const studentsLoaded = ref(false)

const loadingStudents = ref(false)

const promoting = ref(false)

const studentSearch = ref('')

const selectedStudentIds = ref([])

const showConfirmation = ref(false)

const showSuccess = ref(false)

const successMessage = ref('')


// ======================================================
// FORM
// ======================================================

const promotionForm = ref({

  fromAcademicYearId: '',

  toAcademicYearId: '',

  fromGradeId: '',

  toGradeId: '',

  fromSectionId: '',

  toSectionId: ''

})


// ======================================================
// AVAILABLE YEARS
// ======================================================

const availableToYears = computed(() => {

  if (!promotionForm.value.fromAcademicYearId) {
    return academicYears.value
  }

  const fromId =
    String(promotionForm.value.fromAcademicYearId)

  return academicYears.value.filter(
    year => String(year.id) !== fromId
  )

})





// ======================================================
// SOURCE SECTIONS
// ======================================================

const sourceSections = computed(() => {

  const gradeId = String(
    promotionForm.value.fromGradeId || ''
  )

  if (!gradeId) {
    return []
  }

  const grade = sourceGrades.value.find(
    item => String(item.id) === gradeId
  )

  if (!grade) {
    return []
  }

  let sectionIds = grade.section_ids

  if (typeof sectionIds === 'string') {
    try {
      sectionIds = JSON.parse(sectionIds)
    } catch {
      sectionIds = sectionIds
        .split(',')
        .map(id => id.trim())
    }
  }

  if (!Array.isArray(sectionIds)) {
    sectionIds = []
  }

  const allowedSectionIds = sectionIds
    .map(item => {
      if (
        item &&
        typeof item === 'object'
      ) {
        return String(item.section_id)
      }

      return String(item)
    })
    .filter(Boolean)

  return sections.value.filter(section =>
    allowedSectionIds.includes(
      String(section.id)
    )
  )
})

// ======================================================
// TARGET SECTIONS
// ======================================================
// ======================================================
// TARGET SECTIONS
// ======================================================

const targetSections = computed(() => {

  const gradeId = String(
    promotionForm.value.toGradeId || ''
  )

  if (!gradeId) {
    return []
  }

  // Find selected target grade
  const grade = targetGrades.value.find(
    item => String(item.id) === gradeId
  )

  if (!grade) {
    return []
  }

  // Get section_ids from grade table
  let sectionIds = grade.section_ids

  // JSON string -> array
  if (typeof sectionIds === 'string') {
    try {
      sectionIds = JSON.parse(sectionIds)
    } catch {
      console.error(
        'Invalid target grade section_ids:',
        grade.section_ids
      )

      sectionIds = []
    }
  }

  if (!Array.isArray(sectionIds)) {
    return []
  }

  // Convert:
  // [1,2,3]
  //
  // OR
  //
  // [
  //   { section_id: 1, teacher_id: 5 },
  //   { section_id: 2, teacher_id: 6 }
  // ]
  const allowedSectionIds = sectionIds
    .map(item => {

      if (
        item &&
        typeof item === 'object'
      ) {
        return String(
          item.section_id ??
          item.id ??
          ''
        )
      }

      return String(item)
    })
    .filter(Boolean)

  console.log(
    'TARGET GRADE:',
    grade
  )

  console.log(
    'TARGET SECTION IDS:',
    allowedSectionIds
  )

  // Return ONLY sections assigned to this grade
  return sections.value.filter(section =>
    allowedSectionIds.includes(
      String(section.id)
    )
  )
})


// ======================================================
// FILTERED STUDENTS
// ======================================================

const filteredPromotionStudents = computed(() => {

  const search =
    studentSearch.value
      .trim()
      .toLowerCase()

  if (!search) {
    return promotionStudents.value
  }

  return promotionStudents.value.filter(student => {

    const name =
      String(student.name || '')
        .toLowerCase()

    const roll =
      String(
        student.roll_no ||
        student.rollNo ||
        ''
      ).toLowerCase()

    const code =
      String(
        student.student_code ||
        ''
      ).toLowerCase()

    return (
      name.includes(search) ||
      roll.includes(search) ||
      code.includes(search)
    )

  })

})


// ======================================================
// ALL FILTERED SELECTED
// ======================================================

const allFilteredSelected = computed(() => {

  if (!filteredPromotionStudents.value.length) {
    return false
  }

  return filteredPromotionStudents.value.every(
    student =>
      selectedStudentIds.value.includes(
        String(student.id)
      )
  )

})


// ======================================================
// LOAD ACADEMIC YEARS
// ======================================================

const loadAcademicYears = async () => {

  try {

    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    academicYears.value =
      res.data.data || res.data || []


    // Automatically select active year as FROM year

    const activeYear =
      academicYears.value.find(
        year =>
          Number(year.is_active) === 1 ||
          year.is_active === true
      )

    if (activeYear) {

      promotionForm.value.fromAcademicYearId =
        String(activeYear.id)

      setDefaultTargetYear()

    }

  } catch (error) {

    console.error(
      'Academic Year Load Error:',
      error
    )

  }

}


// ======================================================
// DEFAULT TARGET YEAR
// ======================================================

const setDefaultTargetYear = () => {

  const fromId =
    String(
      promotionForm.value.fromAcademicYearId || ''
    )

  if (!fromId) {
    return
  }


  const sortedYears =
    [...academicYears.value]
      .sort(
        (a, b) =>
          String(a.academic_year || '').localeCompare(String(b.academic_year || ''))
      )


  const fromIndex =
    sortedYears.findIndex(
      year =>
        String(year.id) === fromId
    )


  if (
    fromIndex >= 0 &&
    sortedYears[fromIndex + 1]
  ) {

    promotionForm.value.toAcademicYearId =
      String(
        sortedYears[fromIndex + 1].id
      )

  } else {

    promotionForm.value.toAcademicYearId = ''

  }

}


// ======================================================
// LOAD GRADES
// ======================================================

const loadPromotionGrades = async (academicYearId) => {

  if (!academicYearId) {
    return []
  }

  try {

    const res = await axios.get(
      `${BASE_API}/grades/promotion_list.php`,
      {
        params: {
          academic_year_id: academicYearId
        }
      }
    )

    const data =
      res.data?.data ||
      res.data?.grades ||
      res.data ||
      []

    if (!Array.isArray(data)) {
      return []
    }

    return data.map(grade => {

      let sectionIds = grade.section_ids

      // Parse JSON section_ids
      if (typeof sectionIds === 'string') {
        try {
          sectionIds = JSON.parse(sectionIds)
        } catch {
          sectionIds = sectionIds
            .split(',')
            .map(id => id.trim())
        }
      }

      if (!Array.isArray(sectionIds)) {
        sectionIds = []
      }

      return {
        ...grade,

        id: grade.id,

        value: Number(
          grade.grade_value ??
          grade.value ??
          grade.grade ??
          0
        ),

        name:
          grade.grade_name ??
          grade.name ??
          `Grade ${grade.grade_value ?? grade.value ?? ''}`,

        section_ids: sectionIds
      }
    })

  } catch (error) {

    console.error(
      'Promotion Grades Load Error:',
      error
    )

    return []
  }
}


// ======================================================
// NORMALIZE GRADES
// ======================================================

// const normalizeGrades = () => {

//   grades.value = grades.value.map(grade => {

//     let sectionIds = grade.section_ids

//     // ==========================================
//     // Parse JSON string
//     // ==========================================
//     if (typeof sectionIds === 'string') {

//       try {
//         sectionIds = JSON.parse(sectionIds)
//       } catch {
//         console.error(
//           'Invalid section_ids:',
//           grade.section_ids
//         )

//         sectionIds = []
//       }
//     }

//     // ==========================================
//     // Make sure it is an array
//     // ==========================================
//     if (!Array.isArray(sectionIds)) {
//       sectionIds = []
//     }

//     // ==========================================
//     // Extract section_id
//     // Supports:
//     //
//     // [1,2,3]
//     //
//     // OR
//     //
//     // [
//     //   { section_id: 1, teacher_id: 9 },
//     //   { section_id: 2, teacher_id: 3 }
//     // ]
//     // ==========================================

//     sectionIds = sectionIds
//       .map(item => {

//         // Object format
//         if (
//           item &&
//           typeof item === 'object'
//         ) {
//           return item.section_id
//         }

//         // Simple ID format
//         return item

//       })
//       .filter(
//         id =>
//           id !== null &&
//           id !== undefined &&
//           id !== ''
//       )
//       .map(Number)

//     // ==========================================
//     // Return normalized grade
//     // ==========================================

//     return {

//       ...grade,

//       value: Number(
//         grade.grade_value ??
//         grade.value ??
//         grade.grade ??
//         0
//       ),

//       name:
//         grade.grade_name ??
//         grade.name ??
//         `Grade ${grade.grade_value}`,

//       section_ids: sectionIds

//     }

//   })

//   console.log(
//     'NORMALIZED GRADES:',
//     grades.value
//   )

// }



const promotionMode = ref('students')
// ======================================================
// LOAD SECTIONS
// ======================================================

const loadSections = async () => {

  try {

    const res = await axios.get(
      `${BASE_API}/sections/list.php`
    )

    sections.value =
      res.data.data || res.data || []


  } catch (error) {

    console.error(
      'Sections Load Error:',
      error
    )

  }

}


// ======================================================
// FROM YEAR CHANGE
// ======================================================

const onFromYearChange = async () => {

  // Reset selections
  promotionForm.value.fromGradeId = ''
  promotionForm.value.toGradeId = ''
  promotionForm.value.fromSectionId = ''
  promotionForm.value.toSectionId = ''

  sourceGrades.value = []
  targetGrades.value = []

  resetStudents()

  // Set next academic year
  setDefaultTargetYear()

  // Load FROM year grades
  if (promotionForm.value.fromAcademicYearId) {

    sourceGrades.value =
      await loadPromotionGrades(
        promotionForm.value.fromAcademicYearId
      )

    console.log(
      'FROM YEAR GRADES:',
      sourceGrades.value
    )
  }

  // Load TO year grades
  if (promotionForm.value.toAcademicYearId) {

    targetGrades.value =
      await loadPromotionGrades(
        promotionForm.value.toAcademicYearId
      )

    console.log(
      'TO YEAR GRADES:',
      targetGrades.value
    )
  }
}


// ======================================================
// FROM GRADE CHANGE
// ======================================================

const onFromGradeChange = () => {

  promotionForm.value.fromSectionId = ''

  promotionForm.value.toSectionId = ''

  resetStudents()


  const currentGrade =
    sourceGrades.value.find(
      grade =>
        String(grade.id) ===
        String(
          promotionForm.value.fromGradeId
        )
    )


  if (!currentGrade) {
    return
  }


  const currentValue =
    Number(currentGrade.value)


  console.log(
    'CURRENT GRADE:',
    currentValue
  )


  // Automatically find next grade
  const nextGrade =
    targetGrades.value.find(
      grade =>
        Number(grade.value) ===
        currentValue + 1
    )


  console.log(
    'NEXT GRADE:',
    nextGrade
  )


  if (nextGrade) {

    promotionForm.value.toGradeId =
      String(nextGrade.id)

  } else {

    promotionForm.value.toGradeId = ''

  }

}


// ======================================================
// TO GRADE CHANGE
// ======================================================

const onToGradeChange = () => {

  promotionForm.value.toSectionId = ''

  resetStudents()

}


// ======================================================
// RESET STUDENTS
// ======================================================

const resetStudents = () => {

  promotionStudents.value = []

  selectedStudentIds.value = []

  studentsLoaded.value = false

  studentSearch.value = ''

}


// ======================================================
// LOAD PROMOTION STUDENTS
// ======================================================

const loadPromotionStudents = async () => {

  if (!validateSetup()) {
    return
  }

  loadingStudents.value = true

  try {

    const params = {

      academic_year_id:
        String(
          promotionForm.value.fromAcademicYearId
        ),

      grade_id:
        String(
          promotionForm.value.fromGradeId
        )

    }


    // ==========================================
    // SELECTED STUDENTS MODE
    // ==========================================

    if (promotionMode.value === 'students') {

      params.section_id =
        String(
          promotionForm.value.fromSectionId
        )

    }


    console.log(
      'PROMOTION STUDENT PARAMS:',
      params
    )


    const res = await axios.get(
      `${BASE_API}/students/promotion_students.php`,
      {
        params
      }
    )


    const data =
      res.data?.data ||
      res.data?.students ||
      res.data ||
      []


    promotionStudents.value =
      Array.isArray(data)
        ? data
        : []


    // ==========================================
    // ENTIRE GRADE
    // Automatically select all students
    // ==========================================

    if (promotionMode.value === 'grade') {

      selectedStudentIds.value =
        promotionStudents.value.map(
          student => String(student.id)
        )

    } else {

      // Selected Students mode
      selectedStudentIds.value = []

    }


    studentsLoaded.value = true


    if (!promotionStudents.value.length) {

      alert(
        promotionMode.value === 'grade'
          ? 'No students found for the selected academic year and grade.'
          : 'No students found for the selected academic year, grade and section.'
      )

    }

  } catch (error) {

    console.error(
      'Promotion Student Load Error:',
      error
    )

    alert(
      error.response?.data?.message ||
      'Failed to load students.'
    )

  } finally {

    loadingStudents.value = false

  }

}

// ======================================================
// VALIDATE SETUP
// ======================================================

const validateSetup = () => {

  // ==========================================
  // FROM ACADEMIC YEAR
  // ==========================================

  if (!promotionForm.value.fromAcademicYearId) {

    alert('Please select the From Academic Year.')

    return false
  }


  // ==========================================
  // TO ACADEMIC YEAR
  // ==========================================

  if (!promotionForm.value.toAcademicYearId) {

    alert('Please select the To Academic Year.')

    return false
  }


  // ==========================================
  // SAME ACADEMIC YEAR
  // ==========================================

  if (
    String(promotionForm.value.fromAcademicYearId) ===
    String(promotionForm.value.toAcademicYearId)
  ) {

    alert(
      'From and To academic years cannot be the same.'
    )

    return false
  }


  // ==========================================
  // FROM GRADE
  // ==========================================

  if (!promotionForm.value.fromGradeId) {

    alert('Please select the From Grade.')

    return false
  }


  // ==========================================
  // TO GRADE
  // ==========================================

  if (!promotionForm.value.toGradeId) {

    alert('Please select the To Grade.')

    return false
  }


  // ==========================================
  // SECTION VALIDATION
  // ONLY FOR SELECTED STUDENTS
  // ==========================================

  if (promotionMode.value === 'students') {

    if (!promotionForm.value.fromSectionId) {

      alert('Please select the From Section.')

      return false
    }


    if (!promotionForm.value.toSectionId) {

      alert('Please select the To Section.')

      return false
    }

  }


  // ==========================================
  // ENTIRE GRADE
  // No section required
  // ==========================================

  if (promotionMode.value === 'grade') {

    // Clear section values just to be safe
    promotionForm.value.fromSectionId = ''
    promotionForm.value.toSectionId = ''

  }


  return true
}


// ======================================================
// TOGGLE STUDENT
// ======================================================

const toggleStudent = studentId => {

  const id = String(studentId)

  const index =
    selectedStudentIds.value.indexOf(id)


  if (index === -1) {

    selectedStudentIds.value.push(id)

  } else {

    selectedStudentIds.value.splice(
      index,
      1
    )

  }

}


// ======================================================
// IS SELECTED
// ======================================================

const isStudentSelected = studentId => {

  return selectedStudentIds.value.includes(
    String(studentId)
  )

}


// ======================================================
// SELECT ALL
// ======================================================

const selectAllStudents = () => {

  const ids =
    filteredPromotionStudents.value.map(
      student =>
        String(student.id)
    )


  const merged =
    new Set([
      ...selectedStudentIds.value,
      ...ids
    ])


  selectedStudentIds.value =
    Array.from(merged)

}


// ======================================================
// TOGGLE ALL FILTERED
// ======================================================

const toggleAllFiltered = () => {

  if (allFilteredSelected.value) {

    const filteredIds =
      new Set(
        filteredPromotionStudents.value.map(
          student =>
            String(student.id)
        )
      )


    selectedStudentIds.value =
      selectedStudentIds.value.filter(
        id => !filteredIds.has(id)
      )

  } else {

    selectAllStudents()

  }

}


// ======================================================
// CLEAR SELECTION
// ======================================================

const clearSelection = () => {

  selectedStudentIds.value = []

}


// ======================================================
// OPEN CONFIRMATION
// ======================================================

const openPromotionConfirmation = () => {

  if (!selectedStudentIds.value.length) {

    alert(
      'Please select at least one student.'
    )

    return

  }


  showConfirmation.value = true

}


// ======================================================
// PROMOTE STUDENTS
// ======================================================

const promoteStudents = async () => {

  if (!selectedStudentIds.value.length) {
    return
  }


  promoting.value = true


  try {

    const payload = {
  promotion_scope:
    promotionMode.value === 'grade'
      ? 'entire_grade'
      : 'selected',

  from_academic_year_id:
    promotionForm.value.fromAcademicYearId,

  to_academic_year_id:
    promotionForm.value.toAcademicYearId,

  from_grade_id:
    promotionForm.value.fromGradeId,

  to_grade_id:
    promotionForm.value.toGradeId,

  student_ids:
    selectedStudentIds.value.map(String)
}


// ==========================================
// EXISTING SECTION-WISE PROMOTION
// ==========================================

if (promotionMode.value === 'students') {

  payload.from_section_id =
    promotionForm.value.fromSectionId

  payload.to_section_id =
    promotionForm.value.toSectionId

}


    const res = await axios.post(
      `${BASE_API}/students/promote.php`,
      payload
    )


    if (!res.data.success) {

      throw new Error(
        res.data.message ||
        'Promotion failed.'
      )

    }


    showConfirmation.value = false

    successMessage.value =
      res.data.message ||
      `${selectedStudentIds.value.length} student(s) promoted successfully.`


    showSuccess.value = true


  } catch (error) {

    console.error(
      'Promotion Error:',
      error
    )


    alert(
      error.response?.data?.message ||
      error.message ||
      'Failed to promote students.'
    )

  } finally {

    promoting.value = false

  }

}


// ======================================================
// FINISH
// ======================================================

const finishPromotion = () => {

  router.push('/students')

}


// ======================================================
// BACK
// ======================================================

const goBack = () => {

  router.push('/students')

}


// ======================================================
// HELPERS
// ======================================================

const getInitial = name => {

  if (!name) {
    return '?'
  }

  return String(name)
    .trim()
    .charAt(0)
    .toUpperCase()

}


const getYearName = id => {

  const year =
    academicYears.value.find(
      item =>
        String(item.id) ===
        String(id)
    )


  return year?.academic_year || '—'

}


const getGradeValue = id => {

  const idStr = String(id)

  const grade =
    sourceGrades.value.find(
      item => String(item.id) === idStr
    ) ||
    targetGrades.value.find(
      item => String(item.id) === idStr
    )

  return (
    grade?.value ??
    grade?.grade_value ??
    grade?.grade ??
    grade?.name ??
    grade?.grade_name ??
    '—'
  )
}

const getSectionValue = id => {

  const section =
    sections.value.find(
      item =>
        String(item.id) === String(id)
    )

  return (
    section?.section_name ??
    section?.section_value ??
    section?.value ??
    section?.section ??
    section?.name ??
    '—'
  )
}


// ======================================================
// INITIAL LOAD
// ======================================================

onMounted(async () => {

  await Promise.all([
    loadAcademicYears(),
    loadSections()
  ])

  // Load grades for selected FROM/TO academic years
  await onFromYearChange()

})

</script>


<style scoped>

/* ======================================================
   PAGE
====================================================== */

.promotion-page {
  min-height: 100vh;
  background: #f5f7fb;
  color: #1f2937;
  padding: 20px 28px;
}
.back-btn{
  padding: 2% 0;
}

/* ======================================================
   CONTENT
====================================================== */

.promotion-content {
  width: min(1250px, calc(100% - 40px));
  margin: 25px auto 50px;
}


/* ======================================================
   CARD
====================================================== */

.promotion-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  margin-bottom: 20px;
  padding: 25px;
  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04);
}


.card-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 24px;
}


.card-heading.no-margin {
  margin-bottom: 0;
}


.heading-icon {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 11px;
  background: #eef4ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}


.grade-icon {
  background: #f0fdf4;
  color: #16a34a;
}


.student-icon {
  background: #fff7ed;
  color: #ea580c;
}


.summary-icon {
  background: #f5f3ff;
  color: #7c3aed;
}


.card-heading h2 {
  margin: 0;
  color: #111827;
  font-size: 17px;
}


.card-heading p {
  margin: 4px 0 0;
  color: #6b7280;
  font-size: 13px;
}


/* ======================================================
   FORM
====================================================== */

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}


.form-group {
  margin-bottom: 16px;
}


.form-group:last-child {
  margin-bottom: 0;
}


.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 650;
  color: #374151;
  margin-bottom: 8px;
}


.form-group label span {
  color: #ef4444;
}


.form-control {
  width: 100%;
  height: 45px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  background: #ffffff;
  color: #111827;
  padding: 0 13px;
  font-size: 14px;
  outline: none;
  transition: 0.2s;
}


.form-control:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}


/* ======================================================
   PROMOTION FLOW
====================================================== */

.promotion-flow {
  display: grid;
  grid-template-columns: 1fr 70px 1fr;
  align-items: center;
  gap: 18px;
}


.promotion-side {
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 13px;
  padding: 20px;
}


.target-side {
  background: #f8fdf9;
  border-color: #d1fae5;
}


.side-label {
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 18px;
  display: flex;
  gap: 8px;
  align-items: center;
}


.target-label {
  color: #15803d;
}


.promotion-arrow {
  width: 54px;
  height: 54px;
  margin: auto;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
}


.load-action {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}


.load-btn {
  border: 0;
  height: 45px;
  padding: 0 20px;
  border-radius: 9px;
  background: #2563eb;
  color: #ffffff;
  font-size: 14px;
  font-weight: 650;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: 0.2s;
}


.load-btn:hover {
  background: #1d4ed8;
}


.load-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


/* ======================================================
   STUDENT HEADER
====================================================== */

.students-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 22px;
}


.count-summary {
  display: flex;
  gap: 10px;
}


.count-box {
  min-width: 85px;
  padding: 9px 13px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  text-align: center;
}


.count-box strong {
  display: block;
  color: #111827;
  font-size: 19px;
}


.count-box span {
  color: #6b7280;
  font-size: 11px;
}


.selected-count {
  background: #eff6ff;
  border-color: #bfdbfe;
}


.selected-count strong {
  color: #2563eb;
}


/* ======================================================
   TOOLBAR
====================================================== */

.student-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 18px;
}


.search-box {
  position: relative;
  width: min(450px, 100%);
}


.search-box i {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}


.search-box input {
  width: 100%;
  height: 43px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  outline: none;
  padding: 0 13px 0 40px;
  font-size: 13px;
}


.search-box input:focus {
  border-color: #2563eb;
}


.toolbar-actions {
  display: flex;
  gap: 8px;
}


.select-action,
.clear-action {
  height: 40px;
  border-radius: 8px;
  padding: 0 13px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}


.select-action {
  border: 1px solid #bfdbfe;
  color: #2563eb;
  background: #eff6ff;
}


.clear-action {
  border: 1px solid #fecaca;
  color: #dc2626;
  background: #fef2f2;
}


/* ======================================================
   TABLE
====================================================== */

.student-table-wrapper {
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}


.student-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 850px;
}


.student-table th {
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  text-align: left;
  padding: 13px 14px;
  font-weight: 700;
  border-bottom: 1px solid #e5e7eb;
}


.student-table td {
  padding: 13px 14px;
  font-size: 13px;
  color: #374151;
  border-bottom: 1px solid #f1f5f9;
}


.student-table tbody tr {
  cursor: pointer;
  transition: 0.15s;
}


.student-table tbody tr:hover {
  background: #f8fafc;
}


.student-table tbody tr.selected {
  background: #eff6ff;
}


.student-table tbody tr:last-child td {
  border-bottom: 0;
}


.checkbox-column {
  width: 45px;
  text-align: center !important;
}


.custom-checkbox {
  appearance: none;
  width: 18px;
  height: 18px;
  border: 2px solid #cbd5e1;
  border-radius: 5px;
  cursor: pointer;
  position: relative;
  vertical-align: middle;
  background: #ffffff;
}


.custom-checkbox:checked {
  background: #2563eb;
  border-color: #2563eb;
}


.custom-checkbox:checked::after {
  content: '✓';
  color: white;
  position: absolute;
  left: 2px;
  top: -3px;
  font-size: 14px;
  font-weight: 700;
}


/* ======================================================
   STUDENT
====================================================== */

.student-name {
  display: flex;
  align-items: center;
  gap: 10px;
}


.student-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eef4ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 750;
}


.student-name strong {
  display: block;
  color: #111827;
}


.student-name small {
  display: block;
  color: #9ca3af;
  margin-top: 2px;
  font-size: 10px;
}


.student-type {
  display: inline-flex;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}


.continuing-type {
  background: #ecfdf5;
  color: #047857;
}


.new-type {
  background: #fff7ed;
  color: #c2410c;
}


/* ======================================================
   EMPTY
====================================================== */

.empty-students {
  text-align: center;
  padding: 55px 20px;
}


.empty-icon {
  width: 65px;
  height: 65px;
  margin: auto;
  border-radius: 50%;
  background: #f1f5f9;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}


.empty-students h3 {
  margin: 14px 0 5px;
  font-size: 16px;
}


.empty-students p {
  color: #6b7280;
  font-size: 13px;
  margin: 0;
}


/* ======================================================
   SUMMARY
====================================================== */

.summary-flow {
  display: grid;
  grid-template-columns: 1fr 60px 1fr;
  align-items: center;
  margin-bottom: 12px;
}


.summary-item {
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  padding: 13px 16px;
  border-radius: 10px;
}


.summary-item.target {
  background: #f0fdf4;
  border-color: #bbf7d0;
}


.summary-item span {
  display: block;
  color: #6b7280;
  font-size: 11px;
  margin-bottom: 4px;
}


.summary-item strong {
  color: #111827;
  font-size: 14px;
}


.summary-item.target strong {
  color: #15803d;
}


.summary-arrow {
  text-align: center;
  color: #2563eb;
}


.selected-summary {
  display: flex;
  align-items: center;
  gap: 13px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 11px;
  padding: 14px;
  margin-top: 18px;
}


.selected-summary-icon {
  width: 40px;
  height: 40px;
  border-radius: 9px;
  background: #dbeafe;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}


.selected-summary span {
  display: block;
  color: #64748b;
  font-size: 11px;
}


.selected-summary strong {
  display: block;
  font-size: 20px;
  color: #2563eb;
}


.summary-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}


.cancel-btn,
.promote-btn {
  height: 44px;
  padding: 0 18px;
  border-radius: 9px;
  cursor: pointer;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}


.cancel-btn {
  border: 1px solid #e5e7eb;
  background: white;
  color: #475569;
}


.promote-btn {
  border: 0;
  background: #16a34a;
  color: white;
}


.promote-btn:hover {
  background: #15803d;
}


.promote-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


/* ======================================================
   MODAL
====================================================== */

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}


.confirmation-modal,
.success-modal {
  width: min(520px, 100%);
  background: #ffffff;
  border-radius: 18px;
  padding: 30px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.18);
  text-align: center;
}


.confirmation-icon,
.success-icon {
  width: 65px;
  height: 65px;
  margin: 0 auto 17px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
}


.confirmation-icon {
  background: #eff6ff;
  color: #2563eb;
}


.success-icon {
  background: #dcfce7;
  color: #16a34a;
}


.confirmation-modal h2,
.success-modal h2 {
  margin: 0;
  font-size: 21px;
  color: #111827;
}


.confirmation-modal > p,
.success-modal > p {
  color: #6b7280;
  font-size: 14px;
  line-height: 1.6;
}


.confirm-details {
  display: grid;
  grid-template-columns: 1fr 45px 1fr;
  align-items: center;
  gap: 10px;
  margin: 20px 0;
}


.confirm-details > div {
  background: #f8fafc;
  border-radius: 10px;
  padding: 12px;
}


.confirm-details span {
  display: block;
  color: #6b7280;
  font-size: 11px;
  margin-bottom: 5px;
}


.confirm-details strong {
  color: #111827;
  font-size: 12px;
  line-height: 1.6;
}


.confirm-details i {
  color: #2563eb;
}


.confirmation-warning {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  text-align: left;
  background: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
  border-radius: 9px;
  padding: 11px;
  font-size: 12px;
  line-height: 1.5;
}


.modal-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}


.modal-cancel,
.modal-confirm {
  height: 43px;
  padding: 0 18px;
  border-radius: 9px;
  cursor: pointer;
  font-weight: 650;
}


.modal-cancel {
  border: 1px solid #e5e7eb;
  background: white;
  color: #475569;
}


.modal-confirm {
  border: 0;
  background: #16a34a;
  color: white;
}


.modal-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


.success-btn {
  height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 9px;
  background: #2563eb;
  color: white;
  cursor: pointer;
  font-weight: 650;
}


/* ======================================================
   RESPONSIVE
====================================================== */

@media (max-width: 900px) {

  .header-left {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }


  .promotion-flow {
    grid-template-columns: 1fr;
  }


  .promotion-arrow {
    transform: rotate(90deg);
  }


  .students-header {
    align-items: flex-start;
    flex-direction: column;
  }


  .student-toolbar {
    align-items: stretch;
    flex-direction: column;
  }


  .search-box {
    width: 100%;
  }


  .toolbar-actions {
    justify-content: flex-end;
  }

}


@media (max-width: 650px) {

  .promotion-content {
    width: calc(100% - 20px);
    margin-top: 15px;
  }


  .promotion-header {
    padding: 14px;
  }


  .promotion-card {
    padding: 16px;
    border-radius: 13px;
  }


  .page-title h1 {
    font-size: 19px;
  }


  .page-title p {
    font-size: 11px;
  }


  .back-btn span {
    display: none;
  }


  .form-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }


  .count-summary {
    width: 100%;
  }


  .count-box {
    flex: 1;
  }


  .summary-flow {
    grid-template-columns: 1fr;
    gap: 7px;
  }


  .summary-arrow {
    transform: rotate(90deg);
  }


  .summary-actions {
    flex-direction: column;
  }


  .cancel-btn,
  .promote-btn {
    width: 100%;
    justify-content: center;
  }


  .confirm-details {
    grid-template-columns: 1fr;
  }


  .confirm-details > i {
    transform: rotate(90deg);
  }


  .modal-actions {
    flex-direction: column-reverse;
  }


  .modal-cancel,
  .modal-confirm {
    width: 100%;
  }

}
/* ==========================================
   PROMOTION TYPE
   ========================================== */

.promotion-mode {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    width: 100%;
}


/* ==========================================
   MODE OPTION
   ========================================== */

.mode-option {
    position: relative;

    display: flex;
    align-items: center;

    gap: 14px;

    min-height: 35px;

    padding: 18px 20px;

    background: #ffffff;

    border: 1px solid #e5e7eb;

    border-radius: 12px;

    cursor: pointer;

    transition:
        border-color 0.2s ease,
        background 0.2s ease,
        box-shadow 0.2s ease,
        transform 0.2s ease;
}


/* Hover */

.mode-option:hover {
    border-color: #93c5fd;
    background: #f8fbff;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.06);
}


/* ==========================================
   ACTIVE OPTION
   ========================================== */

.mode-option.active {
    background: #eff6ff;
    border-color: #2563eb;

    box-shadow:
        0 0 0 2px rgba(37, 99, 235, 0.08);
}


/* ==========================================
   HIDE DEFAULT RADIO
   ========================================== */

.mode-option input[type="radio"] {
    position: absolute;

    opacity: 0;

    width: 1px;
    height: 1px;

    pointer-events: none;
}


/* ==========================================
   CUSTOM RADIO
   ========================================== */

.mode-option::before {
    content: "";

    width: 20px;
    height: 20px;

    min-width: 20px;

    border: 2px solid #94a3b8;

    border-radius: 50%;

    background: #ffffff;

    box-sizing: border-box;

    transition: 0.2s ease;
}


/* Active radio */

.mode-option.active::before {
    border-color: #2563eb;

    background:
        radial-gradient(
            circle,
            #2563eb 0 5px,
            #ffffff 6px
        );
}


/* ==========================================
   ICON
   ========================================== */

.mode-icon {
    width: 44px;
    height: 44px;

    min-width: 44px;

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: 11px;

    background: #eef4ff;

    color: #2563eb;

    font-size: 19px;

    transition: 0.2s ease;
}


/* Entire grade icon */

.grade-mode-icon {
    background: #f0fdf4;
    color: #16a34a;
}


/* Active selected-student icon */

.mode-option.active .mode-icon {
    background: #dbeafe;
    color: #2563eb;
}


/* Active entire-grade icon */

.mode-option.active .grade-mode-icon {
    background: #dcfce7;
    color: #16a34a;
}


/* ==========================================
   CONTENT
   ========================================== */

.mode-content {
    flex: 1;

    display: flex;
    flex-direction: column;

    gap: 4px;

    min-width: 0;
}


/* Title */

.mode-content strong {
    display: block;

    color: #111827;

    font-size: 15px;

    font-weight: 700;

    line-height: 1.3;
}


/* Description */

.mode-content span {
    display: block;

    color: #64748b;

    font-size: 13px;

    line-height: 1.45;
}


/* ==========================================
   CHECK ICON
   ========================================== */

.mode-check {
    width: 24px;
    height: 24px;

    min-width: 24px;

    display: flex;
    align-items: center;
    justify-content: center;

    color: #2563eb;

    font-size: 20px;
}


/* Entire grade check */

.mode-option.active .grade-mode-icon + .mode-content + .mode-check {
    color: #16a34a;
}


/* ==========================================
   MOBILE
   ========================================== */

@media (max-width: 768px) {

    .promotion-mode {
        grid-template-columns: 1fr;
        gap: 12px;
    }

    .mode-option {
        min-height: 85px;

        padding: 15px 16px;

        gap: 12px;
    }

    .mode-icon {
        width: 40px;
        height: 40px;
        min-width: 40px;

        font-size: 17px;
    }

    .mode-content strong {
        font-size: 14px;
    }

    .mode-content span {
        font-size: 12px;
    }

    .mode-check {
        font-size: 18px;
    }
}
</style>
