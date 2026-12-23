<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">
      <div class="title-row">
        <div class="icon-wrapper"><i class="fas fa-chalkboard-teacher"></i></div>
        <h1 class="title">

          Class Management
        </h1>
        <span class="active-year-badge">
          <i class="fas fa-calendar-alt"></i>
          {{ activeAcademicYearName }}
        </span>
      </div>
      <div class="header-actions">
        <button class="btn-primary" style="background:#10b981;" @click="openAddSectionModal">
          <i class="fas fa-plus-circle"></i> Add Section
        </button>
        <button class="btn-primary" @click="openAddGradeModal">
          <i class="fas fa-plus-circle"></i> Add Grade
        </button>
        <button class="btn-settings" @click="openSettingsModal">
          <i class="fas fa-cog"></i> Manage
        </button>
      </div>
    </div>

    <ClassSetupPrompt
      v-if="setupLoaded"
      mode="banner"
      :academic-year-name="activeAcademicYear?.academic_year || ''"
      :has-active-year="Boolean(activeAcademicYear?.id)"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
      :custom-action="true"
      @action="handleSetupPromptAction"
    />

    <ClassSetupPrompt
      mode="modal"
      :show="showSetupPrompt"
      :academic-year-name="activeAcademicYear?.academic_year || ''"
      :has-active-year="Boolean(activeAcademicYear?.id)"
      :has-sections="sectionsList.length > 0"
      :has-grades="gradesList.length > 0"
      :require-grades="false"
      :message="setupPromptMessage"
      :custom-action="true"
      @close="showSetupPrompt = false"
      @action="handleSetupPromptAction"
    />

    <!-- Stats Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-chalkboard"></i></div>
        <div class="stat-info">
          <h3>Total Grades</h3>
          <p class="stat-number">{{ gradesList.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-layer-group"></i></div>
        <div class="stat-info">
          <h3>Total Sections</h3>
          <p class="stat-number">{{ totalGradeSections }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-user-graduate"></i></div>
        <div class="stat-info">
          <h3>Total Students</h3>
          <p class="stat-number">{{ students.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-user-tie"></i></div>
        <div class="stat-info">
          <h3>Class Teachers</h3>
          <p class="stat-number">{{ teachers.length }}</p>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="search" type="text" placeholder="Search Grade..." class="search-input" />
      </div>
      <button @click="search = ''" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear
      </button>
    </div>

    <!-- Grade View -->
    <div v-if="!selectedGrade && !selectedSection">
      <div class="section-header">
        <div class="section-title-group">
          <h2><i class="fas fa-chalkboard-teacher"></i> Browse Grades</h2>
          <span class="section-hint">{{ filteredGrades.length }} grades found</span>
        </div>
      </div>

      <div class="grades-cards">
        <div
          v-for="grade in filteredGrades"
          :key="grade.id"
          class="grade-card"
          @click="openGrade(grade)"
        >
          <span class="grade-number">{{ grade.value }}</span>
          <span class="grade-label">Standard</span>
          <span class="grade-count">{{ getGradeSections(grade.id).length }} Sections</span>
        </div>
        <div v-if="filteredGrades.length === 0" class="empty-state">
          <i class="fas fa-folder-open"></i>
          <p>No grades found</p>
        </div>
      </div>
    </div>

    <!-- Section View -->
    <div v-if="selectedGrade && !selectedSection">
      <button class="back-btn" @click="selectedGrade = null">
        <i class="fas fa-arrow-left"></i> Back to Grades
      </button>

      <div class="section-header">
        <div class="section-title-group">
          <h2><i class="fas fa-layer-group"></i> Grade {{ selectedGrade.value }} - Sections</h2>
          <span class="section-hint">{{ getGradeSections(selectedGrade.id).length }} sections</span>
        </div>
        <div class="header-actions">
  <button
    class="btn-primary"
    style="background:#10b981;font-size:.65rem;"
    @click="openAddSectionModal"
  >
    <i class="fas fa-plus"></i>
    Add Section
  </button>

  <button
    class="btn-primary"
    style="background:#8b5cf6;font-size:.65rem;"
    @click="openSubjectModal"
  >
    <i class="fas fa-book"></i>
    Manage Subjects
  </button>
</div>
      </div>

      <div class="sections-cards">
        <div
          v-for="section in getGradeSections(selectedGrade.id)"
          :key="section.id"
          class="section-card"
          @click="openSection(section)"
        >
          <div class="section-info">
            <span class="section-name">Section {{ section.value }}</span>
            <span class="section-teacher">
              <i class="fas fa-user-tie"></i>

              {{
                teachers.find(
                  t =>
                    String(t.id) ===
                    String(
                      selectedGrade.sections?.find(
                        s =>
                          String(s.section_id) ===
                          String(section.id)
                      )?.teacher_id || ''
                    )
                )?.name || 'Not Assigned'
              }}
            </span>
            <span class="section-students">
  <i class="fas fa-user-graduate"></i>

  {{
    getSectionStudentCount(
  selectedGrade.id,
  section.value
)
  }}

  Students
</span>
          </div>
          <div class="section-actions">
            <!-- <button class="btn-icon edit" @click.stop="openEditSectionModal(section)">
              <i class="fas fa-pencil-alt"></i>
            </button>
            <button class="btn-icon delete" @click.stop="deleteSection(section.id)">
              <i class="fas fa-trash-alt"></i>
            </button> -->
            <i class="fas fa-chevron-right section-arrow"></i>
          </div>
        </div>
        <div v-if="getGradeSections(selectedGrade.id).length === 0" class="empty-state">
          <i class="fas fa-layer-group"></i>
          <p>No sections found for this grade</p>
          <button class="btn-primary" style="margin-top: 12px;" @click="openAddSectionModal">
            <i class="fas fa-plus"></i> Add Section
          </button>
        </div>
      </div>
    </div>

    <!-- Class Details -->
    <div v-if="selectedSection" class="details-view">
      <button class="back-btn" @click="selectedSection = null">
        <i class="fas fa-arrow-left"></i> Back to Sections
      </button>

      <div class="profile-mode">
        <div class="profile-header" style="background: linear-gradient(135deg, #4f46e5, #7c3aed);">
          <div class="avatar-large" style="background: rgba(255,255,255,0.2);">
            {{ selectedGrade?.value }}{{ selectedSection?.value }}
          </div>
          <div class="header-info" style="color: white;">
            <h1 style="color: white;">Grade {{ selectedGrade?.value }} - Section {{ selectedSection?.value }}</h1>
            <div class="badge-group">
              <span class="badge" style="background: rgba(255,255,255,0.2); color: white;">
                <i class="fas fa-user-tie"></i>
                  Class Teacher:
                  {{
                    teachers.find(
                      t =>
                        String(t.id) ===
                        String(selectedSection?.classTeacherId || '')
                    )?.name || 'Not Assigned'
                  }}
              </span>
              <span class="badge" style="background: rgba(255,255,255,0.2); color: white;">
                <i class="fas fa-user-graduate"></i> Students: {{ selectedSection?.studentCount || 0 }}
              </span>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs">
          <button class="tab-btn" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">
            <i class="fas fa-info-circle"></i> Class Info
          </button>
          <button class="tab-btn" :class="{ active: activeTab === 'subjects' }" @click="activeTab = 'subjects'">
            <i class="fas fa-book"></i> Subjects
          </button>
          <button class="tab-btn" :class="{ active: activeTab === 'students' }" @click="activeTab = 'students'">
            <i class="fas fa-user-graduate"></i> Students
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'homework' }"
            @click="activeTab = 'homework'"
          >
            <i class="fas fa-book-open"></i>
            Homework
          </button>

          <button
            class="tab-btn"
            :class="{ active: activeTab === 'timetable' }"
            @click="activeTab = 'timetable'"
          >
            <i class="fas fa-calendar-alt"></i>
            Timetable
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'classTest' }"
            @click="activeTab = 'classTest'"
          >
            <i class="fas fa-file-alt"></i>
            Class Test
          </button>
        </div>

        <div class="tab-content">
          <!-- Class Info Tab -->
          <div v-show="activeTab === 'info'" class="tab-pane">
            <div class="info-card">
              <h3><i class="fas fa-info-circle"></i> Class Information</h3>
              <div class="info-row">
                <span class="info-label">Grade</span>
                <span class="info-value">{{ selectedGrade?.value }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Section</span>
                <span class="info-value">{{ selectedSection?.value }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Class Teacher</span>
                <span class="info-value">
                  <select v-model="selectedSection.classTeacherId" class="teacher-select">
                    <option value="">Not Assigned</option>
                    <option
                      v-for="teacher in teachers"
                      :key="teacher.id"
                      :value="teacher.id"
                    >
                      {{ teacher.name }}
                    </option>
                  </select>
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Total Students</span>
                <span class="info-value">{{ selectedSection?.studentCount || 0 }}</span>
              </div>
            </div>
          </div>

          <!-- Subjects Tab -->
          <div v-show="activeTab === 'subjects'" class="tab-pane">
            <div class="info-card">
              <div class="section-header" style="margin: 0 0 13px 0;">
                <h3><i class="fas fa-book"></i> Subject Management</h3>
                <!-- <button class="btn-primary" @click="addSubject">
                  <i class="fas fa-plus"></i> Add Subject
                </button> -->
              </div>
              <div class="responsive-table">
                <table class="modern-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Teacher</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
  <tr v-for="(subject, index) in subjects" :key="subject.id">

    <td>
      {{ subject.name }}
    </td>

    <td>
      <select
        v-model="subject.teacher_id"
        class="teacher-select-sm"
      >
        <option value="">
          Not Assigned
        </option>

        <option
          v-for="teacher in teachers"
          :key="teacher.id"
          :value="teacher.id"
        >
          {{ teacher.name }}
        </option>
      </select>
    </td>

    <td>
      <button
        class="btn-icon delete"
        @click="removeSubject(index)"
      >
        <i class="fas fa-trash-alt"></i>
      </button>
    </td>

  </tr>

  <tr v-if="subjects.length === 0">
    <td colspan="3" class="empty-state">
      No subjects added
    </td>
  </tr>
</tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Students Tab -->
          <div v-show="activeTab === 'students'" class="tab-pane">
            <div class="info-card">
              <h3><i class="fas fa-user-graduate"></i> Students</h3>
              <div class="responsive-table">
                <table class="modern-table">
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Name</th>
                      <th>Gender</th>
                      <th>Student Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="student in sectionStudents" :key="student.id">
                      <td>{{ student.roll_no || '—' }}</td>
                      <td>{{ student.name }}</td>
                      <td>{{ student.gender || 'N/A' }}</td>
                      <td>
                        <span :class="['type-badge', student.studentType === 'Continuing' ? 'type-continuing' : 'type-new']">
                          {{ student.student_type || 'Continuing' }}
                        </span>
                      </td>
                    </tr>
                    <tr v-if="sectionStudents.length === 0">
                      <td colspan="4" class="empty-state">No students in this section</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Homework Tab -->
        <div
  v-show="activeTab === 'homework'"
  class="tab-pane"
>
  <div class="info-card">

    <div
      class="section-header"
      style="margin:0 0 15px 0;"
    >
      <h3>
        <i class="fas fa-book-open"></i>
        Homework
      </h3>

      <button
        class="btn-primary"
        @click="openHomeworkModal"
      >
        <i class="fas fa-plus"></i>
        Add Homework
      </button>
    </div>

    <!-- Date Selector -->

    <div class="homework-date-card">

      <button
        class="date-nav-btn"
        @click="previousHomeworkDate"
      >
        <i class="fas fa-chevron-left"></i>
      </button>

      <div class="date-content">

        <div class="date-label">
          Selected Date
        </div>

        <div class="date-value">
          {{ selectedHomeworkDate }}
        </div>

      </div>

      <button
        class="date-nav-btn"
        @click="nextHomeworkDate"
      >
        <i class="fas fa-chevron-right"></i>
      </button>

    </div>

    <div
      v-if="homeworkLoading"
      class="empty-state"
    >
      Loading Homework...
    </div>

    <template
      v-else-if="homeworks.length"
    >

      <div
  v-for="hw in homeworks"
  :key="hw.id"
  class="homework-card"
>
  <div class="homework-header">

    <h4>{{ hw.title }}</h4>

    <div style="display:flex;gap:2%">
       <span class="due-badge">
      Due : {{ hw.due_date }}

    </span>

      <div class="homework-actions">

    <button
      class="btn-homework edit"
      @click="editHomework(hw)"
    >
      <i class="fas fa-edit"></i>
      Edit
    </button>

    <button
      class="btn-homework delete"
      @click="deleteHomework(hw.id)"
    >
      <i class="fas fa-trash"></i>
      Delete
    </button>

  </div>
    </div>



  </div>

  <p class="homework-desc">
    {{ hw.description }}
  </p>

  <div
    v-if="hw.subject_name"
    class="subject-chip"
  >
    {{ hw.subject_name }}
  </div>



</div>

    </template>

    <div
      v-else
      class="empty-state"
    >
      <i class="fas fa-book-open"></i>

      <p>
        No homework for selected date.
      </p>
    </div>

  </div>
</div>
        <!-- Timetable Tab -->
        <div
  v-show="activeTab === 'timetable'"
  class="tab-pane"
>
  <div class="info-card">

    <div
      class="section-header"
      style="margin:0 0 15px 0;"
    >
      <h3>
        <i class="fas fa-calendar-alt"></i>
        Class Timetable
      </h3>
    </div>

    <div
      v-if="timetableLoading"
      class="empty-state"
    >
      Loading timetable...
    </div>

    <div
  v-else-if="timetable.length"
  class="responsive-table"
>

  <table class="modern-table">

    <thead>
      <tr>

        <th>DAY/TIME</th>

        <th
          v-for="period in displayPeriods"
          :key="period.period || period.time"
        >
          {{ period.time }}
        </th>

      </tr>
    </thead>

    <tbody>

      <tr
        v-for="day in displayWeekDays"
        :key="day"
      >

        <td>
          <strong>{{ day }}</strong>
        </td>

        <td
          v-for="period in displayPeriods"
          :key="period.period || period.time"
        >

          <template
            v-if="getSubjectForClass(day, period)"
          >

            <div>
              {{ getSubjectForClass(day, period) }}
            </div>

            <small
              style="
                display:block;
                color:#64748b;
                margin-top:4px;
              "
            >
              {{ getTeacherForClass(day, period) }}
            </small>

          </template>

          <template v-else>
            —
          </template>

        </td>

      </tr>

    </tbody>

  </table>

</div>

    <div
      v-else
      class="empty-state"
    >
      <i class="fas fa-calendar-times"></i>

      <p>
        No timetable configured for
        Grade {{ selectedGrade?.value }}
        Section {{ selectedSection?.value }}
      </p>
    </div>

  </div>
</div>
<!-- ===================== CLASS TEST TAB ===================== -->

<div
  v-show="activeTab === 'classTest'"
  class="tab-pane"
>

  <div class="info-card">

    <div
      class="section-header"
      style="margin-bottom:15px;"
    >

      <h3>
        <i class="fas fa-file-alt"></i>
        Class Tests
      </h3>

      <button
        class="btn-primary"
        @click="openClassTestModal"
      >
        <i class="fas fa-plus"></i>
        Add Test
      </button>

    </div>

    <div
      v-if="classTests.length"
      class="test-grid"
    >

      <div
        class="test-card"
        v-for="test in classTests"
        :key="test.id"
      >

        <div class="test-top">

          <h4>{{ test.test_name }}</h4>

          <span
            class="status-badge"
            :class="test.status.toLowerCase()"
          >
            {{ test.status }}
          </span>

        </div>

        <div class="test-body">

          <p><strong>Subject :</strong> {{ test.subject }}</p>

          <p><strong>Exam Date :</strong> {{ test.exam_date }}</p>

          <p><strong>Time :</strong> {{ test.start_time }}</p>

          <p><strong>Duration :</strong> {{ test.duration }} Minutes</p>

          <p><strong>Total Marks :</strong> {{ test.total_marks }}</p>

        </div>

        <div class="test-actions">

          <button
            class="btn-homework edit"
            @click="editClassTest(test)"
          >
            <i class="fas fa-edit"></i>
            Edit
          </button>

          <button
            class="btn-homework delete"
            @click="deleteClassTest(test.id)"
          >
            <i class="fas fa-trash"></i>
            Delete
          </button>

        </div>

      </div>

    </div>

    <div
      v-else
      class="empty-state"
    >

      <i class="fas fa-file-alt"></i>

      <p>No Class Tests Found</p>

    </div>

  </div>

</div>

        <div class="save-area">
          <button
              class="btn-primary save-btn"
              @click="saveClass"
            >
              <i class="fas fa-save"></i>
              Save Changes
            </button>

            <button
              class="btn-primary save-btn"
              style="margin-left:10px;"
              @click="saveSubjectTeachers"
            >
              <i class="fas fa-save"></i>
              Save Subject Teachers
            </button>
        </div>
      </div>
    </div>

    <!-- ==================== SETTINGS MODAL (Manage Grades & Sections) ==================== -->
    <div v-if="showSettingsModal" class="modal-overlay" @click.self="closeSettingsModal">
      <div class="modal-content settings-modal">
        <div class="modal-header">
          <h2><i class="fas fa-cogs"></i> Manage Grades & Sections</h2>
          <button class="modal-close" @click="closeSettingsModal">&times;</button>
        </div>
        <div class="modal-body settings-body">
          <!-- Grades Section -->
          <div class="settings-section">
            <div class="settings-header">
              <h3><i class="fas fa-chalkboard"></i> Grades (Class)</h3>
              <button class="btn-small" @click="openAddGradeModal"><i class="fas fa-plus"></i> Add Grade</button>
            </div>
            <div class="settings-list">
              <div v-for="grade in gradesList" :key="grade.id" class="settings-item grade-item">
                <span>Grade {{ grade.value }}</span>
                <div class="settings-item-actions">
                  <button class="icon-btn edit" @click="openEditGradeModal(grade)"><i class="fas fa-edit"></i></button>
                  <button class="icon-btn delete" @click="deleteGrade(grade.id)"><i class="fas fa-trash-alt"></i></button>
                </div>
              </div>
            </div>
          </div>

          <!-- Sections Section -->
          <div class="settings-section">
            <div class="settings-header">
              <h3><i class="fas fa-layer-group"></i> Sections</h3>
              <button class="btn-small" @click="openAddSectionModal"><i class="fas fa-plus"></i> Add Section</button>
            </div>
            <div class="settings-list">
              <div v-for="section in sectionsList" :key="section.id" class="settings-item section-item">
                <span>Section {{ section.value }}</span>
                <div class="settings-item-actions">
                  <button class="icon-btn edit" @click="openEditSectionModal(section)"><i class="fas fa-edit"></i></button>
                  <button class="icon-btn delete" @click="deleteSection(section.id)"><i class="fas fa-trash-alt"></i></button>
                </div>
              </div>
            </div>
          </div>

          <!-- Subjects Section (NEW: create/delete subjects globally, same as Teacher Management) -->
          <div class="settings-section">
            <div class="settings-header">
              <h3><i class="fas fa-book"></i> Subjects</h3>
              <button class="btn-small" @click="openSubjectModal"><i class="fas fa-plus"></i> Manage Subjects</button>
            </div>
            <div class="settings-list">
              <div v-for="subject in subjectsList" :key="subject.id" class="settings-item subject-item">
                <span>{{ subject.subject_name }}</span>
                <div class="settings-item-actions">
                  <button class="icon-btn delete" @click="removeSubjectGlobally(subject)"><i class="fas fa-trash-alt"></i></button>
                </div>
              </div>
              <div v-if="subjectsList.length === 0" class="empty-state" style="padding: 16px; font-size: 0.8rem;">
                <i class="fas fa-info-circle"></i> No subjects yet.
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeSettingsModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- ==================== ADD/EDIT GRADE MODAL (with Section Selection) ==================== -->
    <div v-if="showGradeModal" class="modal-overlay" @click.self="closeGradeModal">
      <div class="modal-content small-modal">
        <div class="modal-header">
          <h2>{{ gradeModalTitle }}</h2>
          <button class="modal-close" @click="closeGradeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Grade Number</label>
            <input
              v-model.number="gradeForm.value"
              type="number"
              min="1"
              max="12"
              placeholder="e.g., 1, 2, 3"
            />
          </div>

          <div class="form-group">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <label style="margin-bottom:0;">Select Sections</label>
              <button type="button" class="btn-small" @click="openAddSectionModal">
                <i class="fas fa-plus"></i> Add Section
              </button>
            </div>
            <div
              v-for="section in sectionsList"
              :key="section.id"
              style="margin-bottom: 8px;"
            >
              <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                <input
                  type="checkbox"
                  :value="section.id"
                  v-model="gradeForm.sections"
                />
                Section {{ section.value }}
              </label>
            </div>
            <div v-if="sectionsList.length === 0" class="empty-state" style="padding: 16px; font-size: 0.8rem;">
              <i class="fas fa-info-circle"></i> No sections available. Please add sections first.
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeGradeModal" class="btn-cancel">Cancel</button>
          <button @click="saveGrade" class="btn-primary">Save</button>
        </div>
      </div>
    </div>

    <!-- ==================== ADD/EDIT SECTION MODAL ==================== -->
    <div v-if="showSectionModal" class="modal-overlay" @click.self="closeSectionModal">
      <div class="modal-content small-modal">
        <div class="modal-header">
          <h2>{{ sectionModalTitle }}</h2>
          <button class="modal-close" @click="closeSectionModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Section Name</label>
            <input v-model="sectionForm.value" maxlength="2" placeholder="e.g., A, B, C" />
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeSectionModal" class="btn-cancel">Cancel</button>
          <button @click="saveSection" class="btn-primary">Save</button>
        </div>
      </div>
    </div>
  </div>





  <div
  v-if="showHomeworkModal"
  class="modal-overlay"
  @click.self="closeHomeworkModal"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>Add Homework</h2>

      <button
        class="modal-close"
        @click="closeHomeworkModal"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>Title</label>

        <input
          v-model="homeworkForm.title"
          type="text"
        />
      </div>

      <div class="form-group">
        <label>Description</label>

        <textarea
          v-model="homeworkForm.description"
          rows="4"
        ></textarea>
      </div>

      <div class="form-group">
        <label>Due Date</label>

        <input
          v-model="homeworkForm.due_date"
          type="date"
        />
      </div>

    </div>

    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="closeHomeworkModal"
      >
        Cancel
      </button>

      <button
        class="btn-primary"
        @click="saveHomework"
      >
        Save Homework
      </button>

    </div>

  </div>
</div>


<!-- ==================== MANAGE SUBJECTS MODAL (assign to grade + create/delete globally) ==================== -->
<div
  v-if="showSubjectModal"
  class="modal-overlay"
  @click.self="showSubjectModal=false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>
        Manage Subjects
      </h2>

      <button
        class="modal-close"
        @click="showSubjectModal=false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <!-- Add New Subject -->
      <div class="add-subject-row">
        <input
          v-model="newSubjectName"
          type="text"
          placeholder="New subject name"
          class="add-subject-input"
          @keyup.enter="addNewSubject"
        />
        <button
          class="btn-small"
          @click="addNewSubject"
        >
          <i class="fas fa-plus"></i> Add
        </button>
      </div>

      <div class="subject-hint" v-if="selectedGrade">
        Tick the subjects taught in Grade {{ selectedGrade.value }}. Use the trash icon to remove a subject completely.
      </div>
      <div class="subject-hint" v-else>
        Add or remove subjects here. Open this from a grade to also assign subjects to it.
      </div>

      <div
        v-for="subject in subjectsList"
        :key="subject.id"
        class="subject-manage-row"
      >

        <label
          style="
            display:flex;
            gap:10px;
            align-items:center;
          "
        >

          <input
            type="checkbox"
            :value="subject.id"
            v-model="selectedSubjects"
            :disabled="!selectedGrade"
          />

          {{ subject.subject_name }}

        </label>

        <button
          class="icon-btn delete"
          title="Delete subject"
          @click="removeSubjectGlobally(subject)"
        >
          <i class="fas fa-trash-alt"></i>
        </button>

      </div>

      <div v-if="subjectsList.length === 0" class="empty-state" style="padding: 16px; font-size: 0.8rem;">
        <i class="fas fa-info-circle"></i> No subjects yet. Add one above.
      </div>

    </div>

    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="showSubjectModal=false"
      >
        Cancel
      </button>

      <button
        v-if="selectedGrade"
        class="btn-primary"
        @click="saveGradeSubjects"
      >
        Save Subjects
      </button>

    </div>

  </div>
</div>

<div
  v-if="showClassTestModal"
  class="modal-overlay"
  @click.self="closeClassTestModal"
>

  <div class="modal-content">

    <div class="modal-header">

      <h2>
        {{ classTestForm.id ? 'Edit Class Test' : 'Add Class Test' }}
      </h2>

      <button
        class="modal-close"
        @click="closeClassTestModal"
      >
        ×
      </button>

    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>Test Name</label>
        <input
          v-model="classTestForm.test_name"
          type="text"
        >
      </div>

      <div class="form-group">

  <label>Subject</label>

  <input
    type="text"
    v-model="classTestForm.subject"
    placeholder="Enter Subject Name"
  >

</div>

      <div class="form-group">

        <label>Exam Date</label>

        <input
          type="date"
          v-model="classTestForm.exam_date"
        >

      </div>

      <div class="form-group">

        <label>Start Time</label>

        <input
          type="time"
          v-model="classTestForm.start_time"
        >

      </div>

      <div class="form-group">

        <label>Duration (Minutes)</label>

        <input
          type="number"
          v-model="classTestForm.duration"
        >

      </div>

      <div class="form-group">

        <label>Total Marks</label>

        <input
          type="number"
          v-model="classTestForm.total_marks"
        >

      </div>

      <div class="form-group">

        <label>Syllabus</label>

        <textarea
          rows="3"
          v-model="classTestForm.syllabus"
        ></textarea>

      </div>

      <div class="form-group">

        <label>Instructions</label>

        <textarea
          rows="3"
          v-model="classTestForm.instructions"
        ></textarea>

      </div>



    </div>

    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="closeClassTestModal"
      >
        Cancel
      </button>

      <button
        class="btn-primary"
        @click="saveClassTest"
      >
        Save Test
      </button>

    </div>

  </div>

</div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import BASE_API from '@/config/api'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'

const router = useRouter()
const setupLoaded = ref(false)
const showSetupPrompt = ref(false)
const setupPromptMessage = ref('')

// ==================== STATE ====================
const search = ref('')
const selectedGrade = ref(null)
const selectedSection = ref(null)
const activeTab = ref('info')
const showSettingsModal = ref(false)
const showGradeModal = ref(false)
const showSectionModal = ref(false)
const gradeModalTitle = ref('')
const sectionModalTitle = ref('')
const timetable = ref([])
const timetableLoading = ref(false)
const periods = ref([])
const weekDays = ref([])
const homeworks = ref([])
const homeworkLoading = ref(false)
const showHomeworkModal = ref(false)

const homeworkForm = ref({
  title: '',
  description: '',
  due_date: '',
  subject_id: ''
})

function openHomeworkModal() {

  homeworkForm.value = {

    id: null,

    title: '',

    description: '',

    due_date: '',

    subject_id: ''

  }

  showHomeworkModal.value = true

}
function editHomework(hw) {

  homeworkForm.value = {

    id: hw.id,

    title: hw.title,

    description: hw.description,

    due_date: hw.due_date,

    subject_id: hw.subject_id || ''

  }

  showHomeworkModal.value = true

}

function closeHomeworkModal() {
  showHomeworkModal.value = false
}
// ==================== DATA ====================
const gradesList = ref([])
const sectionsList = ref([])
const teachers = ref([])
const students = ref([])
const subjects = ref([])
const academicYears = ref([])
const subjectsList = ref([])
const showSubjectModal = ref(false)

const selectedSubjects = ref([])
// ==================== FORMS ====================

function openSubjectModal() {

  selectedSubjects.value = []

  try {

    if (
      selectedGrade.value?.subject_ids
    ) {

      selectedSubjects.value =
        JSON.parse(
          selectedGrade.value.subject_ids
        )

    }

  } catch {

    selectedSubjects.value = []

  }

  showSubjectModal.value = true
}
const loadSubjects = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/subjects/list.php`
)

    subjectsList.value =
      res.data.data || res.data

  } catch (err) {

    console.error(err)

  }

}

// ==================== SUBJECT CRUD (create / delete globally) ====================
// Mirrors the "Manage Subjects & Departments" capability from the
// Teacher Management page, but scoped to subjects only, and available
// directly from this Class Management page (Settings modal or the
// per-grade "Manage Subjects" modal).

const newSubjectName = ref('')

const addNewSubject = async () => {

  if (!newSubjectName.value.trim()) {
    alert('Please enter a subject name')
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/subjects/create.php`,
      { subject_name: newSubjectName.value.trim() }
    )

    if (res.data.success) {

      newSubjectName.value = ''
      await loadSubjects()
      alert('Subject added successfully')

    } else {

      alert(res.data.message || 'Failed to add subject')

    }

  } catch (err) {

    console.error(err)
    alert('Failed to add subject')

  }

}

const removeSubjectGlobally = async (subject) => {

  if (!confirm(`Delete "${subject.subject_name}"? This will remove it from all grades.`)) {
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/subjects/delete.php`,
      { id: subject.id }
    )

    if (res.data.success) {

      await loadSubjects()

      // Keep the current checkbox selection in sync
      selectedSubjects.value = selectedSubjects.value.filter(
        id => String(id) !== String(subject.id)
      )

      // Refresh the assigned-subjects table if a section is open
      if (selectedGrade.value && selectedSection.value) {
        await loadGradeSubjects()
      }

      alert('Subject deleted successfully')

    } else {

      alert(res.data.message || 'Failed to delete subject')

    }

  } catch (err) {

    console.error(err)
    alert('Failed to delete subject')

  }

}

const loadHomework = async () => {

  if (
    !selectedGrade.value ||
    !selectedSection.value
  ) return

  try {

    homeworkLoading.value = true

    const res = await axios.get(
  `${BASE_API}/homework/list.php`,
  {
    params: {
      grade_id: selectedGrade.value.id,
      section_id: selectedSection.value.id,
      academic_year_id:
        activeAcademicYear.value?.id,
      date: selectedHomeworkDate.value
    }
  }
)

    homeworks.value =
      res.data.data || []

  } catch (err) {

    console.error(err)

    homeworks.value = []

  } finally {

    homeworkLoading.value = false

  }

}
const saveGradeSubjects = async () => {

  try {

    console.log('Saving...', {
      grade_id: selectedGrade.value.id,
      subject_ids: selectedSubjects.value
    })

    const res = await axios.post(
  `${BASE_API}/grades/save_subjects.php`,
  {
    grade_id: selectedGrade.value.id,
    subject_ids: selectedSubjects.value
  }
)

    if (res.data?.success) {
      alert('Subjects Saved Successfully')
      showSubjectModal.value = false
      await loadGrades()
    } else {
      alert(res.data?.message || 'Failed To Save Subjects')
    }

  } catch (err) {

    console.error(err)

    alert('Failed To Save Subjects')

  }

}
const loadGradeSubjects = async () => {

  if (!selectedGrade.value) {
    subjects.value = []
    return
  }

  try {

    const grade = gradesList.value.find(
      g => String(g.id) === String(selectedGrade.value.id)
    )

    console.log('Selected Grade:', grade)

    if (!grade) {
      subjects.value = []
      return
    }

    let subjectIds = []

    if (grade.subject_ids) {

      try {

        subjectIds =
          typeof grade.subject_ids === 'string'
            ? JSON.parse(grade.subject_ids)
            : grade.subject_ids

      } catch (e) {

        console.error('Subject Parse Error', e)

        subjectIds = []

      }

    }

    console.log('Subject IDs:', subjectIds)
    console.log('Subjects List:', subjectsList.value)

    subjects.value = subjectsList.value
      .filter(subject =>
        subjectIds.map(String).includes(
          String(subject.id)
        )
      )
      .map(subject => {

  let teacherId = ''

  const sectionData =
    selectedGrade.value?.sections?.find(
      s =>
        String(s.section_id) ===
        String(selectedSection.value?.id || '')
    )

  const subjectTeacher =
    sectionData?.subject_teachers?.find(
      st =>
        String(st.subject_id) ===
        String(subject.id)
    )

  if (subjectTeacher) {
    teacherId = subjectTeacher.teacher_id || ''
  }

  return {
    id: subject.id,
    name: subject.subject_name || subject.name,
    teacher_id: teacherId
  }

})

    console.log(
      'Final Subjects:',
      subjects.value
    )

  } catch (err) {

    console.error(err)

    subjects.value = []

  }

}

const saveSubjectTeachers = async () => {

  if (!selectedGrade.value || !selectedSection.value) {
    alert('Grade or Section not selected')
    return
  }

  try {

    const subjectTeachers = subjects.value.map(subject => ({
      subject_id: subject.id,
      teacher_id:
        subject.teacher_id
          ? subject.teacher_id
          : null
    }))

    console.log('Saving Subject Teachers:', {
      grade_id: selectedGrade.value.id,
      section_id: selectedSection.value.id,
      subject_teachers: subjectTeachers
    })

    const res = await axios.post(
      `${BASE_API}/grades/save_subject_teachers.php`,
      {
        grade_id: selectedGrade.value.id,
        section_id: selectedSection.value.id,
        subject_teachers: subjectTeachers
      }
    )

    if (res.data.success) {

      alert('Subject teachers assigned successfully')

      await loadGrades()
      await loadGradeSubjects()

    } else {

      alert(
        res.data.message ||
        'Failed to save subject teachers'
      )

    }

  } catch (error) {

    console.error(error)

    alert('Failed to save subject teachers')

  }

}
const saveHomework = async () => {

  if (!activeAcademicYear.value?.id) {
    alert('Please set an active academic year first')
    return
  }

  if (!selectedGrade.value?.id || !selectedSection.value?.id) {
    alert('Please select a grade and section')
    return
  }

  if (!String(homeworkForm.value.title || '').trim()) {
    alert('Please enter a homework title')
    return
  }

  if (!homeworkForm.value.due_date) {
    alert('Please select a due date')
    return
  }

  try {

    const isEditing = Boolean(homeworkForm.value.id)
    const url = isEditing
      ? `${BASE_API}/homework/update.php`
      : `${BASE_API}/homework/create.php`

    const res = await axios.post(url, {

      id: homeworkForm.value.id || null,

      academic_year_id:
        activeAcademicYear.value.id,

      grade_id:
        selectedGrade.value.id,

      section_id:
        selectedSection.value.id,

      title:
        String(homeworkForm.value.title).trim(),

      description:
        homeworkForm.value.description,

      due_date:
        homeworkForm.value.due_date,

      subject_id:
        homeworkForm.value.subject_id || ''

    })

    if (res.data?.success) {
      alert(
        isEditing
          ? 'Homework Updated Successfully'
          : 'Homework Added Successfully'
      )

      await loadHomework()

      closeHomeworkModal()
    } else {
      alert(
        res.data?.message ||
        (isEditing ? 'Failed To Update Homework' : 'Failed To Save Homework')
      )
    }

  } catch (err) {

    console.error(err)

    alert(
      err.response?.data?.message ||
      (homeworkForm.value.id
        ? 'Failed To Update Homework'
        : 'Failed To Save Homework')
    )

  }

}
const loadPeriods = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/timetable/periods.php`
)

    periods.value = res.data || []

  } catch (err) {

    console.error(err)

  }

}

const loadDays = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/timetable/days.php`
)

    weekDays.value = res.data || []

  } catch (err) {

    console.error(err)

  }

}
const gradeForm = ref({
  id: null,
  value: '',
  sections: [],
  subjects: []
})
const sectionForm = ref({ id: null, value: '' })



const deleteHomework = async (id) => {

  if (!confirm('Delete this homework?'))
    return

  try {

    const res = await axios.post(
      `${BASE_API}/homework/delete.php`,
      { id }
    )

    if (res.data?.success) {
      await loadHomework()
      alert('Homework deleted successfully')
    } else {
      alert(res.data?.message || 'Failed to delete homework')
    }

  } catch (err) {

    console.error(err)

    alert(err.response?.data?.message || 'Failed to delete homework')

  }

}

// ==================== COMPUTED ====================
const totalGradeSections = computed(() =>
  gradesList.value.reduce((total, grade) => total + getGradeSections(grade.id).length, 0)
)

const filteredGrades = computed(() => {
  if (!search.value) return gradesList.value
  return gradesList.value.filter(g =>
    String(g.value).toLowerCase().includes(search.value.toLowerCase())
  )
})

const sectionStudents = computed(() => {

  if (!selectedGrade.value || !selectedSection.value) {
    return []
  }

  const selectedGradeId = String(selectedGrade.value.id)
  const selectedGradeValue = String(
    selectedGrade.value.value || ''
  )
    .trim()
    .toUpperCase()

  const selectedSectionId = String(
    selectedSection.value.id
  )

  const selectedSectionValue = String(
    selectedSection.value.value || ''
  )
    .trim()
    .toUpperCase()

  return students.value.filter(student => {

    const studentGradeId = String(
      student.grade_id ??
      student.gradeId ??
      student.grade ??
      ''
    )

    const studentGradeValue = String(
      student.grade ??
      student.grade_value ??
      ''
    )
      .trim()
      .toUpperCase()

    const studentSection = String(
      student.section ??
      student.section_value ??
      ''
    )
      .trim()
      .toUpperCase()

    const studentSectionId = String(
      student.section_id ??
      student.sectionId ??
      ''
    )

    const gradeMatches =
      studentGradeId === selectedGradeId ||
      studentGradeValue === selectedGradeValue

    const sectionMatches =
      studentSection === selectedSectionValue ||
      studentSectionId === selectedSectionId

    return gradeMatches && sectionMatches
  })
})

// ==================== METHODS ====================
function getGradeSections(gradeId) {

  const grade = gradesList.value.find(
    g => g.id === gradeId
  )

  if (!grade) return []

  let sectionIds = []

  if (Array.isArray(grade.sections)) {

    sectionIds = grade.sections.map(section => {

      if (
        section &&
        typeof section === 'object' &&
        section.section_id
      ) {
        return String(section.section_id)
      }

      return String(section)

    })

  }

  return sectionsList.value.filter(
    s => sectionIds.includes(String(s.id))
  )
}

async function openGrade(grade) {

  selectedGrade.value = grade
  selectedSection.value = null

  await loadGradeSubjects()

}

const loadTimetable = async () => {

  if (!selectedGrade.value || !selectedSection.value) {
    timetable.value = []
    return
  }

  try {

    timetableLoading.value = true

    const gradeId =
      selectedGrade.value.id ??
      selectedGrade.value.value ??
      selectedGrade.value.grade_id ??
      selectedGrade.value

    const sectionId =
      selectedSection.value.id ??
      selectedSection.value.section_id ??
      selectedSection.value.value ??
      selectedSection.value

    console.log('========== TIMETABLE REQUEST ==========')
    console.log('Selected Grade:', selectedGrade.value)
    console.log('Selected Section:', selectedSection.value)
    console.log('Grade ID:', gradeId)
    console.log('Section ID:', sectionId)

    const res = await axios.get(
  `${BASE_API}/timetable/list.php`,
  {
    params: {
      grade: gradeId,
      section: sectionId
    }
  }
)

    console.log('========== TIMETABLE RESPONSE ==========')
    console.log(res.data)

    if (Array.isArray(res.data)) {
      timetable.value = res.data
    }
    else if (
      res.data &&
      Array.isArray(res.data.data)
    ) {
      timetable.value = res.data.data
    }
    else {
      timetable.value = []
    }

    console.log(
      'Timetable Records:',
      timetable.value.length
    )

  } catch (err) {

    console.error('TIMETABLE ERROR:', err)

    timetable.value = []

  } finally {

    timetableLoading.value = false

  }

}

async function openSection(section) {

  const teacherData =
    selectedGrade.value.sections?.find(
      s =>
        String(s.section_id) ===
        String(section.id)
    )

  const teacher =
    teachers.value.find(
      t =>
        String(t.id) ===
        String(teacherData?.teacher_id || '')
    )

  const studentCount =
  getSectionStudentCount(
    selectedGrade.value.id,
    section.value
  )

  selectedSection.value = {
    ...section,
    classTeacherId:
      teacherData?.teacher_id || '',
    classTeacher:
      teacher?.name || 'Not Assigned',
    studentCount
  }

  console.log(
    'Selected Section',
    selectedSection.value
  )

  await loadGradeSubjects()
  await loadTimetable()
  await loadHomework()
  await loadClassTests()
}




const saveClass = async () => {
  try {

    const res = await axios.post(
      `${BASE_API}/grades/assign_teacher.php`,
      {
        grade_id: selectedGrade.value.id,
        section_id: selectedSection.value.id,
        teacher_id:
          selectedSection.value.classTeacherId
      }
    )

    if (res.data?.success) {
      alert('Class Teacher Assigned Successfully')
      await loadGrades()
    } else {
      alert(res.data?.message || 'Failed to save class teacher')
    }

  } catch (err) {

    console.error(err)
    alert(err.response?.data?.message || 'Failed to save class teacher')

  }
}
// ==================== LOAD DATA FROM API ====================
const loadGrades = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/grades/list.php`
)

    gradesList.value =
      (res.data.data || res.data).map(g => {

        let sections = []

        if (
          Array.isArray(g.section_ids) &&
          g.section_ids.length
        ) {

          try {

            if (
              typeof g.section_ids[0] === 'string' &&
              g.section_ids[0].startsWith('[')
            ) {

              sections = JSON.parse(
                g.section_ids[0]
              )

            } else {

              sections = g.section_ids

            }

          } catch (e) {

            console.error(
              'Section parse error',
              e
            )

          }

        }

        return {
  id: g.id,
  value: Number(g.grade_value),
  name: g.grade_name,
  sections,
  subject_ids: g.subject_ids || '[]'
}

      })

    console.log(
      'Grades Loaded',
      gradesList.value
    )

  } catch (err) {

    console.error(err)

  }

}
const loadStudents = async () => {
  try {

    const res = await axios.get(
      `${BASE_API}/students/class_student_list.php`
    )

    const apiStudents =
      res.data.data || res.data || []

    students.value = apiStudents.map(student => ({
      ...student,

      // Normalize grade
      grade_id:
        student.grade_id ??
        student.gradeId ??
        student.grade,

      // Normalize section
      section:
        student.section ??
        student.section_value ??
        student.sectionValue ??
        '',

      // Keep original values too
      grade:
        student.grade ??
        student.grade_id ??
        '',

      student_type:
        student.student_type ??
        student.studentType ??
        'Continuing'
    }))

    console.log(
      '========== STUDENTS LOADED =========='
    )

    console.log(
      'Raw API students:',
      apiStudents
    )

    console.log(
      'Normalized students:',
      students.value
    )

  } catch (err) {

    console.error(
      'Error loading students',
      err
    )

    students.value = []
  }
}
const selectedHomeworkDate = ref(
  new Date().toISOString().split('T')[0]
)
const previousHomeworkDate = () => {

  const d = new Date(selectedHomeworkDate.value)

  d.setDate(d.getDate() - 1)

  selectedHomeworkDate.value =
    d.toISOString().split('T')[0]

  loadHomework()
}

const nextHomeworkDate = () => {

  const d = new Date(selectedHomeworkDate.value)

  d.setDate(d.getDate() + 1)

  selectedHomeworkDate.value =
    d.toISOString().split('T')[0]

  loadHomework()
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
    console.log('Sections loaded:', sectionsList.value)
  } catch (err) {
    console.error('Error loading sections:', err)
  }
}
const loadTeachers = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/teachers/list.php`
)

    teachers.value = (res.data.data || res.data)
  .filter(t => t.staff_type === 'teaching')
  .map(t => ({
    id: t.id,
    name: t.name,
    employeeId: t.employee_id,
    subject: t.subject,
    department: t.department,
    staffType: t.staff_type
  }))

    console.log('Teachers loaded:', teachers.value)

  } catch (err) {
    console.error('Error loading teachers:', err)
  }
}
const loadAcademicYears = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/academic_years/list.php`
)
    academicYears.value = res.data.data || []
    console.log('Academic years loaded:', academicYears.value)
  } catch (err) {
    console.error('Error loading academic years:', err)
  }
}

function handleSetupPromptAction(step) {
  showSetupPrompt.value = false
  if (step === 'year') {
    router.push('/Settings')
  } else if (step === 'section') {
    openAddSectionModal()
  } else if (step === 'grade') {
    openAddGradeModal()
  }
}

// ==================== GRADE CRUD ====================
async function openAddGradeModal() {
  if (!setupLoaded.value) {
    await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
    setupLoaded.value = true
  }

  if (!activeAcademicYear.value?.id) {
    setupPromptMessage.value = 'Please add and activate an academic year in Settings before adding grades.'
    showSetupPrompt.value = true
    return
  }

  if (sectionsList.value.length === 0) {
    setupPromptMessage.value = 'Grades need at least one section attached. Please add a section (e.g., A, B, C) first, then you can add grades.'
    showSetupPrompt.value = true
    return
  }

  showSetupPrompt.value = false
  gradeModalTitle.value = 'Add New Grade'
  gradeForm.value = { id: null, value: '', sections: [] }
  showGradeModal.value = true
}

function openEditGradeModal(grade) {

  gradeModalTitle.value = 'Edit Grade'

  let sections = []

  if (Array.isArray(grade.sections)) {

    sections = grade.sections.map(item => {

      if (
        item &&
        typeof item === 'object' &&
        item.section_id
      ) {
        return String(item.section_id)
      }

      return String(item)

    })

  }

  console.log('Grade Sections:', sections)

  gradeForm.value = {
    id: grade.id,
    value: grade.value,
    sections
  }

  showGradeModal.value = true
}
const activeAcademicYear = computed(() => {
  return academicYears.value.find(
    y => Number(y.is_active) === 1
  ) || null
})
const saveGrade = async () => {
  if (!activeAcademicYear.value?.id) {
    alert('Please set an active academic year first')
    return
  }

  if (!gradeForm.value.value) {
    alert('Please enter a grade number')
    return
  }

  if (!gradeForm.value.sections.length) {
    alert('Please select at least one section')
    return
  }

  try {
    const isEditing = Boolean(gradeForm.value.id)
    const res = isEditing
      ? await axios.post(
          `${BASE_API}/grades/update.php`,
          {
            id: gradeForm.value.id,
            grade_name: `Grade ${gradeForm.value.value}`,
            grade_value: gradeForm.value.value,
            academic_year_id: activeAcademicYear.value.id,
            section_ids: gradeForm.value.sections
          }
        )
      : await axios.post(
          `${BASE_API}/grades/create.php`,
          {
            grade_name: `Grade ${gradeForm.value.value}`,
            grade_value: gradeForm.value.value,
            academic_year_id: activeAcademicYear.value.id,
            section_ids: gradeForm.value.sections
          }
        )

    if (res.data?.success) {
      await loadGrades()
      closeGradeModal()
      alert(isEditing ? 'Grade updated successfully!' : 'Grade added successfully!')
    } else {
      alert(res.data?.message || 'Error saving grade')
    }
  } catch (err) {
    console.error('Error saving grade:', err)
    alert(err.response?.data?.message || 'Error saving grade')
  }
}

const deleteGrade = async (id) => {
  if (!confirm('Delete this grade? This will also remove all sections under it.')) {
    return
  }

  try {
    const res = await axios.post(
      `${BASE_API}/grades/delete.php`,
      { id }
    )

    if (res.data?.success) {
      await loadGrades()
      alert('Grade deleted successfully!')
    } else {
      alert(res.data?.message || 'Error deleting grade')
    }
  } catch (err) {
    console.error('Error deleting grade:', err)
    alert(err.response?.data?.message || 'Error deleting grade')
  }
}

function closeGradeModal() {
  showGradeModal.value = false
}

// ==================== SECTION CRUD ====================
async function openAddSectionModal() {
  if (!setupLoaded.value) {
    await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
    setupLoaded.value = true
  }

  if (!activeAcademicYear.value?.id) {
    setupPromptMessage.value = 'Please add and activate an academic year in Settings before adding sections and grades.'
    showSetupPrompt.value = true
    return
  }

  showSetupPrompt.value = false
  sectionModalTitle.value = 'Add New Section'
  sectionForm.value = { id: null, value: '' }
  showSectionModal.value = true
}

function openEditSectionModal(section) {
  sectionModalTitle.value = 'Edit Section'
  sectionForm.value = { id: section.id, value: section.value }
  showSectionModal.value = true
}

const saveSection = async () => {
  const sectionValue = String(sectionForm.value.value || '').trim()
  if (!sectionValue) {
    alert('Please enter a section name')
    return
  }

  try {
    const isEditing = Boolean(sectionForm.value.id)
    const res = isEditing
      ? await axios.post(
          `${BASE_API}/sections/update.php`,
          {
            id: sectionForm.value.id,
            section_name: `Section ${sectionValue}`,
            section_value: sectionValue
          }
        )
      : await axios.post(
          `${BASE_API}/sections/create.php`,
          {
            section_name: `Section ${sectionValue}`,
            section_value: sectionValue
          }
        )

    if (res.data?.success) {
      await loadSections()
      closeSectionModal()
      alert(isEditing ? 'Section updated successfully!' : 'Section added successfully!')

      if (!isEditing && gradesList.value.length === 0 && !showGradeModal.value && activeAcademicYear.value?.id) {
        openAddGradeModal()
      }
    } else {
      alert(res.data?.message || 'Error saving section')
    }
  } catch (err) {
    console.error('Error saving section:', err)
    alert(err.response?.data?.message || 'Error saving section')
  }
}

const deleteSection = async (id) => {
  if (!confirm('Delete this section?')) {
    return
  }

  try {
    const res = await axios.post(
      `${BASE_API}/sections/delete.php`,
      { id }
    )

    if (res.data?.success) {
      await loadSections()
      alert('Section deleted successfully!')
    } else {
      alert(res.data?.message || 'Error deleting section')
    }
  } catch (err) {
    console.error('Error deleting section:', err)
    alert(err.response?.data?.message || 'Error deleting section')
  }
}

function closeSectionModal() {
  showSectionModal.value = false
}

// ==================== SETTINGS MODAL ====================
function openSettingsModal() {
  showSettingsModal.value = true
}

function closeSettingsModal() {
  showSettingsModal.value = false
}

// ==================== ACTIVE ACADEMIC YEAR ====================
const activeAcademicYearName = computed(() => {
  const activeYear = academicYears.value.find(y => Number(y.is_active) === 1)
  return activeYear?.academic_year || 'No Active Year'
})

// ==================== MOCK DATA FOR DEMO ====================




const getSectionStudentCount = (
  gradeId,
  sectionValue
) => {

  const grade = gradesList.value.find(
    g => String(g.id) === String(gradeId)
  )

  const gradeValue = String(
    grade?.value ?? ''
  )
    .trim()
    .toUpperCase()

  const selectedSectionValue = String(
    sectionValue || ''
  )
    .trim()
    .toUpperCase()

  return students.value.filter(student => {

    const studentGradeId = String(
      student.grade_id ??
      student.gradeId ??
      ''
    )

    const studentGradeValue = String(
      student.grade ??
      student.grade_value ??
      ''
    )
      .trim()
      .toUpperCase()

    const studentSection = String(
      student.section ??
      student.section_value ??
      ''
    )
      .trim()
      .toUpperCase()

    const gradeMatches =
      studentGradeId === String(gradeId) ||
      studentGradeValue === gradeValue

    const sectionMatches =
      studentSection === selectedSectionValue

    return gradeMatches && sectionMatches
  }).length
}

const WEEKDAY_ORDER = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
]

const displayWeekDays = computed(() => {
  const configured = Array.isArray(weekDays.value) ? [...weekDays.value] : []
  const seen = new Set(configured.map(d => String(d || '').trim().toLowerCase()))

  const extra = []
  if (Array.isArray(timetable.value)) {
    for (const row of timetable.value) {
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
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB)
  })

  return [...configured, ...extra]
})

const displayPeriods = computed(() => {
  const configured = Array.isArray(periods.value) ? [...periods.value] : []
  const seen = new Set(
    configured
      .map(p => Number(p.period))
      .filter(n => Number.isFinite(n) && n > 0)
  )

  const extra = []
  if (Array.isArray(timetable.value)) {
    for (const row of timetable.value) {
      const pNo = Number(row?.period_no)
      if (!Number.isFinite(pNo) || pNo <= 0 || !row?.subject_name) continue
      if (!seen.has(pNo)) {
        seen.add(pNo)
        extra.push({
          period: pNo,
          time: row.period_time || row.time || `Period ${pNo}`
        })
      }
    }
  }

  return [...configured, ...extra].sort(
    (a, b) => Number(a.period || 0) - Number(b.period || 0)
  )
})

const getTimetableSlot = (day, period) => {
  if (!Array.isArray(timetable.value)) return null

  const normalizedDay = String(day || '').trim().toLowerCase()
  const periodNo = Number(period?.period ?? period)
  const matches = timetable.value.filter(
    item =>
      String(item.day_name || '').trim().toLowerCase() === normalizedDay &&
      Number(item.period_no) === periodNo
  )

  if (!matches.length) return null

  const activeMatches = activeAcademicYear.value?.id
    ? matches.filter(
        item => String(item.academic_year_id) === String(activeAcademicYear.value.id)
      )
    : []
  const pool = activeMatches.length ? activeMatches : matches

  const sorted = [...pool].sort((a, b) => {
    const aTime = a.created_at ? Date.parse(a.created_at) || 0 : 0
    const bTime = b.created_at ? Date.parse(b.created_at) || 0 : 0
    if (bTime !== aTime) return bTime - aTime

    const aHasTeacher = a.teacher_name || (a.teacher_id && String(a.teacher_id) !== '0') ? 1 : 0
    const bHasTeacher = b.teacher_name || (b.teacher_id && String(b.teacher_id) !== '0') ? 1 : 0
    return bHasTeacher - aHasTeacher
  })

  return sorted[0]
}

const getSubjectForClass = (day, period) => {
  return getTimetableSlot(day, period)?.subject_name || ''
}

const getTeacherForClass = (day, period) => {
  const row = getTimetableSlot(day, period)
  if (!row) return ''
  if (row.teacher_name) return row.teacher_name
  if (row.teacher_id && String(row.teacher_id) !== '0') {
    return teachers.value.find(t => String(t.id) === String(row.teacher_id))?.name || ''
  }
  return ''
}

// ==================== LIFE CYCLE ====================
onMounted(async () => {
  await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
  setupLoaded.value = true

  if (!activeAcademicYear.value?.id) {
    setupPromptMessage.value = 'Please add and activate an academic year in Settings before adding sections and grades.'
    showSetupPrompt.value = true
  } else if (sectionsList.value.length === 0) {
    setupPromptMessage.value = 'Start by adding sections (e.g., A, B, C). Once a section exists, you can add grades for this academic year.'
    showSetupPrompt.value = true
  } else if (gradesList.value.length === 0) {
    openAddGradeModal()
  }

  await Promise.allSettled([
    loadTeachers(),
    loadPeriods(),
    loadDays(),
    loadStudents(),
    loadSubjects()
  ])

  console.log('Class Management mounted with real data')
})


const classTests = ref([])

const showClassTestModal = ref(false)

const classTestForm = ref({
    id: null,
    test_name: '',
    subject: '',
    exam_date: '',
    start_time: '',
    duration: '',
    total_marks: '',
    syllabus: '',
    instructions: '',

})


function openClassTestModal() {

    classTestForm.value = {
        id: null,
        test_name: '',
        subject: '',
        exam_date: '',
        start_time: '',
        duration: '',
        total_marks: '',
        syllabus: '',
        instructions: '',

    }

    showClassTestModal.value = true
}

function closeClassTestModal() {
    showClassTestModal.value = false
}

function editClassTest(test) {

    classTestForm.value = { ...test }

    showClassTestModal.value = true
}
const saveClassTest = async () => {

    if (!activeAcademicYear.value?.id) {
        alert("Please set an active academic year first");
        return;
    }

    if (!String(classTestForm.value.test_name || '').trim()) {
        alert("Please enter test name");
        return;
    }

    if (!String(classTestForm.value.subject || '').trim()) {
        alert("Please enter subject name");
        return;
    }

    if (!classTestForm.value.exam_date) {
        alert("Please select exam date");
        return;
    }

    try {

        const url = classTestForm.value.id
            ? `${BASE_API}/class_test/update.php`
            : `${BASE_API}/class_test/create.php`;

        const res = await axios.post(url, {
            id: classTestForm.value.id,
            academic_year_id: activeAcademicYear.value.id,
            grade_id: selectedGrade.value.id,
            section_id: selectedSection.value.id,
            test_name: String(classTestForm.value.test_name).trim(),
            subject: String(classTestForm.value.subject).trim(),
            exam_date: classTestForm.value.exam_date,
            start_time: classTestForm.value.start_time,
            duration: classTestForm.value.duration,
            total_marks: classTestForm.value.total_marks,
            syllabus: classTestForm.value.syllabus,
            instructions: classTestForm.value.instructions
        });

        if (res.data?.success) {
            alert("Saved Successfully");
            await loadClassTests()
            closeClassTestModal();
        } else {
            alert(res.data?.message || "Failed to save class test");
        }

    } catch (err) {

        console.error(err);
        alert(err.response?.data?.message || "Failed to save class test");

    }

}
const loadClassTests = async () => {

    if (!selectedGrade.value || !selectedSection.value) {
        classTests.value = []
        return
    }

    try {

        const res = await axios.get(
            `${BASE_API}/class_test/list.php`,
            {
                params: {
                    academic_year_id: activeAcademicYear.value.id,
                    grade_id: selectedGrade.value.id,
                    section_id: selectedSection.value.id
                }
            }
        )

        console.log("Class Tests:", res.data)

        classTests.value = res.data.data || []

    } catch (err) {

        console.error(err)

        classTests.value = []

    }

}
</script>

<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.admin-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  padding: 20px 28px;
  background: #f8fafc;
  min-height: 100vh;
}



.active-year-badge {
  background: #2563eb;
  color: #fff;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}



.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
}

.btn-settings {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 14px;
  border-radius: 32px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s;
  color: #1e293b;
  font-size: 0.68rem;
}

.btn-settings:hover {
  background: #e2e8f0;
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
  gap: 5px;
}

.btn-clear:hover {
  background: #e2e8f0;
}

.btn-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
}

.btn-secondary {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
}

.btn-small {
  background: #eef2ff;
  border: none;
  padding: 5px 11px;
  border-radius: 24px;
  font-size: 0.64rem;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn-small:hover {
  background: #e2e8f0;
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

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 3px 6px;
  border-radius: 16px;
  transition: 0.2s;
}

.icon-btn.edit:hover {
  background: #eef2ff;
  color: #2563eb;
}

.icon-btn.delete:hover {
  background: #fee2e2;
  color: #dc2626;
}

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
  gap: 13px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(203, 213, 225, 0.4);
  transition: 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 13px 22px rgba(0, 0, 0, 0.08);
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

/* Filters Bar */
.filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
  margin-bottom: 26px;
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

/* Section Headers */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 22px 0 13px 0;
  flex-wrap: wrap;
  gap: 10px;
}

.section-title-group {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.section-title-group h2 {
  font-size: 1.04rem;
  font-weight: 600;
  margin: 0;
}

.section-hint {
  font-size: 0.64rem;
  color: #64748b;
}

/* Grade Cards */
.grades-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.grade-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.grade-card:hover {
  transform: translateY(-4px);
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.12);
}

.grade-number {
  font-size: 2rem;
  font-weight: 800;
  display: block;
  color: #0f172a;
}

.grade-label {
  font-size: 0.7rem;
  color: #64748b;
  display: block;
  margin-top: 2px;
}

.grade-count {
  font-size: 0.7rem;
  color: #3b82f6;
  font-weight: 600;
  display: block;
  margin-top: 8px;
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 12px;
}

/* Section Cards */
.sections-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.section-card {
  background: white;
  border-radius: 16px;
  padding: 18px 20px;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.section-card:hover {
  transform: translateY(-4px);
  border-color: #3b82f6;
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.12);
}

.section-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.section-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
}

.section-teacher {
  font-size: 0.8rem;
  color: #64748b;
}

.section-teacher i {
  margin-right: 4px;
}

.section-students {
  font-size: 0.8rem;
  color: #3b82f6;
  font-weight: 500;
}

.section-students i {
  margin-right: 4px;
}

.section-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-arrow {
  color: #94a3b8;
  transition: 0.2s;
  margin-left: 4px;
}

.section-card:hover .section-arrow {
  color: #3b82f6;
  transform: translateX(4px);
}

/* Back Button */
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
  padding: 8px 0;
  margin-bottom: 16px;
}

.back-btn:hover {
  text-decoration: underline;
}

/* Profile Mode */
.profile-mode {
  background: white;
  border-radius: 26px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-top: 10px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 26px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  flex-wrap: wrap;
}

.avatar-large {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  color: white;
  box-shadow: 0 10px 16px rgba(0, 0, 0, 0.1);
}

.header-info h1 {
  font-size: 1.4rem;
  margin-bottom: 8px;
  color: white;
}

.badge-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.badge {
  padding: 5px 11px;
  border-radius: 32px;
  font-size: 0.7rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

/* Tabs */
.tabs {
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  border-bottom: 1px solid #eef2ff;
  padding: 0 20px;
  gap: 3px;
}

.tab-btn {
  background: none;
  border: none;
  padding: 11px 16px;
  font-size: 0.8rem;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-bottom: 2px solid transparent;
}

.tab-btn i {
  font-size: 0.8rem;
}

.tab-btn:hover {
  color: #3b82f6;
  background: #f8fafc;
}

.tab-btn.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
}

.tab-content {
  padding: 19px 20px;
  background: #fff;
}

.tab-pane {
  animation: fade 0.2s ease;
}

@keyframes fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Info Cards */
.info-card {
  background: #f9fafb;
  border-radius: 19px;
  padding: 16px;
  margin-bottom: 19px;
}

.info-card h3 {
  font-size: 0.96rem;
  margin-bottom: 14px;
  color: #0f172a;
  border-left: 3px solid #3b82f6;
  padding-left: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  /* justify-content: space-between; */
}

.info-card h3 i {
  color: #3b82f6;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed #e2e8f0;
  flex-wrap: wrap;
}

.info-label {
  font-weight: 600;
  color: #334155;
  width: 40%;
}

.info-value {
  color: #1e293b;
  width: 55%;
  word-break: break-word;
}

/* Tables */
.responsive-table {
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
}

.modern-table th,
.modern-table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #475569;
  font-size: 0.8rem;
}

.modern-table td {
  font-size: 0.85rem;
}

/* Selects */
.teacher-select {
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-family: inherit;
  background: white;
  width: 100%;
}

.teacher-select-sm {
  padding: 4px 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-family: inherit;
  background: white;
}

/* Type Badges */
.type-badge {
  padding: 3px 10px;
  border-radius: 24px;
  font-size: 0.65rem;
  font-weight: 600;
}

.type-continuing {
  background: #dbeafe;
  color: #1e40af;
}

.type-new {
  background: #fed7aa;
  color: #9a3412;
}

/* Save Area */
.save-area {
  padding: 16px 20px 20px;
  text-align: right;
  border-top: 1px solid #eef2ff;
  background: #f9fafb;
}

.save-btn {
  padding: 10px 28px;
  background: #10b981;
}

.save-btn:hover {
  background: #059669;
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.3);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px;
  color: #64748b;
  grid-column: 1 / -1;
}

.empty-state i {
  font-size: 2rem;
  color: #cbd5e1;
  display: block;
  margin-bottom: 8px;
}

/* ==================== MODALS ==================== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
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

.settings-modal {
  max-width: 520px;
}

.small-modal {
  max-width: 380px;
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

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group label {
  font-weight: 600;
  font-size: 0.8rem;
  color: #334155;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
  font-size: 0.9rem;
}

.modal-footer {
  padding: 13px 19px;
  background: #f9fafb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Settings Modal Styles */
.settings-body {
  gap: 26px;
}

.settings-section {
  border: 1px solid #eef2ff;
  border-radius: 19px;
  padding: 13px;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 13px;
  flex-wrap: wrap;
  gap: 8px;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #f9fafb;
  border-radius: 16px;
  transition: 0.2s;
}

.settings-item:hover {
  background: #f1f5f9;
}

.settings-item-actions {
  display: flex;
  gap: 4px;
}

.grade-item {
  border-left: 3px solid #3b82f6;
}

.section-item {
  border-left: 3px solid #10b981;
}

.subject-item {
  border-left: 3px solid #8b5cf6;
}

/* Manage Subjects modal (create/delete + assign to grade) */
.add-subject-row {
  display: flex;
  gap: 8px;
}

.add-subject-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
  font-size: 0.85rem;
}

.subject-hint {
  font-size: 0.7rem;
  color: #64748b;
  margin-top: -4px;
}

.subject-manage-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 0;
  border-bottom: 1px dashed #eef2ff;
}

/* ==================== RESPONSIVE ==================== */
@media (max-width: 768px) {
  .admin-container {
    padding: 13px 16px;
  }
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-wrapper {
    width: 100%;
  }
  .header {
    flex-direction: column;
    align-items: stretch;
  }
  .header-actions {
    flex-wrap: wrap;
  }
  .cards-grid {
    grid-template-columns: 1fr 1fr;
  }
  .profile-header {
    flex-direction: column;
    text-align: center;
  }
  .badge-group {
    justify-content: center;
  }
  .info-row {
    flex-direction: column;
    gap: 4px;
  }
  .info-label,
  .info-value {
    width: 100%;
  }
  .sections-cards {
    grid-template-columns: 1fr;
  }
  .grades-cards {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  .settings-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .settings-item-actions {
    align-self: flex-end;
  }
}

@media (max-width: 480px) {
  .admin-container {
    padding: 10px 13px;
  }
  .cards-grid {
    grid-template-columns: 1fr;
  }
  .grade-number {
    font-size: 1.5rem;
  }
  .tabs {
    padding: 0 10px;
  }
  .tab-btn {
    padding: 8px 10px;
    font-size: 0.7rem;
  }
  .small-modal {
    max-width: 95%;
  }
  .settings-modal {
    max-width: 95%;
  }
}
.homework-date-card{
  display: flex;
  justify-content: space-around;
  /* background-color: #3073f04f; */
  padding: 1% 2%;
  /* border: 2px solid #2563eb; */
  border-radius: 40px;
}
.date-nav-btn{
  padding: 2%;
  color: #2563eb;
  border: none;
  background-color: #05966800;
  font-size: 22px;;
}
.date-label{
  color: #2563eb;
  font-size: 20px;
  font-weight: 700;

}
.date-value{
 color: #2563eb;
  font-size: 20px;
  font-weight: 600;
}
.date-content{
  text-align: center;
}
.homework-card{
  border-left:3px solid #2563eb ;
  padding: 1% 2%;
  margin: 1%;
  border-radius: 20px;
}


/* =========================
   HOMEWORK LIST
========================= */




.homework-header{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:15px;
  margin-bottom:12px;
}

.homework-header h4{
  margin:0;
  font-size:20px;
  font-weight:700;
  color:#0f172a;
  line-height:1.4;
}

.due-badge{
  background:#fee2e2;
  color:#dc2626;
  padding:8px 14px;
  border-radius:30px;
  font-size:12px;
  height: fit-content;
  font-weight:700;
  white-space:nowrap;
}

.homework-desc{
  color:#475569;
  line-height:1.8;
  font-size:15px;
  margin:0 0 15px;
}

.subject-chip{
  display:inline-flex;
  align-items:center;
  gap:6px;
  background:#dbeafe;
  color:#2563eb;
  padding:8px 14px;
  border-radius:30px;
  font-size:13px;
  font-weight:600;
}

.homework-actions{
  display: flex;
  gap:1vw;
  /* margin-top: 2vw; */

}
.homework-actions .edit{
padding: 0.4vw 0.8vw;
background-color: #2563eb;
color: white;
border: 1px solid #2563eb;
border-radius: 10px;
}

.homework-actions .delete{
padding: 0.4vw 0.8vw;
background-color: #eb2525;
color: white;
border: 1px solid #eb2525;
border-radius: 10px;
}
/* ===========================
   CLASS TEST
=========================== */

.test-grid{
    display:grid;
    grid-template-columns:repeat(auto-fill,minmax(380px,1fr));
    gap:22px;
    margin-top:20px;
}

.test-card{
    background:#fff;
    border-radius:18px;
    padding:22px;
    border:1px solid #e5e7eb;
    box-shadow:0 8px 24px rgba(0,0,0,.06);
    transition:.3s;
    position:relative;
    overflow:hidden;
}

.test-card:hover{
    transform:translateY(-5px);
    box-shadow:0 16px 35px rgba(79,70,229,.15);
}

.test-card::before{
    content:"";
    position:absolute;
    left:0;
    top:0;
    width:6px;
    height:100%;
    background:linear-gradient(180deg,#4f46e5,#7c3aed);
}

.test-top{
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:18px;
}

.test-top h4{
    margin:0;
    font-size:20px;
    color:#1e293b;
    font-weight:700;
}

.status-badge{
    background:#dcfce7;
    color:#15803d;
    padding:6px 14px;
    border-radius:30px;
    font-size:12px;
    font-weight:700;
}

/* If you removed status, you can delete the badge styles */

.test-body{
    display:grid;
    gap:12px;
}

.test-body p{
    margin:0;
    font-size:15px;
    color:#475569;
}

.test-body strong{
    color:#0f172a;
    display:inline-block;
    width:120px;
}

.test-actions{
    margin-top:22px;
    display:flex;
    gap:12px;
}

.btn-homework{
    flex:1;
    border:none;
    border-radius:10px;
    padding:10px;
    font-size:14px;
    font-weight:600;
    cursor:pointer;
    transition:.3s;
}

.btn-homework i{
    margin-right:6px;
}

.btn-homework.edit{
    background:#eef2ff;
    color:#4f46e5;
}

.btn-homework.edit:hover{
    background:#4f46e5;
    color:#fff;
}

.btn-homework.delete{
    background:#fee2e2;
    color:#dc2626;
}

.btn-homework.delete:hover{
    background:#dc2626;
    color:#fff;
}

.empty-state{
    text-align:center;
    padding:60px 20px;
    color:#94a3b8;
}

.empty-state i{
    font-size:55px;
    margin-bottom:15px;
}

.empty-state p{
    font-size:16px;
    margin:0;
}

/* Responsive */

@media(max-width:768px){

.test-grid{
    grid-template-columns:1fr;
}

.test-card{
    padding:18px;
}

.test-top{
    flex-direction:column;
    align-items:flex-start;
    gap:10px;
}

.test-actions{
    flex-direction:column;
}

.test-body strong{
    width:95px;
}

}
.empty-state i{
  width: 100%;
}
</style>
