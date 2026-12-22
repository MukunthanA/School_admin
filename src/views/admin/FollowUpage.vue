<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-phone-alt"></i>
    </div>

    <h1 class="title">
      Student Follow-up Management
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYearName }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      @click="openAddFollowUpModal"
    >
      <i class="fas fa-plus-circle"></i>
      New Follow-up
    </button>

    <button
      class="btn-primary"
      @click="refreshData"
    >
      <i class="fas fa-sync"></i>
      Refresh
    </button>

    <button
      class="btn-primary"
      @click="exportFollowUps"
    >
      <i class="fas fa-file-export"></i>
      Export
    </button>

  </div>

</div>

    <!-- Summary Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-info">
          <h3>Total Follow-ups</h3>
          <p class="stat-number">{{ followUps.length }}</p>
        </div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-info">
          <h3>Pending Follow-ups</h3>
          <p class="stat-number">{{ pendingCount }}</p>
        </div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
        <div class="stat-info">
          <h3>Completed</h3>
          <p class="stat-number">{{ completedCount }}</p>
        </div>
      </div>
      <div class="stat-card danger">
        <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="stat-info">
          <h3>Overdue</h3>
          <p class="stat-number">{{ overdueCount }}</p>
        </div>
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="searchQuery" type="text" placeholder="Search by name, phone, or email..." class="search-input" />
      </div>
      <select v-model="filterStatus" class="filter-select">
        <option value="all">All Status</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
        <option value="overdue">Overdue</option>
        <option value="admitted">Admitted</option>
        <option value="not_interested">Not Interested</option>
      </select>
      <select v-model="filterType" class="filter-select">
        <option value="all">All Types</option>
        <option value="entrance_exam">Entrance Exam</option>
        <option value="direct_admission">Direct Admission</option>
      </select>
      <select v-model="filterExamResult" class="filter-select">
        <option value="all">All Exam Results</option>
        <option value="pending">Exam Pending</option>
        <option value="passed">Passed</option>
        <option value="failed">Failed</option>
        <option value="absent">Absent</option>
      </select>
      <select v-model="filterSource" class="filter-select">
        <option value="all">All Sources</option>
        <option value="qr_parent">Filled by QR (Home)</option>
        <option value="teacher">Teacher Portal</option>
        <option value="staff">Admin / Staff</option>
      </select>
      <select v-model="filterGrade" class="filter-select">
        <option value="all">All Grades</option>
        <option v-for="grade in gradesList" :key="grade.id" :value="grade.grade_value">
          Grade {{ grade.grade_value }}
        </option>
      </select>
      <input type="date" v-model="filterDateFrom" class="filter-select" placeholder="From Date" />
      <input type="date" v-model="filterDateTo" class="filter-select" placeholder="To Date" />
      <button @click="clearFilters" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear Filters
      </button>
    </div>

    <!-- Tabs -->
    <div class="tabs-container">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key; resetInfiniteScroll()"
      >
        <i :class="tab.icon"></i>
        {{ tab.label }}
        <span class="tab-count">{{ tab.count }}</span>
      </button>
    </div>

    <!-- Follow-up Table -->
    <div class="table-container" ref="scrollContainer" @scroll="handleScroll">
      <div class="table-header">
        <h2><i class="fas fa-list-ul"></i> Follow-up List</h2>
        <span class="table-count">{{ filteredFollowUps.length }} records</span>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Contact</th>
              <th>Source</th>
              <th>Type</th>
              <th>Grade</th>
              <th>Follow-up Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="followup in visibleFollowUps"
              :key="followup.id"
              class="clickable-row"
              @click="openFollowUpDetails(followup)"
            >
              <td data-label="Student">
                <div class="student-name-cell">
                  <div class="avatar-placeholder">{{ getInitials(followup.student_name) }}</div>
                  <div>
                    <div>{{ followup.student_name }}</div>
                    <div style="font-size:0.6rem;color:#64748b;">{{ followup.parent_name || 'N/A' }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Contact">
                <div style="font-size:0.75rem;">
                  <div>{{ followup.phone || 'N/A' }}</div>
                  <div style="color:#64748b;">{{ followup.email || 'N/A' }}</div>
                </div>
              </td>
              <td data-label="Source">
                <span :class="['source-badge', getSourceClass(followup)]">
                  <i :class="getSourceIcon(followup)"></i>
                  {{ getSourceLabel(followup) }}
                </span>
              </td>
              <td data-label="Type">
                <div class="type-cell-stack">
                  <span :class="['type-badge', followup.type === 'entrance_exam' ? 'type-exam' : 'type-direct']">
                    {{ followup.type === 'entrance_exam' ? '📝 Entrance Exam' : '📋 Direct Admission' }}
                  </span>
                  <span
                    v-if="followup.type === 'entrance_exam'"
                    :class="['exam-result-badge', getExamResultClass(followup)]"
                  >
                    {{ getExamResultLabel(followup) }}
                  </span>
                </div>
              </td>
              <td data-label="Grade">{{ followup.grade || 'N/A' }}</td>
              <td data-label="Follow-up Date">
                <div style="font-size:0.75rem;">
                  <div>{{ formatDate(followup.next_followup_date) }}</div>
                  <div style="color:#64748b;font-size:0.6rem;">{{ formatTime(followup.next_followup_time) }}</div>
                </div>
              </td>
              <td data-label="Status">
                <span :class="['status-badge', getStatusClass(followup)]">
                  {{ getStatusText(followup) }}
                </span>
              </td>
              <td data-label="Actions" class="actions-cell">
                <button @click.stop="openEditFollowUpModal(followup)" class="btn-icon edit" title="Edit">
                  <i class="fas fa-pencil-alt"></i>
                </button>
                <button @click.stop="completeFollowUp(followup)" class="btn-icon success" title="Complete">
                  <i class="fas fa-check"></i>
                </button>
                <button @click.stop="deleteFollowUp(followup.id)" class="btn-icon delete" title="Delete">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </td>
            </tr>
            <tr v-if="loading">
              <td colspan="8" class="loading-state">Loading more...</td>
            </tr>
            <tr v-if="!loading && visibleFollowUps.length === 0 && filteredFollowUps.length > 0">
              <td colspan="8" class="empty-state">No more records to load</td>
            </tr>
            <tr v-if="filteredFollowUps.length === 0 && !loading">
              <td colspan="8" class="empty-state">
                <i class="fas fa-phone" style="font-size:24px;display:block;margin-bottom:10px;"></i>
                No follow-up records found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Follow-up Modal -->
    <div v-if="showFollowUpModal" class="modal-overlay" @click.self="closeFollowUpModal">
      <div class="modal-content wide-modal">
        <div class="modal-header">
          <h2><i class="fas fa-phone-alt"></i> {{ editMode ? 'Edit' : 'New' }} Follow-up</h2>
          <button class="modal-close" @click="closeFollowUpModal">&times;</button>
        </div>
        <div class="modal-body">
          <!-- Student Information -->
          <div class="form-row">
            <div class="form-group">
              <label>Student Name *</label>
              <input v-model="followUpForm.student_name" type="text" placeholder="Enter full name" />
            </div>
            <div class="form-group">
              <label>Parent/Guardian Name</label>
              <input v-model="followUpForm.parent_name" type="text" placeholder="Parent name" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Phone *</label>
              <input v-model="followUpForm.phone" type="text" placeholder="Contact number" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input v-model="followUpForm.email" type="email" placeholder="Email address" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Address</label>
              <textarea v-model="followUpForm.address" rows="2" placeholder="Complete address"></textarea>
            </div>
          </div>

          <!-- Follow-up Details -->
          <h4>📋 Follow-up Details</h4>
          <div class="form-row">
            <div class="form-group">
              <label>Follow-up Type *</label>
              <select v-model="followUpForm.type">
                <option value="entrance_exam">Entrance Exam</option>
                <option value="direct_admission">Direct Admission (No Exam)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Grade Applied For *</label>
              <select v-model="followUpForm.grade">
                <option value="">Select Grade</option>
                <option v-for="grade in gradesList" :key="grade.id" :value="grade.grade_value">
                  Grade {{ grade.grade_value }}
                </option>
              </select>
            </div>
          </div>

          <!-- Entrance Exam Fields -->
          <div v-if="followUpForm.type === 'entrance_exam'" class="conditional-section">
            <h4><i class="fas fa-pencil-alt"></i> Entrance Exam Details</h4>
            <div class="form-row">
              <div class="form-group">
                <label>Exam Date</label>
                <input v-model="followUpForm.exam_date" type="date" />
              </div>
              <div class="form-group">
                <label>Exam Time</label>
                <input v-model="followUpForm.exam_time" type="time" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Exam Venue</label>
                <input v-model="followUpForm.exam_venue" placeholder="Exam location" />
              </div>
              <div class="form-group">
                <label>Exam Fee (₹)</label>
                <input v-model.number="followUpForm.exam_fee" type="number" placeholder="0" />
              </div>
            </div>
            <div class="form-group">
              <label>Subjects</label>
              <input v-model="followUpForm.subjects" placeholder="e.g., Mathematics, English, Science" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Exam Result</label>
                <select v-model="followUpForm.exam_result">
                  <option value="pending">Pending</option>
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
              <div class="form-group">
                <label>Marks Scored</label>
                <input v-model="followUpForm.exam_marks" type="number" min="0" step="0.01" placeholder="e.g., 85" />
              </div>
              <div class="form-group">
                <label>Max Marks</label>
                <input v-model="followUpForm.exam_max_marks" type="number" min="1" step="0.01" placeholder="e.g., 100" />
              </div>
            </div>
            <div class="form-group">
              <label>Exam Remarks</label>
              <textarea v-model="followUpForm.exam_remarks" rows="2" placeholder="Any special instructions or result notes"></textarea>
            </div>
          </div>

          <!-- Direct Admission Fields -->
          <div v-if="followUpForm.type === 'direct_admission'" class="conditional-section">
            <h4><i class="fas fa-handshake"></i> Direct Admission Details</h4>
            <div class="form-group">
              <label>Previous School</label>
              <input v-model="followUpForm.previous_school" placeholder="Previous school name" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Last Grade Completed</label>
                <input v-model="followUpForm.last_grade" placeholder="e.g., 5" />
              </div>
              <div class="form-group">
                <label>Percentage/GPA</label>
                <input v-model="followUpForm.percentage" placeholder="e.g., 85%" />
              </div>
            </div>
            <div class="form-group">
              <label>Reason for Admission</label>
              <textarea v-model="followUpForm.admission_reason" rows="2" placeholder="Why seeking admission?"></textarea>
            </div>
          </div>

          <!-- Follow-up Schedule -->
          <h4>📅 Follow-up Schedule</h4>
          <div class="form-row">
            <div class="form-group">
              <label>Next Follow-up Date</label>
              <input v-model="followUpForm.next_followup_date" type="date" />
            </div>
            <div class="form-group">
              <label>Next Follow-up Time</label>
              <input v-model="followUpForm.next_followup_time" type="time" />
            </div>
          </div>

          <!-- Communication Details -->
          <h4>💬 Communication Details</h4>
          <div class="form-row">
            <div class="form-group">
              <label>Communication Mode</label>
              <select v-model="followUpForm.communication_mode">
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="in_person">In Person</option>
                <option value="qr_form">QR Form (Home)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Status</label>
              <select v-model="followUpForm.status">
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
                <option value="admitted">Admitted</option>
                <option value="not_interested">Not Interested</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Notes / Remarks</label>
            <textarea v-model="followUpForm.notes" rows="3" placeholder="Detailed notes about the follow-up..."></textarea>
          </div>

          <!-- Attachments -->
          <div class="form-group">
            <label>Attachments</label>
            <input type="file" multiple @change="handleFileUpload" class="file-input" />
            <div v-if="uploadedFiles.length" class="file-list">
              <div v-for="(file, index) in uploadedFiles" :key="index" class="file-item">
                <i class="fas fa-file"></i>
                <span>{{ file.name }}</span>
                <button @click="removeFile(index)" class="remove-file">&times;</button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeFollowUpModal" class="btn-cancel">Cancel</button>
          <button @click="saveFollowUp" class="btn-primary">
            {{ editMode ? 'Update' : 'Create' }} Follow-up
          </button>
        </div>
      </div>
    </div>

    <!-- Follow-up Details Modal -->
    <div v-if="showDetailsModal" class="modal-overlay" @click.self="closeDetailsModal">
      <div class="modal-content wide-modal">
        <div class="modal-header">
          <h2><i class="fas fa-info-circle"></i> Follow-up Details</h2>
          <button class="modal-close" @click="closeDetailsModal">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedFollowUp" class="details-grid">
            <!-- Student Info -->
            <div class="info-card">
              <h3><i class="fas fa-user-graduate"></i> Student Information</h3>
              <div class="info-row"><span class="info-label">Name</span><span class="info-value">{{ selectedFollowUp.student_name }}</span></div>
              <div class="info-row"><span class="info-label">Parent/Guardian</span><span class="info-value">{{ selectedFollowUp.parent_name || 'N/A' }}</span></div>
              <div v-if="selectedFollowUp.mother_name" class="info-row"><span class="info-label">Mother's Name</span><span class="info-value">{{ selectedFollowUp.mother_name }}</span></div>
              <div class="info-row"><span class="info-label">Phone</span><span class="info-value">{{ selectedFollowUp.phone }}</span></div>
              <div v-if="selectedFollowUp.mother_phone" class="info-row"><span class="info-label">Mother's Phone</span><span class="info-value">{{ selectedFollowUp.mother_phone }}</span></div>
              <div v-if="selectedFollowUp.student_phone" class="info-row"><span class="info-label">Student Phone</span><span class="info-value">{{ selectedFollowUp.student_phone }}</span></div>
              <div class="info-row"><span class="info-label">Email</span><span class="info-value">{{ selectedFollowUp.email || 'N/A' }}</span></div>
              <div v-if="selectedFollowUp.dob" class="info-row"><span class="info-label">Date of Birth</span><span class="info-value">{{ selectedFollowUp.dob }}</span></div>
              <div v-if="selectedFollowUp.gender" class="info-row"><span class="info-label">Gender</span><span class="info-value">{{ selectedFollowUp.gender }}</span></div>
              <div v-if="selectedFollowUp.blood_group" class="info-row"><span class="info-label">Blood Group</span><span class="info-value">{{ selectedFollowUp.blood_group }}</span></div>
              <div v-if="selectedFollowUp.aadhar" class="info-row"><span class="info-label">Aadhar / ID</span><span class="info-value">{{ selectedFollowUp.aadhar }}</span></div>
              <div class="info-row"><span class="info-label">Address</span><span class="info-value">{{ selectedFollowUp.address || 'N/A' }}</span></div>
            </div>

            <!-- Follow-up Info -->
            <div class="info-card">
              <h3><i class="fas fa-phone-alt"></i> Follow-up Information</h3>
              <div class="info-row">
                <span class="info-label">Source</span>
                <span class="info-value">
                  <span :class="['source-badge', getSourceClass(selectedFollowUp)]">
                    <i :class="getSourceIcon(selectedFollowUp)"></i>
                    {{ getSourceLabel(selectedFollowUp) }}
                  </span>
                </span>
              </div>
              <div v-if="selectedFollowUp.added_by_teacher_name" class="info-row">
                <span class="info-label">Added By Teacher</span>
                <span class="info-value">{{ selectedFollowUp.added_by_teacher_name }}</span>
              </div>
              <div class="info-row"><span class="info-label">Type</span><span class="info-value">{{ selectedFollowUp.type === 'entrance_exam' ? 'Entrance Exam' : 'Direct Admission' }}</span></div>
              <div class="info-row"><span class="info-label">Grade Applied</span><span class="info-value">{{ selectedFollowUp.grade }}</span></div>
              <div class="info-row"><span class="info-label">Status</span><span class="info-value"><span :class="['status-badge', getStatusClass(selectedFollowUp)]">{{ getStatusText(selectedFollowUp) }}</span></span></div>
              <div class="info-row"><span class="info-label">Next Follow-up</span><span class="info-value">{{ formatDate(selectedFollowUp.next_followup_date) }} {{ formatTime(selectedFollowUp.next_followup_time) }}</span></div>
              <div class="info-row"><span class="info-label">Communication Mode</span><span class="info-value">{{ selectedFollowUp.communication_mode || 'N/A' }}</span></div>
            </div>

            <!-- Entrance Exam Details -->
            <div v-if="selectedFollowUp.type === 'entrance_exam'" class="info-card">
              <h3><i class="fas fa-pencil-alt"></i> Entrance Exam Details</h3>
              <div class="info-row"><span class="info-label">Exam Date</span><span class="info-value">{{ formatDate(selectedFollowUp.exam_date) }}</span></div>
              <div class="info-row"><span class="info-label">Exam Time</span><span class="info-value">{{ selectedFollowUp.exam_time || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Venue</span><span class="info-value">{{ selectedFollowUp.exam_venue || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Exam Fee</span><span class="info-value">₹{{ selectedFollowUp.exam_fee || 0 }}</span></div>
              <div class="info-row"><span class="info-label">Subjects</span><span class="info-value">{{ selectedFollowUp.subjects || 'N/A' }}</span></div>
              <div class="info-row">
                <span class="info-label">Exam Result</span>
                <span class="info-value">
                  <span :class="['exam-result-badge', getExamResultClass(selectedFollowUp)]">
                    {{ getExamResultLabel(selectedFollowUp, false) }}
                  </span>
                </span>
              </div>
              <div class="info-row"><span class="info-label">Marks</span><span class="info-value">{{ formatExamMarks(selectedFollowUp) }}</span></div>
              <div class="info-row"><span class="info-label">Remarks</span><span class="info-value">{{ selectedFollowUp.exam_remarks || 'N/A' }}</span></div>
              <div v-if="selectedFollowUp.exam_evaluated_by" class="info-row">
                <span class="info-label">Evaluated By</span>
                <span class="info-value">{{ selectedFollowUp.exam_evaluated_by }} ({{ formatDateTime(selectedFollowUp.exam_evaluated_at) }})</span>
              </div>
            </div>

            <!-- Evaluate Entrance Exam -->
            <div v-if="selectedFollowUp.type === 'entrance_exam'" class="info-card exam-eval-card" style="grid-column: 1 / -1;">
              <h3><i class="fas fa-clipboard-check"></i> Record Entrance Exam Result</h3>
              <div class="form-row">
                <div class="form-group">
                  <label>Marks Scored (Optional)</label>
                  <input v-model="examEvalForm.exam_marks" type="number" min="0" step="0.01" placeholder="e.g., 84" />
                </div>
                <div class="form-group">
                  <label>Max Marks (Optional)</label>
                  <input v-model="examEvalForm.exam_max_marks" type="number" min="1" step="0.01" placeholder="e.g., 100" />
                </div>
                <div class="form-group">
                  <label>Exam Remarks</label>
                  <input v-model="examEvalForm.exam_remarks" type="text" placeholder="Performance / interview feedback" />
                </div>
              </div>
              <div class="exam-eval-actions">
                <button type="button" class="btn-exam-pass" :disabled="savingExamResult" @click="submitExamResult('passed')">
                  <i class="fas fa-check-circle"></i> Mark Passed
                </button>
                <button type="button" class="btn-exam-fail" :disabled="savingExamResult" @click="submitExamResult('failed')">
                  <i class="fas fa-times-circle"></i> Mark Failed
                </button>
                <button type="button" class="btn-exam-absent" :disabled="savingExamResult" @click="submitExamResult('absent')">
                  <i class="fas fa-user-slash"></i> Mark Absent
                </button>
                <button
                  v-if="(selectedFollowUp.exam_result || 'pending') !== 'pending'"
                  type="button"
                  class="btn-exam-reset"
                  :disabled="savingExamResult"
                  @click="submitExamResult('pending')"
                >
                  Reset to Pending
                </button>
              </div>
            </div>

            <!-- Direct Admission Details -->
            <div v-if="selectedFollowUp.type === 'direct_admission'" class="info-card">
              <h3><i class="fas fa-handshake"></i> Direct Admission Details</h3>
              <div class="info-row"><span class="info-label">Previous School</span><span class="info-value">{{ selectedFollowUp.previous_school || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Last Grade</span><span class="info-value">{{ selectedFollowUp.last_grade || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Percentage/GPA</span><span class="info-value">{{ selectedFollowUp.percentage || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Reason</span><span class="info-value">{{ selectedFollowUp.admission_reason || 'N/A' }}</span></div>
            </div>

            <!-- Notes -->
            <div class="info-card" style="grid-column: 1 / -1;">
              <h3><i class="fas fa-sticky-note"></i> Notes</h3>
              <div class="info-value">{{ selectedFollowUp.notes || 'No notes available' }}</div>
            </div>

            <!-- Timeline -->
            <div class="info-card" style="grid-column: 1 / -1;">
              <h3><i class="fas fa-history"></i> Timeline</h3>
              <div class="timeline">
                <div class="timeline-item">
                  <span class="timeline-date">{{ formatDate(selectedFollowUp.created_at) }}</span>
                  <span class="timeline-dot"></span>
                  <span class="timeline-content">Follow-up created</span>
                </div>
                <div v-if="selectedFollowUp.last_followup_date" class="timeline-item">
                  <span class="timeline-date">{{ formatDate(selectedFollowUp.last_followup_date) }}</span>
                  <span class="timeline-dot"></span>
                  <span class="timeline-content">Last follow-up conducted</span>
                </div>
                <div v-if="selectedFollowUp.exam_evaluated_at" class="timeline-item">
                  <span class="timeline-date">{{ formatDateTime(selectedFollowUp.exam_evaluated_at) }}</span>
                  <span class="timeline-dot"></span>
                  <span class="timeline-content">
                    Entrance exam marked <strong>{{ getExamResultLabel(selectedFollowUp, false) }}</strong>
                    <template v-if="selectedFollowUp.exam_evaluated_by"> by {{ selectedFollowUp.exam_evaluated_by }}</template>
                  </span>
                </div>
                <div v-if="selectedFollowUp.status === 'admitted'" class="timeline-item">
                  <span class="timeline-date">{{ formatDate(selectedFollowUp.admission_date) }}</span>
                  <span class="timeline-dot"></span>
                  <span class="timeline-content">Student admitted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeDetailsModal" class="btn-secondary">Close</button>
          <button
            v-if="selectedFollowUp?.status !== 'admitted'"
            class="btn-primary"
            @click="convertToStudent(selectedFollowUp)"
          >
            <i class="fas fa-user-graduate"></i>
            Convert to Student
          </button>
          <button v-if="selectedFollowUp?.status === 'admitted'" class="btn-success" disabled>
            <i class="fas fa-check-circle"></i> Already Admitted
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'

// ==================== STATE ====================
const router = useRouter()
const followUps = ref([])
const gradesList = ref([])
const academicYears = ref([])
const activeAcademicYearName = ref('')
const activeAcademicYearId = ref('')

// Filters
const searchQuery = ref('')
const filterStatus = ref('all')
const filterType = ref('all')
const filterExamResult = ref('all')
const filterSource = ref('all')
const filterGrade = ref('all')
const filterDateFrom = ref('')
const filterDateTo = ref('')
const activeTab = ref('all')
const loading = ref(false)
const scrollContainer = ref(null)
const ITEMS_PER_LOAD = 20
const visibleCount = ref(ITEMS_PER_LOAD)

// Modals
const showFollowUpModal = ref(false)
const showDetailsModal = ref(false)
const editMode = ref(false)
const selectedFollowUp = ref(null)
const uploadedFiles = ref([])
const savingExamResult = ref(false)
const examEvalForm = ref({
  exam_marks: '',
  exam_max_marks: '100',
  exam_remarks: ''
})

// Follow-up Form
const followUpForm = ref({
  student_name: '',
  parent_name: '',
  phone: '',
  email: '',
  address: '',
  type: 'entrance_exam',
  grade: '',
  exam_date: '',
  exam_time: '',
  exam_venue: '',
  exam_fee: 0,
  subjects: '',
  exam_remarks: '',
  exam_result: 'pending',
  exam_marks: '',
  exam_max_marks: '100',
  previous_school: '',
  last_grade: '',
  percentage: '',
  admission_reason: '',
  next_followup_date: '',
  next_followup_time: '',
  communication_mode: 'phone',
  status: 'pending',
  notes: ''
})

// ==================== COMPUTED ====================
const tabs = computed(() => {
  const all = followUps.value.length
  const qrParent = followUps.value.filter(f => f.source === 'qr_parent').length
  const teacherAdded = followUps.value.filter(f => f.source === 'teacher').length
  const pending = followUps.value.filter(f => f.status === 'pending').length
  const completed = followUps.value.filter(f => f.status === 'completed').length
  const overdue = followUps.value.filter(f => f.status === 'overdue').length
  const admitted = followUps.value.filter(f => f.status === 'admitted').length

  return [
    { key: 'all', label: 'All', count: all, icon: 'fas fa-list' },
    { key: 'qr_parent', label: 'QR (Home)', count: qrParent, icon: 'fas fa-qrcode' },
    { key: 'teacher', label: 'Teachers', count: teacherAdded, icon: 'fas fa-chalkboard-teacher' },
    { key: 'pending', label: 'Pending', count: pending, icon: 'fas fa-clock' },
    { key: 'completed', label: 'Completed', count: completed, icon: 'fas fa-check-circle' },
    { key: 'overdue', label: 'Overdue', count: overdue, icon: 'fas fa-exclamation-triangle' },
    { key: 'admitted', label: 'Admitted', count: admitted, icon: 'fas fa-user-graduate' }
  ]
})

const pendingCount = computed(() => followUps.value.filter(f => f.status === 'pending' || f.status === 'overdue').length)
const completedCount = computed(() => followUps.value.filter(f => f.status === 'completed' || f.status === 'admitted').length)
const overdueCount = computed(() => followUps.value.filter(f => f.status === 'overdue').length)

const filteredFollowUps = computed(() => {
  let result = followUps.value

  // Tab filter
  if (activeTab.value === 'qr_parent') {
    result = result.filter(f => f.source === 'qr_parent')
  } else if (activeTab.value === 'teacher') {
    result = result.filter(f => f.source === 'teacher')
  } else if (activeTab.value !== 'all') {
    result = result.filter(f => f.status === activeTab.value)
  }

  // Search filter
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(f =>
      f.student_name?.toLowerCase().includes(q) ||
      f.phone?.includes(q) ||
      f.email?.toLowerCase().includes(q) ||
      f.parent_name?.toLowerCase().includes(q) ||
      f.added_by_teacher_name?.toLowerCase().includes(q)
    )
  }

  // Status filter
  if (filterStatus.value !== 'all') {
    result = result.filter(f => f.status === filterStatus.value)
  }

  // Type filter
  if (filterType.value !== 'all') {
    result = result.filter(f => f.type === filterType.value)
  }

  // Exam result filter
  if (filterExamResult.value !== 'all') {
    result = result.filter(
      f => f.type === 'entrance_exam' && (f.exam_result || 'pending') === filterExamResult.value
    )
  }

  // Source filter
  if (filterSource.value !== 'all') {
    result = result.filter(f => (f.source || 'staff') === filterSource.value)
  }

  // Grade filter
  if (filterGrade.value !== 'all') {
    result = result.filter(f => String(f.grade) === String(filterGrade.value))
  }

  // Date range filter
  if (filterDateFrom.value) {
    result = result.filter(f => f.next_followup_date >= filterDateFrom.value)
  }
  if (filterDateTo.value) {
    result = result.filter(f => f.next_followup_date <= filterDateTo.value)
  }

  // Sort first-filled first (earliest created_at / id first)
  result = [...result].sort((a, b) => {
    const timeA = a.created_at ? new Date(a.created_at.replace(' ', 'T')).getTime() : 0
    const timeB = b.created_at ? new Date(b.created_at.replace(' ', 'T')).getTime() : 0
    if (timeA !== timeB) return timeA - timeB
    return String(a.id || '').localeCompare(String(b.id || ''))
  })

  return result
})

const visibleFollowUps = computed(() => filteredFollowUps.value.slice(0, visibleCount.value))

// ==================== METHODS ====================
const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatTime = (time) => {
  if (!time) return ''
  return time
}

const formatDateTime = (dt) => {
  if (!dt) return 'N/A'
  const d = new Date(String(dt).replace(' ', 'T'))
  if (isNaN(d.getTime())) return dt
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatExamMarks = (followup) => {
  if (followup?.exam_marks === null || followup?.exam_marks === undefined || followup?.exam_marks === '') {
    return 'N/A'
  }
  const max = followup?.exam_max_marks !== null && followup?.exam_max_marks !== undefined && followup?.exam_max_marks !== ''
    ? followup.exam_max_marks
    : null
  return max ? `${followup.exam_marks} / ${max}` : String(followup.exam_marks)
}

const getExamResultLabel = (followup, includeMarks = true) => {
  const result = (followup?.exam_result || 'pending').toLowerCase()
  const labelMap = {
    pending: 'Exam Pending',
    passed: 'Passed',
    failed: 'Failed',
    absent: 'Absent'
  }
  const label = labelMap[result] || 'Exam Pending'
  if (
    includeMarks &&
    (result === 'passed' || result === 'failed') &&
    followup?.exam_marks !== null &&
    followup?.exam_marks !== undefined &&
    followup?.exam_marks !== ''
  ) {
    return `${label} (${formatExamMarks(followup)})`
  }
  return label
}

const getExamResultClass = (followup) => {
  const result = (followup?.exam_result || 'pending').toLowerCase()
  const classMap = {
    pending: 'exam-pending',
    passed: 'exam-passed',
    failed: 'exam-failed',
    absent: 'exam-absent'
  }
  return classMap[result] || 'exam-pending'
}

const getStatusText = (followup) => {
  const statusMap = {
    pending: 'Pending',
    completed: 'Completed',
    overdue: 'Overdue',
    admitted: 'Admitted',
    not_interested: 'Not Interested'
  }
  return statusMap[followup?.status] || 'Pending'
}

const getStatusClass = (followup) => {
  const classMap = {
    pending: 'status-pending',
    completed: 'status-paid',
    overdue: 'status-overdue',
    admitted: 'status-admitted',
    not_interested: 'status-not-interested'
  }
  return classMap[followup?.status] || 'status-pending'
}

const getSourceClass = (followup) => {
  if (followup?.source === 'qr_parent') return 'source-qr'
  if (followup?.source === 'teacher') return 'source-teacher'
  return 'source-staff'
}

const getSourceIcon = (followup) => {
  if (followup?.source === 'qr_parent') return 'fas fa-qrcode'
  if (followup?.source === 'teacher') return 'fas fa-chalkboard-teacher'
  return 'fas fa-user-tie'
}

const getSourceLabel = (followup) => {
  if (followup?.source === 'qr_parent') return 'Filled by QR (Home)'
  if (followup?.source === 'teacher') {
    return followup.added_by_teacher_name
      ? `Teacher: ${followup.added_by_teacher_name}`
      : 'Teacher Portal'
  }
  return 'Admin / Staff'
}

// ==================== DATA LOADING ====================
const loadAcademicYears = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    academicYears.value = res.data.data || []
    const activeYear = academicYears.value.find(y => Number(y.is_active) === 1)
    if (activeYear) {
      activeAcademicYearId.value = String(activeYear.id)
      activeAcademicYearName.value = activeYear.academic_year
    }
  } catch (err) {
    console.error('Error loading academic years:', err)
  }
}

const loadGrades = async () => {
  try {
    const res = await axios.get(`${BASE_API}/grades/list.php`)
    gradesList.value = res.data.data || []
  } catch (err) {
    console.error('Error loading grades:', err)
  }
}

const loadFollowUps = async () => {
  try {
    loading.value = true
    const res = await axios.get(`${BASE_API}/followups/list.php`)
    console.log('Follow-ups API Response:', res.data)

    if (res.data.success && res.data.data) {
      followUps.value = res.data.data
    } else {
      followUps.value = []
    }
  } catch (err) {
    console.error('Error loading follow-ups:', err)
    followUps.value = []
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await loadFollowUps()
  resetInfiniteScroll()
}

// ==================== CRUD OPERATIONS ====================
const openAddFollowUpModal = () => {
  editMode.value = false
  followUpForm.value = {
    student_name: '',
    parent_name: '',
    phone: '',
    email: '',
    address: '',
    type: 'entrance_exam',
    grade: '',
    exam_date: '',
    exam_time: '',
    exam_venue: '',
    exam_fee: 0,
    subjects: '',
    exam_remarks: '',
    exam_result: 'pending',
    exam_marks: '',
    exam_max_marks: '100',
    previous_school: '',
    last_grade: '',
    percentage: '',
    admission_reason: '',
    next_followup_date: new Date().toISOString().split('T')[0],
    next_followup_time: '',
    communication_mode: 'phone',
    status: 'pending',
    notes: ''
  }
  uploadedFiles.value = []
  showFollowUpModal.value = true
}

const openEditFollowUpModal = (followup) => {
  editMode.value = true
  followUpForm.value = {
    ...followup,
    exam_result: followup.exam_result || 'pending',
    exam_marks: followup.exam_marks ?? '',
    exam_max_marks: followup.exam_max_marks ?? '100'
  }
  uploadedFiles.value = []
  showFollowUpModal.value = true
}

const closeFollowUpModal = () => {
  showFollowUpModal.value = false
  editMode.value = false
  uploadedFiles.value = []
}

const saveFollowUp = async () => {
  if (!followUpForm.value.student_name) {
    alert('Please enter student name')
    return
  }
  if (!followUpForm.value.phone) {
    alert('Please enter phone number')
    return
  }
  if (!followUpForm.value.grade) {
    alert('Please select a grade')
    return
  }

  try {
    const payload = {
    ...(editMode.value && followUpForm.value.id ? { id: String(followUpForm.value.id) } : {}),
    academic_year_id: activeAcademicYearId.value,

    student_name: followUpForm.value.student_name,
    parent_name: followUpForm.value.parent_name,
    phone: followUpForm.value.phone,
    email: followUpForm.value.email,
    address: followUpForm.value.address,

    type: followUpForm.value.type,
    grade: followUpForm.value.grade,

    exam_date: followUpForm.value.exam_date,
    exam_time: followUpForm.value.exam_time,
    exam_venue: followUpForm.value.exam_venue,
    exam_fee: followUpForm.value.exam_fee,

    subjects: followUpForm.value.subjects,
    exam_remarks: followUpForm.value.exam_remarks,
    exam_result: followUpForm.value.exam_result || 'pending',
    exam_marks: followUpForm.value.exam_marks === '' ? null : followUpForm.value.exam_marks,
    exam_max_marks: followUpForm.value.exam_max_marks === '' ? null : followUpForm.value.exam_max_marks,

    previous_school: followUpForm.value.previous_school,
    last_grade: followUpForm.value.last_grade,
    percentage: followUpForm.value.percentage,
    admission_reason: followUpForm.value.admission_reason,

    next_followup_date: followUpForm.value.next_followup_date,
    next_followup_time: followUpForm.value.next_followup_time,

    communication_mode: followUpForm.value.communication_mode,
    status: followUpForm.value.status,
    notes: followUpForm.value.notes
}

    // Convert file list to base64 or file data
    if (uploadedFiles.value.length) {
      payload.attachments = await Promise.all(uploadedFiles.value.map(async (file) => {
        const reader = new FileReader()
        return new Promise((resolve) => {
          reader.onload = (e) => {
            resolve({
              name: file.name,
              data: e.target.result.split(',')[1],
              type: file.type
            })
          }
          reader.readAsDataURL(file)
        })
      }))
    }

    const endpoint = editMode.value ?
      `${BASE_API}/followups/update.php` :
      `${BASE_API}/followups/create.php`

    const res = await axios.post(endpoint, payload)

    if (res.data.success) {
      alert(editMode.value ? 'Follow-up updated successfully' : 'Follow-up created successfully')
      closeFollowUpModal()
      await loadFollowUps()
    } else {
      alert(res.data.message || 'Operation failed')
    }
  } catch (err) {
    console.error('Error saving follow-up:', err)
    alert('Error saving follow-up')
  }
}

const completeFollowUp = async (followup) => {
  if (!confirm(`Mark follow-up for ${followup.student_name} as completed?`)) return

  try {
    const res = await axios.post(`${BASE_API}/followups/complete.php`, {
      id: followup.id,
      status: 'completed'
    })

    if (res.data.success) {
      alert('Follow-up marked as completed')
      await loadFollowUps()
    } else {
      alert(res.data?.message || 'Error completing follow-up')
    }
  } catch (err) {
    console.error('Error completing follow-up:', err)
    alert('Error completing follow-up')
  }
}

const deleteFollowUp = async (id) => {
  if (!confirm('Delete this follow-up record?')) return

  try {
    const res = await axios.post(`${BASE_API}/followups/delete.php`, { id })

    if (res.data.success) {
      alert('Follow-up deleted successfully')
      await loadFollowUps()
    } else {
      alert(res.data?.message || 'Error deleting follow-up')
    }
  } catch (err) {
    console.error('Error deleting follow-up:', err)
    alert('Error deleting follow-up')
  }
}

const openFollowUpDetails = (followup) => {
  selectedFollowUp.value = followup
  examEvalForm.value = {
    exam_marks: followup?.exam_marks ?? '',
    exam_max_marks: followup?.exam_max_marks ?? '100',
    exam_remarks: followup?.exam_remarks ?? ''
  }
  showDetailsModal.value = true
}

const submitExamResult = async (resultValue) => {
  if (!selectedFollowUp.value) return
  try {
    savingExamResult.value = true
    const res = await axios.post(`${BASE_API}/followups/update_exam_result.php`, {
      id: selectedFollowUp.value.id,
      exam_result: resultValue,
      exam_marks: examEvalForm.value.exam_marks === '' ? null : examEvalForm.value.exam_marks,
      exam_max_marks: examEvalForm.value.exam_max_marks === '' ? null : examEvalForm.value.exam_max_marks,
      exam_remarks: examEvalForm.value.exam_remarks
    })

    if (res.data.success) {
      const updated = {
        ...selectedFollowUp.value,
        exam_result: res.data.exam_result,
        exam_marks: res.data.exam_marks,
        exam_max_marks: res.data.exam_max_marks,
        exam_remarks: res.data.exam_remarks,
        exam_evaluated_by: res.data.exam_evaluated_by,
        exam_evaluated_at: res.data.exam_evaluated_at,
        status: res.data.status
      }
      selectedFollowUp.value = updated
      const idx = followUps.value.findIndex(f => f.id === updated.id)
      if (idx !== -1) {
        followUps.value[idx] = { ...followUps.value[idx], ...updated }
      }
      alert(res.data.message || 'Entrance exam result updated successfully')
    } else {
      alert(res.data.message || 'Failed to update entrance exam result')
    }
  } catch (err) {
    console.error('Error updating entrance exam result:', err)
    alert('Error updating entrance exam result')
  } finally {
    savingExamResult.value = false
  }
}

const closeDetailsModal = () => {
  showDetailsModal.value = false
  selectedFollowUp.value = null
}

// const convertToStudent = async (followup) => {
//   if (!confirm(`Convert ${followup.student_name} to a student record?`)) return

//   try {
//     const res = await axios.post(`${BASE_API}/followups/convert_to_student.php`, {
//       followup_id: followup.id,
//       academic_year_id: activeAcademicYearId.value
//     })

//     if (res.data.success) {
//       alert('Student converted successfully!')
//       await loadFollowUps()
//       closeDetailsModal()
//     }
//   } catch (err) {
//     console.error('Error converting to student:', err)
//     alert('Error converting to student')
//   }
// }

// ==================== FILE HANDLING ====================



function convertToStudent(followup) {
    if (followup?.type === 'entrance_exam' && (followup?.exam_result || 'pending') !== 'passed') {
        const resultLabel = getExamResultLabel(followup, false)
        if (!confirm(`${followup.student_name}'s entrance exam status is "${resultLabel}". Do you still want to admit this student?`)) {
            return
        }
    }

    localStorage.setItem(
        "followupStudent",
        JSON.stringify(followup)
    )

    router.push("/students")
}

const handleFileUpload = (event) => {
  const files = event.target.files
  for (let file of files) {
    uploadedFiles.value.push(file)
  }
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
}

// ==================== EXPORT ====================
const exportFollowUps = () => {
  let csv = `"Follow-up Report"\n`
  csv += `"Student Name","Phone","Email","Source","Type","Grade","Status","Next Follow-up","Notes"\n`

  followUps.value.forEach(f => {
    const srcLabel = getSourceLabel(f)
    csv += `"${f.student_name}","${f.phone}","${f.email || ''}","${srcLabel}","${f.type === 'entrance_exam' ? 'Entrance Exam' : 'Direct Admission'}","${f.grade}","${getStatusText(f)}","${formatDate(f.next_followup_date)}","${f.notes || ''}"\n`
  })

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Follow_Up_Report_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ==================== FILTERS ====================
const clearFilters = () => {
  searchQuery.value = ''
  filterStatus.value = 'all'
  filterType.value = 'all'
  filterExamResult.value = 'all'
  filterSource.value = 'all'
  filterGrade.value = 'all'
  filterDateFrom.value = ''
  filterDateTo.value = ''
  resetInfiniteScroll()
}

// ==================== INFINITE SCROLL ====================
function loadMore() {
  if (loading.value) return
  if (visibleCount.value >= filteredFollowUps.value.length) return
  loading.value = true
  setTimeout(() => {
    visibleCount.value += ITEMS_PER_LOAD
    loading.value = false
  }, 300)
}

function handleScroll(e) {
  const container = e.target
  if (container.scrollHeight - container.scrollTop <= container.clientHeight + 100) {
    loadMore()
  }
}

function resetInfiniteScroll() {
  visibleCount.value = ITEMS_PER_LOAD
  if (scrollContainer.value) scrollContainer.value.scrollTop = 0
}

// Watch for filter changes
watch([searchQuery, filterStatus, filterType, filterSource, filterGrade, filterDateFrom, filterDateTo, activeTab], () => {
  resetInfiniteScroll()
})

// ==================== LIFECYCLE ====================
onMounted(async () => {
  await loadAcademicYears()
  await loadGrades()
  await loadFollowUps()
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }

.admin-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  margin: 0 auto;
  padding: 19px 26px 19px 38px;
  background: #f8fafc;
  min-height: 100vh;
}

.btn-success {
  background: #22c55e;
  border: none;
  padding: 8px 18px;
  border-radius: 32px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
}

.btn-success:hover {
  background: #16a34a;
}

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

.btn-clear:hover {
  background: #e2e8f0;
}

.btn-secondary {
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

.btn-icon.edit { color: #f59e0b; }
.btn-icon.edit:hover { background: #fef3c7; transform: scale(1.1); }
.btn-icon.success { color: #22c55e; }
.btn-icon.success:hover { background: #dcfce7; transform: scale(1.1); }
.btn-icon.delete { color: #ef4444; }
.btn-icon.delete:hover { background: #fee2e2; transform: scale(1.1); }

.btn-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 6px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
}

/* Stats Cards */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(176px, 1fr));
  gap: 18px;
  margin-bottom: 22px;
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

.stat-card.warning { border-left: 4px solid #f59e0b; }
.stat-card.success { border-left: 4px solid #22c55e; }
.stat-card.danger { border-left: 4px solid #ef4444; }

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

.stat-card.warning .stat-icon { background: #fef3c7; color: #f59e0b; }
.stat-card.success .stat-icon { background: #dcfce7; color: #22c55e; }
.stat-card.danger .stat-icon { background: #fee2e2; color: #ef4444; }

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

/* Tabs */
.tabs-container {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
  flex-wrap: wrap;
  background: white;
  padding: 10px 16px;
  border-radius: 22px;
}

.tab-btn {
  background: none;
  border: none;
  padding: 8px 16px;
  font-size: 0.78rem;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  border-radius: 30px;
  transition: 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tab-btn:hover {
  background: #eef2ff;
  color: #1e293b;
}

.tab-btn.active {
  background: #3b82f6;
  color: white;
}

.tab-count {
  background: rgba(0, 0, 0, 0.08);
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 0.65rem;
}

.tab-btn.active .tab-count {
  background: rgba(255, 255, 255, 0.2);
}

/* Table */
.table-container {
  background: white;
  border-radius: 22px;
  padding: 16px 0;
  margin-top: 0;
  max-height: 70vh;
  overflow-y: auto;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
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
  text-align: center;
  border-bottom: 1px solid #f1f5f9;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  font-size: 0.7rem;
  color: #475569;
}

.clickable-row {
  cursor: pointer;
}

.clickable-row:hover {
  background: #f8fafc;
}

.student-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar-placeholder {
  width: 32px;
  height: 32px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  text-transform: uppercase;
  font-size: 0.8rem;
}

.actions-cell {
  display: flex;
  gap: 4px;
}

.type-badge {
  padding: 3px 10px;
  border-radius: 24px;
  font-size: 0.65rem;
  font-weight: 600;
}

.type-exam {
  background: #dbeafe;
  color: #1e40af;
}

.type-direct {
  background: #dcfce7;
  color: #15803d;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 30px;
  font-size: 0.7rem;
  font-weight: 600;
}

.status-pending {
  background: #fef3c7;
  color: #b45309;
}

.status-overdue {
  background: #fee2e2;
  color: #b91c1c;
}

.status-paid {
  background: #dcfce7;
  color: #15803d;
}

.status-admitted {
  background: #dbeafe;
  color: #1e40af;
}

.status-not-interested {
  background: #f3f4f6;
  color: #6b7280;
}

.empty-state,
.loading-state {
  text-align: center;
  padding: 38px;
  color: #64748b;
}

.empty-state i {
  color: #94a3b8;
}

/* Modals */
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
  max-width: 700px;
  border-radius: 26px;
  overflow-y: auto;
  max-height: 90vh;
  animation: fadeSlide 0.2s ease;
}

.wide-modal {
  max-width: 800px;
}

@keyframes fadeSlide {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #eef2ff;
  border-radius: 26px 26px 0 0;
}

.modal-close {
  font-size: 22px;
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 13px 19px;
  background: #f9fafb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-radius: 0 0 26px 26px;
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
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
}

.conditional-section {
  background: #f1f5f9;
  border-radius: 16px;
  padding: 13px;
  margin-top: 6px;
}

.file-input {
  padding: 8px;
  border: 1px dashed #cbd5e1;
  border-radius: 13px;
}

.file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
}

.remove-file {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-size: 16px;
}

h4 {
  margin: 13px 0 6px 0;
  color: #1e293b;
  font-size: 0.8rem;
  border-left: 3px solid #3b82f6;
  padding-left: 8px;
}

/* Details Grid */
.details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-card {
  background: #f9fafb;
  border-radius: 19px;
  padding: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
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

/* Timeline */
.timeline {
  padding: 10px 0;
}

.timeline-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.timeline-date {
  font-size: 0.75rem;
  color: #6b7280;
  min-width: 100px;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #3b82f6;
  flex-shrink: 0;
}

.timeline-content {
  font-size: 0.85rem;
  color: #1f2937;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-container { padding: 16px; }
  .cards-grid { grid-template-columns: 1fr 1fr; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper, .filter-select, .btn-clear { width: 100%; }
  .details-grid { grid-template-columns: 1fr; }
  .tabs-container { overflow-x: auto; flex-wrap: nowrap; }
  .tab-btn { white-space: nowrap; }
  .modal-content { width: 95%; }
}

@media (max-width: 480px) {
  .cards-grid { grid-template-columns: 1fr; }
}

.source-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
}

.source-badge.source-qr {
  background: #ede9fe;
  color: #6d28d9;
  border: 1px solid #ddd6fe;
}

.source-badge.source-staff {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.source-badge.source-teacher {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}

.type-cell-stack {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.exam-result-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 700;
  white-space: nowrap;
}

.exam-result-badge.exam-pending {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

.exam-result-badge.exam-passed {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.exam-result-badge.exam-failed {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.exam-result-badge.exam-absent {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.exam-eval-card {
  border: 1px solid #dbeafe;
  background: #f8fbff;
}

.exam-eval-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.btn-exam-pass,
.btn-exam-fail,
.btn-exam-absent,
.btn-exam-reset {
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn-exam-pass {
  background: #16a34a;
  color: #ffffff;
}

.btn-exam-fail {
  background: #dc2626;
  color: #ffffff;
}

.btn-exam-absent {
  background: #f59e0b;
  color: #ffffff;
}

.btn-exam-reset {
  background: #e2e8f0;
  color: #334155;
  margin-left: auto;
}

.btn-exam-pass:disabled,
.btn-exam-fail:disabled,
.btn-exam-absent:disabled,
.btn-exam-reset:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
