<template>
  <div class="timetable-container">
    <!-- Hero Header -->
    <div class="header">
      <div class="title-row">
        <div class="icon-wrapper">
          <i class="fas fa-calendar-alt"></i>
        </div>
        <h1 class="title">Class Schedule</h1>
        <span class="active-year-badge">
          <i class="fas fa-calendar-alt"></i>
          {{ activeAcademicYear || 'No Active Academic Year' }}
        </span>
      </div>
      <div class="header-actions">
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

    <!-- Grade & Section Selection Card -->
    <div class="selection-card">
      <div class="selection-header">
        <i class="fas fa-users"></i>
        <h3>Select Class</h3>
      </div>
      <div class="selection-body">
        <div class="grade-wrapper">
          <label>Grade</label>
          <select v-model="selectedGrade" class="premium-select">
            <option value="">Select Grade</option>
            <option
  v-for="grade in gradesList"
  :key="grade.id"
  :value="grade.id"
>
  {{ grade.grade_name }}
</option>
          </select>
        </div>
        <div class="section-wrapper">
          <label>Section</label>
          <select
  v-model="selectedSection"
  class="premium-select"
  :disabled="!selectedGrade"
>
  <option value="">Select Section</option>

  <option
    v-for="section in filteredSectionsList"
    :key="section.id"
    :value="section.id"
  >
    {{ section.section_name }}
  </option>
</select>
        </div>
      </div>
    </div>

    <!-- Class Info & Tabs -->
    <div v-if="selectedGrade && selectedSection" class="profile-tabs-container">
      <div class="action-bar">
        <button @click="clearSelection" class="back-button">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <div class="bulk-actions">

          <button class="bulk-button" @click="printCurrentTimetable">
    <i class="fas fa-print"></i>
    Print Grade
</button>

<button class="bulk-button" @click="printAllTimetables">
    <i class="fas fa-print"></i>
    Print All Grades
</button>
          <button @click="openDayBulkModal" class="bulk-button pattern"><i class="fas fa-edit"></i> Bulk Day</button>
          <button @click="resetTimetable" class="bulk-button reset"><i class="fas fa-trash-alt"></i> Reset</button>
        </div>
      </div>

      <div class="info-card">
        <div class="class-badge">
          <i class="fas fa-chalkboard"></i>
          <h2>
  {{ selectedGradeData?.grade_name || '' }} -
  {{ selectedSectionData?.section_name || '' }}
</h2>
        </div>
      </div>

      <div class="premium-tabs">
        <button class="tab-btn" :class="{ active: activeTab === 'timetable' }" @click="activeTab = 'timetable'">
          <i class="fas fa-calendar-week"></i> Timetable
        </button>
        <button class="tab-btn" :class="{ active: activeTab === 'exam' }" @click="activeTab = 'exam'">
          <i class="fas fa-file-alt"></i> Exams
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
              <h3>Weekly Timetable</h3>
              <p class="timetable-subtitle">
                {{ displayWeekDays.length }} {{ displayWeekDays.length === 1 ? 'day' : 'days' }} &bull; {{ displayPeriods.length }} {{ displayPeriods.length === 1 ? 'period' : 'periods' }}
              </p>
            </div>
          </div>

          <div class="timetable-header-actions">
            <button
              class="small-add-btn secondary-add-btn"
              @click="openAddDay"
            >
              <i class="fas fa-plus"></i>
              Add Day
            </button>

            <button
              class="small-add-btn"
              @click="openAddPeriod"
            >
              <i class="fas fa-plus"></i>
              Add Time
            </button>
          </div>
        </div>

        <div class="table-responsive timetable-scroll-wrap">
          <table class="premium-table timetable-table">
            <thead>
              <tr>
                <th class="corner-header">
                  <span>Day / Time</span>
                </th>
                <th
                  v-for="period in displayPeriods"
                  :key="period.period || period.time"
                  class="period-header"
                >
                  <div class="period-content">
                    <div class="period-meta">
                      <span v-if="period.period" class="period-label">Period {{ period.period }}</span>
                      <span class="period-time-pill">
                        <i class="far fa-clock"></i>
                        {{ period.time }}
                      </span>
                    </div>

                    <div v-if="!period.isDerived" class="period-actions">
                      <button
                        class="edit-icon-btn"
                        @click="openEditPeriod(period)"
                        title="Edit Time"
                      >
                        <i class="fas fa-pen"></i>
                      </button>

                      <button
                        class="delete-icon-btn"
                        @click.stop="deletePeriod(period)"
                        title="Delete Time"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="day in displayWeekDays" :key="day">
                <td class="day-cell">
                  <div class="day-header">
                    <div class="day-name-wrap">
                      <span class="day-indicator"></span>
                      <strong>{{ day }}</strong>
                    </div>

                    <div v-if="isConfiguredDay(day)" class="day-actions">
                      <button
                        class="edit-icon-btn"
                        @click="openEditDay(day)"
                        title="Edit Day"
                      >
                        <i class="fas fa-pen"></i>
                      </button>

                      <button
                        class="delete-icon-btn"
                        @click.stop="deleteDay(day)"
                        title="Delete Day"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </td>

                <td v-for="period in displayPeriods" :key="period.period || period.time" class="subject-cell">
                  <div
                    v-if="getSubjectForClass(day, period)"
                    class="slot-card slot-assigned"
                  >
                    <div class="slot-card-body">
                      <div class="slot-subject-name">
                        {{ getSubjectForClass(day, period) }}
                      </div>
                      <div
                        v-if="getTeacherForClass(day, period)"
                        class="slot-teacher-chip"
                      >
                        <i class="fas fa-user-tie"></i>
                        <span>{{ getTeacherForClass(day, period) }}</span>
                      </div>
                    </div>

                    <div class="cell-actions">
                      <button
                        @click="openEditSubject(day, period.period)"
                        class="cell-icon"
                        title="Edit Slot"
                      >
                        <i class="fas fa-pen"></i>
                      </button>
                      <button
                        @click="deleteSubject(day, period.period)"
                        class="cell-icon delete-icon"
                        title="Clear Slot"
                      >
                        <i class="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </div>

                  <button
                    v-else
                    type="button"
                    class="slot-card slot-empty"
                    @click="openEditSubject(day, period.period)"
                    title="Assign subject"
                  >
                    <span class="slot-empty-dash">—</span>
                    <span class="slot-empty-hint">
                      <i class="fas fa-plus"></i> Assign
                    </span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Exam Schedule Card -->
      <div v-if="activeTab === 'exam'" class="content-card">
        <div class="card-header">
          <i class="fas fa-calendar-alt"></i>
          <h3>Exam Schedule</h3>


        </div>
        <div class="table-responsive">

  <table class="premium-table exam-table-view">

    <thead>
      <tr>

        <th>Subject</th>
        <th>Date</th>
        <th>Time</th>
        <th>Hall</th>
        <th>Teacher</th>
        <th>Remark</th>
        <!-- <th>Action</th> -->
      </tr>
    </thead>

    <tbody>

  <template
    v-for="(group, examTitle) in groupedExams"
    :key="examTitle"
  >

    <!-- Exam Title Header -->
    <tr class="exam-group-row" width="100%">
      <td colspan="7" style="display: flex;justify-content: space-between;">
        <div class="exam-group-title">
          📋 {{ examTitle }}

        </div>
        <div>
          <button
          @click="
  editExam(
    group[0],
    selectedGrade,
    selectedSection
  )
"
          class="icon-btn edit-btn"
        >
          <i class="fas fa-edit"></i>
        </button>

        <button
          @click="deleteExam(group[0])"
          class="icon-btn delete-btn"
        >
          <i class="fas fa-trash"></i>
        </button>

        </div>

      </td>
    </tr>

    <!-- Subjects -->
    <tr
      v-for="exam in group"
      :key="exam.id"
    >
      <td>{{ exam.subject }}</td>
      <td>{{ exam.date }}</td>
      <td>{{ exam.time }}</td>
      <td>{{ exam.hall }}</td>

      <td>
        {{ exam.teacher_names?.join(', ') }}
      </td>

      <td>{{ exam.remarks }}</td>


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
        <i class="fas fa-calendar-check"></i>
        <h2>Timetable Center</h2>
        <p>Select Grade & Section to view timetable</p>
      </div>
      <div class="schedule-preview-grid">
        <div class="preview-card"><div class="preview-icon"><i class="fas fa-table"></i></div><h3>Weekly Preview</h3><div class="sample-table-mini"><div class="sample-row"><span>Time</span><span>Mon</span><span>Tue</span></div><div class="sample-row"><span>8-9</span><span>Math</span><span>Eng</span></div></div><p class="preview-note">Select class to see full schedule</p></div>
        <div class="preview-card"><div class="preview-icon"><i class="fas fa-file-alt"></i></div><h3>Exam Preview</h3><div class="exam-sample"><div class="exam-sample-item"><span class="exam-subj">Math</span><span>10 Jun</span></div></div><p class="preview-note">Manage exams per grade</p></div>
        <div class="preview-card"><div class="preview-icon"><i class="fas fa-lightbulb"></i></div><h3>Tips</h3><ul class="tips-list"><li><i class="fas fa-check-circle"></i> Select Grade & Section</li><li><i class="fas fa-check-circle"></i> Use "Copy" to clone timetable</li><li><i class="fas fa-check-circle"></i> "Bulk Day" fills all periods</li></ul></div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Copy Timetable Modal -->
<div
  v-if="showCopyModal"
  class="modal-overlay"
>
  <div class="modal-container">
    <div class="modal-header-row">
      <h3>Copy Timetable</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <div class="modal-form">
      <label>Source Grade</label>

      <select
        v-model="copySource.grade"
        class="premium-select"
      >
        <option value="">Select Grade</option>

        <option
          v-for="grade in gradesList"
          :key="grade.id"
          :value="grade.grade_value"
        >
          {{ grade.grade_name }}
        </option>
      </select>

      <label>Source Section</label>

      <select
        v-model="copySource.section"
        class="premium-select"
      >
        <option value="">Select Section</option>

        <option
          v-for="section in sectionsList"
          :key="section.id"
          :value="section.section_value"
        >
          {{ section.section_name }}
        </option>
      </select>
    </div>

    <div class="modal-actions">
      <button
        @click="copyFromClass"
        class="save-btn"
      >
        Copy
      </button>

      <button
        @click="closeModals"
        class="cancel-btn"
      >
        Cancel
      </button>
    </div>
  </div>
</div>

<!-- Bulk Day Modal -->
<div
  v-if="showDayBulkModal"
  class="modal-overlay"
>
  <div class="modal-container">
    <div class="modal-header-row">
      <h3>Bulk Edit Day</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <div class="modal-form">
      <label>Day</label>

      <select
        v-model="bulkDay"
        class="premium-select"
      >
        <option
          v-for="day in displayWeekDays"
          :key="day"
          :value="day"
        >
          {{ day }}
        </option>
      </select>

      <label>Subjects (comma separated)</label>

      <input
        v-model="bulkSubjects"
        @input="generateSubjectRows"
        type="text"
        placeholder="Math, English, Science, Tamil, Social, Computer, Games"
      />

      <div
  v-if="bulkSubjectTeachers.length"
  class="subject-teacher-list"
>

  <div
    v-for="(row,index) in bulkSubjectTeachers"
    :key="index"
    class="subject-teacher-row"
  >

    <div class="subject-name">
      {{ row.subject }}
    </div>

    <select v-model="editSubjectData.teacher_id">
  <option value="">
    Select Teacher

  </option>

  <option
    v-for="teacher in teachersList"
    :key="teacher.id"
    :value="teacher.id"
>
    {{ teacher.name }}
    ({{ getTeacherFreePeriods(teacher.id, bulkDay) }} Free)
</option>
</select>

  </div>

</div>
    </div>

    <div class="modal-actions">
      <button
        @click="applyDayBulk"
        class="save-btn"
      >
        Apply
      </button>

      <button
        @click="closeModals"
        class="cancel-btn"
      >
        Cancel
      </button>
    </div>
  </div>
</div>

    <div
  v-if="showSubjectModal"
  class="modal-overlay"
>
  <div class="modal-container">

    <div class="modal-header-row">
      <h3>Edit Subject</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <label>Subject</label>

    <input
      v-model="editSubjectData.newSubject"
      placeholder="Subject name" required
    />

    <label style="margin-top:15px">
      Teacher
    </label>

    <select
      v-model="editSubjectData.teacher_id"
    >
      <option value="">
        Select Teacher
      </option>

      <option
    v-for="teacher in teachersList"
    :key="teacher.id"
    :value="teacher.id"
>
    {{ teacher.name }}
    ({{ getTeacherFreePeriods(teacher.id, editSubjectData.day) }} Free)
</option>
    </select>

    <div class="modal-actions">

      <button
        @click="saveSubjectEdit"
        class="save-btn"
      >
        Save
      </button>

      <button
        @click="closeModals"
        class="cancel-btn"
      >
        Cancel
      </button>

    </div>

  </div>
</div>

    <div v-if="showPeriodModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Edit Period</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <label>Period Time</label>
          <input v-model="editPeriodForm.time" placeholder="e.g., 8:00 - 9:00" />
        </div>
        <div class="modal-actions">
          <button @click="savePeriodEdit" class="save-btn">Save</button>
          <button @click="closeModals" class="cancel-btn">Cancel</button>
        </div>
      </div>
    </div>

    <div v-if="showDayModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Rename Day</h3>
          <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
        </div>
        <div class="modal-form">
          <label>Day Name</label>
          <input v-model="editDayForm.newName" placeholder="Day name" />
        </div>
        <div class="modal-actions">
          <button @click="saveDayEdit" class="save-btn">Save</button>
          <button @click="closeModals" class="cancel-btn">Cancel</button>
        </div>
      </div>
    </div>

    <div
  v-if="showExamModal"
  class="modal-overlay"
>
  <div
    class="modal-container exam-schedule-modal"
    style="max-width:1300px;"
  >

    <div class="modal-header-row">
      <h3>{{ examModalTitle }} Exam Schedule</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <!-- STEP 1 -->

    <div v-if="examStep === 1">

      <div class="exam-header-grid">

        <div>
          <label>Exam Title</label>

          <select
  v-model="examForm.exam_title"
  class="premium-select"
>
  <option value="">Select Exam</option>

  <option value="Unit Test 1">Unit Test 1</option>
  <option value="Unit Test 2">Unit Test 2</option>
  <option value="Quarterly Exam">Quarterly Exam</option>
  <option value="Mid-Term Exam">Mid-Term Exam</option>
  <option value="Half Yearly Exam">Half Yearly Exam</option>
  <option value="Annual Exam">Annual Exam</option>
</select>
        </div>

        <div>
          <label>Academic Year</label>

          <input
            v-model="examForm.academic_year"
            readonly
          />
        </div>

      </div>

      <label class="group-title">
        Select Grades & Sections
      </label>

<div class="grade-section-tree">
  <div v-for="grade in gradesList" :key="grade.id" class="grade-card">
    <!-- Grade -->
    <label class="grade-label">
      <input type="checkbox" :value="grade.id" v-model="examForm.grade_ids"/>

      <strong>
        {{ grade.grade_name }}
      </strong>

    </label>

    <!-- Sections -->

    <div
      v-if="examForm.grade_ids.map(String).includes(String(grade.id))"
      class="section-group"
    >

      <label
        v-for="section in getSectionsByGrade(
          grade.id
        )"
        :key="section.id"
        class="section-label"
      >

        <input
        type="checkbox"
        :value="`${grade.id}_${section.id}`"
        v-model="examForm.sections"
      />

        {{ section.section_name }}

      </label>

    </div>

  </div>

</div>

      <div class="modal-actions">

        <button
          class="save-btn"
          @click="goToExamStep2"
        >
          Next →
        </button>

      </div>

    </div>

    <!-- STEP 2 -->

    <div v-if="examStep === 2">

  <div
    v-for="(grade, gradeIndex) in examForm.gradeData"
    :key="grade.grade_id"
    class="grade-block"
  >


<div
  class="grade-header"
  style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:20px;
  "
>
  <h2 class="grade-title">
    {{ grade.grade_name }}
  </h2>

  <button
    type="button"
    class="save-btn"
    @click="applyGradeToAllSections(gradeIndex)"
  >
    Apply First Section To All Sections
  </button>
</div>


<div
  v-for="(section, sectionIndex) in grade.sections"
  :key="section.section_id"
  class="section-block"
  style="
    margin-bottom:30px;
    padding:15px;
    border:1px solid #e5e7eb;
    border-radius:10px;
  "
>

  <div
    style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      margin-bottom:10px;
    "
  >

    <div
  style="
    display:flex;
    justify-content:space-between;
    align-items:center;
  "
>
  <h3>{{ section.section_name }}</h3>


</div>

    <button
      type="button"
      class="save-btn"
      @click="addSubject(gradeIndex, sectionIndex)"
    >
      + Add Subject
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
        <th>Remarks</th>
        <th></th>
      </tr>

    </thead>

    <tbody>

      <tr
        v-for="(subject, subjectIndex) in section.subjects"
        :key="subjectIndex"
      >

        <td>

          <input
            v-model="subject.subject"
            placeholder="Subject"
          />

        </td>

        <td>

          <input
            type="date"
            v-model="subject.date"
          />

        </td>

        <td>

          <input
            v-model="subject.time"
            placeholder="09:00 - 12:00"
          />

        </td>

        <td>

          <input
            v-model="subject.hall"
            placeholder="Hall A"
          />

        </td>

        <td>

  <!-- Teacher Dropdown -->

  <select
    v-model="selectedTeacher"
    @change="addTeacher(subject, selectedTeacher)"
  >
    <option value="">
      Select Teacher
    </option>

    <option
      v-for="teacher in teachersList"
      :key="teacher.id"
      :value="teacher.id"
    >
      {{ teacher.name }}
    </option>
  </select>

  <!-- Selected Teachers -->

  <div class="selected-teachers">

    <div
      v-for="teacherId in subject.teacher_ids"
      :key="teacherId"
      class="teacher-chip"
    >
      {{ getTeacherName(teacherId) }}

      <button
        type="button"
        class="remove-chip"
        @click="removeTeacher(subject, teacherId)"
      >
        ×
      </button>
    </div>

  </div>

</td>

        <td>

          <input
            v-model="subject.remarks"
            placeholder="Remarks"
          />

        </td>

        <td>

          <button
            type="button"
            class="remove-chip"
            @click="
              section.subjects.splice(
                subjectIndex,
                1
              )
            "
          >
            ×
          </button>

        </td>

      </tr>

    </tbody>

  </table>

</div>

  </div>

  <div class="modal-actions">

<button
  class="cancel-btn"
  @click="examStep = 1"
>
  ← Back
</button>

<button
  class="save-btn"
  @click="saveExam"
>
  Save Exam Schedule
</button>

  </div>

</div>


  </div>
</div>
  </div>



  <!-- ADD DAY MODAL -->

<div
  v-if="showAddDayModal"
  class="modal-overlay"
>
  <div class="modal-container">

    <div class="modal-header-row">
      <h3>Add Day</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <label>Day Name</label>

    <input
      v-model="addDayForm.day_name"
      placeholder="Example: Monday"
    />

    <div class="modal-actions">

      <button
        @click="saveNewDay"
        class="save-btn"
      >
        Add Day
      </button>

      <button
        @click="closeModals"
        class="cancel-btn"
      >
        Cancel
      </button>

    </div>

  </div>
</div>

<!-- ADD PERIOD / TIME MODAL -->

<div
  v-if="showAddPeriodModal"
  class="modal-overlay"
>
  <div class="modal-container">

    <div class="modal-header-row">
      <h3>Add Time</h3>
      <button type="button" class="modal-close" @click="closeModals" aria-label="Close">&times;</button>
    </div>

    <label>Period Time</label>

    <input
      v-model="addPeriodForm.time"
      placeholder="Example: 09:00 - 09:45"
    />

    <div class="modal-actions">

      <button
        @click="saveNewPeriod"
        class="save-btn"
      >
        Add Time
      </button>

      <button
        @click="closeModals"
        class="cancel-btn"
      >
        Cancel
      </button>

    </div>

  </div>
</div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
// Grades & Sections from localStorage
import BASE_API from '@/config/api'
import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'

const setupLoaded = ref(false)
const gradesList = ref([])
const sectionsList = ref([])
const teachersList = ref([])

const loadTeachers = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/teachers/list.php`
)

    console.log("TEACHERS API:", res.data)

    if (Array.isArray(res.data)) {
      teachersList.value = res.data
    }
    else if (res.data.data) {
      teachersList.value = res.data.data
    }

  } catch (err) {
    console.error(err)
  }
}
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
const loadSections = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/sections/list.php`
)

    console.log("SECTIONS API:", res.data)

    sectionsList.value = res.data

  } catch (err) {
    console.error(err)
  }
}
const filteredSectionsList = computed(() => {

  if (!selectedGrade.value) return []

  const activeGrade = gradesList.value.find(
    g => String(g.id) === String(selectedGrade.value)
)

  if (!activeGrade) return []

  let allowedIds = []

  if (Array.isArray(activeGrade.section_ids)) {

    allowedIds = activeGrade.section_ids.map(item => {

      if (item && typeof item === 'object') {
        return String(item.section_id)
      }

      return String(item)
    })
  }

  console.log('Grade:', activeGrade)
  console.log('Allowed IDs:', allowedIds)
  console.log('Sections:', sectionsList.value)

  return sectionsList.value.filter(section =>
    allowedIds.includes(String(section.id))
  )
})

onMounted(async () => {
  await loadActiveAcademicYear()
await loadSchoolSettings()
  await loadGrades()
  await loadSections()
  setupLoaded.value = true
  await loadTeachers()
  await loadPeriods()
  await loadDays()

  // Auto Select First Grade
  if (gradesList.value.length > 0) {

    selectedGrade.value =
    gradesList.value[0].id

    // Wait for computed sections
    setTimeout(() => {

      if (
        filteredSectionsList.value.length > 0
      ) {

        selectedSection.value =
          filteredSectionsList.value[0].id

      }

    }, 100)

  }

})
window.addEventListener('storage', (e) => {
  if (e.key === 'school_grades' && e.newValue) gradesList.value = JSON.parse(e.newValue)
  if (e.key === 'school_sections' && e.newValue) sectionsList.value = JSON.parse(e.newValue)
})

// Timetable Structure
const periods = ref([])
const weekDays = ref([])


const loadPeriods = async () => {

  const res = await axios.get(
  `${BASE_API}/timetable/periods.php`
)

  console.log("PERIODS API:", res.data)

  periods.value = res.data
}

const loadDays = async () => {

  const res = await axios.get(
  `${BASE_API}/timetable/days.php`
)

  console.log("DAYS API:", res.data)

  weekDays.value = res.data
}

const selectedGrade = ref('')
const selectedSection = ref('')

const timetableData = ref([])
const examData = ref([])
watch(
  [selectedGrade, selectedSection],
  async () => {

    if (!selectedGrade.value || !selectedSection.value)
      return

    const res = await axios.get(
  `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

    console.log("TIMETABLE RESPONSE:", res.data)

    if (Array.isArray(res.data)) {
      timetableData.value = res.data
    }
    else if (
      res.data.data &&
      Array.isArray(res.data.data)
    ) {
      timetableData.value = res.data.data
    }
    else {
      timetableData.value = []
    }

    console.log("TIMETABLE DATA", timetableData.value)
  }
)
watch(
  [selectedGrade, selectedSection],
  async () => {

    if (!selectedGrade.value || !selectedSection.value)
      return

    try {

      const res = await axios.get(
  `${BASE_API}/exams/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

      console.log("EXAM API RESPONSE", res.data)

      if (Array.isArray(res.data)) {
        examData.value = res.data
      }
      else if (
        res.data.success &&
        Array.isArray(res.data.data)
      ) {
        examData.value = res.data.data
      }
      else {
        examData.value = []
      }

    } catch (err) {

      console.error(err)

      examData.value = []
    }
  }
)
// State
const activeTab = ref('timetable')
const showSubjectModal = ref(false)
const showPeriodModal = ref(false)
const showDayModal = ref(false)
const showExamModal = ref(false)
const showCopyModal = ref(false)
const showDayBulkModal = ref(false)
const showAddDayModal = ref(false)
const showAddPeriodModal = ref(false)

const addDayForm = ref({
  day_name: ''
})

const addPeriodForm = ref({
  time: ''
})

const editSubjectData = ref({
  day: '',
  period: null,
  newSubject: '',
  teacher_id: ''
})
const editPeriodForm = ref({
  periodIdx: null,
  time: ''
})
const editDayForm = ref({
  oldName: '',
  newName: ''
})

const openAddDay = () => {

  addDayForm.value = {
    day_name: ''
  }

  showAddDayModal.value = true
}


const openAddPeriod = () => {

  addPeriodForm.value = {
    time: ''
  }

  showAddPeriodModal.value = true
}
const saveNewDay = async () => {

  const dayName = addDayForm.value.day_name.trim()

  if (!dayName) {
    alert('Please enter day name')
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/timetable/add_day.php`,
      {
        day_name: dayName
      }
    )

    console.log('ADD DAY:', res.data)

    if (!res.data.success) {
      alert(res.data.message)
      return
    }

    await loadDays()

    alert('Day added successfully')

    closeModals()

  } catch (error) {

    console.error(error)

    alert('Failed to add day')
  }
}
const deleteDay = async (day) => {

  const confirmed = confirm(
    `Are you sure you want to delete "${day}"?\n\n` +
    `All timetable entries for this day will also be deleted.`
  )

  if (!confirmed) return

  try {

    const res = await axios.post(
      `${BASE_API}/timetable/delete_day.php`,
      {
        day_name: day
      }
    )

    console.log("DELETE DAY:", res.data)

    if (!res.data.success) {
      alert(res.data.message || "Failed to delete day")
      return
    }

    // Reload days
    await loadDays()

    // Reload timetable
    if (selectedGrade.value && selectedSection.value) {

      const reload = await axios.get(
        `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
      )

      timetableData.value = Array.isArray(reload.data)
        ? reload.data
        : reload.data.data || []
    }

    alert("Day deleted successfully")

  } catch (error) {

    console.error("DELETE DAY ERROR:", error)

    alert("Failed to delete day")
  }
}

const deletePeriod = async (period) => {

  const periodNo = Number(period.period)

  const confirmed = confirm(
    `Are you sure you want to delete "${period.time}"?\n\n` +
    `All timetable entries for Period ${periodNo} will also be deleted.`
  )

  if (!confirmed) return

  try {

    const res = await axios.post(
      `${BASE_API}/timetable/delete_period.php`,
      {
        period_no: periodNo
      }
    )

    console.log("DELETE PERIOD:", res.data)

    if (!res.data.success) {
      alert(res.data.message || "Failed to delete period")
      return
    }

    // Reload periods
    await loadPeriods()

    // Reload timetable
    if (selectedGrade.value && selectedSection.value) {

      const reload = await axios.get(
        `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
      )

      timetableData.value = Array.isArray(reload.data)
        ? reload.data
        : reload.data.data || []
    }

    alert("Period deleted successfully")

  } catch (error) {

    console.error("DELETE PERIOD ERROR:", error)

    alert("Failed to delete period")
  }
}
const saveNewPeriod = async () => {

  const time = addPeriodForm.value.time.trim()

  if (!time) {
    alert('Please enter period time')
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/timetable/add_period.php`,
      {
        time: time
      }
    )

    console.log('ADD PERIOD:', res.data)

    if (!res.data.success) {
      alert(res.data.message)
      return
    }

    await loadPeriods()

    alert('Time added successfully')

    closeModals()

  } catch (error) {

    console.error(error)

    alert('Failed to add time')
  }
}
// const currentYear = new Date().getFullYear()

const examForm = ref({
  exam_title: '',
  academic_year: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,

  subjects: [
    {
      grade_id: '',
      section_id: '',
      subject: '',
      date: '',
      time: '',
      hall: '',
      teacher_ids: [],
      remarks: ''
    }
  ]
})
const copySource = ref({
  grade: '',
  section: ''
})

const bulkDay = ref('Monday')
const bulkSubjects = ref('')

const editingExamId = ref(null)

const examModalTitle = computed(() =>
  editingExamId.value === null
    ? 'Add'
    : 'Edit'
)

const WEEKDAY_ORDER = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
]

const isConfiguredDay = (day) => {
  const normalized = String(day || '').trim().toLowerCase()
  return (Array.isArray(weekDays.value) ? weekDays.value : []).some(
    d => String(d || '').trim().toLowerCase() === normalized
  )
}

const displayWeekDays = computed(() => {
  const configured = Array.isArray(weekDays.value) ? [...weekDays.value] : []
  const seen = new Set(configured.map(d => String(d || '').trim().toLowerCase()))

  const extra = []
  if (Array.isArray(timetableData.value)) {
    for (const row of timetableData.value) {
      const rawDay = String(row?.day_name || '').trim()
      if (!rawDay || !row?.subject_name) continue
      const key = rawDay.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        extra.push(rawDay)
      }
    }
  }

  extra.sort((a, b) => {
    const idxA = WEEKDAY_ORDER.indexOf(a.toLowerCase())
    const idxB = WEEKDAY_ORDER.indexOf(b.toLowerCase())
    const orderA = idxA === -1 ? 99 : idxA
    const orderB = idxB === -1 ? 99 : idxB
    return orderA - orderB
  })

  return [...configured, ...extra]
})

const displayPeriods = computed(() => {
  const configured = Array.isArray(periods.value)
    ? periods.value.map(p => ({ ...p, isDerived: false }))
    : []
  const seen = new Set(
    configured
      .map(p => Number(p.period))
      .filter(n => Number.isFinite(n) && n > 0)
  )

  const extra = []
  if (Array.isArray(timetableData.value)) {
    for (const row of timetableData.value) {
      const pNo = Number(row?.period_no)
      if (!Number.isFinite(pNo) || pNo <= 0 || !row?.subject_name) continue
      if (!seen.has(pNo)) {
        seen.add(pNo)
        extra.push({
          period: pNo,
          time: row.period_time || row.time || `Period ${pNo}`,
          isDerived: true
        })
      }
    }
  }

  return [...configured, ...extra].sort(
    (a, b) => Number(a.period || 0) - Number(b.period || 0)
  )
})

const getSlotItem = (day, period) => {
  if (!Array.isArray(timetableData.value)) {
    return null
  }

  const normalizedDay = String(day || '').trim().toLowerCase()
  const periodNo = Number(period?.period ?? period)
  const matches = timetableData.value.filter(
    row =>
      String(row.day_name || '').trim().toLowerCase() === normalizedDay &&
      Number(row.period_no) === periodNo
  )

  if (!matches.length) {
    return null
  }

  const activeMatches = activeAcademicYearId.value
    ? matches.filter(
        row => String(row.academic_year_id) === String(activeAcademicYearId.value)
      )
    : []
  const pool = activeMatches.length ? activeMatches : matches

  const sorted = [...pool].sort((a, b) => {
    const aTime = a.created_at ? Date.parse(a.created_at) || 0 : 0
    const bTime = b.created_at ? Date.parse(b.created_at) || 0 : 0
    if (bTime !== aTime) {
      return bTime - aTime
    }

    const aHasTeacher = a.teacher_name || (a.teacher_id && String(a.teacher_id) !== '0') ? 1 : 0
    const bHasTeacher = b.teacher_name || (b.teacher_id && String(b.teacher_id) !== '0') ? 1 : 0
    return bHasTeacher - aHasTeacher
  })

  return sorted[0]
}

const getSubjectForClass = (day, period) => {
  return getSlotItem(day, period)?.subject_name || ''
}
const getTeacherFreePeriods = (teacherId, day) => {
  const totalPeriods = displayPeriods.value.length

  const occupied = displayPeriods.value.filter(period => {
    const item = getSlotItem(day, period)
    return item && String(item.teacher_id) === String(teacherId)
  }).length

  return totalPeriods - occupied
}
const getTeacherForClass = (day, period) => {
  const item = getSlotItem(day, period)
  if (!item) return ''
  if (item.teacher_name) return item.teacher_name
  if (item.teacher_id && String(item.teacher_id) !== '0') {
    const teacher = teachersList.value.find(
      t => String(t.id) === String(item.teacher_id)
    )
    return teacher?.name || ''
  }
  return ''
}

const clearSelection = () => {
  selectedGrade.value = ''
  selectedSection.value = ''
  activeTab.value = 'timetable'
}



const copyFromClass = () => {
  alert('Copy Timetable API not implemented yet')
  closeModals()
}

const resetTimetable = () => {
  alert('Reset Timetable API not implemented yet')
}

const openDayBulkModal = () => {
  console.log('OPEN BULK MODAL')
  bulkDay.value = weekDays.value[0]
  bulkSubjects.value = ''
  showDayBulkModal.value = true
}

const applyDayBulk = async () => {
  try {

    const subjects = bulkSubjects.value
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)

    if (subjects.length === 0) {
      alert('Please enter subjects')
      return
    }

    const response = await axios.post(
  `${BASE_API}/timetable/bulk_day.php`,
  {
    grade: selectedGrade.value,
    section: selectedSection.value,
    academic_year_id: activeAcademicYearId.value,
    day: bulkDay.value,
    subjects: bulkSubjectTeachers.value
  }
)
    console.log(response.data)

    if (!response.data?.success) {
      alert(response.data?.message || 'Failed to update day')
      return
    }

    const res = await axios.get(
  `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

    timetableData.value = Array.isArray(res.data)
      ? res.data
      : res.data.data || []

    alert('Day updated successfully')

    closeModals()

  } catch (err) {

    console.error(err)

    alert('Failed to update day')
  }
}

const openEditSubject = (day, period) => {

  const item = getSlotItem(day, period)

  editSubjectData.value = {
    day,
    period,
    newSubject: item?.subject_name || '',
    teacher_id: item?.teacher_id && String(item.teacher_id) !== '0' ? item.teacher_id : ''
  }

  showSubjectModal.value = true
}
const selectedSectionData = computed(() => {
  return sectionsList.value.find(
    s => String(s.id) === String(selectedSection.value)
  )
})
const saveSubjectEdit = async () => {
  // Subject validation
  if (!editSubjectData.value.newSubject.trim()) {
    alert("Please enter the subject name");
    return;
  }

  // Teacher validation
  if (!editSubjectData.value.teacher_id) {
    alert("Please select a teacher");
    return;
  }

  try {

    const response = await axios.post(
  `${BASE_API}/timetable/update_subject.php`,
  {
    grade: selectedGrade.value,
    section: selectedSection.value,
    academic_year_id: activeAcademicYearId.value,
    day: editSubjectData.value.day,
    period: Number(editSubjectData.value.period),
    subject: editSubjectData.value.newSubject,
    teacher_id: editSubjectData.value.teacher_id
  }
)

    console.log(response.data)

    if (!response.data.success) {

      alert(response.data.message)

      return
    }

    const res = await axios.get(
  `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

    timetableData.value = Array.isArray(res.data)
      ? res.data
      : res.data.data || []

    alert('Subject Updated Successfully')

    closeModals()

  } catch (err) {

    console.error(err)

    alert('Failed To Update Subject')
  }
}

const deleteSubject = async (day, period) => {
  try {
    const res = await axios.post(
    `${BASE_API}/timetable/delete_subject.php`,
    {
      grade: selectedGrade.value,
      section: selectedSection.value,
      day,
      period: Number(period)
    }
  )

    if (res.data.success) {

  const reload = await axios.get(
  `${BASE_API}/timetable/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

  timetableData.value = Array.isArray(reload.data)
    ? reload.data
    : reload.data.data || []

  alert('Deleted successfully')
} else {
      alert(res.data.message)
    }
  } catch (err) {
    console.error(err)
    alert('Delete failed')
  }
}

const openEditPeriod = (period) => {
  editPeriodForm.value = {
    periodIdx: period.period,
    time: period.time
  }

  showPeriodModal.value = true
}

const savePeriodEdit = async () => {

  try {

    const res = await axios.post(
  `${BASE_API}/timetable/update_period.php`,
  {
    period: editPeriodForm.value.periodIdx,
    time: editPeriodForm.value.time
  }
)

    console.log(res.data)

    if (res.data.success) {

      await loadPeriods()

      alert('Period Updated Successfully')

      closeModals()

    } else {

      alert(res.data.message || 'Update Failed')
    }

  } catch (err) {

    console.error(err)

    alert('Failed To Update Period')
  }
}

const openEditDay = (day) => {
  editDayForm.value = {
    oldName: day,
    newName: day
  }

  showDayModal.value = true
}

const saveDayEdit = async () => {

  if (!String(editDayForm.value.newName || '').trim()) {
    alert('Please enter day name')
    return
  }

  try {

    const res = await axios.post(
  `${BASE_API}/timetable/update_day.php`,
  {
    old_day: editDayForm.value.oldName,
    new_day: String(editDayForm.value.newName).trim()
  }
)

    if(res.data.success){

      await loadDays()

      alert('Day Updated')

      closeModals()

    } else {
      alert(res.data?.message || 'Failed to update day')
    }

  } catch(err){

    console.error(err)

    alert('Failed to update day')
  }
}

const examStep = ref(1)
// const openAddExamModal = () => {

//   examStep.value = 1

//   editingExamId.value = null

//   examForm.value = {
//     exam_title: '',
//     academic_year: `${currentYear}-${currentYear + 1}`,
//     grade_ids: [],
//     sections: [],
//     rows: []
//   }

//   showExamModal.value = true
// }

const goToExamStep2 = () => {

  if (!examForm.value.grade_ids.length) {
    alert("Select at least one grade")
    return
  }

  if (!examForm.value.sections.length) {
    alert("Select at least one section")
    return
  }

  examForm.value = {
  ...examForm.value,
  gradeData: []
}

  examForm.value.grade_ids.forEach(gradeId => {

    const grade = gradesList.value.find(
      g => String(g.id) === String(gradeId)
    )

    if (!grade) return

    const gradeObj = {
  grade_id: grade.grade_value,
  grade_name: grade.grade_name,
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
          subjects: [
            {
              subject: 'Tamil',
              date: '',
              time: '',
              hall: '',
              teacher_ids: [],
              remarks: ''
            },

            {
              subject: 'English',
              date: '',
              time: '',
              hall: '',
              teacher_ids: [],
              remarks: ''
            },
            {
              subject: 'Maths',
              date: '',
              time: '',
              hall: '',
              teacher_ids: [],
              remarks: ''
            },
            {
              subject: 'Science',
              date: '',
              time: '',
              hall: '',
              teacher_ids: [],
              remarks: ''
            },
            {
              subject: 'Social',
              date: '',
              time: '',
              hall: '',
              teacher_ids: [],
              remarks: ''
            }

          ]
        })

      }

    })

    if (gradeObj.sections.length) {
      examForm.value.gradeData.push(gradeObj)
    }

  })

  console.log(
    "Generated Exam Structure:",
    examForm.value.gradeData
  )

  examStep.value = 2
}

const addSubject = (gradeIndex, sectionIndex) => {

  examForm.value.gradeData[
    gradeIndex
  ].sections[
    sectionIndex
  ].subjects.push({
    subject: '',
    date: '',
    time: '',
    hall: '',
    teacher_ids: [],
    remarks: ''
  })

}
const saveExam = async () => {
  try {
    console.log("Selected Sections:", examForm.value.sections)

    const apiUrl =
  editingExamId.value === null
    ? `${BASE_API}/exams/create.php`
    : `${BASE_API}/exams/update.php`

const payload = {
  exam_id: editingExamId.value,
  exam_title: examForm.value.exam_title,
  academic_year: examForm.value.academic_year,
  gradeData: examForm.value.gradeData
}

const res = await axios.post(apiUrl, payload)

    if (res.data.success) {

      const reload = await axios.get(
  `${BASE_API}/exams/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
)

      examData.value = reload.data.data || []

      alert('Exam saved successfully')

      closeModals()

    } else {

      alert(res.data.message)
    }

  } catch (err) {

    console.error(err)

    alert('Failed to save exam')
  }
}

const closeModals = () => {
  showSubjectModal.value = false
  showPeriodModal.value = false
  showDayModal.value = false
  showExamModal.value = false
  showCopyModal.value = false
  showDayBulkModal.value = false
    // NEW
  showAddDayModal.value = false
  showAddPeriodModal.value = false
}

const getSectionsByGrade = (gradeId) => {

  const grade = gradesList.value.find(
    g => String(g.id) === String(gradeId)
  )

  if (!grade) return []

  let sectionIds = []

  try {

    let sectionData = grade.section_ids

    if (typeof sectionData === 'string') {
      sectionData = JSON.parse(sectionData)
    }

    if (Array.isArray(sectionData)) {

      sectionIds = sectionData.map(item => {

        if (item && typeof item === 'object') {
          return String(item.section_id)
        }

        return String(item)
      })
    }

  } catch (err) {

    console.error(
      'Section parse error',
      err
    )
  }

  console.log('SECTION IDS:', sectionIds)

  return sectionsList.value.filter(section =>
    sectionIds.includes(String(section.id))
  )
}

const applyGradeToAllSections = (gradeIndex) => {

  const grade =
    examForm.value.gradeData[gradeIndex]

  if (!grade.sections.length) return

  const firstSection =
    JSON.parse(
      JSON.stringify(
        grade.sections[0].subjects
      )
    )

  grade.sections.forEach(
    (section,index) => {

      if(index === 0) return

      section.subjects =
        JSON.parse(
          JSON.stringify(firstSection)
        )
    }
  )

  alert(
    `${grade.grade_name} applied to all sections`
  )
}

const selectedTeacher = ref('')

const addTeacher = (subject, teacherId) => {

  if (!teacherId) return

  if (!subject.teacher_ids) {
    subject.teacher_ids = []
  }

  if (!subject.teacher_ids.map(String).includes(String(teacherId))) {
    subject.teacher_ids.push(String(teacherId))
  }

  selectedTeacher.value = ''
}

const removeTeacher = (subject, teacherId) => {

  subject.teacher_ids =
    subject.teacher_ids.filter(
      id => String(id) !== String(teacherId)
    )
}

const getTeacherName = (teacherId) => {

  const teacher = teachersList.value.find(
    t => String(t.id) === String(teacherId)
  )

  return teacher?.name || ''
}

const groupedExams = computed(() => {

  const groups = {}

  examData.value.forEach(exam => {

    const title =
      exam.exam_title || 'Exam'

    if (!groups[title]) {
      groups[title] = []
    }

    groups[title].push(exam)
  })

  return groups
})

const editExam = async (
  exam,
  gradeId,
  sectionId
) => {

  console.log("EDIT EXAM TARGET:", exam)
  console.log("GRADE:", gradeId)
  console.log("SECTION:", sectionId)

  editingExamId.value = exam.exam_id

  try {

    const res = await axios.get(
      `${BASE_API}/exams/list.php?grade=${gradeId}&section=${sectionId}`
    )

    const exams = res.data.data || []

    const sameExam = exams.filter(
      e => e.exam_title === exam.exam_title
    )

    examForm.value = {
  exam_title: exam.exam_title,
  academic_year: exam.academic_year_id,

  grade_ids: [gradeId],
  sections: [`${gradeId}_${sectionId}`],

  gradeData: [
    {
      grade_id: gradeId,
      grade_name: `Grade ${gradeId}`,
      sections: [
        {
          section_id: sectionId,
          section_name:
            sectionsList.value.find(
              s => String(s.id) === String(sectionId)
            )?.section_name || '',
          subjects: sameExam.map(row => ({
            id: row.id,
            subject: row.subject,
            date: row.date,
            time: row.time,
            hall: row.hall,
            teacher_ids: row.teacher_ids || [],
            remarks: row.remarks || ''
          }))
        }
      ]
    }
  ]
}

    examStep.value = 2
showExamModal.value = true

  } catch (err) {
    console.error(err)
  }
}
const deleteExam = async (exam) => {

  if (!confirm(`Delete ${exam.exam_title}?`)) return

  try {

    const res = await axios.post(
  `${BASE_API}/exams/delete.php`,
  {
    exam_title: exam.exam_title
  }
)

    if (res.data?.success) {
      alert(res.data.message || 'Deleted successfully')

      const reload = await axios.get(
        `${BASE_API}/exams/list.php?grade=${selectedGrade.value}&section=${selectedSection.value}`
      )

      examData.value =
        reload.data.data || []
    } else {
      alert(res.data?.message || 'Delete failed')
    }

  } catch (err) {

    console.error(err)
    alert('Delete failed')
  }
}

// const bulkSubjects = ref('')
const bulkSubjectTeachers = ref([])

const generateSubjectRows = () => {
  bulkSubjectTeachers.value =
    bulkSubjects.value
      .split(',')
      .map(subject => ({
        subject: subject.trim(),
        teacher_id: ''
      }))
      .filter(row => row.subject)
}
const schoolSettings = ref({})

const loadSchoolSettings = async () => {

  try {

    const res = await axios.get(
      `${BASE_API}/settings/get.php`
    )

    console.log("School API:", res.data)

    if (res.data.success) {
      schoolSettings.value = res.data.settings
    }

    console.log("School Settings:", schoolSettings.value)

  } catch (err) {
    console.log(err)
  }

}

const selectedGradeData = computed(() => {
  return gradesList.value.find(
    g => String(g.id) === String(selectedGrade.value)
  )
})


const escapePrintHtml = (value) => {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

const printCurrentTimetable = () => {
    const periods = displayPeriods.value || []
    const days = displayWeekDays.value || []

    const headerCells = periods
        .map(period => {
            const label = period.period ? `Period ${period.period}` : ''
            const rawTime = String(period.time || '').trim()
            const showTime = rawTime && rawTime.toLowerCase() !== label.toLowerCase()
            return `
                <th>
                    ${label ? `<div class="p-label">${escapePrintHtml(label)}</div>` : ''}
                    ${showTime ? `<div class="p-time">${escapePrintHtml(rawTime)}</div>` : ''}
                </th>
            `
        })
        .join('')

    const bodyRows = days
        .map(day => {
            const dayCells = periods
                .map(period => {
                    const subject = getSubjectForClass(day, period)
                    const teacher = getTeacherForClass(day, period)
                    if (!subject) {
                        return `<td class="empty-cell">-</td>`
                    }
                    return `
                        <td class="assigned-cell">
                            <div class="subj-name">${escapePrintHtml(subject)}</div>
                            ${teacher ? `<div class="subj-teacher">${escapePrintHtml(teacher)}</div>` : ''}
                        </td>
                    `
                })
                .join('')

            return `
                <tr>
                    <td class="day-col">${escapePrintHtml(day)}</td>
                    ${dayCells}
                </tr>
            `
        })
        .join('')

    const timetableHTML = `
        <table>
            <thead>
                <tr>
                    <th class="day-col">Day / Time</th>
                    ${headerCells}
                </tr>
            </thead>
            <tbody>
                ${bodyRows}
            </tbody>
        </table>
    `

    const seenSubjects = new Map()
    days.forEach(day => {
        periods.forEach(period => {
            const item = getSlotItem(day, period)
            if (item && item.subject_name) {
                const key = String(item.subject_name).trim().toLowerCase()
                if (!seenSubjects.has(key) || (!seenSubjects.get(key).teacher && item.teacher_name)) {
                    seenSubjects.set(key, {
                        subject: String(item.subject_name).trim(),
                        teacher: String(item.teacher_name || '').trim()
                    })
                }
            }
        })
    })

    const subjectTeacherRows = Array.from(seenSubjects.values())
        .map(row => `
            <tr>
                <td>${escapePrintHtml(row.subject)}</td>
                <td>${escapePrintHtml(row.teacher || '-')}</td>
            </tr>
        `)
        .join('')

    const printWindow = window.open('', '', 'width=1200,height=900')
    if (!printWindow) {
        alert('Please allow pop-ups to print the timetable.')
        return
    }

    printWindow.document.write(`
<!DOCTYPE html>
<html>

<head>

<title>Class Timetable</title>

<style>

body{
    font-family:Arial,sans-serif;
    margin:25px;
    color:#000;
}

.school-name{
    text-align:center;
    font-size:28px;
    font-weight:bold;
}

.school-address{
    text-align:center;
    font-size:16px;
    margin-bottom:20px;
}

.title{
    text-align:center;
    font-size:22px;
    font-weight:bold;
    margin:20px 0;
}

.info-table{
    width:100%;
    margin-bottom:20px;
    border-collapse:collapse;
}

.info-table td{
    border:none;
    padding:6px;
    font-size:15px;
    text-align:left;
}

table{
    width:100%;
    border-collapse:collapse;
    margin-top:15px;
}

table th,
table td{
    border:1px solid #000;
    padding:8px;
    text-align:center;
    vertical-align:middle;
    font-size:13px;
}

table thead th{
    background:#f1f5f9;
    font-weight:bold;
    -webkit-print-color-adjust:exact;
    print-color-adjust:exact;
}

.day-col{
    font-weight:bold;
    white-space:nowrap;
}

.p-label{
    font-weight:bold;
}

.p-time{
    font-size:11px;
    font-weight:normal;
    margin-top:2px;
}

.subj-name{
    font-weight:600;
}

.subj-teacher{
    font-size:11px;
    color:#333;
    margin-top:2px;
}

.empty-cell{
    color:#444;
}

.subject-title{
    margin-top:30px;
    text-align:center;
    font-size:18px;
    font-weight:bold;
}

</style>

</head>

<body>

<div class="school-name">
${schoolSettings.value.school_name || ''}
</div>

<div class="school-address">
${schoolSettings.value.address || ''}
</div>

<div class="title">
Weekly Class Timetable
</div>

<table class="info-table">

<tr>

<td>
<b>Grade :</b>
${selectedGradeData.value?.grade_name || ''}
</td>

<td>
<b>Section :</b>
${selectedSectionData.value?.section_name || ''}
</td>

<td>
<b>Class Teacher :</b>

</td>

</tr>

</table>

${timetableHTML}

<div class="subject-title">
Subject Teachers
</div>

<table>

<thead>

<tr>

<th>Subject</th>

<th>Teacher</th>

</tr>

</thead>

<tbody>

${subjectTeacherRows}

</tbody>

</table>

</body>

</html>

    `)

    printWindow.document.close()

    printWindow.focus()

    printWindow.print()

}
const printAllTimetables = () => {

    alert("Print All Grades Coming Soon")

}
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

/* Hero Section - Increased */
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

/* Selection Card - Increased */
.selection-card {
  background: white;
  border-radius: 20px;
  padding: 20px 24px;
  margin-bottom: 28px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  border: 1px solid #eef2ff;
}
.selection-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid #eef2ff; }
.selection-header i { font-size: 1.3rem; color: #3b82f6; }
.selection-header h3 { font-size: 1rem; font-weight: 600; color: #1e293b; }
.selection-body { display: flex; gap: 18px; flex-wrap: wrap; }
.grade-wrapper, .section-wrapper { flex: 1; min-width: 160px; }
.grade-wrapper label, .section-wrapper label { font-size: 0.7rem; font-weight: 600; color: #5b6e8c; margin-bottom: 5px; display: block; }
.premium-select {
  width: 100%;
  padding: 10px 16px;
  border-radius: 34px;
  border: 1px solid #e2e8f0;
  background: white;
  font-weight: 500;
  font-size: 0.85rem;
  cursor: pointer;
}

/* Action Bar - Increased */
.action-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
.back-button { background: #eef2ff; border: none; padding: 8px 16px; border-radius: 34px; font-size: 0.8rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; color: #1e40af; }
.bulk-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.bulk-button { background: #f1f5f9; border: none; padding: 8px 14px; border-radius: 34px; font-size: 0.8rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; color: #1e293b; }
.bulk-button.reset { color: #dc2626; }
.bulk-button.pattern { color: #10b981; }

/* Info Card - Increased */
.info-card {
  background: white;
  border-radius: 22px;
  padding: 18px 24px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  border: 1px solid #eef2ff;
}
.class-badge { display: flex; align-items: center; gap: 14px; }
.class-badge i { font-size: 1.6rem; color: #3b82f6; background: #eef2ff; padding: 10px; border-radius: 20px; }
.class-badge h2 { font-size: 1.3rem; font-weight: 700; color: #0f172a; }

/* Tabs - Increased */
.premium-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
  background: white;
  padding: 6px;
  border-radius: 44px;
  width: fit-content;
}
.tab-btn {
  background: transparent;
  border: none;
  padding: 10px 24px;
  border-radius: 34px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.tab-btn.active { background: #3b82f6; color: white; }

/* Content Cards - Increased */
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
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}
.card-header i { font-size: 14px; color: #2563eb; }
.card-header h3 { font-size: 1.05rem; font-weight: 700; color: #0f172a; margin: 0; }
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
.timetable-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.small-add-btn {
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
.small-add-btn.secondary-add-btn {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  box-shadow: none;
}
.small-add-btn.secondary-add-btn i {
  color: #1d4ed8;
}
.small-add-btn.secondary-add-btn:hover {
  background: #dbeafe;
  box-shadow: none;
}

/* Tables - Increased */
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
.subject-badge { background: #dbeafe; padding: 4px 10px; border-radius: 24px; font-size: 0.75rem; font-weight: 500; color: #1e40af; }
.action-icons { display: flex; gap: 8px; justify-content: center; }
.empty-state-cell { text-align: center; padding: 35px !important; color: #64748b; font-size: 0.8rem; }

/* Slot Cards & Cell Actions */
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
.slot-card-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  width: 100%;
  min-width: 0;
}
.slot-subject-name {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e3a8a;
  line-height: 1.2;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.slot-teacher-chip {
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
.slot-teacher-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.slot-teacher-chip i {
  font-size: 0.58rem;
  color: #3b82f6;
  flex-shrink: 0;
}
.slot-empty {
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  cursor: pointer;
}
.slot-empty:hover {
  background: #eff6ff;
  border-color: #60a5fa;
  color: #2563eb;
}
.slot-empty-hint {
  display: none;
  font-size: 0.72rem;
  font-weight: 600;
  align-items: center;
  gap: 4px;
}
.slot-empty:hover .slot-empty-dash {
  display: none;
}
.slot-empty:hover .slot-empty-hint {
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
.slot-assigned:hover .cell-actions {
  opacity: 1;
  pointer-events: auto;
}
.cell-icon {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 0.68rem;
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
.edit-period-btn, .edit-day-btn { background: none; border: none; margin-left: 5px; font-size: 0.65rem; color: #94a3b8; cursor: pointer; }
.icon-btn { background: none; border: none; cursor: pointer; font-size: 0.85rem; padding: 5px; border-radius: 18px; color: #64748b; }
.icon-btn.edit { color: #f59e0b; }
.icon-btn.delete { color: #ef4444; }

/* Empty State - Increased */
.empty-schedule-guide {
  background: white;
  border-radius: 28px;
  padding: 28px 24px;
  border: 1px solid #eef2ff;
}
.guide-header { text-align: center; margin-bottom: 32px; }
.guide-header i { font-size: 2.3rem; color: #3b82f6; background: #eef2ff; padding: 14px; border-radius: 44px; margin-bottom: 14px; display: inline-block; }
.guide-header h2 { font-size: 1.4rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
.guide-header p { font-size: 0.85rem; color: #475569; }
.schedule-preview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; }
.preview-card { background: #fefefe; border-radius: 22px; padding: 18px; border: 1px solid #f0f2f5; }
.preview-icon { font-size: 1.6rem; color: #3b82f6; margin-bottom: 12px; }
.preview-card h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 12px; color: #1e293b; }
.sample-table-mini { background: #f8fafc; border-radius: 16px; padding: 10px; margin-bottom: 12px; font-size: 0.75rem; }
.sample-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; padding: 5px 0; }
.preview-note { font-size: 0.75rem; color: #5b6e8c; margin-top: 10px; }
.exam-sample { background: #fff7ed; border-radius: 16px; padding: 8px 12px; margin-bottom: 12px; }
.exam-sample-item { display: flex; justify-content: space-between; padding: 6px 0; font-size: 0.75rem; }
.exam-subj { font-weight: 600; color: #9a3412; }
.tips-list { list-style: none; padding: 0; }
.tips-list li { margin-bottom: 10px; font-size: 0.8rem; display: flex; align-items: center; gap: 8px; }
.tips-list i { color: #10b981; font-size: 0.8rem; }

/* Modals - Increased */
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
.modal-container.exam-schedule-modal {
  max-width: 1200px;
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
  gap: 10px;
  margin: 14px 0;
}
.modal-container label {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 5px;
}
.modal-form label {
  margin-bottom: 0;
}
.modal-container input:not([type="checkbox"]):not([type="radio"]),
.modal-container select {
  padding: 10px 13px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font-family: inherit;
  width: 100%;
  box-sizing: border-box;
  font-size: 0.85rem;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}
.modal-container input:not([type="checkbox"]):not([type="radio"]):focus,
.modal-container select:focus {
  outline: none;
  background: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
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
  .info-card { flex-direction: column; text-align: center; gap: 12px; }
  .class-badge { flex-direction: column; }
  .premium-tabs { width: 100%; justify-content: center; }
  .tab-btn { padding: 8px 16px; font-size: 0.8rem; }
  .action-bar { flex-direction: column; align-items: stretch; }
  .bulk-actions { justify-content: center; }
  .schedule-preview-grid { gap: 14px; }
}

.section-checkboxes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 10px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.selected-teachers {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.teacher-chip {
  background: #dbeafe;
  color: #1e40af;
  border-radius: 20px;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.remove-chip {
  border: none;
  background: transparent;
  cursor: pointer;
  color: red;
  font-size: 16px;
  font-weight: bold;
}


/* Grade Header */

.grade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 12px 20px;
  background: linear-gradient(
    135deg,
    #eff6ff,
    #dbeafe
  );
  border-radius: 12px;
  border: 1px solid #bfdbfe;
}

.grade-title {
  font-size: 28px;
  font-weight: 700;
  color: #2563eb;
  margin: 0;
}

/* Grade Block */

.grade-block {
  margin-bottom: 35px;
}

/* Section Card */

.section-block {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.section-block h3 {
  font-size: 22px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

/* Exam Table */

.exam-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

.exam-table th {
  background: #f8fafc;
  color: #374151;
  font-size: 14px;
  font-weight: 600;
  padding: 12px;
  border-bottom: 2px solid #e5e7eb;
}

.exam-table td {
  padding: 10px;
  border-bottom: 1px solid #f1f5f9;
}

.exam-table input,
.exam-table select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
}

.exam-table input:focus,
.exam-table select:focus {
  border-color: #3b82f6;
  outline: none;
}

/* Apply Button */

.apply-btn {
  background: #2563eb;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.apply-btn:hover {
  background: #1d4ed8;
}

/* Add Subject Button */

.add-subject-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.add-subject-btn:hover {
  background: #059669;
}

/* Delete Button */

.remove-chip {
  color: #ef4444;
  font-size: 20px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-weight: bold;
}

/* Sticky Footer */

.modal-actions {
  /* position: sticky; */
  bottom: 0;
  background: white;
  padding-top: 15px;
  margin-top: 20px;
  border-top: 1px solid #e5e7eb;
}

/* Responsive */

@media (max-width: 1200px) {
  .exam-table {
    display: block;
    overflow-x: auto;
  }
}

/* Grade & Section Tree */

.grade-section-tree {
  margin-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  box-shadow: 0 3px 12px rgba(59,130,246,0.08);
}

/* Grade Row */

.grade-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.grade-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

/* Sections */

.section-group {
  margin-top: 14px;
  margin-left: 30px;

  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.timetable-header-actions{
  display: flex;
  gap:4px;
}
.section-label {
  display: flex;
  align-items: center;
  gap: 8px;

  padding: 8px 14px;

  background: white;
  border: 1px solid #dbeafe;
  border-radius: 30px;

  cursor: pointer;

  font-size: 14px;
  font-weight: 500;

  transition: all .2s ease;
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

/* Title */

.group-title {
  display: block;
  margin-top: 20px;
  margin-bottom: 15px;

  font-size: 18px;
  font-weight: 700;

  color: #1e293b;
}

/* Divider */

.grade-card + .grade-card {
  margin-top: 5px;
}


.exam-table-view {
  width: 100%;
  border-collapse: collapse;
}

.exam-table-view th {
  background: #f8fafc;
  font-weight: 600;
  text-transform: uppercase;
}

.exam-table-view td,
.exam-table-view th {
  padding: 14px;
  border-bottom: 1px solid #e5e7eb;
}

.exam-title-cell {
  display: flex;
  flex-direction: column;
}

.exam-title-cell strong {
  color: #2563eb;
}

.exam-title-cell small {
  color: #64748b;
}

.icon-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  margin-right: 8px;
}

.icon-btn.edit {
  color: #2563eb;
}

.icon-btn.delete {
  color: #ef4444;
}
.subject-teacher-list{
  margin-top:15px;
}

.subject-teacher-row{
  display:flex;
  align-items:center;
  gap:15px;
  margin-bottom:10px;
}

.subject-name{
  width:120px;
  font-weight:600;
  color:#374151;
}
.day-actions,
.period-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.edit-icon-btn,
.delete-icon-btn {
  width: 27px;
  height: 27px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  border-radius: 7px;
  cursor: pointer;

  transition: 0.2s ease;
}

.edit-icon-btn {
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #dbeafe;
}

.delete-icon-btn {
  color: #dc2626;
  /* background: #fef2f2; */
  border: none;
  margin-left: 1%;
}



.edit-icon-btn:hover {
  background: #dbeafe;
}
/* ---------- Day Header ---------- */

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

.day-actions {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 3px;
  background: rgba(248, 250, 252, 0.96);
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  padding: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);

  opacity: 0;
  visibility: hidden;
  pointer-events: none;

  transition: opacity .18s ease;
}

.day-cell:hover .day-actions {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}


/* ---------- Period Header ---------- */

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

@media (max-width: 768px) {
  .timetable-scroll-wrap { overflow-x: auto; }
  .timetable-table { table-layout: auto; }
  .timetable-table .corner-header,
  .timetable-table .day-cell,
  .timetable-table .subject-cell,
  .period-header { min-width: 110px; }
}

.period-actions {
  position: absolute;
  top: -4px;
  right: -4px;
  display: flex;
  gap: 3px;

  opacity: 0;
  visibility: hidden;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 2px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);

  transition: opacity .18s ease;
}

.period-header:hover .period-actions {
  opacity: 1;
  visibility: visible;
}


/* ---------- Common Buttons ---------- */

.edit-icon-btn,
.delete-icon-btn {

  width: 24px;
  height: 24px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 6px;
  cursor: pointer;

  border: none;
  font-size: 0.66rem;

  transition: all .18s ease;
}

.edit-icon-btn {
  background: #eff6ff;
  color: #2563eb;
}

.edit-icon-btn:hover {
  background: #dbeafe;
}

.delete-icon-btn {
  background: #fef2f2;
  color: #dc2626;
}

.delete-icon-btn:hover {
  background: #fee2e2;
  transform: scale(1.05);
}
</style>
