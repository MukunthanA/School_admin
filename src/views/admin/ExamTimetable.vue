<template>
  <div class="exam-management-container">
    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-file-alt"></i>
    </div>

    <h1 class="title">
      Exam Management
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYear }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      @click="openAddExamModal"
    >
      <i class="fas fa-plus-circle"></i>
      Add New Exam
    </button>

  </div>

</div>

    <ClassSetupPrompt
      v-if="setupLoaded"
      mode="banner"
      :academic-year-name="activeAcademicYear"
      :has-active-year="Boolean(activeAcademicYearId)"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
    />

    <ClassSetupPrompt
      mode="modal"
      :show="showSetupPrompt"
      :academic-year-name="activeAcademicYear"
      :has-active-year="Boolean(activeAcademicYearId)"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
      message="Before adding an exam for this academic year, please add sections first and then add grades in Class Management."
      @close="showSetupPrompt = false"
    />

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-calendar-check"></i></div>
        <div class="stat-info">
          <h3>Total Exams</h3>
          <p class="stat-number">{{ examsList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-chalkboard"></i></div>
        <div class="stat-info">
          <h3>Grades</h3>
          <p class="stat-number">{{ gradesList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-layer-group"></i></div>
        <div class="stat-info">
          <h3>Sections</h3>
          <p class="stat-number">{{ sectionsList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-info">
          <h3>Teachers</h3>
          <p class="stat-number">{{ teachersList.length }}</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="searchQuery" type="text" placeholder="Search exams..." class="search-input" />
      </div>
      <select v-model="filterGrade" class="filter-select">
        <option value="all">All Grades</option>
        <option v-for="grade in gradesList" :key="grade.id" :value="grade.grade_value">
          {{ grade.grade_name }}
        </option>
      </select>
      <button @click="clearFilters" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear
      </button>
    </div>

    <!-- Exam List -->
    <div class="exams-section">
      <div class="section-header">
        <h2><i class="fas fa-list"></i> All Exams</h2>
        <span class="section-hint">{{ filteredExams.length }} exams found</span>
      </div>

      <div class="exams-grid">
        <div
          v-for="exam in filteredExams"
          :key="exam.id"
          class="exam-card"
        >
          <div class="exam-header">
            <h3>{{ exam.exam_title }}</h3>

          </div>
          <div class="exam-details">
            <span><i class="fas fa-calendar"></i> {{ exam.academic_year }}</span>
            <span><i class="fas fa-chalkboard"></i> {{ exam.grade_names || 'All Grades' }}</span>
            <span><i class="fas fa-layer-group"></i> {{ exam.section_names || 'All Sections' }}</span>
          </div>

          <div class="exam-actions">
            <button class="btn-icon view" @click="viewExam(exam)">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn-icon edit" @click="editExam(exam)">
              <i class="fas fa-pencil-alt"></i>
            </button>
            <button class="btn-icon delete" @click="deleteExam(exam)">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
        <div v-if="filteredExams.length === 0" class="empty-state">
          <i class="fas fa-file-alt"></i>
          <p>No exams found</p>
          <button class="btn-primary" @click="openAddExamModal">
            <i class="fas fa-plus" id="fa-plus"></i> Create Exam
          </button>
        </div>
      </div>
    </div>

    <!-- ==================== ADD/EDIT EXAM MODAL ==================== -->
    <div v-if="showExamModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-container exam-schedule-modal" style="max-width:1300px;">

        <div class="modal-header">
          <h3>{{ examModalTitle }} Exam Schedule </h3>

          <div style="display: flex;gap:2vw">
            <button
    class="manage-exam-btn"
    @click="showExamTypeModal = true"
  >
    <i class="fas fa-cog"></i>
    Manage Exam Types
  </button>
  <button
        class="help-btn"
        @click="showHelpModal = true">
        <i class="fas fa-circle-question"></i>
        Help
    </button>
          <button class="modal-close" @click="closeModals">&times;</button>

          </div>


        </div>

        <!-- STEP 1: Select Grades & Sections -->
        <div v-if="examStep === 1">
          <div class="exam-header-grid">
            <div>
              <label>Exam Title</label>


<div class="exam-title-wrapper">

  <select
    v-model="examForm.exam_title"
    class="premium-select"
  >
    <option value="">
      Select Exam
    </option>

    <option
      v-for="exam in examTypes"
      :key="exam.id"
      :value="exam.exam_name"
    >
      {{ exam.exam_name }}
    </option>

  </select>

</div>
            </div>
            <div>
              <label>Academic Year</label>
              <input v-model="examForm.academic_year" readonly />
            </div>
          </div>

          <label class="group-title">Select Grades & Sections</label>
          <div class="grade-section-tree">
            <div v-for="grade in gradesList" :key="grade.id" class="grade-card">
              <label class="grade-label">
                <input type="checkbox" :value="grade.id" v-model="examForm.grade_ids" class="circle-checkbox"/>

                <strong>{{ grade.grade_name }}</strong>
                <span class="grade-badge">{{ getSectionCount(grade.id) }} sections</span>
              </label>

              <div v-if="examForm.grade_ids.map(String).includes(String(grade.id))" class="section-group">
                <label v-for="section in getSectionsByGrade(grade.id)" :key="section.id" class="section-label">
                  <input type="checkbox" :value="`${grade.id}_${section.id}`" v-model="examForm.sections" />
                  {{ section.section_name }}
                </label>
              </div>
            </div>
          </div>

          <div class="modal-actions">
            <button class="cancel-btn" @click="closeModals">Cancel</button>
            <button class="save-btn" @click="goToExamStep2">Next →</button>
          </div>
        </div>

        <!-- STEP 2: Add Subjects -->
        <div v-if="examStep === 2">
          <button class="back-step-btn" @click="examStep = 1">
            <i class="fas fa-arrow-left"></i> Back to Selection
          </button>

          <div v-for="(grade, gradeIndex) in examForm.gradeData" :key="grade.grade_id" class="grade-block">
            <div class="grade-header">

              <div>
                <h2 class="grade-title">
                  {{ grade.grade_name }}
                </h2>

                <div class="max-mark-box">
                  <label>Max Mark</label>

                  <input
                    type="number"
                    v-model="grade.max_mark"
                    min="1"
                    placeholder="100"
                  />
                </div>
              </div>

              <button
                type="button"
                class="apply-btn"
                @click="applyGradeToAllSections(gradeIndex)"
              >
                <i class="fas fa-copy"></i>
                Apply to All Sections
              </button>

            </div>

            <div v-for="(section, sectionIndex) in grade.sections" :key="section.section_id" class="section-block">
              <div class="section-header">
                <h3>{{ section.section_name }}</h3>
                <button type="button" class="add-subject-btn" @click="addSubject(gradeIndex, sectionIndex)">
                  <i class="fas fa-plus"></i> Add Subject
                </button>
              </div>

              <table class="exam-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Hall</th>
                    <th>Invigilator</th>
                    <th>Secondary</th>
                    <th>Remarks</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(subject, subjectIndex) in section.subjects" :key="subjectIndex">

                    <td>
                      <input v-model="subject.subject" placeholder="Subject" />
                    </td>
                    <td>
                      <input type="date" v-model="subject.date" style="color:#3b82f6;" />
                    </td>
                    <td>
                      <input v-model="subject.time" placeholder="09:00 - 12:00" />
                    </td>
                    <td>
                      <input v-model="subject.hall" placeholder="Hall A" />
                    </td>
                    <td>
                      <select v-model="selectedTeacher" @change="addTeacher(subject, selectedTeacher)">
                        <option value="">Select Teacher</option>
                        <option v-for="teacher in teachersList" :key="teacher.id" :value="teacher.id">
                          {{ teacher.name }}
                        </option>
                      </select>
                      <div class="selected-teachers">
                        <div v-for="teacherId in subject.teacher_ids" :key="teacherId" class="teacher-chip">
                          {{ getTeacherName(teacherId) }}
                          <button type="button" class="remove-chip" @click="removeTeacher(subject, teacherId)">×</button>
                        </div>
                      </div>
                    </td>
                    <td class="secondary-column">
                      <label class="switch">
                        <input
                      type="checkbox"
                      v-model="subject.is_secondary"
                      @change="handleSecondaryToggle(subject)"
                    >
                        <span class="slider"></span>
                      </label>
                    </td>
                    <td>
                      <input v-model="subject.remarks" placeholder="Remarks" />
                    </td>
                    <td>
                      <button type="button" class="remove-btn" @click="section.subjects.splice(subjectIndex, 1)">
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="modal-actions">
            <button class="cancel-btn" @click="examStep = 1">← Back</button>
            <button class="save-btn" @click="saveExam">Save Exam Schedule</button>
          </div>
        </div>
      </div>
    </div>

    <!-- View Exam Modal -->
    <div v-if="showViewModal" class="modal-overlay" @click.self="showViewModal = false">
      <div class="modal-container view-modal">
        <div class="modal-header">
          <h3>{{ viewExamData?.exam_title }}</h3>
          <button class="modal-close" @click="showViewModal = false">&times;</button>
        </div>
        <div class="view-content">
          <div class="view-info">
            <p><strong>Academic Year:</strong> {{ viewExamData?.academic_year }}</p>
            <!-- <p><strong>Grades:</strong> {{ viewExamData?.grade_names || 'All Grades' }}</p>
            <p><strong>Sections:</strong> {{ viewExamData?.section_names || 'All Sections' }}</p> -->
            <!-- <p><strong>Status:</strong> <span :class="['status-badge', viewExamData?.status || 'Draft']">{{ viewExamData?.status || 'Draft' }}</span></p> -->
            <!-- <p><strong>Total Subjects:</strong> {{ viewExamData?.total_subjects || 0 }}</p> -->
          </div>

          <h4>Subject Details by Grade & Section</h4>
          <div v-for="grade in viewExamData?.gradeData || []" :key="grade.grade_id" class="view-grade-section">
            <h5 class="view-grade-title">
              {{ grade.grade_name }}
              (Max Mark :
              {{ grade.max_mark || 100 }})
            </h5>
            <div v-for="section in grade.sections || []" :key="section.section_id" class="view-section-block">
              <h6 class="view-section-title">{{ section.section_name }}</h6>
              <table class="modern-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Hall</th>
                    <th>Teachers</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="sub in section.subjects || []" :key="sub.subject">
                    <td>{{ sub.subject || '-' }}</td>
                    <td>{{ sub.date || '-' }}</td>
                    <td>{{ sub.time || '-' }}</td>
                    <td>{{ sub.hall || '-' }}</td>
                    <td>{{ getTeacherNames(sub.teacher_ids) || '-' }}</td>
                    <td>{{ sub.remarks || '-' }}</td>
                  </tr>
                  <tr v-if="!section.subjects?.length">
                    <td colspan="6" class="empty-state">No subjects added</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="cancel-btn" @click="showViewModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>




  <div
  v-if="showExamTypeModal"
  class="modal-overlay"
>
  <div
    class="modal-container"
    style="max-width:500px"
  >

    <div class="modal-header">
      <h3>Manage Exam Types</h3>

      <button
        class="modal-close"
        @click="showExamTypeModal=false"
      >
        ×
      </button>
    </div>

    <div class="add-exam-type-row">

      <input
        v-model="newExamType"
        placeholder="Enter Exam Name"
      />

      <button
        class="save-btn"
        @click="saveExamType"
      >
        Add
      </button>

    </div>

    <table class="modern-table">

      <thead>
        <tr>

          <th>Exam Name</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>

        <tr
          v-for="exam in examTypes"
          :key="exam.id"
        >


          <td>{{ exam.exam_name }}</td>

          <td>

            <button
              class="btn-icon edit"
              @click="editExamType(exam)"
            >
              <i class="fas fa-pencil-alt"></i>
            </button>

            <button
              class="btn-icon delete"
              @click="deleteExamType(exam.id)"
            >
              <i class="fas fa-trash"></i>
            </button>

          </td>

        </tr>

      </tbody>

    </table>

  </div>
</div>


<div
  v-if="showEditExamTypeModal"
  class="modal-overlay"
>
  <div
    class="modal-container"
    style="max-width:500px"
  >

    <div class="modal-header">

      <h3>Edit Exam Type</h3>

      <button
        class="modal-close"
        @click="showEditExamTypeModal=false"
      >
        ×
      </button>

    </div>

    <input
      v-model="editExamTypeForm.exam_name"
      class="premium-select"
      placeholder="Exam Name"
    >

    <div class="modal-actions">

      <button
        class="cancel-btn"
        @click="showEditExamTypeModal=false"
      >
        Cancel
      </button>

      <button
        class="save-btn"
        @click="updateExamType"
      >
        Update
      </button>

    </div>

  </div>
</div>



<div
  v-if="showSecondaryPopup"
  class="custom-popup-overlay"
>
  <div class="custom-popup">

    <div class="popup-icon">
      ⚠️
    </div>

    <h3>Confirm Action</h3>

    <p>
      Are you sure you want to make
      <strong>{{ popupSubject?.subject }}</strong>
      as Secondary Subject?
    </p>

    <div class="popup-actions">

      <button
        class="popup-cancel"
        @click="cancelSecondary"
      >
        No
      </button>

      <button
        class="popup-confirm"
        @click="confirmSecondary"
      >
        Yes
      </button>

    </div>

  </div>
</div>


<!-- ================= HELP MODAL ================= -->

<div
    v-if="showHelpModal"
    class="modal-overlay"
>

<div
    class="modal-container"
    style="max-width:850px;">

    <div class="modal-header">
        <h3>
            <i class="fas fa-circle-question"></i>
            How to Create Exam Schedule
        </h3>

        <button
            class="modal-close"
            @click="showHelpModal=false">
            &times;
        </button>
    </div>

    <div class="help-body">

        <div class="help-step">
            <div class="step-number">1</div>

            <div>
                <h4>Select Exam Title</h4>

                <p>
                    Choose an existing exam from the
                    <strong>Exam Title</strong> dropdown.
                    If the exam does not exist, click
                    <strong>Manage Exam Types</strong>
                    and create a new exam type.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">2</div>

            <div>
                <h4>Verify Academic Year</h4>

                <p>
                    Ensure the correct academic year is selected.
                    The active academic year is filled automatically.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">3</div>

            <div>
                <h4>Select Grades</h4>

                <p>
                    Tick one or more grades for which
                    the examination schedule is being created.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">4</div>

            <div>
                <h4>Select Sections</h4>

                <p>
                    After selecting a grade,
                    choose the required sections
                    under that grade.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">5</div>

            <div>
                <h4>Click Next</h4>

                <p>
                    Press the
                    <strong>Next</strong>
                    button to move to the subject scheduling page.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">6</div>

            <div>
                <h4>Enter Maximum Marks</h4>

                <p>
                    Specify the maximum mark
                    for the selected grade.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">7</div>

            <div>
                <h4>Add Subject Details</h4>

                <p>
                    For every subject enter:
                </p>

                <ul>
                    <li>Subject Name</li>
                    <li>Exam Date</li>
                    <li>Exam Time</li>
                    <li>Hall Name</li>
                    <li>Invigilator</li>
                    <li>Secondary Subject (Optional)</li>
                    <li>Remarks (Optional)</li>
                </ul>

                 <p style="background-color:#2564eb4e;color:#3b82f6;border-radius: 10px;padding: 1vw;"> In case if you to make a subject as secondary subject toggle button for the respective subject to make the subject as secondary subject.</p>


            </div>
        </div>

        <div class="help-step">
            <div class="step-number">8</div>

            <div>
                <h4>Add Additional Subjects</h4>

                <p>
                    Click
                    <strong>Add Subject</strong>
                    whenever additional subjects
                    are required.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">9</div>

            <div>
                <h4>Apply to All Sections</h4>

                <p>
                    If all sections have the same schedule,
                    click
                    <strong>Apply to All Sections</strong>
                    to automatically copy the timetable.
                </p>
            </div>
        </div>

        <div class="help-step">
            <div class="step-number">10</div>

            <div>
                <h4>Save Exam Schedule</h4>

                <p>
                    After verifying all details,
                    click
                    <strong>Save Exam Schedule</strong>.
                </p>
            </div>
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
const showSetupPrompt = ref(false)


// ==================== DATA ====================
const gradesList = ref([])
const sectionsList = ref([])
const teachersList = ref([])
const examsList = ref([])

// ==================== FILTERS ====================
const searchQuery = ref('')
const filterGrade = ref('all')

// ==================== MODAL STATE ====================
const showExamModal = ref(false)
const showViewModal = ref(false)
const examStep = ref(1)
const editingExamId = ref(null)
const viewExamData = ref(null)
const selectedTeacher = ref('')
const examTypes = ref([])
const showExamTypeModal = ref(false)
const newExamType = ref('')
const activeAcademicYearId = ref(null)
const activeAcademicYear = ref('')
const showEditExamTypeModal = ref(false)
const academicYears = ref([])
const showHelpModal = ref(false)
const editExamTypeForm = ref({
  id: '',
  exam_name: ''
})
const showSecondaryPopup = ref(false)

const popupSubject = ref(null)

const handleSecondaryToggle = (subject) => {

  // OFF -> ON
  if (subject.is_secondary) {
    popupSubject.value = subject
    showSecondaryPopup.value = true
  }

  // ON -> OFF
  // nothing, allow directly
}

const confirmSecondary = () => {
  showSecondaryPopup.value = false
  popupSubject.value = null
}

const cancelSecondary = () => {
  if (popupSubject.value) {
    popupSubject.value.is_secondary = false
  }

  showSecondaryPopup.value = false
  popupSubject.value = null
}
const loadActiveAcademicYear = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    console.log('ACADEMIC YEAR RESPONSE:', res.data)

    if (!res.data?.success) {
      console.error(
        'Failed to load academic year:',
        res.data?.message
      )
      academicYears.value = []
      activeAcademicYear.value = ''
      activeAcademicYearId.value = null
      return
    }

    // Store academic years list safely
    academicYears.value = Array.isArray(res.data.data)
      ? res.data.data
      : []

    // ==============================
    // METHOD 1:
    // API directly returns active year
    // ==============================

    if (res.data.active_academic_year) {
      activeAcademicYear.value =
        res.data.active_academic_year

      const matchedActive = academicYears.value.find(
        item => Number(item.is_active) === 1
      )
      activeAcademicYearId.value = res.data.active_academic_year_id
        ? String(res.data.active_academic_year_id)
        : (matchedActive?.id ? String(matchedActive.id) : null)

      console.log(
        'Active Academic Year:',
        activeAcademicYear.value
      )

      console.log(
        'Active Academic Year ID:',
        activeAcademicYearId.value
      )

      return
    }

    // ==============================
    // METHOD 2:
    // Find active year from data array
    // ==============================

    const activeYear =
      academicYears.value.find(
        item => Number(item.is_active) === 1
      )

    if (activeYear) {
      activeAcademicYearId.value =
        String(activeYear.id)

      activeAcademicYear.value =
        activeYear.academic_year

      console.log(
        'Active Academic Year:',
        activeAcademicYear.value
      )
    } else {
      console.warn('No active academic year found')

      activeAcademicYear.value = ''
      activeAcademicYearId.value = null
    }

  } catch (err) {
    console.error(
      'LOAD ACTIVE ACADEMIC YEAR ERROR:',
      err
    )

    activeAcademicYear.value = ''
    activeAcademicYearId.value = null
  }
}
// ==================== FORMS ====================
const editExamType = (exam) => {

  editExamTypeForm.value = {
    id: exam.id,
    exam_name: exam.exam_name
  }

  showEditExamTypeModal.value = true
}

const deleteExamType = async (id) => {

  if (!confirm('Delete this Exam Type?'))
    return

  try {
    const res = await axios.post(
      `${BASE_API}/exam_types/delete.php`,
      { id }
    )

    if (res.data?.success) {
      loadExamTypes()
    } else {
      alert(res.data?.message || 'Failed to delete Exam Type')
    }
  } catch (err) {
    console.error(err)
    alert('Failed to delete Exam Type')
  }

}
const loadExamTypes = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/exam_types/list.php`
)

    console.log('EXAM TYPES RESPONSE', res.data)

    if (res.data.success) {
      examTypes.value = res.data.data || []
    }

    console.log('EXAM TYPES', examTypes.value)

  } catch (err) {

    console.error('LOAD EXAM TYPES ERROR', err)

  }
}

const saveExamType = async () => {

  const examExists = examsList.value.some(exam =>
  exam.exam_title?.trim().toLowerCase() ===
  examForm.value.exam_title?.trim().toLowerCase() &&
  String(exam.id) !== String(editingExamId.value || '')
)

if (examExists) {
  alert('This exam name already exists')
  return
}

  if(!newExamType.value.trim()){
    alert('Please enter an Exam Type')
    return
  }



  try {
    const res = await axios.post(
      `${BASE_API}/exam_types/create.php`,
      {
        exam_name: newExamType.value.trim()
      }
    )

    if(res.data.success){

      newExamType.value=''

      showExamTypeModal.value=false

      loadExamTypes()

    } else {
      alert(res.data?.message || 'Failed to add Exam Type')
    }
  } catch (err) {
    console.error(err)
    alert('Failed to add Exam Type')
  }

}
const examForm = ref({
    exam_title: '',
    academic_year: '',
    academic_year_id: '',
    grade_ids: [],
    sections: [],
    gradeData: []
})

// ==================== COMPUTED ====================
const examModalTitle = computed(() =>
  editingExamId.value === null ? 'Add New' : 'Edit'
)

const filteredExams = computed(() => {
  let result = examsList.value
  if (searchQuery.value) {
    result = result.filter(e =>
      e.exam_title?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  if (filterGrade.value !== 'all') {
    result = result.filter(e =>
      String(e.grade_ids)?.includes(String(filterGrade.value))
    )
  }
  return result
})

// ==================== API METHODS ====================
const loadSubjects = async () => {
    const res = await axios.post(`${BASE_API}/subjects/list.php`)

       console.log("res =", res)
    console.log("res.data =", res.data)
    console.log("res.data.data =", res.data.data)

    subjectsList.value = Array.isArray(res.data)
  ? res.data
  : (res.data.data || [])

    console.log("subjectsList after assign =", JSON.parse(JSON.stringify(subjectsList.value)))
}
const loadGrades = async () => {
  try {
    const res = await axios.post(`${BASE_API}/grades/list.php`)
    gradesList.value = res.data.data || []
    console.log('Grades loaded:', gradesList.value)
  } catch (err) {
    console.error('Error loading grades:', err)
  }
}

const loadSections = async () => {
  try {

    const res = await axios.post(`${BASE_API}/sections/list.php`)

    sectionsList.value = res.data
    console.log('Sections loaded:', sectionsList.value)
  } catch (err) {
    console.error('Error loading sections:', err)
  }
}

const loadTeachers = async () => {
  try {
    const res = await axios.post(
      `${BASE_API}/teachers/list.php`
    )

    const data = Array.isArray(res.data)
      ? res.data
      : (res.data.data || [])

    teachersList.value = data.filter(
      teacher =>
        String(teacher.staff_type)
          .toLowerCase()
          .trim() === 'teaching'
    )

    console.log(
      'Teaching Teachers Only:',
      teachersList.value
    )

  } catch (err) {
    console.error(err)
  }
}

const loadExams = async () => {
  try {

    const res = await axios.post(`${BASE_API}/exams/list_all.php`)
    examsList.value = res.data.data || []
    console.log('Exams loaded:', examsList.value)
  } catch (err) {
    console.error('Error loading exams:', err)
    const data = localStorage.getItem('examData')
    if (data) {
      examsList.value = JSON.parse(data)
    }
  }
}

// ==================== HELPER METHODS ====================

const getSectionsByGrade = (gradeId) => {
  const grade = gradesList.value.find(g => String(g.id) === String(gradeId))
  if (!grade) return []

  let sectionIds = []
  try {
    let sectionData = grade.section_ids
    if (typeof sectionData === 'string') {
      sectionData = JSON.parse(sectionData)
    }
    if (Array.isArray(sectionData)) {
      sectionIds = sectionData.map(item => {
        if (item && typeof item === 'object') return String(item.section_id)
        return String(item)
      })
    }
  } catch (err) {
    console.error('Section parse error', err)
  }

  return sectionsList.value.filter(section =>
    sectionIds.includes(String(section.id))
  )
}

const getSectionCount = (gradeId) => {
  return getSectionsByGrade(gradeId).length
}

const getTeacherName = (teacherId) => {
  const teacher = teachersList.value.find(t => String(t.id) === String(teacherId))
  return teacher?.name || ''
}

const getTeacherNames = (teacherIds) => {
  if (!teacherIds || !teacherIds.length) return ''
  return teacherIds.map(id => getTeacherName(id)).filter(Boolean).join(', ')
}

// ==================== EXAM CRUD METHODS ====================

const openAddExamModal = async () => {
  if (!setupLoaded.value) {
    await Promise.allSettled([loadActiveAcademicYear(), loadGrades(), loadSections()])
    setupLoaded.value = true
  }

  if (
    !activeAcademicYearId.value ||
    sectionsList.value.length === 0 ||
    gradesList.value.length === 0
  ) {
    showSetupPrompt.value = true
    return
  }

  showSetupPrompt.value = false
  examStep.value = 1
  editingExamId.value = null
  examForm.value = {
    exam_title: '',
    academic_year:
activeAcademicYear.value,
    grade_ids: [],
    sections: [],
    gradeData: []
  }
  showExamModal.value = true
}

const editExam = async (exam) => {
  editingExamId.value = exam.id
  showExamModal.value = true

  try {
    // Try to fetch fresh data from API

    const res = await axios.post(`${BASE_API}/exams/get.php?id=${exam.id}`)
    const data = res.data.data

    if (data) {
      // Parse grade_ids and sections from the data
      const gradeIds = data.grade_ids || []
      const sections = data.sections || []
      const gradeData = data.gradeData || []

      examForm.value = {
        exam_title: data.exam_title || exam.exam_title,
        academic_year: data.academic_year || exam.academic_year,
        grade_ids: gradeIds.map(id => String(id)),
        sections: sections,
        gradeData: gradeData
      }

      examStep.value = 2
      return
    }
  } catch (err) {
    console.error('Error fetching exam details from API:', err)
  }

  // Fallback: Use the data from the list
  try {
    const gradeIds = exam.grade_ids || []
    const sections = exam.sections || []
    const gradeData = exam.gradeData || []

    // If gradeData is empty but we have grade_ids, reconstruct it
    if (!gradeData.length && gradeIds.length) {
      const reconstructedData = []
      gradeIds.forEach(gradeId => {
        const grade = gradesList.value.find(g => String(g.id) === String(gradeId))
        if (grade) {
          const gradeObj = {
            grade_id: grade.id,
            grade_name: grade.grade_name,
            sections: []
          }
          const sectionIds = sections
            .filter(s => s.startsWith(`${gradeId}_`))
            .map(s => s.split('_')[1])

          sectionIds.forEach(sectionId => {
            const section = sectionsList.value.find(s => String(s.id) === String(sectionId))
            if (section) {
              gradeObj.sections.push({
                section_id: section.id,
                section_name: section.section_name,
                subjects: exam.subjects || []
              })
            }
          })
          if (gradeObj.sections.length) {
            reconstructedData.push(gradeObj)
          }
        }
      })

      examForm.value = {
        exam_title: exam.exam_title,
        academic_year: exam.academic_year,
        grade_ids: gradeIds.map(id => String(id)),
        sections: sections,
        gradeData: reconstructedData
      }
    } else {
      examForm.value = {
        exam_title: exam.exam_title,
        academic_year: exam.academic_year,
        grade_ids: gradeIds.map(id => String(id)),
        sections: sections,
        gradeData: gradeData
      }
    }

    examStep.value = 2
  } catch (err) {
    console.error('Error loading exam data:', err)
    alert('Could not load exam data. Please try again.')
    closeModals()
  }
}

const viewExam = async (exam) => {

  try {


    const res = await axios.post(`${BASE_API}/exams/get.php?id=${exam.id}`)

    if(res.data.success){

      viewExamData.value = res.data.data

const yearObj = academicYears.value.find(
  y =>
    String(y.id) ===
    String(viewExamData.value.academic_year_id)
)

viewExamData.value.academic_year =
  yearObj?.academic_year || ''


      showViewModal.value = true
    }


  } catch(err){

    console.error(err)

    alert('Failed to load exam details')

  }

}

const deleteExam = async (exam) => {

  if (
    !confirm(
      `Delete "${exam.exam_title}"? This action cannot be undone.`
    )
  ) {
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/exams/delete.php`,
      {
        id: exam.id
      }
    )

    if (res.data.success) {

      await loadExams()

      alert(
        'Exam deleted successfully!'
      )

    } else {

      alert(
        res.data.message ||
        'Failed to delete exam'
      )

    }

  } catch (err) {

    console.error(
      'Error deleting exam:',
      err
    )

    alert(
      'Server error while deleting exam'
    )

  }

}
const subjectsList = ref([])


const getGradeSubjects = (grade) => {

  let ids = grade.subject_ids

  // No subjects assigned to this grade
  if (!ids) {
    return []
  }

  // If subject_ids is JSON string
  if (typeof ids === 'string') {
  try {
    ids = JSON.parse(ids)
  } catch {
    console.error('Invalid subject_ids:', ids)
    return []
  }
}

  // Make sure it is an array
  if (!Array.isArray(ids) || ids.length === 0) {
    return []
  }

  const data = subjectsList.value.filter(subject =>
    ids.map(String).includes(String(subject.id))
  )

  return data.map(subject => ({
    subject: subject.subject_name,
    date: '',
    time: '',
    hall: '',
    teacher_ids: [],
    is_secondary: false,
    remarks: ''
  }))
}
// ==================== STEP 2: SUBJECTS ====================

const goToExamStep2 = () => {

  if (!examForm.value.exam_title) {
    alert('Please select an exam title')
    return
  }

  if (!examForm.value.grade_ids.length) {
    alert('Select at least one grade')
    return
  }

  if (!examForm.value.sections.length) {
    alert('Select at least one section')
    return
  }

  // ==========================================
  // CHECK SUBJECTS FOR ALL SELECTED GRADES
  // ==========================================

  const gradesWithoutSubjects = []

  examForm.value.grade_ids.forEach(gradeId => {

    const grade = gradesList.value.find(
      g => String(g.id) === String(gradeId)
    )

    if (!grade) return

    const subjects = getGradeSubjects(grade)

    if (!subjects.length) {
      gradesWithoutSubjects.push(grade.grade_name)
    }

  })

  // ==========================================
  // SHOW ERROR IF ANY GRADE HAS NO SUBJECTS
  // ==========================================

  if (gradesWithoutSubjects.length) {

    alert(
      `The following grade${gradesWithoutSubjects.length > 1 ? 's' : ''} have no subjects assigned:\n\n` +
      gradesWithoutSubjects.map(name => `• ${name}`).join('\n') +
      `\n\nPlease assign subjects to ${gradesWithoutSubjects.length > 1 ? 'these grades' : 'this grade'} before creating the exam schedule.`
    )

    return
  }

  // ==========================================
  // BUILD GRADE DATA
  // ==========================================

  examForm.value.gradeData = []

  examForm.value.grade_ids.forEach(gradeId => {

    const grade = gradesList.value.find(
      g => String(g.id) === String(gradeId)
    )

    if (!grade) return

    const gradeObj = {
      grade_id: grade.id,
      grade_name: grade.grade_name,
      max_mark: 100,
      sections: []
    }

    const sections = getSectionsByGrade(gradeId)

    sections.forEach(section => {

      if (
        examForm.value.sections.includes(
          `${grade.id}_${section.id}`
        )
      ) {

        gradeObj.sections.push({
          section_id: section.id,
          section_name: section.section_name,

          // Subjects are guaranteed to exist because
          // we checked them above
          subjects: getGradeSubjects(grade)
        })

      }

    })

    if (gradeObj.sections.length) {
      examForm.value.gradeData.push(gradeObj)
    }

  })

  examStep.value = 2
}

const addSubject = (gradeIndex, sectionIndex) => {
  examForm.value.gradeData[gradeIndex].sections[sectionIndex].subjects.push(
    {
  subject: '',
  is_secondary: false,
  date: '',
  time: '',
  hall: '',
  teacher_ids: [],
  remarks: ''
}
  )
}



const addTeacher = (subject, teacherId) => {
  if (!teacherId) return

  const teacherIdStr = String(teacherId)

  if (!subject.teacher_ids) {
    subject.teacher_ids = []
  }

  // Prevent adding the same teacher twice
  // to the SAME subject
  if (subject.teacher_ids.map(String).includes(teacherIdStr)) {
    selectedTeacher.value = ''
    return
  }

  // Date required
  if (!subject.date) {
    alert('Please select the exam date before assigning an invigilator.')
    selectedTeacher.value = ''
    return
  }

  // Time required
  if (!subject.time || !subject.time.trim()) {
    alert('Please select the exam time before assigning an invigilator.')
    selectedTeacher.value = ''
    return
  }

  const currentDate = subject.date.trim()
  const currentTime = subject.time.trim()

  // ==========================================
  // CHECK SAME TEACHER + SAME DATE + SAME TIME
  // ==========================================

  for (const grade of examForm.value.gradeData) {

    for (const section of grade.sections) {

      for (const currentSubject of section.subjects) {

        // Skip current subject
        if (currentSubject === subject) {
          continue
        }

        if (
          currentSubject.date?.trim() === currentDate &&
          currentSubject.time?.trim() === currentTime &&
          Array.isArray(currentSubject.teacher_ids) &&
          currentSubject.teacher_ids.some(
            id => String(id) === teacherIdStr
          )
        ) {

          const teacherName =
            getTeacherName(teacherIdStr)

          alert(
            `${teacherName} is already assigned as an invigilator on ` +
            `${currentDate} at ${currentTime}.`
          )

          selectedTeacher.value = ''
          return
        }
      }
    }
  }

  // ==========================================
  // ASSIGN TEACHER
  // ==========================================

  subject.teacher_ids.push(teacherIdStr)

  selectedTeacher.value = ''
}

const removeTeacher = (subject, teacherId) => {
  subject.teacher_ids = subject.teacher_ids.filter(id => id !== teacherId)
}

const applyGradeToAllSections = (gradeIndex) => {
  const grade = examForm.value.gradeData[gradeIndex]
  if (!grade.sections.length) return

  const firstSection = JSON.parse(JSON.stringify(grade.sections[0].subjects))
  grade.sections.forEach((section, index) => {
    if (index === 0) return
    section.subjects = JSON.parse(JSON.stringify(firstSection))
  })

  alert(`${grade.grade_name} subjects applied to all sections`)
}
const updateExamType = async () => {

  try {

    const res = await axios.post(
  `${BASE_API}/exam_types/update.php`,
  editExamTypeForm.value
)

    if(res.data.success){

      showEditExamTypeModal.value = false

      await loadExamTypes()
    } else {
      alert(res.data?.message || 'Failed to update Exam Type')
    }

  } catch(err){

    console.error(err)
    alert('Failed to update Exam Type')

  }

}
// ==================== SAVE EXAM ====================

const saveExam = async () => {
  try {
    // Validate all subjects
    // =====================================================
// CHECK INVIGILATOR DATE CONFLICT
// =====================================================

// =====================================================
// CHECK INVIGILATOR DATE + TIME CONFLICT
// =====================================================

const teacherScheduleAssignments = {}

for (const grade of examForm.value.gradeData) {

  for (const section of grade.sections) {

    for (const subject of section.subjects) {

      if (
        !subject.date ||
        !subject.time ||
        !Array.isArray(subject.teacher_ids)
      ) {
        continue
      }

      const examDate = subject.date.trim()
      const examTime = subject.time.trim()

      for (const teacherId of subject.teacher_ids) {

        /*
         * Same teacher + same date + same time
         * is NOT allowed.
         *
         * Same teacher + same date + different time
         * IS allowed.
         */

        const key =
          `${examDate}_${examTime}_${String(teacherId)}`

        if (teacherScheduleAssignments[key]) {

          const teacherName =
            getTeacherName(teacherId)

          alert(
            `${teacherName} is already assigned as an invigilator ` +
            `on ${examDate} at ${examTime}.\n\n` +
            `The same teacher cannot be assigned to another subject ` +
            `at the same date and time.`
          )

          return
        }

        teacherScheduleAssignments[key] = {
          subject: subject.subject,
          grade: grade.grade_name,
          section: section.section_name
        }
      }
    }
  }
}
for (const grade of examForm.value.gradeData) {

  for (const section of grade.sections) {

    for (const subject of section.subjects) {

      // Subject Name
      if (!subject.subject?.trim()) {
        alert('Please enter Subject Name')
        return
      }

      // Date
      if (!subject.date) {
        alert(`Please select date for ${subject.subject}`)
        return
      }

      // Time
      if (!subject.time?.trim()) {
        alert(`Please enter time for ${subject.subject}`)
        return
      }

      // Hall
      if (!subject.hall?.trim()) {
        alert(`Please enter hall for ${subject.subject}`)
        return
      }

      // Invigilator
      if (
        !subject.teacher_ids ||
        subject.teacher_ids.length === 0
      ) {
        alert(`Please select invigilator for ${subject.subject}`)
        return
      }

    }

  }

}

    const payload = {
  exam_title: examForm.value.exam_title,
  academic_year_id: activeAcademicYearId.value,
  grade_ids: examForm.value.grade_ids,
  sections: examForm.value.sections,
  gradeData: examForm.value.gradeData
}

    if (editingExamId.value) {
      payload.id = editingExamId.value
    }

    const url = editingExamId.value
        ? `${BASE_API}/exams/update.php`
        : `${BASE_API}/exams/create.php`
    const res = await axios.post(url, payload)

    if (res.data.success) {
      await loadExams()
      alert(editingExamId.value ? 'Exam updated successfully!' : 'Exam created successfully!')
      closeModals()
    } else {
      alert(res.data.message || 'Failed to save exam')
    }
  } catch (err) {
    console.error('Error saving exam:', err)
    // Fallback: save to localStorage
    const newExam = {
      id: editingExamId.value || Date.now(),
      exam_title: examForm.value.exam_title,
      academic_year: examForm.value.academic_year,
      grade_ids: examForm.value.grade_ids,
      sections: examForm.value.sections,
      gradeData: examForm.value.gradeData,
      status: 'Draft',
      total_subjects: examForm.value.gradeData.reduce((total, grade) => {
        return total + grade.sections.reduce((sum, section) => {
          return sum + (section.subjects?.length || 0)
        }, 0)
      }, 0)
    }

    if (editingExamId.value) {
      const index = examsList.value.findIndex(e => e.id === editingExamId.value)
      if (index !== -1) {
        examsList.value[index] = newExam
      }
    } else {
      examsList.value.push(newExam)
    }

    localStorage.setItem('examData', JSON.stringify(examsList.value))
    alert(editingExamId.value ? 'Exam updated successfully!' : 'Exam created successfully!')
    closeModals()
  }
}

// ==================== UI METHODS ====================

const closeModals = () => {
  showExamModal.value = false
  showViewModal.value = false
  examStep.value = 1
  editingExamId.value = null
  selectedTeacher.value = ''
}

const clearFilters = () => {
  searchQuery.value = ''
  filterGrade.value = 'all'
}

// ==================== LIFE CYCLE ====================

onMounted(async () => {
  await Promise.allSettled([loadActiveAcademicYear(), loadGrades(), loadSections()])
  setupLoaded.value = true
  await loadTeachers()
  await loadExams()
  await loadExamTypes()
  await loadSubjects()
  console.log('Exam Management page mounted')
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }

.exam-management-container {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  padding: 20px 28px;
  background: #f8fafc;
  min-height: 100vh;
}


/* Stats Grid */
.stats-grid {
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
  border: 1px solid #eef2ff;
  transition: 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.stat-icon {
  width: 44px;
  height: 44px;
  background: #eef2ff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  color: #3b82f6;
}

.stat-info h3 {
  font-size: 0.7rem;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 2px;
}

.stat-number {
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
}
.search-icon { color: #64748b; }

.search-input {
  background: transparent;
  border: none;
  padding: 10px 0;
  width: 100%;
  outline: none;
  font-size: 0.85rem;
}

.filter-select {
  padding: 8px 16px;
  border-radius: 32px;
  border: 1px solid #e2e8f0;
  background: white;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.85rem;
}

.btn-clear {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 8px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
}

.btn-clear:hover { background: #e2e8f0; }

/* Exams Section */
.exams-section {
  margin-top: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 10px;
}

.section-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.section-hint {
  font-size: 0.8rem;
  color: #64748b;
}

/* Exam Cards */
.exams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}

.exam-card {
  background: white;
  border-radius: 18px;
  padding: 18px 20px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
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
  font-size: 1rem;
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
  font-size: 0.8rem;
  color: #64748b;
}

.exam-details i {
  margin-right: 4px;
}

.exam-meta {
  display: flex;
  gap: 16px;
  margin-top: 10px;
  font-size: 0.75rem;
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

.btn-icon {
  background: none;
  border: none;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 6px 10px;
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

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #64748b;
  grid-column: 1 / -1;
}

.empty-state i {
  font-size: 1rem;
  text-align: center;
  color: #cbd5e1;
  display: block;
  /* margin-bottom: 12px; */
}
#fa-plus{
  font-size: 12px!important;
  width: 15px;
}
.empty-state p {
  font-size: 1rem;
  margin-bottom: 16px;
}

/* ==================== MODALS ==================== */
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

.modal-container {
  background: white;
  border-radius: 24px;
  padding: 24px;
  width: 90%;
  max-width: 1300px;
  max-height: 90vh;
  overflow-y: auto;
  animation: fadeSlide 0.2s ease;
}

.modal-container.view-modal {
  max-width: 900px;
}

@keyframes fadeSlide {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef2ff;
}

.modal-header h3 {
  font-size: 1.3rem;
  font-weight: 700;
  color: #0f172a;
}

.modal-close {
  font-size: 24px;
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 4px 8px;
  border-radius: 8px;
}

.modal-close:hover {
  background: #f1f5f9;
}

/* Form Styles */
.exam-header-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.exam-header-grid label {
  display: block;
  font-weight: 600;
  font-size: 0.8rem;
  color: #475569;
  margin-bottom: 6px;
}

.premium-select {
  width: 100%;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  font-size: 0.9rem;
}

.exam-header-grid input {
  width: 100%;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  font-size: 0.9rem;
  background: #f8fafc;
}

.group-title {
  display: block;
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 14px;
}

/* Grade Section Tree */
.grade-section-tree {
  display: grid;
   grid-template-columns: repeat(4, 1fr);
  /* flex-direction: column; */
  gap: 12px;
  margin-bottom: 20px;
}

.grade-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 18px;
  transition: all 0.2s ease;
}

.grade-card:hover {
  border-color: #3b82f6;
}

.grade-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
}

.grade-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.grade-badge {
  font-size: 0.7rem;
  font-weight: 500;
  color: #f1f2f3;
    background: #376eb6;
  padding: 2px 10px;
  border-radius: 12px;
}

.section-group {
  margin-top: 12px;
  margin-left: 30px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  background: white;
  color:black;
  border: 1px solid #dbeafe;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;

}

.section-label:hover {
  background: #eff6ff;
  border-color: #3b82f6;
}

.section-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* Step 2 Styles */
.back-step-btn {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 6px 12px;
  border-radius: 8px;
  transition: 0.2s;
}

.back-step-btn:hover {
  background: #eef2ff;
}

.grade-block {
  margin-bottom: 30px;
}

.grade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  border-radius: 12px;
  border: 1px solid #bfdbfe;
}

.grade-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #2563eb;
  margin: 0;
}

.apply-btn {
  background: #2563eb;
  color: white;
  border: none;
  padding: 8px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.apply-btn:hover {
  background: #1d4ed8;
}

.section-block {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 18px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.section-header h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.add-subject-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 6px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.add-subject-btn:hover {
  background: #059669;
}

/* Exam Table */
.exam-table {
  width: 100%;
  border-collapse: collapse;
}

.exam-table th {
  background: #f8fafc;
  color: #374151;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 10px 12px;
  border-bottom: 2px solid #e5e7eb;
  text-transform: uppercase;
}

.exam-table td {
  padding: 8px 10px;
  border-bottom: 1px solid #f1f5f9;
}

.exam-table input,
.exam-table select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.85rem;
}

.exam-table input:focus,
.exam-table select:focus {
  border-color: #3b82f6;
  outline: none;
}

.selected-teachers {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.teacher-chip {
  background: #dbeafe;
  color: #1e40af;
  border-radius: 16px;
  padding: 4px 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
}

.remove-chip {
  border: none;
  background: transparent;
  cursor: pointer;
  color: #ef4444;
  font-size: 1rem;
  font-weight: bold;
  padding: 0 2px;
}

.remove-btn {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 4px 8px;
  border-radius: 6px;
}

.remove-btn:hover {
  background: #fee2e2;
}

/* Modal Actions */
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.save-btn {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.85rem;
}

.save-btn:hover {
  background: #2563eb;
}

.cancel-btn {
  background: #f1f5f9;
  color: #1e293b;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.85rem;
}

.cancel-btn:hover {
  background: #e2e8f0;
}

/* View Modal */
.view-content {
  padding: 4px 0;
}

.view-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  background: #f8fafc;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.view-info p {
  font-size: 0.9rem;
  color: #475569;
}

.view-info strong {
  color: #0f172a;
}

.view-grade-section {
  margin-bottom: 24px;
}

.view-grade-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 10px;
  padding: 8px 14px;
  background: #eff6ff;
  border-radius: 8px;
  border-left: 4px solid #3b82f6;
}

.view-section-block {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #eef2ff;
}

.view-section-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 10px;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
}

.modern-table th,
.modern-table td {
  padding: 8px 12px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #475569;
  font-size: 0.75rem;
}

.modern-table td {
  font-size: 0.82rem;
}

/* Responsive */
@media (max-width: 768px) {
  .exam-management-container { padding: 14px 16px; }
  .header-content { flex-direction: column; text-align: center; }
  .btn-primary { margin-left: 0; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper { width: 100%; }
  .exam-header-grid { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .exams-grid { grid-template-columns: 1fr; }
  .modal-container { padding: 16px; max-height: 95vh; }
  .grade-header { flex-direction: column; gap: 10px; text-align: center; }
  .exam-table { display: block; overflow-x: auto; }
  .view-info { grid-template-columns: 1fr; }
}

@media (max-width: 480px) {
  .stats-grid { grid-template-columns: 1fr; }
  .exam-card { padding: 14px; }
}

.manage-exam-btn{
  background: #eef2ff;
    border: 1px solid #cbd5e1;
    padding: 6px 14px;
    border-radius: 24px;
    font-size: 0.75rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.exam-modal-top{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:20px;
}

.add-exam-type-row{
  display:flex;
  gap:10px;
  margin-bottom:20px;
}

.add-exam-type-row input{
  flex:1;
  padding:10px;
  border:1px solid #ddd;
  border-radius:10px;
}

.max-mark-box{
  margin-top:10px;
  display:flex;
  align-items:center;
  gap:10px;
}

.max-mark-box label{
  font-size:14px;
  font-weight:600;
}

.max-mark-box input{
  width:120px;
  padding:8px 12px;
  border:1px solid #d1d5db;
  border-radius:8px;
}
.custom-popup-overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.55);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:999999;
}

.custom-popup{
  width:420px;
  background:#fff;
  border-radius:20px;
  padding:30px;
  text-align:center;
  box-shadow:0 20px 50px rgba(0,0,0,.2);
}

.popup-icon{
  font-size:50px;
  margin-bottom:15px;
}

.popup-actions{
  display:flex;
  justify-content:center;
  gap:15px;
  margin-top:25px;
}

.popup-cancel{
  padding:10px 25px;
  border:none;
  border-radius:10px;
  background:#e5e7eb;
  cursor:pointer;
}

.popup-confirm{
  padding:10px 25px;
  border:none;
  border-radius:10px;
  background:#ef4444;
  color:#fff;
  cursor:pointer;
}
.secondary-column{
  width:90px;
  text-align:center;
}

.switch{
  position:relative;
  display:inline-block;
  width:56px;
  height:30px;
}

.switch input{
  opacity:0;
  width:0;
  height:0;
}

.slider{
  position:absolute;
  cursor:pointer;
  top:0;
  left:0;
  right:0;
  bottom:0;
  background:#d1d5db;
  transition:.4s;
  border-radius:30px;
}

.slider:before{
  position:absolute;
  content:"";
  height:24px;
  width:24px;
  left:3px;
  bottom:3px;
  background:white;
  transition:.4s;
  border-radius:50%;
  box-shadow:0 2px 6px rgba(0,0,0,.2);
}

.switch input:checked + .slider{
  background:#3b82f6;
}

.switch input:checked + .slider:before{
  transform:translateX(26px);
}
.help-btn{
    background:#fcdddd;
    color:#eb2525;
    border:1px solid #febfbf;
    border-radius:30px;
    padding:10px 18px;
    cursor:pointer;
    font-weight:600;
    display:flex;
    align-items:center;
    gap:8px;
    transition:.25s;
}



.help-body{
    max-height:65vh;
    overflow:auto;
    padding-right:8px;
    font-family:sans-serif ;
}

.help-step{
    display:flex;
    gap:18px;
    padding:18px;
    border:1px solid #edf2f7;
    border-radius:14px;
    margin-bottom:14px;
    background:#fafcff;
}

.step-number{
    width:42px;
    height:42px;
    min-width:42px;
    border-radius:50%;
    background:#2563eb;
    color:white;
    font-weight:700;
    display:flex;
    justify-content:center;
    align-items:center;
    font-size:18px;
}

.help-step h4{
    margin-bottom:8px;
    color:#1e293b;
}

.help-step p{
    color:#64748b;
    line-height:1.6;
}

.help-step ul{
    margin-top:10px;
    padding-left:20px;
}

.help-step li{
    margin-bottom:6px;
    color:#475569;
}
.circle-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 20px;
    height: 20px;
    border: 2px solid #2563eb;
    border-radius: 50%;
    background: #fff;
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;
    vertical-align: middle;
}

.circle-checkbox:hover {
    border-color: #1d4ed8;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.circle-checkbox:checked {
    border-color: #2563eb;
    background: #2563eb;
}

.circle-checkbox:checked::after {
    content: "";
    position: absolute;
    width: 7px;
    height: 7px;
    background: #fff;
    border-radius: 50%;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}
</style>
