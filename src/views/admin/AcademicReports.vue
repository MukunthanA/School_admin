<template>
  <div class="academic-reports-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <div class="title-section">
          <div class="icon-wrapper"><i class="fas fa-chart-bar"></i> </div>
        <h1>Academic Reports</h1>
        <p>Manage complete academic performance records</p>
        </div>

      </div>
      <div class="header-right">
        <!-- <button class="btn-add" @click="openAddStudentModal"><i class="fas fa-plus-circle"></i> Add Student</button>
        <button class="btn-import" @click="triggerFileUpload"><i class="fas fa-upload"></i> Bulk Upload</button> -->
        <input type="file" ref="fileInput" accept=".csv" style="display:none" @change="handleBulkUpload" />
      </div>
    </div>

    <!-- Academic Year Selection -->
    <div class="academic-year-card">
      <div class="year-selector">
        <label>📅 Select Academic Year</label>
        <select v-model="selectedAcademicYear" class="year-select custom-select" @change="onAcademicYearChange">
          <option
            v-for="year in academicYearsList"
            :key="year.id"
            :value="year.id"
          >
            {{ year.academic_year }}
          </option>
        </select>
      </div>
      <div class="year-info">
        <span class="year-badge">
          <i class="fas fa-calendar-alt"></i>
          Selected Year: {{ selectedAcademicYearName }}
        </span>
      </div>
    </div>

    <!-- Main Tabs -->
    <div class="main-tabs">
      <button class="tab-btn" :class="{ active: activeTab === 'overview' }" @click="activeTab = 'overview'">Overview</button>
      <button class="tab-btn" :class="{ active: activeTab === 'exam-wise' }" @click="activeTab = 'exam-wise'">Exam Wise Report</button>
      <button class="tab-btn" :class="{ active: activeTab === 'class-wise' }" @click="activeTab = 'class-wise'">Class Wise Report</button>
    </div>

    <!-- OVERVIEW TAB -->
    <div v-if="activeTab === 'overview'">
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-users"></i></div><div class="stat-info"><span class="stat-label">Total Students</span><p class="stat-number">{{ overviewData.totalStudents }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-chart-line"></i></div><div class="stat-info"><span class="stat-label">Average Score</span><p class="stat-number">{{ overviewData.averageScore }}%</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-trophy"></i></div><div class="stat-info"><span class="stat-label">Pass Percentage</span><p class="stat-number">{{ overviewData.passPercentage }}%</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-star"></i></div><div class="stat-info"><span class="stat-label">Distinctions</span><p class="stat-number">{{ overviewData.distinctionsCount }}</p></div></div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <h2>Subject-wise Performance</h2>
          <select v-model="selectedExam" class="custom-select" @change="recomputeOverview">
            <option value="">All Exams</option>
            <option v-for="exam in examList" :key="exam.id" :value="exam.id">
              {{ exam.exam_title }}
            </option>
          </select>
        </div>
        <div class="subject-grid">
          <div v-for="subject in overviewData.subjectAnalysis" :key="subject.name" class="subject-card">
            <div><strong>{{ subject.name }}</strong> – {{ subject.averageScore }}%</div>
            <div class="progress-bar"><div class="progress-fill" :style="{ width: subject.averageScore + '%' }"></div></div>
            <div>Passed: {{ subject.passedCount }}/{{ subject.totalStudents }} | Toppers: {{ subject.topperCount }}</div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-header"><h2>Grade-wise Performance</h2></div>
        <table class="data-table">
          <thead><tr><th>Grade</th><th>Total Students</th><th>Average %</th><th>Pass %</th><th>Top Performer</th></tr></thead>
          <tbody>
            <tr v-for="grade in overviewData.gradePerformance" :key="grade.grade">
              <td>Grade {{ grade.grade }}</td><td>{{ grade.totalStudents }}</td><td>{{ grade.averagePercentage }}%</td><td>{{ grade.passPercentage }}%</td><td>{{ grade.topPerformer }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- EXAM WISE REPORT TAB -->
    <div v-if="activeTab === 'exam-wise'">
      <!-- Exam Selector -->
      <div class="exam-selector-card">
        <div class="exam-selector">
          <label>📝 Select Exam</label>
          <select v-model="selectedExamForReport" class="filter-input custom-select" @change="loadExamWiseReport">
            <option value="">-- Select Exam --</option>
            <option v-for="exam in examList" :key="exam.id" :value="exam.id">
              {{ exam.exam_title }}
            </option>
          </select>
        </div>
        <div class="exam-info">
          <span class="exam-badge" v-if="selectedExamData">
            <i class="fas fa-info-circle"></i>
            {{ selectedExamData.exam_title }}
          </span>
        </div>
      </div>

      <!-- Exam Wise Stats -->
      <div v-if="selectedExamForReport && examWiseData" class="exam-report-container">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-users"></i></div>
            <div class="stat-info">
              <span class="stat-label">Total Students</span>
              <p class="stat-number">{{ examWiseData.totalStudents }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            <div class="stat-info">
              <span class="stat-label">Average Score</span>
              <p class="stat-number">{{ examWiseData.averageScore }}%</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-trophy"></i></div>
            <div class="stat-info">
              <span class="stat-label">Pass Percentage</span>
              <p class="stat-number">{{ examWiseData.passPercentage }}%</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon"><i class="fas fa-star"></i></div>
            <div class="stat-info">
              <span class="stat-label">Distinctions</span>
              <p class="stat-number">{{ examWiseData.distinctionsCount }}</p>
            </div>
          </div>
        </div>

        <!-- Subject-wise Performance -->
        <div class="section-card">
          <div class="section-header">
            <h2>Subject-wise Performance</h2>
          </div>
          <div class="subject-grid">
            <div v-for="subject in examWiseData.subjectAnalysis" :key="subject.name" class="subject-card">
              <div><strong>{{ subject.name }}</strong> – {{ subject.averageScore }}%</div>
              <div class="progress-bar"><div class="progress-fill" :style="{ width: subject.averageScore + '%' }"></div></div>
              <div>Passed: {{ subject.passedCount }}/{{ subject.totalStudents }} | Toppers: {{ subject.topperCount }}</div>
            </div>
          </div>
        </div>

        <!-- Grade-wise Performance -->
        <div class="section-card">
          <div class="section-header"><h2>Grade-wise Performance</h2></div>
          <table class="data-table">
            <thead>
              <tr>
                <th>Grade</th>
                <th>Total Students</th>
                <th>Average %</th>
                <th>Pass %</th>
                <th>Top Performer</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="grade in examWiseData.gradePerformance" :key="grade.grade">
                <td>Grade {{ grade.grade }}</td>
                <td>{{ grade.totalStudents }}</td>
                <td>{{ grade.averagePercentage }}%</td>
                <td>{{ grade.passPercentage }}%</td>
                <td>{{ grade.topPerformer }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Student List with Performance -->
        <div class="section-card">
          <div class="section-header">
            <h2>Student-wise Performance</h2>
            <span class="table-count">{{ examWiseData.students?.length || 0 }} students</span>
          </div>
          <div class="filters-card">
            <div class="filter-row">
              <select v-model="examStudentFilterGrade" class="filter-input custom-select" @change="filterExamStudents">
                <option value="all">All Grades</option>

<option
    v-for="grade in gradesList"
    :key="grade.id"
    :value="grade.grade_value"
>
    {{ grade.grade_name }}
</option>
              </select>
              <select v-model="examStudentFilterSection" class="filter-input custom-select" :disabled="examStudentFilterGrade === 'all'" @change="filterExamStudents">
                <option value="all">All Sections</option>

                <option
                    v-for="section in filteredSectionsList"
                    :key="section.id"
                    :value="section.value"
                >
                    Section {{ section.value }}
                </option>
              </select>
              <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" v-model="examStudentSearch" placeholder="Search by name or roll..." @input="filterExamStudents" />
              </div>
            </div>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Grade</th>
                <th>Section</th>
                <th>Total Marks</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(student, idx) in filteredExamStudents" :key="student.id">
                <td>{{ idx + 1 }}</td>
                <td>{{ student.rollNo }}</td>
                <td>
                  <div class="student-info">
                    <div class="student-avatar">{{ student.name?.charAt(0) || '?' }}</div>
                    {{ student.name }}
                  </div>
                </td>
                <td>{{ student.grade }}</td>
                <td>{{ student.section }}</td>
                <td>{{ student.total_mark || 0 }}</td>
                <td class="percentage">{{ student.percentage || 0 }}%</td>
                <td><span class="grade-badge">{{ student.gradeLetter || 'N/A' }}</span></td>
                <td>
                  <span class="result-badge" :class="student.result === 'Pass' ? 'result-pass' : 'result-fail'">
                    {{ student.result || 'N/A' }}
                  </span>
                </td>
              </tr>
              <tr v-if="filteredExamStudents.length === 0">
                <td colspan="9" class="empty-state">No students found for this exam</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else-if="selectedExamForReport && !examWiseData" class="loading-state">Loading exam data...</div>
      <div v-else class="empty-state">
        <i class="fas fa-file-alt"></i>
        <h3>Select an Exam</h3>
        <p>Choose an exam from the dropdown above to view results</p>
      </div>
    </div>

    <!-- CLASS WISE REPORT TAB -->
    <div v-if="activeTab === 'class-wise'">
      <div class="class-filters">
        <select v-model="classFilterGrade" class="filter-input custom-select" @change="filterClassData">
          <option value="">Select Grade</option>


<option
    v-for="grade in gradesList"
    :key="grade.id"
    :value="grade.grade_value"
>
    {{ grade.grade_name }}
</option>
        </select>
        <select
    v-model="classFilterSection"
    class="filter-input custom-select"
    :disabled="!classFilterGrade"
    @change="filterClassData"
>
    <option value="">Select Section</option>

    <option
        v-for="sec in sectionsList"
        :key="sec.id"
        :value="sec.value"
    >
        {{ sec.name }}
    </option>
</select>
        <select v-model="classExamFilter" class="filter-input custom-select" @change="filterClassData">
          <option value="">All Exams</option>
          <option v-for="exam in examList" :key="exam.id" :value="exam.id">
            {{ exam.exam_title }}
          </option>
        </select>
      </div>

      <div v-if="classFilterGrade && classFilterSection && selectedClassReport" class="class-performance-summary">
        <div class="class-summary-header">
          <h2>Class Report: Grade {{ selectedClassReport.grade }} - Section {{ selectedClassReport.section }}</h2>
          <span class="total-students-badge">Total Students: {{ selectedClassReport.totalStudents }}</span>
        </div>
        <div class="class-stats">
          <div class="class-stat-card">
            <span>Average %</span>
            <strong>{{ selectedClassReport.averagePercentage }}%</strong>
          </div>
          <div class="class-stat-card">
            <span>Pass %</span>
            <strong>{{ selectedClassReport.passPercentage }}%</strong>
          </div>
          <div class="class-stat-card">
            <span>Distinctions</span>
            <strong>{{ selectedClassReport.distinctions }}</strong>
          </div>
          <div class="class-stat-card">
            <span>Top Performer</span>
            <strong>{{ selectedClassReport.topPerformer }}</strong>
          </div>
        </div>

        <!-- Exam-wise Performance for this class -->
        <div class="section-card" v-if="selectedClassExamData.length > 0">
          <div class="section-header">
            <h2>Exam-wise Performance</h2>
          </div>
          <table class="data-table">
            <thead>
              <tr>
                <th>Exam Name</th>
                <th>Total Students</th>
                <th>Average %</th>
                <th>Pass %</th>
                <th>Distinctions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="exam in selectedClassExamData" :key="exam.exam_id">
                <td>{{ exam.exam_title }}</td>
                <td>{{ exam.totalStudents }}</td>
                <td>{{ exam.averagePercentage }}%</td>
                <td>{{ exam.passPercentage }}%</td>
                <td>{{ exam.distinctions }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Student-wise Performance</h3>
        <table class="data-table">
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Student Name</th>
              <th>Total Marks</th>
              <th>Percentage</th>
              <th>Grade</th>
              <th>Result</th>

            </tr>
          </thead>
          <tbody>
            <tr v-for="student in selectedClassStudentsList" :key="student.id">
              <td>{{ student.rollNo }}</td>
              <td>
  <div
    class="student-info student-clickable"
    @click="openStudentDetails(student)"
  >
    <div class="student-avatar">
      {{ student.name?.charAt(0) || '?' }}
    </div>

    <span class="student-name">
      {{ student.name }}
    </span>
  </div>
</td>
              <td>{{ student.total_mark || 0 }}</td>
              <td class="percentage">{{ student.percentage || 0 }}%</td>
              <td><span class="grade-badge">{{ student.gradeLetter || 'N/A' }}</span></td>
              <td>
                <span class="result-badge" :class="student.result === 'Pass' ? 'result-pass' : 'result-fail'">
                  {{ student.result || 'N/A' }}
                </span>
              </td>
            </tr>
            <tr v-if="selectedClassStudentsList.length === 0">
              <td colspan="7" class="empty-state">No students found</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else-if="!classFilterGrade" class="empty-state-small">Please select a grade to view the class report.</div>
      <div v-else-if="classFilterGrade && !classFilterSection" class="empty-state-small">Please select a section to view the class report.</div>
    </div>

    <!-- ADD / EDIT STUDENT MODAL -->
    <div v-if="showStudentModal" class="modal-overlay" @click.self="closeStudentModal">
      <div class="modal-container">
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit Student' : 'Add Student' }}</h2>
          <button class="modal-close" @click="closeStudentModal">&times;</button>
        </div>
        <div class="modal-body">
          <div><label>Name *</label><input v-model="studentForm.name" /></div>
          <div><label>Roll No *</label><input v-model="studentForm.rollNo" /></div>
          <div>
  <label>Grade</label>
  <select v-model="studentForm.grade">
    <option
      v-for="g in gradesList"
      :key="g"
      :value="g"
    >
      {{ g }}
    </option>
  </select>
</div>

<div>
  <label>Section</label>
  <select v-model="studentForm.section">
    <option
      v-for="sec in sectionsList"
      :key="sec"
      :value="sec"
    >
      {{ sec }}
    </option>
  </select>
</div>

          <div><label>Attendance %</label><input type="number" v-model.number="studentForm.attendance" min="0" max="100" /></div>
          <div><label>Achievements</label><textarea v-model="studentForm.achievements" rows="2"></textarea></div>
          <div><label>Remarks</label><textarea v-model="studentForm.remarks" rows="2"></textarea></div>
          <h4>Subject Marks</h4>
          <div v-for="(sub, idx) in studentForm.subjects" :key="idx" class="subject-row">
            <span>{{ sub.name }}</span>
            <input type="number" v-model.number="sub.obtainedMarks" min="0" max="100" class="marks-input" />
            <span>/ 100</span>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeStudentModal" class="btn-cancel">Cancel</button>
          <button @click="saveStudentRecord" class="btn-primary">Save</button>
        </div>
      </div>
    </div>
  </div>




  <!-- STUDENT DETAILS MODAL -->
<!-- STUDENT DETAILS MODAL -->
<div
  v-if="showStudentDetailsModal"
  class="modal-overlay"
  @click.self="closeStudentDetails"
>
  <div class="student-details-modal">

    <!-- HEADER -->
    <div class="student-details-header">

      <div class="student-profile-heading">

        <div class="student-large-avatar">
          {{ selectedStudent?.name?.charAt(0) || '?' }}
        </div>

        <div>
          <h2>
            {{ selectedStudent?.name || 'Student Details' }}
          </h2>

          <p>
            Roll No:
            <strong>
              {{ selectedStudent?.rollNo || '-' }}
            </strong>
          </p>
        </div>

      </div>

      <button
        class="modal-close"
        @click="closeStudentDetails"
      >
        &times;
      </button>

    </div>


    <!-- BASIC INFORMATION -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-user"></i>
        Basic Information
      </h3>

      <div class="student-detail-grid">

        <div class="detail-item">
          <span>Student Name</span>
          <strong>
            {{ selectedStudent?.name || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Roll Number</span>
          <strong>
            {{ selectedStudent?.rollNo || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Date of Birth</span>
          <strong>
            {{ selectedStudent?.dob || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Gender</span>
          <strong>
            {{ selectedStudent?.gender || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Blood Group</span>
          <strong>
            {{ selectedStudent?.blood_group || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Nationality</span>
          <strong>
            {{ selectedStudent?.nationality || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Aadhaar Number</span>
          <strong>
            {{ selectedStudent?.aadhar || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Academic Year</span>
          <strong>
            {{ selectedStudent?.academic_year || selectedAcademicYearName || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Grade</span>
          <strong>
            {{ selectedStudent?.grade || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Section</span>
          <strong>
            {{ selectedStudent?.section || '-' }}
          </strong>
        </div>

      </div>

    </div>


    <!-- CONTACT INFORMATION -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-address-book"></i>
        Contact Information
      </h3>

      <div class="student-detail-grid">

        <div class="detail-item">
          <span>Email</span>
          <strong>
            {{ selectedStudent?.student_email || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Phone Number</span>
          <strong>
            {{ selectedStudent?.student_phone || selectedStudent?.phone || '-' }}
          </strong>
        </div>

        <div class="detail-item detail-full">
          <span>Address</span>
          <strong>
            {{ selectedStudent?.address || '-' }}
          </strong>
        </div>

      </div>

    </div>


    <!-- EMERGENCY CONTACT -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-phone-alt"></i>
        Emergency Contact
      </h3>

      <div class="student-detail-grid">

        <div class="detail-item">
          <span>Contact Name</span>
          <strong>
            {{ selectedStudent?.emergency_name || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Relationship</span>
          <strong>
            {{ selectedStudent?.emergency_relation || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Emergency Phone</span>
          <strong>
            {{ selectedStudent?.emergency_phone || '-' }}
          </strong>
        </div>

      </div>

    </div>


    <!-- ATTENDANCE -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-calendar-check"></i>
        Attendance
      </h3>

      <div class="performance-grid">

        <div class="performance-card attendance-card">
          <span>Overall Attendance</span>

          <strong class="attendance-text">
            {{ selectedStudent?.attendancePercentage ?? 0 }}%
          </strong>
        </div>

        <div class="performance-card">
          <span>Present</span>

          <strong>
            {{ selectedStudent?.presentDays ?? 0 }}
          </strong>
        </div>

        <div class="performance-card">
          <span>Absent</span>

          <strong>
            {{ selectedStudent?.absentDays ?? 0 }}
          </strong>
        </div>


      </div>

    </div>


    <!-- ACADEMIC PERFORMANCE -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-chart-line"></i>
        Academic Performance
      </h3>

      <div class="performance-grid">

        <div class="performance-card">
          <span>Total Marks</span>

          <strong>
            {{ selectedStudent?.total_mark || 0 }}
          </strong>
        </div>

        <div class="performance-card">
          <span>Percentage</span>

          <strong class="percentage-text">
            {{ selectedStudent?.percentage || 0 }}%
          </strong>
        </div>

        <div class="performance-card">
          <span>Grade</span>

          <strong>
            {{ selectedStudent?.gradeLetter || 'N/A' }}
          </strong>
        </div>

        <div class="performance-card">
          <span>Result</span>

          <strong
            :class="
              selectedStudent?.result === 'Pass'
                ? 'pass-text'
                : 'fail-text'
            "
          >
            {{ selectedStudent?.result || 'N/A' }}
          </strong>
        </div>

      </div>

    </div>


    <!-- ACHIEVEMENTS & REMARKS -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-award"></i>
        Achievements & Remarks
      </h3>

      <div class="student-detail-grid">

        <div class="detail-item detail-full">
          <span>Achievements</span>

          <strong>
            {{ selectedStudent?.achievements || 'No achievements recorded' }}
          </strong>
        </div>

        <div class="detail-item detail-full">
          <span>Remarks</span>

          <strong>
            {{ selectedStudent?.remarks || 'No remarks' }}
          </strong>
        </div>

      </div>

    </div>


    <!-- REPORT INFORMATION -->
    <div class="student-detail-section">

      <h3>
        <i class="fas fa-info-circle"></i>
        Report Information
      </h3>

      <div class="student-detail-grid">

        <div class="detail-item">
          <span>Academic Year</span>

          <strong>
            {{ selectedStudent?.academic_year || selectedAcademicYearName || '-' }}
          </strong>
        </div>

        <div class="detail-item">
          <span>Exam</span>

          <strong>
            {{
              classExamFilter
                ? (
                    examList.find(
                      e => String(e.id) === String(classExamFilter)
                    )?.exam_title || 'Selected Exam'
                  )
                : 'All Exams'
            }}
          </strong>
        </div>

      </div>

    </div>


    <!-- FOOTER -->
    <div class="student-details-footer">

      <button
        class="btn-cancel"
        @click="closeStudentDetails"
      >
        Close
      </button>

    </div>

  </div>
</div>
</template>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'
import { watch } from 'vue'


// ==================== STATE ====================
const academicYearsList = ref([])
const selectedAcademicYear = ref("")
const selectedAcademicYearName = computed(() => {
  const year = academicYearsList.value.find(
    y => String(y.id) === String(selectedAcademicYear.value)
  )
  return year ? year.academic_year : ''
})
// const selectedClassExamData = ref([])
// ==================== STUDENT DETAILS ====================

const showStudentDetailsModal = ref(false)
const selectedStudent = ref(null)

const openStudentDetails = async (student) => {

  // Show basic student information immediately
  selectedStudent.value = {
    ...student,

    attendancePercentage: 0,
    presentDays: 0,
    absentDays: 0,
    workingDays: 0
  }

  showStudentDetailsModal.value = true

  console.log("Selected Student:", student)

  try {

    const res = await axios.get(
      `${BASE_API}/attendance/student_summary.php`,
      {
        params: {
          student_id: student.id
        }
      }
    )

    console.log("Attendance Response:", res.data)

    const attendance = res.data

    const present = Number(attendance.present || 0)
    const absent = Number(attendance.absent || 0)
    const halfday = Number(attendance.halfday || 0)

    // Working days = present + absent + halfday
    const workingDays =
      present +
      absent +
      halfday

    // Overall attendance
    // Half day counts as 0.5 attendance
    const attendancePercentage =
      workingDays > 0
        ? (
            (
              present +
              (halfday * 0.5)
            ) /
            workingDays
          ) * 100
        : 0

    selectedStudent.value = {
      ...student,

      attendancePercentage:
        Number(
          attendancePercentage.toFixed(2)
        ),

      presentDays: present,

      absentDays: absent,

      workingDays: workingDays
    }

    console.log(
      "Attendance Percentage:",
      selectedStudent.value.attendancePercentage
    )

  } catch (error) {

    console.error(
      "Attendance loading error:",
      error
    )

  }

}

const closeStudentDetails = () => {
  showStudentDetailsModal.value = false
  selectedStudent.value = null
}
const examList = ref([])
const selectedExam = ref("") // For overview tab
const selectedExamForReport = ref("") // For exam wise report tab
const selectedExamData = ref(null)

const gradesList = ref([])
const sectionsList = ref([])

const filteredSectionsList = computed(() => {

  if (!examStudentFilterGrade.value || examStudentFilterGrade.value === 'all')
    return []

  const activeGrade = gradesList.value.find(
    g => Number(g.grade_value) === Number(examStudentFilterGrade.value)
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

  return sectionsList.value.filter(section =>
    allowedIds.includes(String(section.id))
  )
})

const loadGrades = async () => {
  try {

    const res = await axios.get(
      `${BASE_API}/grades/list.php`,
      {
        params: {
          academic_year_id: selectedAcademicYear.value
        }
      }
    )

    gradesList.value = res.data.data || []

  } catch (err) {
    console.error(err)
  }
}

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

const activeTab = ref('overview')

// Overview Data
const overviewData = ref({
  totalStudents: 0,
  averageScore: 0,
  passPercentage: 0,
  distinctionsCount: 0,
  subjectAnalysis: [],
  gradePerformance: []
})

// Exam Wise Data
const examWiseData = ref(null)
const examStudentFilterGrade = ref('all')
const examStudentFilterSection = ref('all')
const examStudentSearch = ref('')

// Class Wise Data
const classFilterGrade = ref('')
const classFilterSection = ref('')
const classExamFilter = ref('')
const selectedClassReport = ref(null)
const selectedClassStudentsList = ref([])
const selectedClassExamData = ref([])

// Student Modal
const defaultSubjects = () => {
  const names = [
    'Mathematics',
    'Science',
    'English',
    'Social Studies',
    'Computer Science'
  ]

  return names.map(name => ({
    name,
    maxMarks: 100,
    obtainedMarks: 95,
    percentage: 95,
    grade: 'A',
    remarks: 'Good'
  }))
}
const showStudentModal = ref(false)
const isEditing = ref(false)

const studentForm = ref({
  id: null,
  name: '',
  rollNo: '',
  grade: 1,
  section: 'A',
  attendance: 90,
  achievements: '',
  remarks: '',
  subjects: defaultSubjects()
})

const fileInput = ref(null)

// ==================== DEFAULT SUBJECTS ====================


// ==================== COMPUTED ====================
const filteredExamStudents = computed(() => {
  if (!examWiseData.value || !examWiseData.value.students) return []

  let list = [...examWiseData.value.students]

  if (examStudentFilterGrade.value !== 'all') {
    list = list.filter(s => Number(s.grade) === Number(examStudentFilterGrade.value))
  }

  if (examStudentFilterSection.value !== 'all') {
    list = list.filter(s => s.section === examStudentFilterSection.value)
  }

  if (examStudentSearch.value.trim()) {
    const q = examStudentSearch.value.toLowerCase()
    list = list.filter(s =>
      s.name?.toLowerCase().includes(q) ||
      String(s.rollNo).toLowerCase().includes(q)
    )
  }

  return list
})

// ==================== METHODS ====================
const loadAcademicYears = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    academicYearsList.value = res.data.data || []
    const active = academicYearsList.value.find(y => y.is_active == 1)
    if (active) {
      selectedAcademicYear.value = active.id
      loadYearData()
    }
  } catch (err) {
    console.error(err)
  }
}

const loadExams = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/reports/get_exam_list.php`,
      { params: { academic_year_id: selectedAcademicYear.value } }
    )
    examList.value = res.data.data || []
    if (examList.value.length) {
      selectedExam.value = examList.value[0].id
      selectedExamForReport.value = examList.value[0].id
      selectedExamData.value = examList.value[0]

      await loadExamWiseReport()
    }
  } catch (err) {
    console.log(err)
  }
}

const loadYearData = async () => {
  try {
    await loadGrades()
await loadSections()
    await loadExams()
    await recomputeOverview()
  } catch (error) {
    console.log(error)
  }
}
watch(classFilterGrade, (val) => {
    console.log("Grade Changed:", val)
})

watch(classFilterSection, (val) => {
    console.log("Section Changed:", val)
})

watch(classExamFilter, (val) => {
    console.log("Exam Changed:", val)
})
const onAcademicYearChange = () => {
  loadYearData()
  classFilterGrade.value = ''
  classFilterSection.value = ''
  selectedClassReport.value = null
  selectedClassStudentsList.value = []
  selectedClassExamData.value = []
  examWiseData.value = null
}

const recomputeOverview = async () => {
  try {
    const overview = await axios.get(
      `${BASE_API}/reports/get_overview.php`,
      {
        params: {
          academic_year_id: selectedAcademicYear.value
        }
      }
    )
    overviewData.value = overview.data

    const subjects = await axios.get(
      `${BASE_API}/reports/get_subject_report.php`,
      {
        params: {
          academic_year_id: selectedAcademicYear.value,
          exam_id: selectedExam.value
        }
      }
    )
    overviewData.value.subjectAnalysis = subjects.data.subjects
  } catch (err) {
    console.error(err)
  }
}

const loadExamWiseReport = async () => {
  if (!selectedExamForReport.value) {
    examWiseData.value = null
    return
  }

  try {
    const res = await axios.get(
      `${BASE_API}/reports/get_exam_report.php`,
      {
        params: {
          academic_year_id: selectedAcademicYear.value,
          exam_id: selectedExamForReport.value
        }
      }
    )

    console.log("API RESPONSE", res)
    console.log("DATA", res.data)

    examWiseData.value = res.data

    console.log("examWiseData", examWiseData.value)

  } catch (err) {
    console.log("ERROR", err)
  }
}

const filterExamStudents = () => {
  // Just triggers the computed property
}

const filterClassData = async () => {

    console.log("Grade :", classFilterGrade.value)
    console.log("Section :", classFilterSection.value)
    console.log("Exam :", classExamFilter.value)

    if (!classFilterGrade.value || !classFilterSection.value) {
        console.log("Not calling API")
        return
    }

    console.log("Calling API...")

    try {

        const res = await axios.get(
            `${BASE_API}/reports/get_class_report.php`,
            {
                params: {
                    academic_year_id: selectedAcademicYear.value,
                    grade_id: classFilterGrade.value,
                    section_id: classFilterSection.value,
                    exam_id: classExamFilter.value || ''
                }
            }
        )

        console.log(res.data)

        selectedClassReport.value = res.data.summary
        selectedClassStudentsList.value = res.data.students
        selectedClassExamData.value = res.data.exam_data || []

    } catch(err) {
        console.log(err)
    }
}


const saveStudentRecord = () => {
  if (!studentForm.value.name || !studentForm.value.rollNo) {
    alert('Name and Roll No are required')
    return
  }

  alert(isEditing.value ? 'Student updated successfully' : 'Student added successfully')
  closeStudentModal()
}

const closeStudentModal = () => {
  showStudentModal.value = false
}


const handleBulkUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    const rows = e.target.result.split('\n').slice(1)
    let added = 0
    for (let row of rows) {
      const cols = row.split(',')
      if (cols.length < 6) continue
      added++
    }
    alert(`${added} students added`)
    fileInput.value.value = ''
  }
  reader.readAsText(file)
}

// ==================== LIFECYCLE ====================
onMounted(() => {
  loadAcademicYears()
})
</script>

<style scoped>


* { margin: 0; padding: 0; box-sizing: border-box; }

.academic-reports-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 14px;
}

.header-left h1 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-left p {
  color: #64748b;
  margin-top: 4px;
  font-size: 0.8rem;
}

.btn-add, .btn-import {
  background: #3b82f6;
  border: none;
  padding: 7px 16px;
  border-radius: 24px;
  color: white;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-import { background: #10b981; }
.btn-add:hover, .btn-import:hover { filter: brightness(0.95); }

/* Academic Year Card */
.academic-year-card {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  border: 1px solid #eef2ff;
}

.year-selector {
  display: flex;
  align-items: center;
  gap: 12px;
}

.year-selector label {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.85rem;
}

.custom-select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 30px;
  padding: 8px 32px 8px 16px;
  font-size: 0.85rem;
  font-weight: 500;
  color: #1e293b;
  cursor: pointer;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="%2364748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 14px;
  transition: all 0.2s;
}

.custom-select:hover {
  background-color: #e2e8f0;
  border-color: #cbd5e1;
}

.custom-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59,130,246,0.2);
}

.year-badge {
  background: #eef2ff;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  color: #1e40af;
}

/* Main Tabs */
.main-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  background: white;
  padding: 6px;
  border-radius: 50px;
  width: fit-content;
}

.tab-btn {
  background: transparent;
  border: none;
  padding: 8px 20px;
  border-radius: 40px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: 0.2s;
}

.tab-btn.active {
  background: #3b82f6;
  color: white;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

@media (max-width: 700px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}

.stat-card {
  background: white;
  border-radius: 18px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid #e2e8f0;
}

.stat-icon {
  font-size: 1.2rem;
  background: #eef2ff;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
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
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
}

/* Section Cards */
.section-card {
  background: white;
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 24px;
  border: 1px solid #eef2ff;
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
  font-size: 0.95rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.table-count {
  background: #eef2ff;
  padding: 4px 10px;
  border-radius: 32px;
  font-size: 0.68rem;
  font-weight: 500;
}

.subject-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.subject-card {
  background: #f8fafc;
  border-radius: 16px;
  padding: 16px;
}

.progress-bar {
  background: #e2e8f0;
  border-radius: 20px;
  height: 6px;
  margin: 8px 0;
}

.progress-fill {
  background: #3b82f6;
  height: 100%;
  border-radius: 20px;
}

/* Filters */
.filters-card {
  background: #f8fafc;
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 20px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
}

.filter-input {
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid #e2e8f0;
  font-size: 0.75rem;
  min-width: 120px;
  background: white;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-radius: 30px;
  padding: 6px 12px;
  gap: 6px;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  width: 180px;
}

/* Tables */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
}

.data-table th,
.data-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #eef2ff;
}

.data-table th {
  background: #f8fafc;
  font-weight: 600;
  font-size: 0.7rem;
  color: #475569;
}

.percentage {
  font-weight: 600;
  color: #3b82f6;
}

.grade-badge {
  padding: 2px 8px;
  border-radius: 20px;
  background: #dbeafe;
  color: #1e40af;
  font-size: 0.7rem;
  font-weight: 600;
}

.result-badge {
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
}

.result-pass {
  background: #dcfce7;
  color: #15803d;
}

.result-fail {
  background: #fee2e2;
  color: #dc2626;
}

/* Student Info */
.student-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.student-avatar {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #3b82f6, #1e40af);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
  font-size: 0.75rem;
}

/* Buttons */
.view-btn, .edit-btn, .delete-btn {
  background: none;
  border: none;
  padding: 4px 8px;
  border-radius: 20px;
  cursor: pointer;
  margin: 0 2px;
  font-size: 0.7rem;
}

.view-btn { background: #eef2ff; color: #3b82f6; }
.edit-btn { background: #fef3c7; color: #f59e0b; }
.delete-btn { background: #fee2e2; color: #ef4444; }

/* Exam Selector */
.exam-selector-card {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  border: 1px solid #eef2ff;
}

.exam-selector {
  display: flex;
  align-items: center;
  gap: 12px;
}

.exam-selector label {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.85rem;
}

.exam-badge {
  background: #dbeafe;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  color: #1e40af;
}

/* Class Wise Report */
.class-filters {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  border: 1px solid #eef2ff;
}

.class-performance-summary {
  background: white;
  border-radius: 20px;
  padding: 20px;
  margin-top: 20px;
}

.class-summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.class-summary-header h2 {
  font-size: 1rem;
  font-weight: 600;
}

.total-students-badge {
  background: #eef2ff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
}

.class-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.class-stat-card {
  background: #f8fafc;
  padding: 12px;
  border-radius: 16px;
  text-align: center;
}

.class-stat-card span {
  display: block;
  font-size: 0.7rem;
  color: #64748b;
}

.class-stat-card strong {
  font-size: 1rem;
  font-weight: 700;
}

/* Empty / Loading */
.empty-state, .loading-state {
  text-align: center;
  padding: 60px;
  background: white;
  border-radius: 20px;
}

.empty-state i {
  font-size: 3rem;
  color: #94a3b8;
  margin-bottom: 16px;
}

.empty-state-small {
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 20px;
  color: #64748b;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.modal-container {
  background: white;
  border-radius: 24px;
  padding: 20px;
  width: 90%;
  max-width: 550px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eef2ff;
  padding-bottom: 12px;
  margin-bottom: 16px;
}

.modal-header h2 {
  font-size: 1rem;
  font-weight: 600;
}

.modal-close {
  font-size: 24px;
  background: none;
  border: none;
  cursor: pointer;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-body label {
  font-size: 0.7rem;
  font-weight: 600;
  display: block;
  margin-bottom: 4px;
}

.modal-body input,
.modal-body select,
.modal-body textarea {
  padding: 7px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  font-size: 0.75rem;
  width: 100%;
}

.subject-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.marks-input {
  width: 80px;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eef2ff;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 30px;
  cursor: pointer;
}

.btn-cancel {
  background: #eef2ff;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 30px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 768px) {
  .academic-reports-container {
    padding: 14px 18px;
  }
  .stats-grid {
    gap: 12px;
  }
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  .class-filters {
    flex-direction: column;
  }
  .main-tabs {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
  }
  .exam-selector {
    flex-direction: column;
    align-items: stretch;
  }
  .section-header {
    flex-direction: column;
    align-items: stretch;
  }
}
/* ==========================================
   CLICKABLE STUDENT
========================================== */

.student-clickable {
  cursor: pointer;
  transition: 0.2s ease;
  width: fit-content;
}

.student-clickable:hover {
  color: #2563eb;
}

.student-name {
  font-weight: 600;
  color: #334155;
  transition: 0.2s ease;
}

.student-clickable:hover .student-name {
  color: #2563eb;
  text-decoration: underline;
}


/* ==========================================
   STUDENT DETAILS MODAL
========================================== */

.student-details-modal {
  width: 92%;
  max-width: 700px;
  max-height: 88vh;
  overflow-y: auto;
  background: white;
  border-radius: 24px;
  box-shadow: 0 25px 60px rgba(15, 23, 42, 0.25);
  animation: studentModalIn 0.25s ease;
}

@keyframes studentModalIn {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}


/* Header */

.student-details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 24px;
  border-bottom: 1px solid #eef2ff;
}

.student-profile-heading {
  display: flex;
  align-items: center;
  gap: 14px;
}

.student-large-avatar {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  background: linear-gradient(
    135deg,
    #3b82f6,
    #1e40af
  );
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  font-weight: 700;
}

.student-profile-heading h2 {
  margin: 0;
  font-size: 1.15rem;
  color: #0f172a;
}

.student-profile-heading p {
  margin: 4px 0 0;
  font-size: 0.75rem;
  color: #64748b;
}


/* Sections */

.student-detail-section {
  padding: 20px 24px;
  border-bottom: 1px solid #eef2ff;
}

.student-detail-section h3 {
  margin: 0 0 16px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.student-detail-section h3 i {
  color: #3b82f6;
}


/* Details */

.student-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  background: #f8fafc;
  border: 1px solid #eef2ff;
  border-radius: 14px;
  padding: 13px 15px;
  display: flex;
  justify-content: space-between;
}

.detail-item span {
  display: block;
  color: #64748b;
  font-size: 0.68rem;
  margin-bottom: 5px;
}

.detail-item strong {
  display: block;
  color: #1e293b;
  font-size: 0.8rem;
}


/* Performance */

.performance-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.performance-card {
  background: #f8fafc;
  border: 1px solid #eef2ff;
  border-radius: 14px;
  padding: 15px 10px;
  text-align: center;
}

.performance-card span {
  display: block;
  color: #64748b;
  font-size: 0.65rem;
  margin-bottom: 7px;
}

.performance-card strong {
  font-size: 1rem;
  color: #0f172a;
}

.percentage-text {
  color: #2563eb !important;
}

.pass-text {
  color: #16a34a !important;
}

.fail-text {
  color: #dc2626 !important;
}


/* Footer */

.student-details-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 24px;
  background: #fafbff;
  border-radius: 0 0 24px 24px;
}


/* Mobile */

@media (max-width: 600px) {

  .student-details-modal {
    width: 95%;
    max-height: 90vh;
  }

  .student-details-header {
    padding: 18px;
  }

  .student-detail-section {
    padding: 18px;
  }

  .student-detail-grid {
    grid-template-columns: 1fr;
  }

  .performance-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .student-large-avatar {
    width: 48px;
    height: 48px;
    border-radius: 14px;
  }

  .student-profile-heading h2 {
    font-size: 1rem;
  }
}
</style>
