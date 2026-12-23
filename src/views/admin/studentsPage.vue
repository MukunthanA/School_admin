<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header" >
      <div class="new-row">
        <div class="title-row">

  <div class="title-section">
        <div class="icon-wrapper"><i class="fas fa-graduation-cap"></i></div>
        <h1 class="title"> Student Management System</h1>
      </div>

  <span class="active-year-badge">
    <i class="fas fa-calendar-alt"></i>
    {{ activeAcademicYearName }}
  </span>
</div>
      </div>
      <div class="new-row" style="display:flex;gap:10px;">
        <button class="btn-primary" @click="openAddModal">
  <i class="fas fa-plus-circle"></i>
  Add Student
</button>

<button
  class="btn-primary import-btn"
  @click="openImportExcel"
>
  <i class="fas fa-file-excel"></i>
  Import Excel
</button>

<input
  ref="excelInput"
  type="file"
  accept=".xlsx,.xls"
  style="display:none"
  @change="handleExcelUpload"
/>

          <button
            class="btn-primary"
            @click="showFeeManagement = true"
          >
            <i class="fas fa-money-bill-wave"></i>
            Fee Management
          </button>
          <button class="btn-primary" @click="goToPromotionPage">
    <i class="fas fa-arrow-up"></i>
    Promote Students
</button>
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

    <ClassSetupPrompt
      mode="modal"
      :show="showSetupPrompt"
      :academic-year-name="activeAcademicYearName"
      :has-active-year="hasActiveAcademicYear"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
      :message="setupPromptMessage"
      @close="showSetupPrompt = false"
    />

    <!-- Dynamic Count Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-info">
          <h3>Total Students</h3>
          <p class="stat-number">{{ academicYearStudentCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-chalkboard"></i></div>
        <div class="stat-info">
          <h3>Active Grades</h3>
          <p class="stat-number">{{ gradesList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-layer-group"></i></div>
        <div class="stat-info">
          <h3>Active Sections</h3>
          <p class="stat-number">{{ sectionsList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-filter"></i></div>
        <div class="stat-info">
          <h3>Filtered Results</h3>
          <p class="stat-number">{{ filteredStudents.length }}</p>
        </div>
      </div>
    </div>

    <!-- ==================== DASHBOARD ==================== -->
    <div>
      <!-- Search & Filters Bar -->
      <div class="filters-bar">
        <div class="search-wrapper">
          <i class="fas fa-search search-icon"></i>
          <input v-model="searchName" type="text" placeholder="Search by name..." class="search-input" />
        </div>
        <select
          v-model="studentAcademicYear"
          class="filter-select"
        >
          <option value="">
            All Academic Years
          </option>

          <option
            v-for="year in academicYears"
            :key="year.id"
            :value="String(year.id)"
          >
            {{ year.academic_year }}
          </option>
        </select>
        <select v-model="filterGrade" class="filter-select">
          <option value="all">All Grades</option>

          <option
            v-for="grade in gradesList"
            :key="grade.id"
            :value="String(grade.id)"
          >
            {{ grade.name }}
          </option>
        </select>
        <select v-model="filterSection" class="filter-select">
          <option value="all">All Sections</option>
          <option v-for="section in sectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option>
        </select>
        <select v-model="filterStudentType" class="filter-select">
          <option value="all">All Types</option>
          <option value="Continuing">Continuing</option>
          <option value="New Admission">New Admission</option>
        </select>
        <button @click="clearFilters" class="btn-clear">
          <i class="fas fa-eraser"></i> Clear Filters
        </button>
      </div>

      <!-- Grade Cards Section with Manage Button -->
      <div class="section-header">
        <div class="section-title-group">
          <h2><i class="fas fa-chalkboard-teacher"></i> Browse by Grade</h2>
          <span class="section-hint">Click a grade to filter</span>
        </div>
        <div class="transfer-stu">
          <button
            type="button"
            class="transferred-students-btn"
            @click="showTransferredStudents = !showTransferredStudents"
          >
            <i class="fas fa-right-left"></i>

            {{ showTransferredStudents
                ? 'Active Students'
                : 'Transferred Students' }}

            <span v-if="transferredStudents.length">
              {{ transferredStudents.length }}
            </span>
          </button>

        </div>
      </div>
      <div class="grades-cards">
        <div
          v-for="grade in gradesList"
          :key="grade.id"
          class="grade-card"
          :class="{ active: String(filterGrade) === String(grade.id) }"
          @click="filterGrade = String(grade.id); filterSection = 'all'"
        >
          <span class="grade-number">{{ grade.value }}</span>
          <span class="grade-label">Standard</span>
        </div>
      </div>

      <!-- Section Cards -->

<div v-if="filterGrade !== 'all'" class="section-header">
  <div class="section-title-group">
    <h2>
  <i class="fas fa-layer-group"></i>
  Sections for {{ getGradeName(filterGrade) }}
</h2>
    <span class="section-hint">Click a section to filter</span>
  </div>
</div>
<div v-if="filterGrade !== 'all'" class="sections-cards">
  <div
    v-for="section in filteredSectionsList"
    :key="section.id"
    class="section-card"
    :class="{ active: filterSection === section.value }"
    @click="filterSection = section.value"
  >
    Section {{ section.value }}
  </div>
</div>

      <!-- Student Table -->
      <div class="table-container">
        <div class="table-header">
          <h2><i class="fas fa-table-list"></i> Student Directory</h2>
          <div class="table-header-actions">
            <label class="page-size-control">
              <span>Show</span>
              <select
                v-model.number="pageSize"
                class="page-size-select"
                aria-label="Students per page"
              >
                <option v-for="size in pageSizeOptions" :key="size" :value="size">
                  {{ size }}
                </option>
              </select>
              <span>entries</span>
            </label>
            <span class="table-count">{{ filteredStudents.length }} students</span>
          </div>
        </div>
        <div class="responsive-table">
          <table class="modern-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Grade</th>
                <th>Section</th>
                <th>Student Type</th>
                <th>Parent Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
  v-for="student in paginatedStudents"
  :key="student.id"
  class="clickable-row"
  @click="viewProfile(student)"
style="cursor: pointer;">
                <td data-label="Name">
                  <div class="student-name-cell">
                    <div class="avatar-placeholder">{{ student.name.charAt(0) }}</div>
                    <div class="student-name-stack">
                      <span>{{ student.name }}</span>
                      <span
                        v-if="student.addedByTeacherName"
                        class="teacher-added-badge"
                      >
                        <i class="fas fa-chalkboard-teacher"></i>
                        Added by {{ student.addedByTeacherName }}
                      </span>
                    </div>
                    <span
      v-if="student.isTransferred"
      class="transferred-badge"
    >
      <i class="fas fa-right-left"></i>
      TRANSFERRED
    </span>
                  </div>
                </td>
                <td data-label="Roll No">{{ student.rollNo || '—' }}</td>
                <td data-label="Grade"> {{ getGradeName(student.grade) }}</td>
                <td data-label="Section">{{ student.section }}</td>
                <td data-label="Student Type">
                  <span :class="['type-badge', student.studentType === 'Continuing' ? 'type-continuing' : 'type-new']">
                    {{ student.studentType || 'Continuing' }}
                  </span>
                </td>
                <td data-label="Parent Name">{{ student.fatherName || '—' }}</td>
                <td data-label="Actions" class="actions-cell">

                  <button @click.stop="openEditModal(student)" class="btn-icon edit" title="Edit">
                    <i class="fas fa-pencil-alt"></i>
                  </button>
                  <button @click.stop="deleteStudent(student.id)" class="btn-icon delete" title="Delete">
                    <i class="fas fa-trash-alt"></i>
                  </button>
                 </td>
               </tr>
              <tr v-if="filteredStudents.length === 0">
                <td colspan="7" class="empty-state">No students found</td>
               </tr>
            </tbody>
           </table>
        </div>
        <div v-if="filteredStudents.length > 0" class="pagination-section">
          <div class="pagination-info">
            Showing {{ paginationStart }} - {{ paginationEnd }} of {{ filteredStudents.length }} students
          </div>
          <div class="pagination-controls">
            <button
              type="button"
              class="page-btn"
              :disabled="currentPage === 1"
              @click="prevPage"
            >
              <i class="fas fa-chevron-left"></i>
              Previous
            </button>
            <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
            <button
              type="button"
              class="page-btn"
              :disabled="currentPage >= totalPages"
              @click="nextPage"
            >
              Next
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ADD STUDENT MODAL ==================== -->
<div v-if="showAddModal" class="modal-overlay">
  <div class="modal-content wide-modal">
    <div class="modal-header">
      <h2><i class="fas fa-user-plus"></i> Add New Student</h2>
      <button class="modal-close" @click="closeAddModal">&times;</button>
    </div>
    <div class="modal-body">
      <!-- Basic Info -->
      <div class="form-row"><div class="form-group"><label>Full Name *</label><input v-model="newStudent.name" type="text" placeholder="Enter full name" /></div><div class="form-group"><label>Date of Birth</label><input v-model="newStudent.dob" type="date" /></div></div>
      <div class="form-row"><div class="form-group"><label>Gender</label><select v-model="newStudent.gender"><option>Male</option><option>Female</option><option>Other</option></select></div><div class="form-group"><label>Blood Group</label><select v-model="newStudent.bloodGroup"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select></div><div class="form-group"><label>Nationality</label><input v-model="newStudent.nationality" placeholder="e.g., Indian" /></div></div>
      <div class="form-row"><div class="form-group"><label>Aadhar / ID Number</label><input v-model="newStudent.aadhar" placeholder="12-digit number" /></div><div class="form-group"><label>Roll Number</label><input v-model="newStudent.rollNo" placeholder="e.g., 101A" /></div></div>
      <div class="form-group"><label>Address</label><textarea v-model="newStudent.address" rows="2" placeholder="Complete address"></textarea></div>
      <div
    v-if="matchedStudent"
    class="matched-student-card"
  >
    <div class="matched-student-header">
      <i class="fas fa-circle-check"></i>
      <span>Existing Student Found</span>
    </div>

    <div class="matched-student-details">

      <div>
        <small>Student Name</small>
        <strong>
          {{ matchedStudent.name || 'N/A' }}
        </strong>
      </div>

      <div>
        <small>Grade</small>
        <strong>
          Grade {{ matchedStudent.grade || 'N/A' }}
        </strong>
      </div>

      <div>
        <small>Section</small>
        <strong>
          Section {{ matchedStudent.section || 'N/A' }}
        </strong>
      </div>

    </div>
  </div>

      <h4>📞 Contact Details</h4>
      <div class="form-row"><div class="form-group"><label>Father's Name</label><input v-model="newStudent.fatherName" /></div><div class="form-group"><label>Father's Occupation</label><input v-model="newStudent.fatherOccupation" /></div><!-- Father's Phone -->
<div class="form-group">
  <label>Father's Phone</label>

  <input
    v-model="newStudent.fatherPhone"
    type="tel"
    maxlength="10"
    inputmode="numeric"
    placeholder="Father's mobile number"
    @input="findStudentByMobile(newStudent.fatherPhone)"
  />
</div></div>
      <div class="form-row"><div class="form-group"><label>Mother's Name</label><input v-model="newStudent.motherName" /></div><div class="form-group"><label>Mother's Occupation</label><input v-model="newStudent.motherOccupation" /></div><div class="form-group"><label>Mother's Phone</label><input v-model="newStudent.motherPhone" type="number" maxlength="10" placeholder="Mother's mobile number"
      minlength="10"  pattern="[0-9]{10}" inputmode="numeric" /></div></div>
      <div class="form-row"><div class="form-group"><label>Student Email</label><input v-model="newStudent.studentEmail" type="email" placeholder="student@example.com" /></div></div>
      <div class="form-row"><div class="form-group"><label>Emergency Contact Name</label><input v-model="newStudent.emergencyName" placeholder="e.g., Father / Mother" /></div><div class="form-group"><label>Emergency Phone</label><input v-model="newStudent.emergencyPhone" placeholder="Contact number" /></div><div class="form-group"><label>Relationship</label><input v-model="newStudent.emergencyRelation" placeholder="e.g., Father" /></div></div>

      <div class="form-row"><div class="form-group"><label>Parent Email</label><input v-model="newStudent.parentEmail" type="email" /></div><div class="form-group"><label>Guardian Name (if different)</label><input v-model="newStudent.guardianName" /></div></div>

      <h4>📚 Academic Details</h4>
      <div class="form-row"><div class="form-group"><label>Academic Year *</label><select v-model="newStudent.academicYearId" required>
  <option
    v-for="year in academicYears"
    :key="year.id"
    :value="year.id"
  >
    {{ year.academic_year }}
  </option>
</select></div><div class="form-group"><label>Grade *</label>
  <select v-model="newStudent.grade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select>


</div><div class="form-group"><label>Section *</label><select v-model="newStudent.section"><option v-for="section in sectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option></select></div></div>


      <div class="form-group"><label>Student Type *</label><select v-model="newStudent.studentType"><option value="Continuing">Continuing (was here last year)</option><option value="New Admission">New Admission (joined this year)</option></select></div>

      <!-- Previous Year Details (Continuing) -->
      <div v-if="newStudent.studentType === 'Continuing'" class="conditional-section">
        <h4><i class="fas fa-history"></i> Previous Academic Year Details</h4>
        <div class="form-row"><div class="form-group"><label>Previous Grade</label><select v-model="newStudent.previousGrade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select></div><div class="form-group"><label>Previous Section</label><select v-model="newStudent.previousSection"><option v-for="section in sectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option></select></div></div>
        <div class="form-row"><div class="form-group"><label>Previous Academic Year</label><select v-model="newStudent.previousAcademicYear"><option>2022-2023</option><option>2023-2024</option></select></div><div class="form-group"><label>Percentage / GPA</label><input v-model="newStudent.previousPercentage" placeholder="e.g., 85% or 3.6" /></div></div>
        <div class="form-row"><div class="form-group"><label>Class Rank</label><input v-model="newStudent.previousRank" placeholder="e.g., 5 / 40" /></div><div class="form-group"><label>Remarks</label><input v-model="newStudent.previousRemarks" placeholder="Achievements, improvement areas" /></div></div>
      </div>

      <!-- Previous School Details (New Admission) -->
      <div v-if="newStudent.studentType === 'New Admission'" class="conditional-section">
        <h4><i class="fas fa-building"></i> Previous School Details</h4>
        <div class="form-row"><div class="form-group"><label>Previous School Name</label><input v-model="newStudent.previousSchoolName" /></div><div class="form-group"><label>School Location</label><input v-model="newStudent.previousSchoolLocation" /></div></div>
        <div class="form-row"><div class="form-group"><label>Last Attended Grade</label><select v-model="newStudent.lastAttendedGrade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select></div><div class="form-group"><label>Last Exam Percentage</label><input v-model="newStudent.lastExamPercentage" placeholder="e.g., 78%" /></div></div>
        <div class="form-row"><div class="form-group"><label>Transfer Certificate Received</label><select v-model="newStudent.tcReceived"><option value="true">Yes</option><option value="false">No</option></select></div><div class="form-group"><label>Reason for Leaving</label><input v-model="newStudent.reasonForLeaving" /></div></div>
        <div class="form-row"><div class="form-group"><label>Previous School Contact</label><input v-model="newStudent.previousSchoolContact" placeholder="Phone/Email" /></div><div class="form-group"><label>School Board</label><input v-model="newStudent.previousSchoolBoard" placeholder="e.g., CBSE" /></div></div>
        <div class="form-group"><label>Achievements at Previous School</label><textarea v-model="newStudent.previousSchoolAchievements" rows="2"></textarea></div>
      </div>




      <h4>🏥 Health & Transport</h4>
      <div class="form-row"><div class="form-group"><label>Allergies</label><input v-model="newStudent.allergies" placeholder="Any allergies" /></div><div class="form-group"><label>Medical Conditions</label><input v-model="newStudent.medicalConditions" /></div><div class="form-group"><label>Medications</label><input v-model="newStudent.medications" /></div></div>

      <div class="form-row"><div class="form-group"><label>Transport Required</label><select v-model="newStudent.transportRequired"><option :value="true">Yes</option><option :value="false">No</option></select></div>
    </div>

      <div
  v-if="newStudent.transportRequired"
  class="form-group"
>

  <h4>🚌 Transport Details</h4>

  <!-- Same Bus / Different Bus Option -->
  <div class="form-row">

    <div class="form-group">
  <div class="toggle-container">
    <span>Different Morning & Evening Transport</span>

    <label class="switch">
      <input
        type="checkbox"
        v-model="newStudent.differentTransport"
      />
      <span class="slider"></span>
    </label>
  </div>
</div>

  </div>

  <!-- SAME BUS FOR MORNING & EVENING -->

  <div v-if="!newStudent.differentTransport">

    <div class="form-row">

      <div class="form-group">
        <label>Select Bus</label>

        <select v-model="newStudent.busId">
          <option value="">Select Bus</option>

          <option
  v-for="bus in buses"
  :key="bus.id"
  :value="bus.id"
>
  {{ bus.busNumber }} - {{ bus.routeName }}
</option>
        </select>
      </div>

      <BusStageSelector
        v-model="newStudent.stageName"
        :bus="findBusById(newStudent.busId)"
        label="Select Stage"
        placeholder="Select Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

  </div>

  <!-- DIFFERENT MORNING & EVENING -->

  <div v-else>

    <h5 style="margin:10px 5px;">
       Morning Transport
    </h5>

    <div class="form-row">

      <div class="form-group">
        <label>Morning Bus</label>

        <select v-model="newStudent.morningBusId">

  <option value="">
    Select Morning Bus
  </option>

  <option
    v-for="bus in buses"
    :key="bus.id"
    :value="bus.id"
  >
    {{ bus.busNumber }} - {{ bus.routeName }}
  </option>

</select>
      </div>

      <BusStageSelector
        v-model="newStudent.morningStage"
        :bus="findBusById(newStudent.morningBusId)"
        label="Morning Stage"
        placeholder="Select Morning Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

    <h5 style="margin:10px 5px;">
       Evening Transport
    </h5>

    <div class="form-row">

      <div class="form-group">
        <label>Evening Bus</label>

        <select v-model="newStudent.eveningBusId">

          <option value="">Select Evening Bus</option>

          <option
            v-for="bus in buses"
            :key="bus.id"
            :value="bus.id"
          >
            {{ bus.busNumber }} - {{ bus.routeName }}
          </option>

        </select>
      </div>

      <BusStageSelector
        v-model="newStudent.eveningStage"
        :bus="findBusById(newStudent.eveningBusId)"
        label="Evening Stage"
        placeholder="Select Evening Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

  </div>

</div>

      <div class="form-group"><label>General Remarks</label><textarea v-model="newStudent.remarks" rows="2"></textarea></div>

<h4>🔐 Student Login Credentials</h4>
      <div class="form-row">
  <div class="form-group">
    <label>Username *</label>
    <input
      type="text"
      v-model="newStudent.username"
      placeholder="Enter username"
    />
  </div>

  <div class="form-group">
    <label>Password *</label>
    <input
      type="password"
      v-model="newStudent.password"
       autocomplete="new-password"
      placeholder="Enter password"
    />
  </div>
</div>
    </div>



    <div class="modal-footer">
      <button @click="closeAddModal" class="btn-cancel">Cancel</button>
      <button @click="addStudent" class="btn-primary">Add Student</button>
    </div>
  </div>
</div>

<!-- ==================== STUDENT CREDENTIALS / WHATSAPP MODAL ==================== -->
<div
  v-if="showCredentialsModal"
  class="modal-overlay"
  @click.self="closeCredentialsModal"
>
  <div class="modal-content credentials-modal">
    <div class="modal-header">
      <h2><i class="fas fa-circle-check" style="color: #16a34a;"></i> Student Added Successfully</h2>
      <button class="modal-close" @click="closeCredentialsModal">&times;</button>
    </div>

    <div class="modal-body">
      <div class="credentials-school-banner">
        <i class="fas fa-school"></i>
        <div>
          <span class="cred-banner-label">School Name</span>
          <strong>{{ createdStudentCredentials.schoolName }}</strong>
        </div>
      </div>

      <div class="credentials-summary-grid">
        <div class="cred-field">
          <span>Student Name</span>
          <strong>{{ createdStudentCredentials.studentName }}</strong>
        </div>
        <div class="cred-field">
          <span>Class</span>
          <strong>Grade {{ createdStudentCredentials.grade }} - {{ createdStudentCredentials.section }}</strong>
        </div>
        <div class="cred-field" v-if="createdStudentCredentials.studentCode">
          <span>Student Code</span>
          <strong>{{ createdStudentCredentials.studentCode }}</strong>
        </div>
        <div class="cred-field">
          <span>Username</span>
          <strong class="cred-mono">{{ createdStudentCredentials.username }}</strong>
        </div>
        <div class="cred-field">
          <span>Password</span>
          <strong class="cred-mono">{{ createdStudentCredentials.password }}</strong>
        </div>
      </div>

      <div class="form-group" style="margin-top: 14px;">
        <label><i class="fab fa-whatsapp" style="color: #16a34a;"></i> Parent WhatsApp Number</label>
        <input
          v-model="createdStudentCredentials.parentPhone"
          type="tel"
          placeholder="e.g., 9876543210 or +919876543210"
        />
        <small class="whatsapp-hint">
          Opens WhatsApp Web / App from the WhatsApp account signed in on this device. 10-digit numbers default to +91.
        </small>
      </div>

      <div class="form-group" style="margin-top: 12px;">
        <label>Message Preview</label>
        <textarea
          :value="credentialsMessage"
          rows="7"
          readonly
          class="credentials-preview-box"
        ></textarea>
      </div>
    </div>

    <div class="modal-footer">
      <button type="button" class="btn-cancel" @click="closeCredentialsModal">Close</button>
      <button
        type="button"
        class="btn-copy-credentials"
        :class="{ copied: credentialsCopied }"
        @click="copyCredentialsMessage"
      >
        <i :class="credentialsCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
        <span>{{ credentialsCopied ? 'Copied!' : 'Copy Message' }}</span>
      </button>
      <button
        type="button"
        class="btn-whatsapp-send"
        @click="sendCredentialsOnWhatsApp"
      >
        <i class="fab fa-whatsapp"></i>
        <span>Send on WhatsApp</span>
      </button>
    </div>
  </div>
</div>



<!-- ==================== IMPORT EXCEL MODAL ==================== -->

<div
  v-if="showImportModal"
  class="modal-overlay"
  @click.self="closeImportModal"
>
  <div class="modal-content import-modal">

    <div class="modal-header">
      <h2>
        <i class="fas fa-file-excel"></i>
        Import Students
      </h2>

      <button
        class="modal-close"
        @click="closeImportModal"
      >
        &times;
      </button>
    </div>


    <div class="modal-body">

      <!-- Upload Area -->

      <div
        v-if="importStudents.length === 0"
        class="excel-upload-area"
        @click="excelInput.click()"
      >

        <i class="fas fa-cloud-upload-alt"></i>

        <h3>Select Student Excel File</h3>

        <p>
          Upload the Excel template containing student details
        </p>

        <button
          type="button"
          class="btn-primary"
        >
          <i class="fas fa-file-upload"></i>
          Choose Excel File
        </button>

      </div>


      <!-- Validation Summary -->

      <div
        v-if="importStudents.length"
        class="import-summary"
      >

        <div class="import-stat">
          <span>Total Rows</span>
          <strong>{{ importStudents.length }}</strong>
        </div>

        <div class="import-stat success">
          <span>Valid</span>
          <strong>{{ validImportCount }}</strong>
        </div>

        <div class="import-stat error">
          <span>Invalid</span>
          <strong>{{ invalidImportCount }}</strong>
        </div>

      </div>


      <!-- Preview -->

      <div
        v-if="importStudents.length"
        class="import-preview"
      >

        <h3>Student Preview</h3>

        <div class="responsive-table import-preview-table">
          <table class="modern-table">
            <thead>
              <tr>
                <th>#</th>
                <!-- Basic Details -->
                <th>Student Code</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Date of Birth</th>
                <th>Gender</th>
                <th>Blood Group</th>
                <th>Nationality</th>
                <th>Aadhar</th>
                <!--Academic Details -->
                <th>Academic Year</th>
                <th>Grade</th>
                <th>Section</th>
                <th>Student Type</th>
                <!-- Contact Details -->
                <th>Address</th>
                <th>Phone</th>
                <th>Student Email</th>
                <!-- Parent Details -->
                <th>Father Name</th>
                <th>Father Occupation</th>
                <th>Mother Name</th>
                <th>Mother Occupation</th>
                <th>Parent Phone</th>
                <th>Mother Phone</th>
                <th>Guardian Name</th>
                <!-- Emergency -->
                <th>Emergency Contact</th>
                <th>Emergency Phone</th>
                <!-- Previous School -->
                <th>Previous Grade</th>
                <th>Previous Section</th>
                <th>Previous Academic Year</th>
                <th>Previous Percentage</th>
                <th>Previous Rank</th>
                <th>Previous Remarks</th>
                <th>Previous School Name</th>
                <th>Previous School Contact</th>
                <th>Previous School Address</th>
                <th>Previous School Achievements</th>
                <!-- Medical -->
                <th>Medical Conditions</th>
                <th>Allergies</th>
                <!-- Transport -->
                <th>Transport Required</th>
                <th>Different Transport</th>
                <th>Bus ID</th>
                <th>Morning Bus ID</th>
                <th>Morning Stage</th>
                <th>Evening Bus ID</th>
                <th>Evening Stage</th>
                <th>Bus Transport</th>
                <!-- Other -->
                <th>TC Received</th>
                <th>Remarks</th>
                <!-- Fees -->
                <th>Fee Discount</th>
                <!-- Status -->
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(student, index) in importStudents"
                :key="index"
              >
                <td>{{ index + 1 }}</td>
                <!-- Basic Details -->
                <td>{{ student.student_code || '—' }}</td>
                <td>{{ student.name || '—' }}</td>
                <td>{{ student.roll_no || '—' }}</td>
                <td>{{ student.dob || '—' }}</td>
                <td>{{ student.gender || '—' }}</td>
                <td>{{ student.blood_group || '—' }}</td>
                <td>{{ student.nationality || '—' }}</td>
                <td>{{ student.aadhar || '—' }}</td>
                <!-- Academic Details -->
                <td>
                  {{
                    student.academic_year_display ||
                    student.academic_year ||
                    '—'
                  }}
                </td>
                <td>{{ student.grade || '—' }}</td>
                <td>{{ student.section || '—' }}</td>
                <td>{{ student.student_type || '—' }}</td>
                <!-- Contact Details -->
                <td>{{ student.address || '—' }}</td>
                <td>{{ student.student_phone || '—' }}</td>
                <td>{{ student.student_email || '—' }}</td>
                <!-- Parent Details -->
                <td>{{ student.father_name || '—' }}</td>
                <td>{{ student.father_occupation || '—' }}</td>
                <td>{{ student.mother_name || '—' }}</td>
                <td>{{ student.mother_occupation || '—' }}</td>
                <td>{{ student.parent_phone || '—' }}</td>
                <td>{{ student.mother_phone || '—' }}</td>
                <td>{{ student.guardian_name || '—' }}</td>
                <!-- Emergency -->
                <td>{{ student.emergency_contact || '—' }}</td>
                <td>{{ student.emergency_phone || '—' }}</td>
                <!-- Previous School -->
                <td>{{ student.previous_grade || '—' }}</td>
                <td>{{ student.previous_section || '—' }}</td>
                <td>{{ student.previous_academic_year || '—' }}</td>
                <td>{{ student.previous_percentage || '—' }}</td>
                <td>{{ student.previous_rank || '—' }}</td>
                <td>{{ student.previous_remarks || '—' }}</td>
                <td>{{ student.previous_school_name || '—' }}</td>
                <td>{{ student.previous_school_contact || '—' }}</td>
                <td>{{ student.previous_school_address || '—' }}</td>
                <td>{{ student.previous_school_achievements || '—' }}</td>
                <!-- Medical -->
                <td>{{ student.medical_conditions || '—' }}</td>
                <td>{{ student.allergies || '—' }}</td>
                <!-- Transport -->
                <td>
                  {{
                    student.transport_required == 1
                      ? 'Yes'
                      : 'No'
                  }}
                </td>
                <td>
                  {{
                    student.different_transport == 1
                      ? 'Yes'
                      : 'No'
                  }}
                </td>
                <td>{{ student.bus_id || '—' }}</td>
                <td>{{ student.morning_bus_id || '—' }}</td>
                <td>{{ student.morning_stage || '—' }}</td>
                <td>{{ student.evening_bus_id || '—' }}</td>
                <td>{{ student.evening_stage || '—' }}</td>
                <td>
                  {{
                    student.bus_transport == 1
                      ? 'Yes'
                      : 'No'
                  }}
                </td>
                <!-- Other -->
                <td>
                  {{
                    student.tc_received == 1
                      ? 'Yes'
                      : 'No'
                  }}
                </td>
                <td>{{ student.remarks || '—' }}</td>
                <!-- Fees -->
                <td>{{ student.fee_discount || '—' }}</td>
                <!-- Status -->
                <td>
                  <span
                    v-if="student._valid"
                    class="import-valid"
                  >
                    <i class="fas fa-check-circle"></i>
                    Valid
                  </span>

                  <span
                    v-else
                    class="import-invalid"
                    :title="student._errors.join(', ')"
                  >
                    <i class="fas fa-times-circle"></i>
                    Invalid
                  </span>

                </td>

              </tr>

            </tbody>

          </table>

        </div>

      </div>


      <div
        v-if="importMessage"
        class="import-message"
        :class="{ error: importError }"
      >
        {{ importMessage }}
      </div>

    </div>


    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="closeImportModal"
      >
        Cancel
      </button>


      <button
        v-if="importStudents.length"
        class="btn-primary"
        @click="excelInput.click()"
      >
        <i class="fas fa-sync"></i>
        Change File
      </button>


      <button
        v-if="importStudents.length"
        class="btn-primary"
        :disabled="validImportCount === 0 || importingStudents"
        @click="importStudentsToDatabase"
      >

        <i
          :class="
            importingStudents
              ? 'fas fa-spinner fa-spin'
              : 'fas fa-database'
          "
        ></i>

        {{
          importingStudents
            ? 'Importing...'
            : `Import ${validImportCount} Students`
        }}

      </button>

    </div>

  </div>
</div>
    <!-- ==================== EDIT STUDENT MODAL ==================== -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
      <div class="modal-content wide-modal">
        <div class="modal-header">
          <h2><i class="fas fa-edit"></i> Edit Student</h2>
          <button class="modal-close" @click="closeEditModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-row"><div class="form-group"><label>Full Name *</label><input v-model="editStudentData.name" type="text" /></div><div class="form-group"><label>Date of Birth</label><input v-model="editStudentData.dob" type="date" /></div></div>
          <div class="form-row"><div class="form-group"><label>Gender</label><select v-model="editStudentData.gender"><option>Male</option><option>Female</option><option>Other</option></select></div><div class="form-group"><label>Blood Group</label><select v-model="editStudentData.bloodGroup"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select></div><div class="form-group"><label>Nationality</label><input v-model="editStudentData.nationality" /></div></div>
          <div class="form-row"><div class="form-group"><label>Aadhar / ID Number</label><input v-model="editStudentData.aadhar" /></div><div class="form-group"><label>Roll Number</label><input v-model="editStudentData.rollNo" /></div></div>
          <div class="form-group"><label>Address</label><textarea v-model="editStudentData.address" rows="2"></textarea></div>
          <h4>🔐 Student Login Credentials</h4>

            <div class="form-row">

              <div class="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  v-model="editStudentData.username"
                  placeholder="Enter username"
                />
              </div>

              <div class="form-group">
                <label>Password</label>
                <input
                  type="password"
                  v-model="editStudentData.password"
                  autocomplete="new-password"
                  placeholder="Leave blank to keep current password"
                />
              </div>

            </div>
          <h4>📞 Contact Details</h4>
          <div class="form-row"><div class="form-group"><label>Student Phone</label><input v-model="editStudentData.studentPhone" /></div><div class="form-group"><label>Student Email</label><input v-model="editStudentData.studentEmail" type="email" /></div></div>
          <div class="form-row"><div class="form-group"><label>Emergency Contact Name</label><input v-model="editStudentData.emergencyName" /></div><div class="form-group"><label>Emergency Phone</label><input v-model="editStudentData.emergencyPhone" /></div><div class="form-group"><label>Relationship</label><input v-model="editStudentData.emergencyRelation" /></div></div>

          <h4>📚 Academic Details</h4>
          <div class="form-row"><div class="form-group"><label>Academic Year</label><select v-model="editStudentData.academicYearId">
  <option
    v-for="year in academicYears"
    :key="year.id"
    :value="year.id"
  >
    {{ year.academic_year }}
  </option>
</select></div><div class="form-group"><label>Grade</label><select v-model="editStudentData.grade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select></div><div class="form-group"><label>Section</label><select v-model="editStudentData.section"><option v-for="section in sectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option></select></div></div>


          <div class="form-group"><label>Student Type</label><select v-model="editStudentData.studentType"><option value="Continuing">Continuing</option><option value="New Admission">New Admission</option></select></div>

          <div v-if="editStudentData.studentType === 'Continuing'" class="conditional-section">
            <h4>Previous Academic Year</h4>
            <div class="form-row"><div class="form-group"><label>Previous Grade</label><select v-model="editStudentData.previousGrade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select></div><div class="form-group"><label>Previous Section</label><select v-model="editStudentData.previousSection"><option v-for="section in sectionsList" :key="section.id" :value="section.value">Section {{ section.value }}</option></select></div></div>
            <div class="form-row"><div class="form-group"><label>Previous Academic Year</label><select v-model="editStudentData.previousAcademicYear"><option>2022-2023</option><option>2023-2024</option></select></div><div class="form-group"><label>Percentage / GPA</label><input v-model="editStudentData.previousPercentage" /></div></div>
            <div class="form-row"><div class="form-group"><label>Class Rank</label><input v-model="editStudentData.previousRank" /></div><div class="form-group"><label>Remarks</label><input v-model="editStudentData.previousRemarks" /></div></div>
          </div>
          <div v-if="editStudentData.studentType === 'New Admission'" class="conditional-section">
            <h4>Previous School Details</h4>
            <div class="form-row"><div class="form-group"><label>Previous School Name</label><input
  type="text"
  v-model="editStudentData.previousSchoolName"
/></div><div class="form-group"><label>School Location</label><input v-model="editStudentData.previousSchoolLocation" /></div></div>
            <div class="form-row"><div class="form-group"><label>Last Attended Grade</label><select v-model="editStudentData.lastAttendedGrade"><option v-for="grade in gradesList" :key="grade.id" :value="grade.value">Grade {{ grade.value }}</option></select></div><div class="form-group"><label>Last Exam Percentage</label><input v-model="editStudentData.lastExamPercentage" /></div></div>
            <div class="form-row"><div class="form-group"><label>Transfer Certificate Received</label><select v-model="editStudentData.tcReceived"><option value="true">Yes</option><option value="false">No</option></select></div><div class="form-group"><label>Reason for Leaving</label><input v-model="editStudentData.reasonForLeaving" /></div></div>
            <div class="form-row"><div class="form-group"><label>Previous School Contact</label><input v-model="editStudentData.previousSchoolContact" /></div><div class="form-group"><label>School Board</label><input v-model="editStudentData.previousSchoolBoard" /></div></div>
            <div class="form-group"><label>Achievements at Previous School</label><textarea v-model="editStudentData.previousSchoolAchievements" rows="2"></textarea></div>
          </div>

          <h4>👪 Parents</h4>
          <div class="form-row"><div class="form-group"><label>Father's Name</label><input v-model="editStudentData.fatherName" /></div><div class="form-group"><label>Father's Occupation</label><input v-model="editStudentData.fatherOccupation" /></div><div class="form-group"><label>Father's Phone</label><input v-model="editStudentData.fatherPhone" /></div></div>
          <div class="form-row"><div class="form-group"><label>Mother's Name</label><input v-model="editStudentData.motherName" /></div><div class="form-group"><label>Mother's Occupation</label><input v-model="editStudentData.motherOccupation" /></div><div class="form-group"><label>Mother's Phone</label><input v-model="editStudentData.motherPhone" /></div></div>
          <div class="form-row"><div class="form-group"><label>Parent Email</label><input v-model="editStudentData.parentEmail" /></div><div class="form-group"><label>Guardian Name</label><input v-model="editStudentData.guardianName" /></div></div>

          <h4>🏥 Health & Transport</h4>
          <div class="form-row"><div class="form-group"><label>Allergies</label><input v-model="editStudentData.allergies" /></div><div class="form-group"><label>Medical Conditions</label><input v-model="editStudentData.medicalConditions" /></div><div class="form-group"><label>Medications</label><input v-model="editStudentData.medications" /></div></div>

          <div class="form-row"><div class="form-group"><label>Transport Required</label><select v-model="editStudentData.transportRequired"><option :value="true">Yes</option><option :value="false">No</option></select></div></div>
          <div
  v-if="editStudentData.transportRequired"
  class="form-group"
>
  <h4>🚌 Transport Details</h4>

  <div class="form-row">
    <div class="form-group">
  <div class="toggle-container">
    <span>Different Morning & Evening Transport</span>

    <label class="switch">
      <input
        type="checkbox"
        v-model="editStudentData.differentTransport"
      />
      <span class="slider"></span>
    </label>
  </div>
</div>
  </div>

  <!-- SAME BUS -->

  <div v-if="!editStudentData.differentTransport">

    <div class="form-row">

      <div class="form-group">
        <label>Select Bus</label>

        <select v-model="editStudentData.busId">
          <option value="">Select Bus</option>

          <option
            v-for="bus in buses"
            :key="bus.id"
            :value="bus.id"
          >
            {{ bus.busNumber }} - {{ bus.routeName }}
          </option>

        </select>
      </div>

      <BusStageSelector
        v-model="editStudentData.stageName"
        :bus="findBusById(editStudentData.busId)"
        label="Select Stage"
        placeholder="Select Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

  </div>

  <!-- DIFFERENT MORNING & EVENING -->

  <div v-else>

    <h5 style="margin: 0px 10px;">Morning Transport</h5>

    <div class="form-row">

      <div class="form-group">
        <label style="margin: 5px 10px;">Morning Bus</label>

        <select v-model="editStudentData.morningBusId">

          <option value="">Select Morning Bus</option>

          <option
            v-for="bus in buses"
            :key="bus.id"
            :value="bus.id"
          >
            {{ bus.busNumber }} - {{ bus.routeName }}
          </option>

        </select>
      </div>

      <BusStageSelector
        v-model="editStudentData.morningStage"
        :bus="findBusById(editStudentData.morningBusId)"
        label="Morning Stage"
        placeholder="Select Morning Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

    <h5 style="margin: 5px 10px 0 10px;">Evening Transport</h5>

    <div class="form-row ">

      <div class="form-group">
        <label style="margin: 5px 10px;">Evening Bus</label>

        <select v-model="editStudentData.eveningBusId">

          <option value="">Select Evening Bus</option>

          <option
            v-for="bus in buses"
            :key="bus.id"
            :value="bus.id"
          >
            {{ bus.busNumber }} - {{ bus.routeName }}
          </option>

        </select>
      </div>

      <BusStageSelector
        v-model="editStudentData.eveningStage"
        :bus="findBusById(editStudentData.eveningBusId)"
        label="Evening Stage"
        placeholder="Select Evening Stage"
        @stage-created="handleBusStageCreated"
      />

    </div>

  </div>

</div>


        </div>
        <div class="modal-footer">
          <button @click="closeEditModal" class="btn-cancel">Cancel</button>
          <button @click="updateStudent" class="btn-primary">Update Student</button>
        </div>
      </div>
    </div>


    <!-- Add/Edit Grade Modal -->
    <div v-if="showGradeModal" class="modal-overlay" @click.self="closeGradeModal">
      <div class="modal-content small-modal"><div class="modal-header"><h2>{{ gradeModalTitle }}</h2><button class="modal-close" @click="closeGradeModal">&times;</button></div><div class="modal-body"><div class="form-group">
  <label>Grade Number</label>
  <input
    v-model.number="gradeForm.value"
    type="number"
    min="1"
    max="12"
  />
</div>

<div class="form-group">
  <label>Select Sections</label>

  <div
    v-for="section in sectionsList"
    :key="section.id"
    style="margin-bottom:8px"
  >
    <label>
      <input
        type="checkbox"
        :value="section.id"
        v-model="gradeForm.sections"
      />

      Section {{ section.value }}
    </label>
  </div>
</div></div><div class="modal-footer"><button @click="closeGradeModal" class="btn-cancel">Cancel</button><button @click="saveGrade" class="btn-primary">Save</button></div></div>
    </div>

    <!-- Add/Edit Section Modal -->
    <div v-if="showSectionModal" class="modal-overlay" @click.self="closeSectionModal">
      <div class="modal-content small-modal"><div class="modal-header"><h2>{{ sectionModalTitle }}</h2><button class="modal-close" @click="closeSectionModal">&times;</button></div><div class="modal-body"><div class="form-group"><label>Section Name</label><input v-model="sectionForm.value" maxlength="2" /></div></div><div class="modal-footer"><button @click="closeSectionModal" class="btn-cancel">Cancel</button><button @click="saveSection" class="btn-primary">Save</button></div></div>
    </div>


<div
  v-if="showFeeManagement"
  class="modal-overlay"
>
  <div
    class="modal-content"
    style="max-width:1350px;width:95%;padding:2% 2%"
  >

  <div class="table-header">
  <h2>Fee Structure Management</h2>

  <div class="header-actions">

  <select
  v-model="feeAcademicYear"
  class="fee-year-select"
  @change="loadFeeStructures"
>
  <option
    v-for="year in academicYears"
    :key="year.id"
    :value="year.id"
  >
    {{ year.academic_year }}
  </option>
</select>



  <button
    class="btn-primary"
    @click="saveAllFees"
  >
    Save All
  </button>

  <button
    type="button"
    class="fee-close-btn"
    @click="showFeeManagement = false"
    aria-label="Close Fee Structure Management"
  >
    &times; Close
  </button>

</div>
</div>

  <table class="modern-table">
    <thead>
      <tr>
        <th>Grade</th>
        <th>Include Book Fee</th>
        <th>Term 1</th>
        <th>Term 2</th>
        <th>Term 3</th>
        <th>Annual Fee</th>
        <th >Book Fee</th>

        <th>Total Fee</th>
      </tr>
    </thead>

    <tbody>

      <tr
        v-for="fee in feeStructures"
        :key="fee.id"
      >
        <td>{{ fee.grade_name }}</td>
        <td>
  <label class="book-fee-toggle">
    <input
      type="checkbox"
      v-model="fee.include_book_fee"
      true-value="1"
      false-value="0"
    >
    <span class="slider"></span>
  </label>
</td>

        <td>
          <input class="manage-fees"
              type="number"
              v-model.number="fee.term1_fee"
              @input="updateAnnualFee(fee)"
            >
        </td>

        <td>
          <input  class="manage-fees"
  type="number"
  v-model.number="fee.term2_fee"
  @input="updateAnnualFee(fee)"
>
        </td>

        <td>
          <input
  type="number" class="manage-fees"
  v-model.number="fee.term3_fee"
  @input="updateAnnualFee(fee)"
>
        </td>



        <td>
          <input class="manage-fees"
            type="number"
            v-model.number="fee.annual_fee"
            @input="splitAnnualFee(fee)"
          >
        </td>
        <td>
  <input
    v-if="fee.include_book_fee == 0"
    class="manage-fees"
    type="number"
    v-model.number="fee.book_fee"
    @input="updateAnnualFee(fee)"
  >

  <span
    v-else
    style="
      display:block;
      width:100%;
      text-align:center;
      color:#999;
    "
  >
    -
  </span>
</td>
        <td>
   ₹{{ calculateTotalFee(fee) }}
</td>

      </tr>

    </tbody>

  </table>

</div>
</div>

  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>

/* =========================================
   IMPORT STUDENTS MODAL
========================================= */

.modal-overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 99999 !important;

  display: flex !important;
  align-items: center !important;
  justify-content: center !important;

  padding: 20px !important;

  background: rgba(15, 23, 42, 0.72) !important;

  backdrop-filter: blur(7px) !important;
  -webkit-backdrop-filter: blur(7px) !important;
}


/* =========================================
   MAIN IMPORT POPUP
========================================= */

.import-modal {
  width: min(950px, 96vw) !important;
  max-height: 88vh !important;

  display: flex !important;
  flex-direction: column !important;

  overflow: hidden !important;

  background: #ffffff !important;

  border-radius: 20px !important;

  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.35) !important;

  animation: importModalShow 0.25s ease-out !important;
}


@keyframes importModalShow {

  from {
    opacity: 0;
    transform: translateY(20px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

}


/* =========================================
   HEADER
========================================= */

.import-modal .modal-header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;

  padding: 18px 24px !important;

  border-bottom: 1px solid #e5e7eb !important;

  background: #ffffff !important;

  flex-shrink: 0 !important;
}


.import-modal .modal-header h2 {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;

  margin: 0 !important;

  font-size: 21px !important;
  font-weight: 700 !important;

  color: #1e293b !important;
}


.import-modal .modal-header h2 i {
  color: #2176d2 !important;
  font-size: 20px !important;
}


/* CLOSE BUTTON */

.import-modal .modal-close {
  width: 36px !important;
  height: 36px !important;

  border: none !important;
  border-radius: 10px !important;

  background: #f1f5f9 !important;

  color: #64748b !important;

  font-size: 26px !important;
  line-height: 1 !important;

  display: flex !important;
  align-items: center !important;
  justify-content: center !important;

  cursor: pointer !important;

  transition: 0.2s !important;
}


.import-modal .modal-close:hover {
  background: #fee2e2 !important;
  color: #dc2626 !important;

  transform: rotate(90deg);
}


/* =========================================
   MODAL BODY
========================================= */

.import-modal .modal-body {
  flex: 1 !important;

  overflow-y: auto !important;

  padding: 24px !important;

  background: #f8fafc !important;
}


/* SCROLLBAR */

.import-modal .modal-body::-webkit-scrollbar {
  width: 7px;
}

.import-modal .modal-body::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.import-modal .modal-body::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 20px;
}


/* =========================================
   EXCEL UPLOAD POPUP
========================================= */

.excel-upload-area {
  min-height: 300px !important;

  display: flex !important;
  flex-direction: column !important;

  align-items: center !important;
  justify-content: center !important;

  text-align: center !important;

  padding: 45px 30px !important;

  border: 2px dashed #93c5fd !important;

  border-radius: 18px !important;

  background:
    linear-gradient(
      135deg,
      #eff6ff,
      #ffffff
    ) !important;

  cursor: pointer !important;

  transition: all 0.25s ease !important;
}


.excel-upload-area:hover {
  border-color: #2563eb !important;

  background:
    linear-gradient(
      135deg,
      #dbeafe,
      #ffffff
    ) !important;

  transform: translateY(-2px);

  box-shadow:
    0 12px 30px rgba(37, 99, 235, 0.12);
}


/* UPLOAD ICON */

.excel-upload-area > i {
  width: 70px !important;
  height: 70px !important;

  display: flex !important;
  align-items: center !important;
  justify-content: center !important;

  margin-bottom: 18px !important;

  border-radius: 20px !important;

  background: #2563eb !important;

  color: white !important;

  font-size: 30px !important;

  box-shadow:
    0 10px 25px rgba(37, 99, 235, 0.3);
}


/* UPLOAD TITLE */

.excel-upload-area h3 {
  margin: 0 0 8px !important;

  font-size: 22px !important;

  color: #1e293b !important;

  font-weight: 700 !important;
}


/* UPLOAD DESCRIPTION */

.excel-upload-area p {
  margin: 0 0 22px !important;

  font-size: 15px !important;

  color: #64748b !important;
}


/* =========================================
   BUTTONS
========================================= */

.import-modal .btn-primary {
  border: none !important;

  border-radius: 10px !important;

  padding: 11px 20px !important;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #1d4ed8
    ) !important;

  color: white !important;

  font-size: 14px !important;
  font-weight: 600 !important;

  cursor: pointer !important;

  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;

  gap: 8px !important;

  white-space: nowrap !important;

  box-shadow:
    0 6px 16px rgba(37, 99, 235, 0.22) !important;

  transition: all 0.2s ease !important;
}


.import-modal .btn-primary:hover:not(:disabled) {
  transform: translateY(-2px) !important;

  box-shadow:
    0 10px 22px rgba(37, 99, 235, 0.3) !important;
}


.import-modal .btn-primary:disabled {
  opacity: 0.55 !important;

  cursor: not-allowed !important;

  box-shadow: none !important;
}


/* =========================================
   IMPORT SUMMARY
========================================= */

.import-summary {
  display: grid !important;

  grid-template-columns:
    repeat(3, minmax(0, 1fr)) !important;

  gap: 15px !important;

  margin-bottom: 22px !important;
}


.import-stat {
  padding: 18px !important;

  border-radius: 14px !important;

  background: #ffffff !important;

  border: 1px solid #e2e8f0 !important;

  display: flex !important;
  flex-direction: column !important;

  gap: 7px !important;

  box-shadow:
    0 4px 15px rgba(15, 23, 42, 0.05) !important;
}


.import-stat span {
  font-size: 13px !important;

  font-weight: 600 !important;

  color: #64748b !important;
}


.import-stat strong {
  font-size: 28px !important;

  font-weight: 700 !important;

  color: #1e293b !important;
}


.import-stat.success {
  border-color: #bbf7d0 !important;

  background: #f0fdf4 !important;
}


.import-stat.success strong {
  color: #16a34a !important;
}


.import-stat.error {
  border-color: #fecaca !important;

  background: #fef2f2 !important;
}


.import-stat.error strong {
  color: #dc2626 !important;
}

.import-btn{
  background:rgb(25, 144, 25)!important;
}
/* =========================================
   STUDENT PREVIEW
========================================= */
/* =========================================
   IMPORT STUDENT PREVIEW
========================================= */

.import-preview {
  width: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.import-preview-table {
  width: 100%;

  /* Show all students until modal reaches screen limit */
  max-height: 60vh;

  overflow-x: auto;
  overflow-y: auto;

  border: 1px solid #dbe3ee;
  border-radius: 14px;

  background: #ffffff;

  scrollbar-width: thin;
}

/* Table */

.import-preview-table table {
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
}

/* Sticky Header */

.import-preview-table thead {
  position: sticky;
  top: 0;
  z-index: 20;
}

.import-preview-table th {
  position: sticky;
  top: 0;

  padding: 14px 16px;

  background: #f4f7fb;
  color: #475569;

  font-size: 12px;
  font-weight: 700;

  text-transform: uppercase;
  white-space: nowrap;

  border-bottom: 1px solid #dbe3ee;
}

/* Student Rows */

.import-preview-table td {
  padding: 16px;

  color: #334155;
  font-size: 14px;

  white-space: normal;
  word-break: break-word;

  border-bottom: 1px solid #edf1f5;
}

.import-preview-table tbody tr {
  height: auto;
}

.import-preview-table tbody tr:last-child td {
  border-bottom: none;
}

.import-preview-table tbody tr:hover {
  background: #f8fbff;
}

/* Scrollbar */

.import-preview-table::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.import-preview-table::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.import-preview-table::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 10px;
}

.import-preview-table::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

/* =========================================
   STUDENT DIRECTORY PAGINATION
========================================= */

.table-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.page-size-control {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  font-weight: 500;
  color: #475569;
}

.page-size-select {
  padding: 5px 10px;
  border-radius: 20px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.page-size-select:hover,
.page-size-select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 4px 20px;
  border-top: 1px solid #eef2ff;
  flex-wrap: wrap;
  gap: 12px;
}

.pagination-info {
  font-size: 0.84rem;
  color: #64748b;
  font-weight: 500;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #ffffff;
  color: #1e293b;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background: #eff6ff;
  border-color: #3b82f6;
  color: #1d4ed8;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
  padding: 0 4px;
}

@media (max-width: 640px) {
  .pagination-section {
    flex-direction: column;
    justify-content: center;
    text-align: center;
  }
}

.fee-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.fee-close-btn:hover {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #dc2626;
}

.credentials-modal {
  max-width: 560px;
}

.credentials-school-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  margin-bottom: 14px;
}

.credentials-school-banner i {
  font-size: 1.25rem;
  color: #2563eb;
}

.cred-banner-label {
  display: block;
  font-size: 0.7rem;
  color: #475569;
  font-weight: 600;
}

.credentials-school-banner strong {
  font-size: 0.95rem;
  color: #0f172a;
}

.credentials-summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.cred-field {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
}

.cred-field span {
  display: block;
  font-size: 0.7rem;
  color: #64748b;
  margin-bottom: 3px;
}

.cred-field strong {
  display: block;
  font-size: 0.84rem;
  color: #0f172a;
  word-break: break-word;
}

.cred-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.whatsapp-hint {
  display: block;
  margin-top: 4px;
  font-size: 0.7rem;
  color: #64748b;
}

.credentials-preview-box {
  background: #f8fafc;
  color: #1e293b;
  resize: none;
  line-height: 1.45;
}

.btn-copy-credentials {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
  padding: 8px 14px;
  border-radius: 24px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-copy-credentials.copied {
  background: #dcfce7;
  border-color: #86efac;
  color: #15803d;
}

.btn-whatsapp-send {
  border: none;
  background: #16a34a;
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 24px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-whatsapp-send:hover {
  background: #15803d;
}

@media (max-width: 540px) {
  .credentials-summary-grid {
    grid-template-columns: 1fr;
  }
}

.student-name-stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.teacher-added-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f3e8ff;
  color: #7e22ce;
  font-size: 11px;
  font-weight: 700;
}

</style>
<script setup>

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import * as XLSX from 'xlsx'
import { copyToClipboard } from '@/utils/clipboard'
import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'

const setupLoaded = ref(false)
const showSetupPrompt = ref(false)
const setupPromptMessage = ref('')


const excelInput = ref(null)

const showImportModal = ref(false)

const importStudents = ref([])

const importingStudents = ref(false)

const importMessage = ref('')

const importError = ref(false)

const validImportCount = computed(() => {
  return importStudents.value.filter(
    student => student._valid
  ).length
})

const invalidImportCount = computed(() => {
  return importStudents.value.filter(
    student => !student._valid
  ).length
})

const hasActiveAcademicYear = computed(() =>
  academicYears.value.some(y => Number(y.is_active) === 1)
)

const ensureClassSetup = async (message = '') => {
  if (!setupLoaded.value) {
    await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
    setupLoaded.value = true
  }
  if (
    hasActiveAcademicYear.value &&
    sectionsList.value.length > 0 &&
    gradesList.value.length > 0
  ) {
    showSetupPrompt.value = false
    return true
  }
  setupPromptMessage.value =
    message ||
    (!hasActiveAcademicYear.value
      ? 'No active academic year found. Please add and activate an academic year in Settings before adding students.'
      : 'Before adding students for this academic year, please add sections first and then add grades in Class Management.')
  showSetupPrompt.value = true
  return false
}

const openImportExcel = async () => {
  if (
    !(await ensureClassSetup(
      'Before importing students for this academic year, please ensure an active academic year, sections, and grades are added.'
    ))
  ) {
    return
  }

  importStudents.value = []

  importMessage.value = ''

  importError.value = false

  showImportModal.value = true

}


const closeImportModal = () => {

  showImportModal.value = false

  importStudents.value = []

  importMessage.value = ''

  importError.value = false

  if (excelInput.value) {
    excelInput.value.value = ''
  }

}


const normalizeValue = (value) => {

  if (
    value === null ||
    value === undefined
  ) {
    return ''
  }

  return String(value).trim()

}


const normalizeBoolean = (value) => {

  const val = String(value || '')
    .trim()
    .toLowerCase()

  return (
    val === 'yes' ||
    val === 'true' ||
    val === '1'
  )
    ? 1
    : 0

}


const normalizeGrade = (grade) => {

  if (
    grade === null ||
    grade === undefined ||
    grade === ''
  ) {
    return ''
  }

  const value = String(grade).trim()

  // Excel may contain:
  // Grade 1
  // grade 1
  // 1

  return value
    .replace(/^grade\s*/i, '')
    .trim()

}


const normalizeAcademicYear = (year) => {

  const value = String(year || '').trim()

  if (!value) return ''

  /*
  |--------------------------------------------------------------------------
  | If Excel already has academic year ID
  |--------------------------------------------------------------------------
  */

  const byId = academicYears.value.find(
    item =>
      String(item.id) === value
  )

  if (byId) {
    return String(byId.id)
  }


  /*
  |--------------------------------------------------------------------------
  | If Excel has 2025-2026
  |--------------------------------------------------------------------------
  */

  const byName = academicYears.value.find(
    item =>
      String(item.academic_year)
        .trim()
        .toLowerCase()
      ===
      value.toLowerCase()
  )

  return byName
    ? String(byName.id)
    : ''
}


const validateImportStudent = (student) => {

  const errors = []


  if (!student.name) {
    errors.push('Name required')
  }


  if (!student.academic_year) {
    errors.push('Invalid academic year')
  }


  if (!student.grade) {
    errors.push('Grade required')
  }


  if (!student.section) {
    errors.push('Section required')
  }


  if (!student.student_type) {
    errors.push('Student type required')
  }


  return errors

}


const handleExcelUpload = async (event) => {

  const file = event.target.files?.[0]

  if (!file) return


  importMessage.value = ''

  importError.value = false


  try {

    const data =
      await file.arrayBuffer()


    const workbook =
      XLSX.read(
        data,
        {
          type: 'array',
          cellDates: true
        }
      )


    const firstSheetName =
      workbook.SheetNames.find(
        name =>
          name.toLowerCase() !==
          'instructions'
      )


    if (!firstSheetName) {

      throw new Error(
        'Students sheet not found'
      )

    }


    const worksheet =
      workbook.Sheets[firstSheetName]


    const rows =
      XLSX.utils.sheet_to_json(
        worksheet,
        {
          defval: '',
          raw: false
        }
      )


    if (!rows.length) {

      importStudents.value = []

      importMessage.value =
        'No student data found in Excel'

      importError.value = true

      return

    }


    importStudents.value =
      rows
        .filter(row => {

          return Object.values(row)
            .some(
              value =>
                String(value).trim() !== ''
            )

        })
        .map((row, index) => {

          /*
          |--------------------------------------------------------------------------
          | Convert Excel values
          |--------------------------------------------------------------------------
          */

          const student = {

            ...row,

            _row: index + 2,

            name:
              normalizeValue(row.name),

            student_code:
              normalizeValue(row.student_code),

            roll_no:
              normalizeValue(row.roll_no),

            academic_year:
              normalizeAcademicYear(
                row.academic_year
              ),

            academic_year_display:
              normalizeValue(
                row.academic_year
              ),

            grade:
              normalizeGrade(
                row.grade
              ),

            section:
              normalizeValue(
                row.section
              ),

            student_type:
              normalizeValue(
                row.student_type
              ) || 'Continuing',

            dob:
              normalizeValue(
                row.dob
              ),

            gender:
              normalizeValue(
                row.gender
              ),

            blood_group:
              normalizeValue(
                row.blood_group
              ),

            nationality:
              normalizeValue(
                row.nationality
              ),

            aadhar:
              normalizeValue(
                row.aadhar
              ),

            transport_required:
              normalizeBoolean(
                row.transport_required
              ),

            different_transport:
              normalizeBoolean(
                row.different_transport
              ),

            tc_received:
              normalizeBoolean(
                row.tc_received
              ),

            bus_transport:
              normalizeBoolean(
                row.bus_transport
              )

          }


          const errors =
            validateImportStudent(student)


          student._errors = errors

          student._valid =
            errors.length === 0


          return student

        })


    importMessage.value =
      `${importStudents.value.length} student records loaded`

  } catch (error) {

    console.error(
      'Excel Error:',
      error
    )

    importStudents.value = []

    importMessage.value =
      'Unable to read Excel file'

    importError.value = true

  }

}

const importStudentsToDatabase = async () => {

  const validStudents =
    importStudents.value
      .filter(
        student =>
          student._valid
      )
      .map(student => {

        const studentData = { ...student }

        delete studentData._row
        delete studentData._valid
        delete studentData._errors
        delete studentData.academic_year_display

        return studentData

      })


  if (!validStudents.length) {

    alert(
      'There are no valid students to import'
    )

    return

  }


  if (
    !confirm(
      `Import ${validStudents.length} students into the database?`
    )
  ) {
    return
  }


  importingStudents.value = true

  importMessage.value = ''

  importError.value = false


  try {

    const res =
      await axios.post(
        `${BASE_API}/students/import_excel.php`,
        {
          students:
            validStudents
        }
      )


    if (res.data.success) {

      importMessage.value =
        `${res.data.inserted || 0} students imported successfully`


      if (
        res.data.failed > 0
      ) {

        importMessage.value +=
          `, ${res.data.failed} failed`

      }


      await loadStudents()


      setTimeout(() => {

        closeImportModal()

      }, 1500)

    } else {

      importMessage.value =
        res.data.message ||
        'Import failed'

      importError.value = true

    }

  } catch (error) {

    console.error(
      'Import Error:',
      error
    )

    importMessage.value =
      error.response?.data?.message ||
      'Failed to import students'

    importError.value = true

  } finally {

    importingStudents.value = false

  }

}
const router = useRouter()
import BASE_API from '@/config/api'
import BusStageSelector from '@/components/BusStageSelector.vue'
const goToPromotionPage = () => {
    router.push('/StudentPromotion')
}
// ==================== DYNAMIC GRADES & SECTIONS ====================
const students = ref([])

const studentAcademicYear = ref('')

const filteredStudents = computed(() => {
  if (showTransferredStudents.value) {
    return students.value.filter(student => {
      return student.isTransferred === true
    })
  }

  return students.value.filter(student => {

    if (student.isTransferred) {
      return false
    }

    // Academic year
    const academicYearMatch =
      !studentAcademicYear.value ||
      String(student.academicYear) ===
        String(studentAcademicYear.value)

    // ==============================
    // GRADE FILTER
    // ==============================

    let gradeMatch = true

    if (filterGrade.value !== 'all') {

      const selectedGrade = gradesList.value.find(
        grade =>
          String(grade.id) ===
          String(filterGrade.value)
      )

      if (selectedGrade) {

        const studentGrade =
          Number(student.grade)

        gradeMatch =
          String(student.grade) === String(selectedGrade.id) ||
          studentGrade === Number(selectedGrade.value)

      } else {
        gradeMatch = false
      }
    }

    // ==============================
    // SECTION FILTER
    // ==============================

    const sectionMatch =
      filterSection.value === 'all' ||
      String(student.section).trim().toUpperCase() ===
        String(filterSection.value).trim().toUpperCase()

    // ==============================
    // STUDENT TYPE
    // ==============================

    const typeMatch =
      filterStudentType.value === 'all' ||
      student.studentType === filterStudentType.value

    // ==============================
    // SEARCH
    // ==============================

    const searchMatch =
      !searchName.value ||
      String(student.name || '')
        .toLowerCase()
        .includes(
          searchName.value.toLowerCase()
        ) ||
      String(student.addedByTeacherName || '')
        .toLowerCase()
        .includes(
          searchName.value.toLowerCase()
        )

    return (
      academicYearMatch &&
      gradeMatch &&
      sectionMatch &&
      typeMatch &&
      searchMatch
    )
  })
})
const gradesList = ref([])


const saveGrade = async () => {

  if (!gradeForm.value.value) {
    return alert('Please enter a grade number')
  }

  if (!gradeForm.value.sections.length) {
    return alert('Select at least one section')
  }

  if (gradeForm.value.id) {
    await updateGrade()
    return
  }

  try {
    const res = await axios.post(
      `${BASE_API}/grades/create.php`,
      {
        grade_name: `Grade ${gradeForm.value.value}`,
        grade_value: gradeForm.value.value,
        section_ids: gradeForm.value.sections
      }
    )

    if (res.data?.success) {
      await loadGrades()
      closeGradeModal()
    } else {
      alert(res.data?.message || 'Failed to save grade')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to save grade')
  }
}



const updateGrade = async () => {

  try {
    const res = await axios.post(
      `${BASE_API}/grades/update.php`,
      {
        id: gradeForm.value.id,
        grade_name: `Grade ${gradeForm.value.value}`,
        grade_value: gradeForm.value.value,
        section_ids: gradeForm.value.sections
      }
    )

    if (res.data?.success) {
      await loadGrades()
      closeGradeModal()
    } else {
      alert(res.data?.message || 'Failed to update grade')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to update grade')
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
    console.error(err)
  }
}

const getGradeName = (gradeId) => {
  const grade = gradesList.value.find(
    g => String(g.id) === String(gradeId)
  )

  return grade?.name || `Grade ${gradeId}`
}

onMounted(async () => {
  await loadSchoolSettings()
  await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
  setupLoaded.value = true

  const activeYear = academicYears.value.find(
    y => Number(y.is_active) === 1
  )

  if (activeYear) {
    feeAcademicYear.value = activeYear.id
    studentAcademicYear.value = String(activeYear.id)
  }

  await Promise.allSettled([
    loadStudents(),
    loadFeeStructures(),
    loadBuses()
  ])

  // ============================

  const followupStudent = localStorage.getItem("followupStudent")

  if (followupStudent) {

      const data = JSON.parse(followupStudent)

      await openAddModal()

      if (showAddModal.value) {
        pendingFollowupId.value = data.id ? String(data.id) : null

      newStudent.value.name = data.student_name || ""
      newStudent.value.fatherName = data.parent_name || ""
      newStudent.value.fatherPhone = data.phone || ""
      newStudent.value.motherName = data.mother_name || ""
      newStudent.value.motherPhone = data.mother_phone || ""
      newStudent.value.studentPhone = data.student_phone || data.phone || ""
      newStudent.value.parentEmail = data.email || ""
      newStudent.value.address = data.address || ""

      newStudent.value.grade = data.grade ? Number(data.grade) || data.grade : ""

      newStudent.value.dob = data.dob || ""
      newStudent.value.gender = data.gender || ""
      newStudent.value.bloodGroup = data.blood_group || "O+"
      newStudent.value.aadhar = data.aadhar || ""

      newStudent.value.studentType = "New Admission"
      newStudent.value.previousSchoolName = data.previous_school || ""
      newStudent.value.lastAttendedGrade = data.last_grade || null
      newStudent.value.lastExamPercentage = data.percentage || ""
      newStudent.value.reasonForLeaving = data.admission_reason || ""
      newStudent.value.remarks = data.notes || ""

      localStorage.removeItem("followupStudent")
      }
  }
})
const sectionsList = ref([])
const filteredSectionsList = computed(() => {
  if (filterGrade.value === 'all') {
    return []
  }

  const grade = gradesList.value.find(
    g => String(g.id) === String(filterGrade.value)
  )

  if (!grade) {
    return []
  }

  let sectionIds = []

  if (Array.isArray(grade.sections)) {
    sectionIds = grade.sections.map(item => {
      if (item && typeof item === 'object') {
        return String(item.section_id)
      }

      return String(item)
    })
  }

  else if (typeof grade.sections === 'string') {
    try {
      const parsed = JSON.parse(grade.sections)

      if (Array.isArray(parsed)) {
        sectionIds = parsed.map(item => {
          if (item && typeof item === 'object') {
            return String(item.section_id)
          }

          return String(item)
        })
      }
    } catch  {
      console.error('Invalid section_ids:', grade.sections)
    }
  }

  return sectionsList.value.filter(section =>
    sectionIds.includes(String(section.id))
  )
})

const activeAcademicYearName = computed(() => {

  const activeYear = academicYears.value.find(
    y => Number(y.is_active) === 1
  )

  return activeYear?.academic_year || ''

})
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

  } catch(error) {
    console.error(error)
  }
}


// Grade management
const showGradeModal = ref(false)

const gradeModalTitle = ref('')

const gradeForm = ref({
  id: null,
  value: '',
  sections: []
})


const closeGradeModal = () => { showGradeModal.value = false }

// Section management
const showSectionModal = ref(false), sectionModalTitle = ref(''), sectionForm = ref({ id: null, value: '' })

const saveSection = async () => {

  const sectionValue = String(sectionForm.value.value || '').trim()
  if (!sectionValue) {
    return alert("Enter Section")
  }

  if (sectionForm.value.id) {
    await updateSection()
    return
  }

  try {
    const res = await axios.post(
      `${BASE_API}/sections/create.php`,
      {
        section_name: `Section ${sectionValue}`,
        section_value: sectionValue
      }
    )

    if (res.data?.success) {
      await loadSections()
      closeSectionModal()
    } else {
      alert(res.data?.message || 'Failed to save section')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to save section')
  }
}

const updateSection = async () => {

  const sectionValue = String(sectionForm.value.value || '').trim()
  try {
    const res = await axios.post(
      `${BASE_API}/sections/update.php`,
      {
        id: sectionForm.value.id,
        section_name: `Section ${sectionValue}`,
        section_value: sectionValue
      }
    )

    if (res.data?.success) {
      await loadSections()
      closeSectionModal()
    } else {
      alert(res.data?.message || 'Failed to update section')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to update section')
  }
}

const closeSectionModal = () => { showSectionModal.value = false }



// ==================== STUDENT DATA ====================
const academicYearStudentCount = computed(() => {

  if (!studentAcademicYear.value) {
    return students.value.length
  }

  return students.value.filter(student =>
    String(student.academicYear) === String(studentAcademicYear.value)
  ).length

})

const buses = ref([])
const findBusById = (busId) => {
  if (!busId) return null
  return buses.value.find(b => String(b.id) === String(busId)) || null
}

const handleBusStageCreated = async ({ busId, stages }) => {
  const targetBus = findBusById(busId)
  if (targetBus) {
    targetBus.stages = stages
  }
  await loadBuses()
}

const loadStudents = async () => {
  try {

    const res = await axios.get(
      `${BASE_API}/students/list.php`
    )

    students.value = res.data.map(student => {

      let transferDetails = null

      if (student.transfer_details) {
        try {
          transferDetails =
            typeof student.transfer_details === 'string'
              ? JSON.parse(student.transfer_details)
              : student.transfer_details
              } catch {
        console.error(
          'Invalid transfer_details:',
          student.transfer_details
        )

        transferDetails = null
      }
      }

      return {
    id: student.id,
    name: student.name,
    rollNo: student.roll_no,

    grade: Number(student.grade),
    section: String(student.section).trim(),
    studentType: student.student_type,

    academicYear: student.academic_year,

    fatherName: student.father_name,

        dob: student.dob,

        gender: student.gender,

        bloodGroup: student.blood_group,

        nationality: student.nationality,

        aadhar: student.aadhar,

        address: student.address,

        studentPhone: student.student_phone,

        studentEmail: student.student_email,

        username: student.username,

        studentCode: student.student_code,

        emergencyName: student.emergency_name,

        emergencyPhone: student.emergency_phone,

        emergencyRelation: student.emergency_relation,

        previousGrade: student.previous_grade,
        previousSection: student.previous_section,
        previousAcademicYear: student.previous_academic_year,
        previousPercentage: student.previous_percentage,
        previousRank: student.previous_rank,
        previousRemarks: student.previous_remarks,
        // =========================
// PREVIOUS SCHOOL DETAILS
// =========================

previousSchoolName: student.previous_school_name || '',
previousSchoolLocation: student.previous_school_location || '',
lastAttendedGrade: student.last_attended_grade ?? null,
lastExamPercentage: student.last_exam_percentage || '',
tcReceived: Number(student.tc_received) === 1,
reasonForLeaving: student.reason_for_leaving || '',
previousSchoolContact: student.previous_school_contact || '',
previousSchoolBoard: student.previous_school_board || '',
previousSchoolAchievements: student.previous_school_achievements || '',

        fatherOccupation: student.father_occupation,

        fatherPhone: student.father_phone,

        motherName: student.mother_name,

        motherOccupation: student.mother_occupation,

        motherPhone: student.mother_phone,

        parentEmail: student.parent_email,

        guardianName: student.guardian_name,

        allergies: student.allergies,

        medicalConditions: student.medical_conditions,

        medications: student.medications,

        transportRequired:
          student.transport_required == 1,

        bus_id: student.bus_id,

        stage_name: student.stage_name,

        different_transport:
          student.different_transport,

        morning_bus_id:
          student.morning_bus_id,

        morning_stage:
          student.morning_stage,

        evening_bus_id:
          student.evening_bus_id,

        evening_stage:
          student.evening_stage,

        remarks: student.remarks,

        source: student.source || 'admin',
        addedByTeacherId: student.added_by_teacher_id || null,
        addedByTeacherName: student.added_by_teacher_name || '',

        achievements: student.achievements
          ? JSON.parse(student.achievements)
          : [],

        complaints:
          student.complaints || '[]',

        transfer_details: transferDetails,

        isTransferred:
          !!(
            transferDetails &&
            transferDetails.status === 'transferred'
          )
      }

    })

  } catch (error) {

    console.error(
      'Error loading students:',
      error
    )

  }
}

const loadBuses = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/transport/get_buses.php`
)

    buses.value = res.data.data || []

  } catch (error) {
    console.error(error)
  }
}


// ==================== FILTERS & STATE ====================
const searchName = ref('')
const filterGrade = ref('all')
const filterSection = ref('all')
const filterStudentType = ref('all')
const showAddModal = ref(false)
const showEditModal = ref(false)

// Navigate to the dedicated student detail page instead of toggling a local profile view
const viewProfile = (student) => {
  router.push(`/StudentdetailPage/${student.id}`)
}

const showTransferredStudents = ref(false)

const transferredStudents = computed(() => {
  return students.value.filter(student => {
    return student.isTransferred === true
  })
})
const editStudentData = ref({})

// ==================== METHODS ====================
const clearFilters = () => { searchName.value = ''; filterGrade.value = 'all'; filterSection.value = 'all'; filterStudentType.value = 'all' }

// ==================== PAGINATION ====================
const pageSizeOptions = [10, 20, 30, 100]
const pageSize = ref(10)
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredStudents.value.length / pageSize.value))
)

const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredStudents.value.slice(start, start + pageSize.value)
})

const paginationStart = computed(() =>
  filteredStudents.value.length === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1
)

const paginationEnd = computed(() =>
  Math.min(currentPage.value * pageSize.value, filteredStudents.value.length)
)

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

watch(
  [
    searchName,
    studentAcademicYear,
    filterGrade,
    filterSection,
    filterStudentType,
    showTransferredStudents,
    pageSize
  ],
  () => {
    currentPage.value = 1
  }
)

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal
  }
})

const deleteStudent = async (id) => {

  if (!confirm('Delete this student permanently?')) return

  try {

    const res = await axios.post(
  `${BASE_API}/students/delete.php`,
  { id }
)

    if (res.data.success) {

      await loadStudents()

      alert('Student deleted successfully')

    } else {
      alert(res.data.message || 'Delete failed')
    }

  } catch (error) {
    console.error(error)
    alert('Error deleting student')
  }
}
const schoolSettings = ref({
  schoolName: '',
  schoolCode: ''
})

const loadSchoolSettings = async () => {
  try {
    const res = await axios.get(`${BASE_API}/settings/get.php`)
    const s = res.data?.settings || {}
    schoolSettings.value = {
      schoolName: s.school_name || '',
      schoolCode: s.school_code || ''
    }
  } catch (err) {
    console.error('Failed to load school settings:', err)
  }
}

const showCredentialsModal = ref(false)
const pendingFollowupId = ref(null)
const credentialsCopied = ref(false)
let credentialsCopyTimer = null

const createdStudentCredentials = ref({
  schoolName: '',
  studentName: '',
  studentCode: '',
  grade: '',
  section: '',
  username: '',
  password: '',
  parentPhone: ''
})

const credentialsMessage = computed(() => {
  const c = createdStudentCredentials.value
  const lines = [
    `Hello Parent,`,
    ``,
    `Welcome to ${c.schoolName || 'our school'}!`,
    `Student portal login credentials for *${c.studentName}* (Grade ${c.grade} - Section ${c.section}):`
  ]
  if (c.studentCode) {
    lines.push(`Student Code: ${c.studentCode}`)
  }
  lines.push(`Username: ${c.username}`)
  lines.push(`Password: ${c.password}`)
  lines.push(``)
  lines.push(`Please keep these login details safe.`)
  return lines.join('\n')
})

const closeCredentialsModal = () => {
  showCredentialsModal.value = false
  credentialsCopied.value = false
}

const copyCredentialsMessage = async () => {
  const ok = await copyToClipboard(credentialsMessage.value)
  if (!ok) {
    alert('Unable to copy message. Please copy it manually.')
    return
  }
  credentialsCopied.value = true
  if (credentialsCopyTimer) clearTimeout(credentialsCopyTimer)
  credentialsCopyTimer = setTimeout(() => {
    credentialsCopied.value = false
  }, 2000)
}

const formatWhatsAppNumber = (rawPhone) => {
  const cleaned = String(rawPhone || '').trim().replace(/[^\d+]/g, '')
  let digits = cleaned.replace(/\+/g, '')
  if (digits.length === 10) {
    digits = `91${digits}`
  }
  return digits
}

const sendCredentialsOnWhatsApp = () => {
  const digits = formatWhatsAppNumber(createdStudentCredentials.value.parentPhone)
  if (digits.length < 10) {
    alert('Please enter a valid parent WhatsApp number.')
    return
  }
  const url = `https://wa.me/${digits}?text=${encodeURIComponent(credentialsMessage.value)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

onBeforeUnmount(() => {
  if (credentialsCopyTimer) clearTimeout(credentialsCopyTimer)
})

const openAddModal = async () => {
  if (
    !(await ensureClassSetup(
      !hasActiveAcademicYear.value
        ? 'No active academic year found. Please add and activate an academic year in Settings before adding students.'
        : 'Before adding a student for this academic year, please add sections first and then add grades in Class Management.'
    ))
  ) {
    return
  }

  newStudent.value = {
    name: '',
    grade: filterGrade.value !== 'all' ? filterGrade.value : (gradesList.value[0]?.value ?? ''),
    section: filterSection.value !== 'all' ? filterSection.value : (sectionsList.value[0]?.value ?? ''),
    rollNo: '',academicYearId: academicYears.value.find(
  y => Number(y.is_active) === 1
)?.id || '', studentType: 'Continuing', dob: '', gender: '', bloodGroup: 'O+', nationality: 'Indian', aadhar: '',username: '',
password: '',
    address: '', studentPhone: '', studentEmail: '', emergencyName: '', emergencyPhone: '', emergencyRelation: '',
    schoolName: schoolSettings.value.schoolName || 'Sunrise Public School',
    schoolCode: schoolSettings.value.schoolCode || '',
    previousGrade: null, previousSection: null, previousAcademicYear: '', previousPercentage: '', previousRank: '', previousRemarks: '',
    previousSchoolName: '', previousSchoolLocation: '', lastAttendedGrade: null, lastExamPercentage: '', tcReceived: false, reasonForLeaving: '',
    previousSchoolContact: '', previousSchoolBoard: '', previousSchoolAchievements: '',
    fatherName: '', fatherOccupation: '', fatherPhone: '', motherName: '', motherOccupation: '', motherPhone: '', parentEmail: '', guardianName: '',
    allergies: '', medicalConditions: '', medications: '', insuranceProvider: '', policyNumber: '',
    transportRequired: false,
    differentTransport: false,
    busId: '',
    stageName: '',
    morningBusId: '',
    morningStage: '',
    eveningBusId: '',
    eveningStage: '',
    academicAchievements: '', sportsAchievements: '', otherAwards: '', remarks: ''
  }
  showAddModal.value = true
}
const closeAddModal = () => {
  showAddModal.value = false
  pendingFollowupId.value = null
}
const addStudent = async () => {
  if (
    !(await ensureClassSetup(
      !hasActiveAcademicYear.value
        ? 'No active academic year found. Please add and activate an academic year in Settings before adding students.'
        : 'Before adding a student for this academic year, please add sections first and then add grades in Class Management.'
    ))
  ) {
    return
  }

  try {

    const res = await axios.post(
  `${BASE_API}/students/create.php`
,
      {
        name: newStudent.value.name,
        dob: newStudent.value.dob,
        gender: newStudent.value.gender,
        blood_group: newStudent.value.bloodGroup,
        nationality: newStudent.value.nationality,
        aadhar: newStudent.value.aadhar,

        roll_no: newStudent.value.rollNo,
        address: newStudent.value.address,
        student_phone: newStudent.value.studentPhone,
        student_email: newStudent.value.studentEmail,

        emergency_name: newStudent.value.emergencyName,
        emergency_phone: newStudent.value.emergencyPhone,
        emergency_relation: newStudent.value.emergencyRelation,

        academic_year: newStudent.value.academicYearId,
        grade: newStudent.value.grade,
        section: newStudent.value.section,
        school_name: newStudent.value.schoolName,
        school_code: newStudent.value.schoolCode,

        student_type: newStudent.value.studentType,

        previous_grade: newStudent.value.previousGrade,
        previous_section: newStudent.value.previousSection,
        previous_academic_year: newStudent.value.previousAcademicYear,
        previous_percentage: newStudent.value.previousPercentage,
        previous_rank: newStudent.value.previousRank,
        previous_remarks: newStudent.value.previousRemarks,

        previous_school_name: newStudent.value.previousSchoolName,
        previous_school_location: newStudent.value.previousSchoolLocation,
        last_attended_grade: newStudent.value.lastAttendedGrade,
        last_exam_percentage: newStudent.value.lastExamPercentage,
        tc_received: newStudent.value.tcReceived,
        reason_for_leaving: newStudent.value.reasonForLeaving,

        previous_school_contact: newStudent.value.previousSchoolContact,
        previous_school_board: newStudent.value.previousSchoolBoard,
        previous_school_achievements: newStudent.value.previousSchoolAchievements,

        father_name: newStudent.value.fatherName,
        father_occupation: newStudent.value.fatherOccupation,
        father_phone: newStudent.value.fatherPhone,

        mother_name: newStudent.value.motherName,
        mother_occupation: newStudent.value.motherOccupation,
        mother_phone: newStudent.value.motherPhone,

        parent_email: newStudent.value.parentEmail,
        guardian_name: newStudent.value.guardianName,

        allergies: newStudent.value.allergies,
        medical_conditions: newStudent.value.medicalConditions,
        medications: newStudent.value.medications,

        insurance_provider: newStudent.value.insuranceProvider,
        policy_number: newStudent.value.policyNumber,

        transport_required:
  newStudent.value.transportRequired === true ||
  newStudent.value.transportRequired === 'true'
    ? 1
    : 0,

different_transport:
  newStudent.value.differentTransport ? 1 : 0,

bus_id:
  newStudent.value.differentTransport
    ? null
    : (newStudent.value.busId || null),

stage_name:
  newStudent.value.differentTransport
    ? ''
    : (newStudent.value.stageName || ''),

morning_bus_id:
  newStudent.value.differentTransport
    ? (newStudent.value.morningBusId || null)
    : null,

morning_stage:
  newStudent.value.differentTransport
    ? (newStudent.value.morningStage || '')
    : '',

evening_bus_id:
  newStudent.value.differentTransport
    ? (newStudent.value.eveningBusId || null)
    : null,

evening_stage:
  newStudent.value.differentTransport
    ? (newStudent.value.eveningStage || '')
    : '',

        academic_achievements: '',
        sports_achievements: '',
        other_awards: '',

        remarks: newStudent.value.remarks,
        username: newStudent.value.username,
      password: newStudent.value.password,
      }
    )

    if (res.data.success) {

      const savedCredentials = {
        schoolName:
          schoolSettings.value.schoolName ||
          newStudent.value.schoolName ||
          'School Portal',
        studentName: newStudent.value.name,
        studentCode: res.data.student_code || '',
        grade: newStudent.value.grade,
        section: newStudent.value.section,
        username:
          res.data.username ||
          newStudent.value.username ||
          newStudent.value.studentEmail ||
          '',
        password: newStudent.value.password,
        parentPhone: String(
          newStudent.value.fatherPhone ||
            newStudent.value.motherPhone ||
            newStudent.value.studentPhone ||
            ''
        ).trim()
      }

      if (pendingFollowupId.value) {
        try {
          await axios.post(`${BASE_API}/followups/complete.php`, {
            id: pendingFollowupId.value,
            status: 'admitted'
          })
        } catch (followupErr) {
          console.error('Failed to mark follow-up as admitted:', followupErr)
        }
      }

      await loadStudents()

      closeAddModal()

      createdStudentCredentials.value = savedCredentials
      showCredentialsModal.value = true

    } else {

      alert(res.data.message || 'Failed to add student')

    }

  } catch (error) {

    console.error(error)

    alert('Error while adding student')

  }
}
// Edit functionality
const openEditModal = (student) => {

  console.log('EDIT STUDENT DATA:', student)

  editStudentData.value = {

    ...student,

    // =========================
    // ACADEMIC
    // =========================

    academicYearId:
      student.academicYearId ||
      student.academicYear ||
      student.academic_year_id ||
      '',

    // =========================
    // PREVIOUS SCHOOL DETAILS
    // =========================

    previousGrade:
      student.previousGrade ??
      student.previous_grade ??
      null,

    previousSection:
      student.previousSection ??
      student.previous_section ??
      '',

    previousAcademicYear:
      student.previousAcademicYear ??
      student.previous_academic_year ??
      '',

    previousPercentage:
      student.previousPercentage ??
      student.previous_percentage ??
      '',

    previousRank:
      student.previousRank ??
      student.previous_rank ??
      '',

    previousRemarks:
      student.previousRemarks ??
      student.previous_remarks ??
      '',

    previousSchoolName:
      student.previousSchoolName ??
      student.previous_school_name ??
      '',

    previousSchoolLocation:
      student.previousSchoolLocation ??
      student.previous_school_location ??
      '',

    lastAttendedGrade:
      student.lastAttendedGrade ??
      student.last_attended_grade ??
      null,

    lastExamPercentage:
      student.lastExamPercentage ??
      student.last_exam_percentage ??
      '',

    tcReceived:
      Number(
        student.tcReceived ??
        student.tc_received ??
        0
      ) === 1,

    reasonForLeaving:
      student.reasonForLeaving ??
      student.reason_for_leaving ??
      '',

    previousSchoolContact:
      student.previousSchoolContact ??
      student.previous_school_contact ??
      '',

    previousSchoolBoard:
      student.previousSchoolBoard ??
      student.previous_school_board ??
      '',

    previousSchoolAchievements:
      student.previousSchoolAchievements ??
      student.previous_school_achievements ??
      '',

    // =========================
    // TRANSPORT
    // =========================

    transportRequired:
      Number(
        student.transportRequired ??
        student.transport_required ??
        0
      ) === 1,

    differentTransport:
      Number(
        student.differentTransport ??
        student.different_transport ??
        0
      ) === 1,

    busId:
      student.busId ??
      student.bus_id ??
      '',

    stageName:
      student.stageName ??
      student.stage_name ??
      '',

    morningBusId:
      student.morningBusId ??
      student.morning_bus_id ??
      '',

    morningStage:
      student.morningStage ??
      student.morning_stage ??
      '',

    eveningBusId:
      student.eveningBusId ??
      student.evening_bus_id ??
      '',

    eveningStage:
      student.eveningStage ??
      student.evening_stage ??
      '',

    username:
      student.username || '',

    password: ''
  }

  console.log(
    'PREVIOUS SCHOOL:',
    editStudentData.value.previousSchoolName
  )

  console.log(
    'PREVIOUS LOCATION:',
    editStudentData.value.previousSchoolLocation
  )

  showEditModal.value = true
}
const closeEditModal = () => {
  showEditModal.value = false
  editStudentData.value = {}
}

const convertStudentPayload = (student) => ({
  id: student.id,
  name: student.name,
  dob: student.dob,
  gender: student.gender,
  blood_group: student.bloodGroup,
  nationality: student.nationality,
  aadhar: student.aadhar,

  roll_no: student.rollNo,
  address: student.address,

  student_phone: student.studentPhone,
  student_email: student.studentEmail,

  emergency_name: student.emergencyName,
  emergency_phone: student.emergencyPhone,
  emergency_relation: student.emergencyRelation,

  academic_year: student.academicYear,
  grade: student.grade,
  section: student.section,

  school_name: student.schoolName,
  school_code: student.schoolCode,

  student_type: student.studentType,

  father_name: student.fatherName,
  father_occupation: student.fatherOccupation,
  father_phone: student.fatherPhone,

  mother_name: student.motherName,
  mother_occupation: student.motherOccupation,
  mother_phone: student.motherPhone,

  parent_email: student.parentEmail,
  guardian_name: student.guardianName,

  allergies: student.allergies,
  medical_conditions: student.medicalConditions,
  medications: student.medications,

  transport_required: student.transportRequired ? 1 : 0,

different_transport: student.differentTransport ? 1 : 0,

bus_id: student.busId || null,
stage_name: student.stageName || '',

morning_bus_id: student.morningBusId || null,
morning_stage: student.morningStage || '',

evening_bus_id: student.eveningBusId || null,
evening_stage: student.eveningStage || '',

  remarks: student.remarks,

achievements: JSON.stringify(
  student.achievements || []
),

username: student.username || "",
  ...(String(student.password || "").trim() ? { password: String(student.password).trim() } : {})
})


const normalizeMobile = (mobile) => {

  let number = String(mobile || '').replace(/\D/g, '');

  if (number.length > 10) {
    number = number.slice(-10);
  }

  return number;
};

const matchedStudent = ref(null)
const findStudentByMobile = async (mobile) => {

  const number = normalizeMobile(mobile)

  if (number.length !== 10) {
    matchedStudent.value = null
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/students/check_mobile.php`,
      {
        mobile: number
      }
    )

    if (res.data.success && res.data.found) {

      const student = res.data.student

      matchedStudent.value = {
        id: student.id,
        name: student.name || '',
        grade: student.grade || '',
        section: student.section || '',
        studentCode: student.student_code || ''
      }

      newStudent.value.studentPhone =
        student.student_phone || ''

      newStudent.value.studentEmail =
        student.student_email || ''

      newStudent.value.fatherName =
        student.father_name || ''

      newStudent.value.fatherOccupation =
        student.father_occupation || ''

      newStudent.value.fatherPhone =
        student.father_phone || number

      newStudent.value.motherName =
        student.mother_name || ''

      newStudent.value.motherOccupation =
        student.mother_occupation || ''

      newStudent.value.motherPhone =
        student.mother_phone || ''

      newStudent.value.parentEmail =
        student.parent_email || ''

      newStudent.value.guardianName =
        student.guardian_name || ''

      newStudent.value.emergencyName =
        student.emergency_name || ''

      newStudent.value.emergencyPhone =
        student.emergency_phone || ''

      newStudent.value.emergencyRelation =
        student.emergency_relation || ''

    } else {

      matchedStudent.value = null

    }

  } catch (error) {

    console.error(
      "Mobile check API error:",
      error
    )

    matchedStudent.value = null
  }
}
const updateStudent = async () => {

  const originalStudent = students.value.find(
    s => s.id === editStudentData.value.id
  )

  try {
    if (
      originalStudent &&
      originalStudent.academicYear !== editStudentData.value.academicYear
    ) {

      const duplicate = students.value.find(
        s =>
          s.name?.trim().toLowerCase() ===
          editStudentData.value.name?.trim().toLowerCase() &&
          s.academicYear === editStudentData.value.academicYear
      )

      if (duplicate) {
        alert(
          `Student already exists for Academic Year ${editStudentData.value.academicYear}`
        )
        return
      }

      const res = await axios.post(
        `${BASE_API}/students/create.php`,
        {
          ...convertStudentPayload(editStudentData.value)
        }
      )

      if (res.data?.success) {
        alert(
          `New academic year record created successfully`
        )

        await loadStudents()
        closeEditModal()
      } else {
        alert(res.data?.message || 'Failed to create academic year record')
      }
      return
    }

    const res = await axios.post(
      `${BASE_API}/students/update.php`,
      {
        ...convertStudentPayload(editStudentData.value)
      }
    )

    if (res.data?.success) {
      alert('Student updated successfully')

      await loadStudents()
      closeEditModal()
    } else {
      alert(res.data?.message || 'Failed to update student')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to update student')
  }
}

const showFeeManagement = ref(false)

const calculateTotalFee = (fee) => {

  if (fee.include_book_fee == 1) {
    return Number(fee.annual_fee || 0)
  }

  return (
    Number(fee.annual_fee || 0) +
    Number(fee.book_fee || 0)
  )
}

const updateAnnualFee = (fee) => {

  fee.annual_fee =
    Number(fee.term1_fee || 0) +
    Number(fee.term2_fee || 0) +
    Number(fee.term3_fee || 0)

  if (fee.include_book_fee == 1) {
    fee.annual_fee += Number(fee.book_fee || 0)
    fee.book_fee = 0
  }
}

const loadFeeStructures = async () => {
  try {

    const { data } = await axios.get(
      `${BASE_API}/fees/get_fee_structure.php`,
      {
        params: {
          academic_year: feeAcademicYear.value
        }
      }
    )

    feeStructures.value = (data.data || []).map(fee => ({
      id: fee.id,
      grade_id: fee.grade_id,
      grade_name: fee.grade_name,
      grade_value: fee.grade_value,

      annual_fee: Number(fee.annual_fee || 0),
      term1_fee: Number(fee.term1_fee || 0),
      term2_fee: Number(fee.term2_fee || 0),
      term3_fee: Number(fee.term3_fee || 0),

      book_fee: Number(fee.book_fee || 0),
      include_book_fee: Number(fee.include_book_fee || 0),

      academic_year: fee.academic_year
    }))

  } catch (err) {
    console.error(err)
  }
}

const feeStructures = ref([])


const saveAllFees = async () => {

  try {

    for (const fee of feeStructures.value) {

      const res = await axios.post(
        `${BASE_API}/fees/save_fee_structure.php`,
        {
          grade_id: fee.grade_id,
          academic_year: feeAcademicYear.value,

          term1_fee: fee.term1_fee,
          term2_fee: fee.term2_fee,
          term3_fee: fee.term3_fee,

          book_fee: fee.include_book_fee ? 0 : fee.book_fee,
          include_book_fee: fee.include_book_fee ? 1 : 0,
          annual_fee: fee.annual_fee,


        }
      )

      if (!res.data?.success) {
        alert(res.data?.message || "Save Failed")
        return
      }
    }

    alert("Saved Successfully")

    await loadFeeStructures()

  } catch (err) {

    console.error(err)

    alert("Save Failed")
  }
}

const splitAnnualFee = (fee) => {

  const annual =
    Number(fee.annual_fee || 0)

  fee.term1_fee = Math.round(annual / 3)
  fee.term2_fee = Math.round(annual / 3)
  fee.term3_fee =
    annual -
    fee.term1_fee -
    fee.term2_fee
}

const academicYears = ref([])
const feeAcademicYear = ref('')

const loadAcademicYears = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    academicYears.value = res.data.data || []

    const activeYear = academicYears.value.find(
      year => Number(year.is_active) === 1
    )

    if (activeYear) {
      studentAcademicYear.value = String(activeYear.id)
      feeAcademicYear.value = activeYear.id
    }
  } catch (err) {
    console.error('Error loading academic years:', err)
    academicYears.value = []
  }
}

const newStudent = ref({
  name: '', dob: '', gender: '', bloodGroup: 'O+', nationality: 'Indian', aadhar: '',
  rollNo: '', address: '', studentPhone: '', studentEmail: '', emergencyName: '', emergencyPhone: '', emergencyRelation: '',
  academicYear: '', grade: 1, section: 'A',
  studentType: 'Continuing',
  previousGrade: null, previousSection: null, previousAcademicYear: '', previousPercentage: '', previousRank: '', previousRemarks: '',
  previousSchoolName: '', previousSchoolLocation: '', lastAttendedGrade: null, lastExamPercentage: '', tcReceived: false, reasonForLeaving: '',
  previousSchoolContact: '', previousSchoolBoard: '', previousSchoolAchievements: '',
  fatherName: '', fatherOccupation: '', fatherPhone: '', motherName: '', motherOccupation: '', motherPhone: '', parentEmail: '', guardianName: '',
  allergies: '', medicalConditions: '', medications: '',
transportRequired: false,

differentTransport: false,

busId: '',
stageName: '',

morningBusId: '',
morningStage: '',

eveningBusId: '',
eveningStage: '',

academicAchievements: '',
sportsAchievements: '',
otherAwards: '',
remarks: '',username: "",
    password: ""
})
</script>
