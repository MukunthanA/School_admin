<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">
      <div class="title-section">
        <div class="icon-wrapper">
          <i class="fas fa-chalkboard-teacher"></i>
        </div>
        <h1 class="title">Teacher Management</h1>
      </div>
      <button class="btn-primary" @click="openAddModal">
        <i class="fas fa-plus-circle"></i> Add Staff
      </button>
    </div>

    <!-- Dynamic Count Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-users"></i></div>
        <div class="card-content">
          <span class="stat-label">Total Staff</span>
          <p class="stat-number">{{ teachers.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-book"></i></div>
        <div class="card-content">
          <span class="stat-label">Subjects</span>
          <p class="stat-number">{{ distinctSubjectsCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-building"></i></div>
        <div class="card-content">
          <span class="stat-label">Departments</span>
          <p class="stat-number">{{ distinctDepartmentsCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="card-icon"><i class="fas fa-filter"></i></div>
        <div class="card-content">
          <span class="stat-label">Filtered</span>
          <p class="stat-number">{{ filteredTeachers.length }}</p>
        </div>
      </div>
    </div>

    <!-- Dashboard Mode -->
    <div v-if="!showProfile">
      <div class="filters-bar">
        <div class="search-wrapper">
          <i class="fas fa-search search-icon"></i>
          <input v-model="searchName" type="text" placeholder="Search..." class="search-input" />
        </div>
        <div class="filter-group">
          <select v-model="filterSubject" class="filter-select">
            <option value="all">All Subjects</option>
            <option v-for="subj in subjectsList" :key="subj.id" :value="subj.subject_name">{{ subj.subject_name }}</option>
          </select>
          <select v-model="filterDepartment" class="filter-select">
            <option value="all">All Depts</option>
            <option v-for="dept in departmentsList" :key="dept.id" :value="dept.department_name">{{ dept.department_name }}</option>
          </select>
          <select v-model="filterTeacherType" class="filter-select">
            <option value="all">All Types</option>
            <option value="Continuing">Continuing</option>
            <option value="New Admission">New</option>
          </select>
          <select v-model="filterStaffType" class="filter-select">
            <option value="all">All Staff</option>
            <option value="teaching">Teaching</option>
            <option value="non-teaching">Non-Teaching</option>
          </select>
          <button @click="clearFilters" class="btn-clear"><i class="fas fa-eraser"></i> Clear</button>
        </div>
      </div>

      <div class="section-header">
        <div class="section-title-group">
          <h2><i class="fas fa-chalkboard"></i> Manage Subject & Department</h2>
        </div>
        <button class="btn-settings" @click="openSettingsModal"><i class="fas fa-cog"></i> Manage</button>
      </div>

      <!-- NEW: Staff Type Tabs -->
      <div class="staff-tabs">
        <button class="staff-tab-btn" :class="{ active: filterStaffType === 'all' }" @click="filterStaffType = 'all'">All Staff</button>
        <button class="staff-tab-btn" :class="{ active: filterStaffType === 'teaching' }" @click="filterStaffType = 'teaching'">Teaching Staff</button>
        <button class="staff-tab-btn" :class="{ active: filterStaffType === 'non-teaching' }" @click="filterStaffType = 'non-teaching'">Non-Teaching Staff</button>
      </div>

      <div class="table-wrapper">
        <div class="table-header">
          <h2><i class="fas fa-table-list"></i> Staff Directory</h2>
          <div class="table-actions">
            <span class="table-count">{{ filteredTeachers.length }} staff</span>
            <button class="btn-export" @click="exportToCSV"><i class="fas fa-download"></i> Export</button>
          </div>
        </div>
        <div class="responsive-table">
          <table class="modern-table">
            <thead>
              <tr><th>Name</th><th>ID</th><th>Role</th><th>Dept</th><th>Type</th><th>Exp</th><th>Phone</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr
    v-for="staff in filteredTeachers"
    :key="staff.id"
    @click="viewProfile(staff)"
    class="clickable-row"
>
                <td><div class="teacher-cell"><div class="avatar">{{ staff.name.charAt(0) }}</div><span class="teacher-name">{{ staff.name }}</span></div></td>
                <td><span class="badge-id">{{ staff.employeeId || '—' }}</span></td>
                <td>{{ staff.staffType === 'teaching' ? (staff.subject || '—') : (staff.designation || '—') }}</td>
                <td>{{ staff.department || '—' }}</td>
                <td><span :class="['type-badge', staff.staffType === 'teaching' ? 'type-continuing' : 'type-nonteaching']">{{ staff.staffType === 'teaching' ? 'Teaching' : 'Non-Teaching' }}</span></td>
                <td>{{ staff.experience }}y</td>
                <td>{{ staff.phone || '—' }}</td>
                <td class="actions-cell">
                  <button @click="viewProfile(staff)" class="btn-icon-action view" title="View"><i class="fas fa-eye"></i></button>
                  <button @click="openEditModal(staff)" class="btn-icon-action edit" title="Edit"><i class="fas fa-pencil-alt"></i></button>
                  <button @click="deleteTeacher(staff.id)" class="btn-icon-action delete" title="Delete"><i class="fas fa-trash-alt"></i></button>
                </td>
               </tr>
              <tr v-if="filteredTeachers.length === 0"><td colspan="8" class="empty-state">No staff found</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Profile Mode (unchanged) -->
    <div v-if="showProfile" class="profile-mode">
      <div class="profile-nav">
        <button @click="closeProfile" class="back-btn"><i class="fas fa-arrow-left"></i> Back</button>
        <div class="profile-actions">
          <button class="action-btn edit" @click="openEditModal(selectedTeacher)"><i class="fas fa-edit"></i> Edit</button>
          <button class="action-btn delete" @click="deleteTeacher(selectedTeacher.id)"><i class="fas fa-trash-alt"></i> Delete</button>
        </div>
      </div>
      <div class="profile-header">
        <div class="avatar-large">{{ selectedTeacher?.name?.charAt(0) || '?' }}</div>
        <div class="header-info">
          <h1>{{ selectedTeacher?.name }}</h1>
          <div class="badge-group">
            <span class="badge"><i class="fas fa-tag"></i> {{ selectedTeacher?.staffType === 'teaching' ? 'Teaching Staff' : 'Non-Teaching Staff' }}</span>
            <span class="badge dept"><i class="fas fa-building"></i> {{ selectedTeacher?.department }}</span>
            <span class="badge exp"><i class="fas fa-briefcase"></i> {{ selectedTeacher?.experience }}y</span>
          </div>
          <div class="quick-info"><span>ID: {{ selectedTeacher?.employeeId || 'N/A' }}</span></div>
        </div>
      </div>

      <div class="tabs">
        <button
  v-for="tab in tabs"
  :key="tab.key"
  class="tab-btn"
  :class="{ active: activeTab === tab.key }"
  @click="changeTab(tab.key)"
><i :class="tab.icon"></i> {{ tab.label }}</button>
      </div>

      <div class="tab-content">
        <!-- Personal Tab -->
        <div v-show="activeTab === 'personal'" class="tab-pane">
          <div class="info-card">
            <h3><i class="fas fa-user-circle"></i> Basic Info</h3>
            <div class="info-row"><span class="info-label">Name</span><span class="info-value">{{ selectedTeacher?.name }}</span></div>
            <div class="info-row"><span class="info-label">Staff Type</span><span class="info-value">{{ selectedTeacher?.staffType === 'teaching' ? 'Teaching' : 'Non-Teaching' }}</span></div>
            <div v-if="selectedTeacher?.staffType === 'non-teaching'" class="info-row"><span class="info-label">Designation</span><span class="info-value">{{ selectedTeacher?.designation || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">DOB</span><span class="info-value">{{ selectedTeacher?.dob || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Gender</span><span class="info-value">{{ selectedTeacher?.gender || 'N/A' }}</span></div>
            <div v-if="selectedTeacher?.staffType === 'teaching'" class="info-row"><span class="info-label">Blood</span><span class="info-value">{{ selectedTeacher?.bloodGroup || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Phone</span><span class="info-value">{{ selectedTeacher?.phone || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Email</span><span class="info-value">{{ selectedTeacher?.email || 'N/A' }}</span></div>

            <div class="info-row"><span class="info-label">Address</span><span class="info-value">{{ selectedTeacher?.address || 'N/A' }}</span></div>
          </div>
        </div>

        <!-- Professional Tab -->
        <div v-show="activeTab === 'professional'" class="tab-pane">
          <div class="info-card">
            <h3><i class="fas fa-briefcase"></i> Employment</h3>
            <div class="info-row"><span class="info-label">Emp ID</span><span class="info-value">{{ selectedTeacher?.employeeId || 'N/A' }}</span></div>
            <div v-if="selectedTeacher?.staffType === 'teaching'"><div class="info-row"><span class="info-label">Subject</span><span class="info-value">{{ selectedTeacher?.subject }}</span></div></div>
            <div class="info-row"><span class="info-label">Dept</span><span class="info-value">{{ selectedTeacher?.department }}</span></div>
            <div class="info-row"><span class="info-label">Exp</span><span class="info-value">{{ selectedTeacher?.experience }} years</span></div>
            <div v-if="selectedTeacher?.staffType === 'teaching'" class="info-row"><span class="info-label">Qualification</span><span class="info-value">{{ selectedTeacher?.qualification || 'N/A' }}</span></div>
            <div v-if="selectedTeacher?.staffType === 'teaching' && selectedTeacher?.teacherType === 'New Admission'" class="info-card">
              <h3><i class="fas fa-history"></i> Previous School</h3>
              <div class="info-row"><span class="info-label">School</span><span class="info-value">{{ selectedTeacher?.previousSchoolName || 'N/A' }}</span></div>
              <div class="info-row"><span class="info-label">Prev Exp</span><span class="info-value">{{ selectedTeacher?.previousExperienceYears || 'N/A' }} yrs</span></div>
              <div class="info-row"><span class="info-label">Reason for Leaving</span><span class="info-value">{{ selectedTeacher?.reasonForLeaving || 'N/A' }}</span></div>
            </div>
          </div>
        </div>

        <!-- Salary Tab -->
        <div v-show="activeTab === 'salary'" class="tab-pane salary-tab">
          <div class="salary-layout">
            <div class="salary-left">
              <div class="info-card">
                <h3><i class="fas fa-coins"></i> Salary Structure</h3>
                <div class="info-row editable-row"><span class="info-label">Basic Salary</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.basicSalary || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('basicSalary')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row editable-row"><span class="info-label">HRA</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.hra || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('hra')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row editable-row"><span class="info-label">DA</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.da || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('da')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row editable-row"><span class="info-label">Other Allowances</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.otherAllowances || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('otherAllowances')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row highlight"><span class="info-label">Total Earnings</span><span class="info-value">₹ {{ formatNumber(calculateTotalEarnings(selectedTeacher)) }}</span></div>
                <div class="info-row editable-row"><span class="info-label">PF Deduction</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.pfDeduction || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('pfDeduction')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row editable-row"><span class="info-label">Professional Tax</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.professionalTax || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('professionalTax')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row editable-row"><span class="info-label">Other Deductions</span><span class="info-value">₹ {{ formatNumber(selectedTeacher?.otherDeductions || 0) }}</span><button class="edit-icon" @click="openEditSalaryField('otherDeductions')"><i class="fas fa-pencil-alt"></i></button></div>
                <div class="info-row highlight"><span class="info-label">Total Deductions</span><span class="info-value">₹ {{ formatNumber(calculateTotalDeductions(selectedTeacher)) }}</span></div>
                <div class="info-row net-salary-row"><span class="info-label">Net Monthly Salary</span><span class="info-value net-salary">₹ {{ formatNumber(calculateNetSalary(selectedTeacher)) }}</span></div>
              </div>
            </div>
            <div class="salary-right">
              <div class="info-card">
                <h3><i class="fas fa-calendar-alt"></i> Monthly Salary Calculator</h3>
                <div class="salary-calc-controls">
                  <div class="form-group">
                    <label>Select Month</label>

                    <input
                        type="month"
                        v-model="selectedSalaryMonth"
                        @change="loadTeacherMonthlyAttendance"
                        class="month-picker"
                    />
                </div>
                  <div class="form-group">
                    <label>Working Days</label>

                    <input
                        type="number"
                        v-model.number="workingDays"
                        class="days-input"
                        min="1"
                        max="31"
                    />
                </div>

                <div class="form-group">
                    <label>Present Days</label>

                    <input
                        type="number"
                        v-model.number="presentDays"
                        class="days-input"
                        min="0"
                        :max="workingDays"
                    />
                </div>
                  <button @click="calculateMonthlySalary" class="btn-calculate"><i class="fas fa-calculator"></i> Calculate</button>
                  <button @click="paySalary" class="btn-save-salary" :disabled="!calculatedSalaryData.month">
  <i class="fas fa-money-check-alt"></i> Pay Salary
</button>
                </div>
                <div v-if="calculatedSalaryData.month" class="calc-result">
                  <h4>Salary Calculation for {{ formatMonthYear(calculatedSalaryData.month) }}</h4>
                  <div class="calc-details">
                    <div class="calc-row"><span>Net Monthly Salary:</span><strong>₹ {{ formatNumber(calculatedSalaryData.netMonthlySalary) }}</strong></div>
                    <div class="calc-row"><span>Working Days:</span><span>{{ calculatedSalaryData.workingDays }}</span></div>
                    <div class="calc-row"><span>Present Days:</span><span>{{ calculatedSalaryData.presentDays }}</span></div>
                    <div class="calc-row"><span>Absent Days:</span><span>{{ calculatedSalaryData.absentDays }}</span></div>
                    <div class="calc-row">
    <span>Per Day Salary:</span>
    <span>
        ₹ {{ formatNumber(calculatedSalaryData.perDaySalary) }}
    </span>
</div>

<!-- INLINE ALLOWANCES -->
<!-- ADD ALLOWANCE -->
<div class="allowance-section">

    <!-- Allowance fields appear ONLY after clicking Add Allowance -->
    <div
        v-if="salaryAllowances.length > 0"
        class="allowance-list"
    >

        <div
            v-for="(allowance, index) in salaryAllowances"
            :key="index"
            class="allowance-row"
        >

            <!-- Allowance Type -->
            <div class="allowance-type">
                <label>
                    Allowance Type
                </label>

                <input
                    type="text"
                    v-model="allowance.type"
                    placeholder="e.g. OT Salary"
                />
            </div>

            <!-- Amount -->
            <div class="allowance-amount">
                <label>
                    Amount (₹)
                </label>

                <input
                    type="number"
                    v-model.number="allowance.amount"
                    min="0"
                    step="100"
                    placeholder="0"
                />
            </div>

            <!-- Delete -->
            <button
                type="button"
                class="btn-remove-allowance"
                @click="removeAllowance(index)"
                title="Remove Allowance"
            >
                <i class="fas fa-trash"></i>
            </button>

        </div>

    </div>

    <!-- Add Allowance Button -->
    <div class="allowance-add-row">

        <button
            type="button"
            class="btn-add-allowance"
            @click="addAllowance"
        >
            <i class="fas fa-plus-circle"></i>
            Add Allowance
        </button>

    </div>

</div>


<!-- Total Allowance -->
<div
    v-if="totalAllowance > 0"
    class="calc-row allowance-total-row"
>
    <span>
        Total Allowance:
    </span>

    <strong>
        ₹ {{ formatNumber(totalAllowance) }}
    </strong>
</div>


                    <div class="calc-row total"><span>Payable Salary:</span><strong>₹ {{ formatNumber(calculatedSalaryData.payableSalary) }}</strong></div>
                  </div>
                </div>
              </div>
              <div class="info-card salary-history">
                <h3><i class="fas fa-history"></i> Month-wise Salary Details</h3>
                <div class="table-wrapper small-table">
                  <table class="modern-table">
                    <thead><tr><th>Month</th><th>Working Days</th><th>Present Days</th><th>Absent Days</th><th>Per Day Salary</th><th>Payable Salary</th><th>Actions</th></tr></thead>
                    <tbody>
                        <tr
                          v-for="(record, idx) in teacherSalaryHistory"
                          :key="record.id || idx"
                        >
                          <td>{{ formatMonthYear(record.month) }}</td>

                          <td>{{ record.working_days }}</td>

                          <td>{{ record.present_days }}</td>

                          <td>{{ record.absent_days }}</td>

                          <td>
                            ₹ {{ formatNumber(Number(record.per_day_salary || 0)) }}
                          </td>

                          <td class="salary-amount">
                            ₹ {{ formatNumber(Number(record.payable_salary || 0)) }}
                          </td>

                          <td class="actions-cell">
                            <button
                              @click="openEditSalaryModal(record, idx)"
                              class="btn-icon-action edit"
                              title="Edit"
                            >
                              <i class="fas fa-pencil-alt"></i>
                            </button>

                            <button
                              @click="deleteSalaryRecord(idx)"
                              class="btn-icon-action delete"
                              title="Delete"
                            >
                              <i class="fas fa-trash-alt"></i>
                            </button>
                          </td>
                        </tr>

                        <tr v-if="teacherSalaryHistory.length === 0">
                          <td colspan="7" class="empty-state">
                            No salary records found
                          </td>
                        </tr>
                      </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Activity Logs Tab -->
        <div v-show="activeTab === 'logs'" class="tab-pane">
          <div class="info-card">
            <h3><i class="fas fa-history"></i> Activity Logs — {{ selectedTeacher?.name }}</h3>

            <div class="staff-tabs" style="margin-top:0;">
              <button
                class="staff-tab-btn"
                :class="{ active: logsSubTab === 'edits' }"
                @click="logsSubTab = 'edits'"
              >
                Edit Logs
              </button>
              <button
                class="staff-tab-btn"
                :class="{ active: logsSubTab === 'deletes' }"
                @click="logsSubTab = 'deletes'"
              >
                Delete Logs
              </button>
              <div class="log-toolbar">

    <div class="month-filter">

        <label>Filter by Month</label>

        <input
            type="month"
            v-model="selectedLogMonth"
            @change="loadTeacherLogs"
        >

    </div>

</div>
            </div>

            <div v-if="logsLoading" class="empty-state">
              <i class="fas fa-spinner fa-spin"></i> Loading logs...
            </div>

            <div v-else class="table-wrapper small-table" style="box-shadow:none; border:1px solid #eef2ff; margin-top:14px;">
              <table class="modern-table">
                <thead v-if="logsSubTab === 'edits'">
                  <tr><th>ID</th><th>Edited By</th><th>Date & Time</th><th>Data Changes</th></tr>
                </thead>
                <thead v-else>
                  <tr><th>ID</th><th>Deleted By</th><th>Date & Time</th><th>Data</th></tr>
                </thead>
                <tbody>
                  <template v-if="logsSubTab === 'edits'">
                    <tr v-for="(log, idx) in teacherLogs.edits" :key="'edit-' + log.id">
                      <td>{{ idx + 1 }}</td>
                      <td>
                        <div class="teacher-cell">
                          <div class="avatar">{{ String(log.edited_by || 'U').charAt(0) }}</div>
                          <span>{{ String(log.edited_by || '-') }}</span>
                        </div>
                      </td>
                      <td>{{ formatDate(log.edited_at) }}</td>
                      <td>
                        <button
                            class="btn-icon-action view"
                            @click="openLogPopup(log)"
                        >
                            <i class="fas fa-eye"></i>
                            View Changes
                        </button>
                      </td>
                    </tr>
                    <tr v-if="teacherLogs.edits.length === 0">
                      <td colspan="4" class="empty-state">No edit logs found for this teacher</td>
                    </tr>
                  </template>

                  <template v-else>
                    <tr v-for="(log, idx) in teacherLogs.deletes" :key="'del-' + log.id">
                      <td>{{ idx + 1 }}</td>
                      <td>
                        <div class="teacher-cell">
                          <div class="avatar">{{ String(log.deleted_by || 'U').charAt(0) }}</div>
                          <span>{{ log.deleted_by }}</span>
                        </div>
                      </td>
                      <td>{{ formatDate(log.deleted_at) }}</td>
                      <td>
                        <details class="changes-details">
                          <summary style="color:#dc2626; cursor:pointer; display:inline-flex; gap:6px;">
                            <i class="fas fa-eye"></i> View Data
                          </summary>
                          <div class="deleted-box">{{ log.deleted_data }}</div>
                        </details>
                      </td>
                    </tr>
                    <tr v-if="teacherLogs.deletes.length === 0">
                      <td colspan="4" class="empty-state">No delete logs found for this teacher</td>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ADD STAFF MODAL (unchanged) -->
    <div v-if="showAddModal" class="modal-overlay">
      <div class="modal-content glass-modal wide-modal salary-modal">
        <div class="modal-header"><h2>Add Staff</h2><button class="modal-close" @click="closeAddModal">&times;</button></div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group"><label>Staff Type *</label>
              <select v-model="newTeacher.staffType">
                <option value="teaching">Teaching Staff</option>
                <option value="non-teaching">Non-Teaching Staff</option>
              </select>
            </div>
            <div class="form-group"><label>Name *</label><input v-model="newTeacher.name" /></div>
            <div class="form-group"><label>Emp ID</label><input v-model="newTeacher.employeeId" /></div>
          </div>
          <!-- Teaching fields -->
          <div v-if="newTeacher.staffType === 'teaching'">
            <div class="form-row">
              <div class="form-group">
  <label>Subject *</label>
  <input
    type="text"
    v-model="newTeacher.subject"
    placeholder="Enter Subject"
  />
</div>
              <div class="form-group"><label>DOB</label><input type="date" v-model="newTeacher.dob" /></div>
              <div class="form-group"><label>Gender</label><select v-model="newTeacher.gender"><option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Experience (yrs)</label><input v-model.number="newTeacher.experience" type="number" step="0.5" /></div>
              <div class="form-group"><label>Phone</label><input v-model="newTeacher.phone" /></div>
              <div class="form-group"><label>Email</label><input v-model="newTeacher.email" type="email" autocomplete="off"/></div>
              <div class="form-group">
    <label>Password</label>
    <input
        type="password"
        autocomplete="new-password"
        v-model="newTeacher.password"
        placeholder="Enter Login Password"
    >
</div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Type</label><select v-model="newTeacher.teacherType"><option value="Continuing">Continuing</option><option value="New Admission">New Admission</option></select></div>
              <div class="form-group"><label>Blood Group</label><select v-model="newTeacher.bloodGroup"><option value="">Select Blood Group</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></div>
              <div class="form-group"><label>Qualification</label><input v-model="newTeacher.qualification" placeholder="M.Sc, B.Ed" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Department *</label><select v-model="newTeacher.department"><option value="">Select Department</option><option v-for="dept in departmentsList" :key="dept.id" :value="dept.department_name">{{ dept.department_name }}</option></select></div>
            </div>
            <div class="form-group"><label>Address</label><textarea v-model="newTeacher.address" rows="2"></textarea></div>
            <!-- Salary section -->
            <div class="salary-section-title"><i class="fas fa-rupee-sign"></i> Salary Details</div>
            <div class="form-row">
              <div class="form-group"><label>Basic Salary (₹)</label><input v-model.number="newTeacher.basicSalary" type="number" step="1000" @input="updateNetSalary" /></div>
              <div class="form-group"><label>HRA (₹)</label><input v-model.number="newTeacher.hra" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>DA (₹)</label><input v-model.number="newTeacher.da" type="number" step="500" @input="updateNetSalary" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Other Allowances (₹)</label><input v-model.number="newTeacher.otherAllowances" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>PF Deduction (₹)</label><input v-model.number="newTeacher.pfDeduction" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>Professional Tax (₹)</label><input v-model.number="newTeacher.professionalTax" type="number" step="200" @input="updateNetSalary" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Other Deductions (₹)</label><input v-model.number="newTeacher.otherDeductions" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group net-salary-preview"><label>Net Monthly Salary</label><input type="text" :value="'₹ ' + formatNumber(calculatedAddNetSalary)" disabled class="net-preview" /></div>
            </div>
            <!-- Previous school section -->
            <div v-if="Number(newTeacher.experience) > 0" class="previous-exp-section">
              <div class="form-row">
                <div class="form-group"><label>Previous School Name</label><input v-model="newTeacher.previousSchoolName" /></div>
                <div class="form-group"><label>Previous Experience (Years)</label><input type="number" step="0.5" v-model="newTeacher.previousExperienceYears" /></div>
              </div>
              <div class="form-group"><label>Reason For Leaving</label><textarea rows="3" v-model="newTeacher.reasonForLeaving"></textarea></div>
            </div>
          </div>
          <!-- Non-Teaching fields -->
          <div v-else>
            <div class="form-row">
              <div class="form-group"><label>Designation *</label><input v-model="newTeacher.designation" placeholder="e.g., Accountant, Librarian, Admin" /></div>
              <div class="form-group"><label>DOB</label><input type="date" v-model="newTeacher.dob" /></div>
              <div class="form-group"><label>Gender</label><select v-model="newTeacher.gender"><option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Experience (yrs)</label><input v-model.number="newTeacher.experience" type="number" step="0.5" /></div>
              <div class="form-group"><label>Phone</label><input v-model="newTeacher.phone" /></div>
              <div class="form-group"><label>Email</label><input v-model="newTeacher.email" type="email" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Department *</label><select v-model="newTeacher.department"><option value="">Select Department</option><option v-for="dept in departmentsList" :key="dept.id" :value="dept.department_name">{{ dept.department_name }}</option></select></div>
            </div>
            <div class="form-group"><label>Address</label><textarea v-model="newTeacher.address" rows="2"></textarea></div>
            <!-- Salary section -->
            <div class="salary-section-title"><i class="fas fa-rupee-sign"></i> Salary Details</div>
            <div class="form-row">
              <div class="form-group"><label>Basic Salary (₹)</label><input v-model.number="newTeacher.basicSalary" type="number" step="1000" @input="updateNetSalary" /></div>
              <div class="form-group"><label>HRA (₹)</label><input v-model.number="newTeacher.hra" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>DA (₹)</label><input v-model.number="newTeacher.da" type="number" step="500" @input="updateNetSalary" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Other Allowances (₹)</label><input v-model.number="newTeacher.otherAllowances" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>PF Deduction (₹)</label><input v-model.number="newTeacher.pfDeduction" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group"><label>Professional Tax (₹)</label><input v-model.number="newTeacher.professionalTax" type="number" step="200" @input="updateNetSalary" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Other Deductions (₹)</label><input v-model.number="newTeacher.otherDeductions" type="number" step="500" @input="updateNetSalary" /></div>
              <div class="form-group net-salary-preview"><label>Net Monthly Salary</label><input type="text" :value="'₹ ' + formatNumber(calculatedAddNetSalary)" disabled class="net-preview" /></div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeAddModal" class="btn-cancel">Cancel</button>
          <button @click="addTeacher" class="btn-primary">Add</button>
        </div>
      </div>
    </div>

    <!-- EDIT STAFF MODAL (unchanged) -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
      <div class="modal-content glass-modal wide-modal salary-modal">
        <div class="modal-header"><h2>Edit Staff</h2><button class="modal-close" @click="closeEditModal">&times;</button></div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group"><label>Staff Type *</label>
              <select v-model="editTeacherData.staffType">
                <option value="teaching">Teaching Staff</option>
                <option value="non-teaching">Non-Teaching Staff</option>
              </select>
            </div>
            <div class="form-group"><label>Name *</label><input v-model="editTeacherData.name" /></div>
            <div class="form-group"><label>Emp ID</label><input v-model="editTeacherData.employeeId" /></div>
          </div>
          <!-- Teaching fields -->
          <div v-if="editTeacherData.staffType === 'teaching'">
            <div class="form-row">
              <div class="form-group">
  <label>Subject *</label>
  <input
    type="text"
    v-model="editTeacherData.subject"
    placeholder="Enter Subject"
  />
</div>
              <div class="form-group"><label>DOB</label><input type="date" v-model="editTeacherData.dob" /></div>
              <div class="form-group"><label>Gender</label><select v-model="editTeacherData.gender"><option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
              <div class="form-group"><label>Blood Group</label><select v-model="editTeacherData.bloodGroup"><option value="">Select Blood Group</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Qualification</label><input v-model="editTeacherData.qualification" placeholder="Qualification" /></div>
              <div class="form-group"><label>Department *</label><select v-model="editTeacherData.department"><option v-for="dept in departmentsList" :key="dept.id" :value="dept.department_name">{{ dept.department_name }}</option></select></div>
            </div>
            <div class="form-row"><div class="form-group"><label>Experience (yrs)</label><input v-model.number="editTeacherData.experience" type="number" step="0.5" /></div><div class="form-group"><label>Phone</label><input v-model="editTeacherData.phone" /></div></div>
            <div class="form-row"><div class="form-group"><label>Email</label><input v-model="editTeacherData.email" type="email" /></div><div class="form-group">
    <label>Password</label>
    <input
        type="password"
        v-model="editTeacherData.password"
        placeholder="Leave blank to keep current password"
    >
</div><div class="form-group"><label>Type</label><select v-model="editTeacherData.teacherType"><option value="Continuing">Continuing</option><option value="New Admission">New</option></select></div></div>

            <div class="form-group"><label>Address</label><textarea v-model="editTeacherData.address" rows="2"></textarea></div>
            <!-- Salary details edit -->
            <div class="salary-section-title"><i class="fas fa-rupee-sign"></i> Salary Details</div>
            <div class="form-row"><div class="form-group"><label>Basic Salary (₹)</label><input v-model.number="editTeacherData.basicSalary" type="number" step="1000" @input="updateEditNetSalary" /></div><div class="form-group"><label>HRA (₹)</label><input v-model.number="editTeacherData.hra" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>DA (₹)</label><input v-model.number="editTeacherData.da" type="number" step="500" @input="updateEditNetSalary" /></div></div>
            <div class="form-row"><div class="form-group"><label>Other Allowances (₹)</label><input v-model.number="editTeacherData.otherAllowances" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>PF Deduction (₹)</label><input v-model.number="editTeacherData.pfDeduction" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>Professional Tax (₹)</label><input v-model.number="editTeacherData.professionalTax" type="number" step="200" @input="updateEditNetSalary" /></div></div>
            <div class="form-row"><div class="form-group"><label>Other Deductions (₹)</label><input v-model.number="editTeacherData.otherDeductions" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group net-salary-preview"><label>Net Monthly Salary</label><input type="text" :value="'₹ ' + formatNumber(calculatedEditNetSalary)" disabled class="net-preview" /></div></div>
            <div v-if="Number(editTeacherData.experience) > 0">
              <div class="form-group"><label>Previous School</label><input v-model="editTeacherData.previousSchoolName" placeholder="Previous School" /></div>
              <div class="form-group"><label>Previous Experience (Years)</label><input type="number" v-model="editTeacherData.previousExperienceYears" /></div>
              <div class="form-group"><label>Reason For Leaving</label><textarea v-model="editTeacherData.reasonForLeaving"></textarea></div>
            </div>
          </div>
          <!-- Non-Teaching fields -->
          <div v-else>
            <div class="form-row">
              <div class="form-group"><label>Designation *</label><input v-model="editTeacherData.designation" /></div>
              <div class="form-group"><label>DOB</label><input type="date" v-model="editTeacherData.dob" /></div>
              <div class="form-group"><label>Gender</label><select v-model="editTeacherData.gender"><option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Experience (yrs)</label><input v-model.number="editTeacherData.experience" type="number" step="0.5" /></div>
              <div class="form-group"><label>Phone</label><input v-model="editTeacherData.phone" /></div>
              <div class="form-group"><label>Email</label><input v-model="editTeacherData.email" type="email" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Department *</label><select v-model="editTeacherData.department"><option v-for="dept in departmentsList" :key="dept.id" :value="dept.department_name">{{ dept.department_name }}</option></select></div>
            </div>
            <div class="form-group"><label>Address</label><textarea v-model="editTeacherData.address" rows="2"></textarea></div>
            <!-- Salary details edit -->
            <div class="salary-section-title"><i class="fas fa-rupee-sign"></i> Salary Details</div>
            <div class="form-row"><div class="form-group"><label>Basic Salary (₹)</label><input v-model.number="editTeacherData.basicSalary" type="number" step="1000" @input="updateEditNetSalary" /></div><div class="form-group"><label>HRA (₹)</label><input v-model.number="editTeacherData.hra" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>DA (₹)</label><input v-model.number="editTeacherData.da" type="number" step="500" @input="updateEditNetSalary" /></div></div>
            <div class="form-row"><div class="form-group"><label>Other Allowances (₹)</label><input v-model.number="editTeacherData.otherAllowances" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>PF Deduction (₹)</label><input v-model.number="editTeacherData.pfDeduction" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group"><label>Professional Tax (₹)</label><input v-model.number="editTeacherData.professionalTax" type="number" step="200" @input="updateEditNetSalary" /></div></div>
            <div class="form-row"><div class="form-group"><label>Other Deductions (₹)</label><input v-model.number="editTeacherData.otherDeductions" type="number" step="500" @input="updateEditNetSalary" /></div><div class="form-group net-salary-preview"><label>Net Monthly Salary</label><input type="text" :value="'₹ ' + formatNumber(calculatedEditNetSalary)" disabled class="net-preview" /></div></div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeEditModal" class="btn-cancel">Cancel</button>
          <button @click="updateTeacher" class="btn-primary">Update</button>
        </div>
      </div>
    </div>

    <!-- Edit Salary Field Modal -->
    <div v-if="showEditSalaryFieldModal" class="modal-overlay" @click.self="closeEditSalaryFieldModal">
      <div class="modal-content glass-modal small-modal">
        <div class="modal-header"><h2>Edit {{ editSalaryFieldLabel }}</h2><button class="modal-close" @click="closeEditSalaryFieldModal">&times;</button></div>
        <div class="modal-body"><div class="form-group"><label>Amount (₹)</label><input type="number" v-model.number="editSalaryFieldValue" step="500" /></div></div>
        <div class="modal-footer"><button @click="closeEditSalaryFieldModal" class="btn-cancel">Cancel</button><button @click="saveSalaryFieldEdit" class="btn-primary">Save</button></div>
      </div>
    </div>

    <!-- Edit Salary Record Modal -->
    <div v-if="showEditSalaryModal" class="modal-overlay" @click.self="closeEditSalaryModal">
      <div class="modal-content glass-modal small-modal">
        <div class="modal-header"><h2>Edit Salary Record</h2><button class="modal-close" @click="closeEditSalaryModal">&times;</button></div>
        <div class="modal-body">
          <div class="form-group"><label>Month</label><input type="month" v-model="editSalaryRecord.month" /></div>
          <div class="form-group"><label>Working Days</label><input type="number" v-model.number="editSalaryRecord.workingDays" min="1" max="31" /></div>
          <div class="form-group"><label>Present Days</label><input type="number" v-model.number="editSalaryRecord.presentDays" min="0" :max="editSalaryRecord.workingDays" /></div>
        </div>
        <div class="modal-footer"><button @click="closeEditSalaryModal" class="btn-cancel">Cancel</button><button @click="updateSalaryRecord" class="btn-primary">Update</button></div>
      </div>
    </div>

    <!-- Settings Modal (unchanged) -->
    <div v-if="showSettingsModal" class="modal-overlay" @click.self="closeSettingsModal">
      <div class="modal-content glass-modal">
        <div class="modal-header"><h2>Manage Departments</h2><button class="modal-close" @click="closeSettingsModal">&times;</button></div>
        <div class="modal-body settings-body">
          <!-- <div class="settings-section"><div class="settings-header"><h3>Subjects</h3><button class="btn-small" @click="openAddSubjectModal">+ Add</button></div><div class="settings-list"><div v-for="subj in subjectsList" :key="subj.id" class="settings-item"><span>{{ subj.subject_name }}</span><button class="icon-btn delete" @click="deleteSubject(subj)"><i class="fas fa-trash-alt"></i></button></div></div></div> -->
          <div class="settings-section"><div class="settings-header"><h3>Departments</h3><button class="btn-small" @click="openAddDeptModal">+ Add</button></div><div class="settings-list"><div v-for="dept in departmentsList" :key="dept.id" class="settings-item"><span>{{ dept.department_name }}</span><button class="icon-btn delete" @click="deleteDepartment(dept)"><i class="fas fa-trash-alt"></i></button></div></div></div>
        </div>
        <div class="modal-footer"><button @click="closeSettingsModal" class="btn-secondary">Close</button></div>
      </div>
    </div>

    <!-- Add Subject Modal -->
    <div v-if="showSubjectModal" class="modal-overlay" @click.self="closeSubjectModal">
      <div class="modal-content small-modal"><div class="modal-header"><h2>Add Subject</h2><button class="modal-close" @click="closeSubjectModal">&times;</button></div><div class="modal-body"><input v-model="newSubject" placeholder="Subject name" class="sub-dep"/></div><div class="modal-footer"><button @click="closeSubjectModal" class="btn-cancel">Cancel</button><button @click="addSubject" class="btn-primary">Add</button></div></div>
    </div>

    <!-- Add Department Modal -->
    <div v-if="showDeptModal" class="modal-overlay" @click.self="closeDeptModal">
      <div class="modal-content small-modal"><div class="modal-header"><h2>Add Department</h2><button class="modal-close" @click="closeDeptModal">&times;</button></div><div class="modal-body"><input v-model="newDepartment" placeholder="Dept name" class="sub-dep"/></div><div class="modal-footer"><button @click="closeDeptModal" class="btn-cancel">Cancel</button><button @click="addDepartment" class="btn-primary">Add</button></div></div>
    </div>
  </div>

  <div
    v-if="showLogModal"
    class="modal-overlay"
    @click.self="closeLogPopup"
>
    <div class="modal-content log-modal">

        <div class="modal-header">
            <h2>
                <i class="fas fa-history"></i>
                Activity Log Details
            </h2>

            <button
                class="modal-close"
                @click="closeLogPopup"
            >
                &times;
            </button>
        </div>

        <div class="modal-body">

            <div class="log-info">
                <p>
                    <strong>Edited By :</strong>
                    {{ selectedLog.edited_by }}
                </p>

                <p>
                    <strong>Date :</strong>
                    {{ formatDate(selectedLog.edited_at) }}
                </p>
            </div>

            <div class="log-section">

                <h3>Old Data</h3>

                <pre>{{ selectedLog.old_data }}</pre>

            </div>

            <div class="log-section">

                <h3>New Data</h3>

                <pre>{{ selectedLog.new_data }}</pre>

            </div>

        </div>

    </div>
</div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import axios from "axios"
import BASE_API from '@/config/api'
// ----- Subjects & Departments -----
const subjectsList = ref([])
const departmentsList = ref([])

const loadSubjects = async () => {
  const res = await axios.get(
  `${BASE_API}/subjects/list.php`
)
  subjectsList.value = res.data
}
const loadDepartments = async () => {
  const res = await axios.get(
  `${BASE_API}/departments/list.php`
)
  departmentsList.value = res.data
}
const distinctSubjectsCount = computed(() => subjectsList.value.length)
const distinctDepartmentsCount = computed(() => departmentsList.value.length)

// Subject management
const showSubjectModal = ref(false)
const newSubject = ref('')
// const openAddSubjectModal = () => { showSubjectModal.value = true; newSubject.value = '' }
const closeSubjectModal = () => { showSubjectModal.value = false }
const addSubject = async () => {
  if (!newSubject.value.trim()) { alert("Enter Subject Name"); return }
  try {
    const res = await axios.post(
  `${BASE_API}/subjects/create.php`, { subject_name: newSubject.value.trim() })
    if (res.data.success) { await loadSubjects(); closeSubjectModal(); alert("Subject Added") }
    else alert(res.data.message)
  } catch (err) { console.log(err) }
}
// const deleteSubject = async (subject) => {
//   if (!confirm(`Delete ${subject.subject_name}?`)) return
//   try {
//     const res = await axios.post(
//   `${BASE_API}/subjects/delete.php`, { id: subject.id })
//     if (res.data.success) { await loadSubjects(); alert("Subject Deleted") }
//   } catch(err) { console.log(err) }
// }

// Department management
const showDeptModal = ref(false)
const newDepartment = ref('')
const openAddDeptModal = () => { showDeptModal.value = true; newDepartment.value = '' }
const closeDeptModal = () => { showDeptModal.value = false }
const addDepartment = async () => {
  if (!newDepartment.value.trim()) { alert("Enter Department Name"); return }
  try {
    const res = await axios.post(
  `${BASE_API}/departments/create.php`, { department_name: newDepartment.value.trim() })
    if (res.data.success) { await loadDepartments(); closeDeptModal(); alert("Department Added") }
    else alert(res.data?.message || "Failed to add department")
  } catch (err) { console.log(err); alert("Failed to add department") }
}
const deleteDepartment = async (department) => {
  if (!confirm(`Delete ${department.department_name}?`)) return
  try {
    const res = await axios.post(
  `${BASE_API}/departments/delete.php`, { id: department.id })
    if (res.data.success) { await loadDepartments(); alert("Department Deleted") }
    else alert(res.data?.message || "Failed to delete department")
  } catch (err) { console.log(err); alert("Failed to delete department") }
}

// Settings modal
const showSettingsModal = ref(false)
const openSettingsModal = () => { showSettingsModal.value = true }
const closeSettingsModal = () => { showSettingsModal.value = false }

// ----- Teachers/Staff data -----
const teachers = ref([])
const loadTeachers = async () => {
  try {
    const res = await axios.get(
  `${BASE_API}/teachers/list.php`
)
    teachers.value = res.data.map(t => ({
      ...t,
      employeeId: t.employee_id,
      teacherType: t.teacher_type,
      bloodGroup: t.blood_group,
      previousSchoolName: t.previous_school_name,
      previousExperienceYears: t.previous_experience_years,
      reasonForLeaving: t.reason_for_leaving,
      staffType: t.staff_type || 'teaching',
      designation: t.designation || '',
      basicSalary: Number(t.basic_salary || 0),
      hra: Number(t.hra || 0),
      da: Number(t.da || 0),
      otherAllowances: Number(t.other_allowances || 0),

      pfDeduction: Number(t.pf_deduction || 0),
      professionalTax: Number(t.professional_tax || 0),
      otherDeductions: Number(t.other_deductions || 0),

      netSalary: Number(t.net_salary || 0),

      salaryHistory: t.salary_history
        ? JSON.parse(t.salary_history)
        : [],
    }))
  } catch (err) { console.log(err) }
}
onMounted(() => { loadTeachers(); loadSubjects(); loadDepartments() })

// ----- Filters & UI state -----
const searchName = ref('')
const filterSubject = ref('all')
const filterDepartment = ref('all')
const filterTeacherType = ref('all')
const filterStaffType = ref('all')
const showProfile = ref(false)
const selectedTeacher = ref(null)
const showAddModal = ref(false)
const showEditModal = ref(false)
const editTeacherData = ref({})
const activeTab = ref('personal')

const tabs = [
  { key: 'personal', label: 'Personal', icon: 'fas fa-user' },
  { key: 'professional', label: 'Professional', icon: 'fas fa-briefcase' },
  { key: 'salary', label: 'Salary Details', icon: 'fas fa-money-bill-wave' },
  { key: 'logs', label: 'Activity Logs', icon: 'fas fa-history' }
]
const changeTab = (tab) => {
  console.log("Clicked:", tab)
  activeTab.value = tab
}
// New Staff object
const newTeacher = ref({
  name: '', employeeId: '', dob: '', gender: '', bloodGroup: '', qualification: '',
  subject: '', department: '', experience: 0, phone: '', email: '',password: "", address: '',
  teacherType: 'Continuing', previousSchoolName: '', previousExperienceYears: '', reasonForLeaving: '',
  staffType: 'teaching', designation: '',
  basicSalary: 0, hra: 0, da: 0, otherAllowances: 0, pfDeduction: 0, professionalTax: 0, otherDeductions: 0
})

// ----- Salary helper functions -----
const formatNumber = (num) => (num === undefined || num === null) ? '0' : num.toLocaleString('en-IN')
const formatMonthYear = (monthStr) => {
  if (!monthStr) return ''
  const [year, month] = monthStr.split('-')
  return new Date(year, month-1).toLocaleString('default', { month: 'long', year: 'numeric' })
}
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date)) return dateString
  return date.toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
const calculateTotalEarnings = (teacher) => (teacher?.basicSalary || 0) + (teacher?.hra || 0) + (teacher?.da || 0) + (teacher?.otherAllowances || 0)
const calculateTotalDeductions = (teacher) => (teacher?.pfDeduction || 0) + (teacher?.professionalTax || 0) + (teacher?.otherDeductions || 0)
const calculateNetSalary = (teacher) => calculateTotalEarnings(teacher) - calculateTotalDeductions(teacher)

// Net salary previews in modals
const calculatedAddNetSalary = ref(0)
const calculatedEditNetSalary = ref(0)
const updateNetSalary = () => {
  const earnings = (newTeacher.value.basicSalary || 0) + (newTeacher.value.hra || 0) + (newTeacher.value.da || 0) + (newTeacher.value.otherAllowances || 0)
  const deductions = (newTeacher.value.pfDeduction || 0) + (newTeacher.value.professionalTax || 0) + (newTeacher.value.otherDeductions || 0)
  calculatedAddNetSalary.value = earnings - deductions
}
const updateEditNetSalary = () => {
  const earnings = (editTeacherData.value.basicSalary || 0) + (editTeacherData.value.hra || 0) + (editTeacherData.value.da || 0) + (editTeacherData.value.otherAllowances || 0)
  const deductions = (editTeacherData.value.pfDeduction || 0) + (editTeacherData.value.professionalTax || 0) + (editTeacherData.value.otherDeductions || 0)
  calculatedEditNetSalary.value = earnings - deductions
}

// ----- Salary Tab state -----
// ----- Salary Tab state -----

const getCurrentMonth = () => {
  const now = new Date()

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`
}

const selectedSalaryMonth = ref(getCurrentMonth())

const workingDays = ref(26)

const presentDays = ref(0)

const calculatedSalaryData = ref({})
const salaryAllowances = ref([])
const totalAllowance = computed(() => {
    return salaryAllowances.value.reduce((total, allowance) => {
        return total + Number(allowance.amount || 0)
    }, 0)
})
const addAllowance = () => {
    salaryAllowances.value.push({
        type: '',
        amount: 0
    })
}
const removeAllowance = (index) => {

    if (salaryAllowances.value.length <= 1) {
        return
    }

    salaryAllowances.value.splice(index, 1)

    calculateAllowanceTotal()
}
const calculateAllowanceTotal = () => {

    const allowanceTotal = salaryAllowances.value.reduce(
        (total, allowance) => {
            return total + Number(allowance.amount || 0)
        },
        0
    )

    if (calculatedSalaryData.value.month) {

        const basePayable =
            Number(calculatedSalaryData.value.basePayableSalary || 0)

        calculatedSalaryData.value.payableSalary =
            basePayable + allowanceTotal

        calculatedSalaryData.value.totalAllowance =
            allowanceTotal
    }
}
const teacherSalaryHistory = ref([])

// ----- Activity Logs Tab state -----
const teacherLogs = ref({ edits: [], deletes: [] })
const logsSubTab = ref('edits')
const logsLoading = ref(false)

const loadTeacherLogs = async () => {
  if (!selectedTeacher.value) return
  logsLoading.value = true
  try {
    const res = await axios.get(
    `${BASE_API}/activity/log.php`,
    {
        params:{
            teacher_id:selectedTeacher.value.id,
            month:selectedLogMonth.value
        }
    }
)
    if (res.data.status === 'success') {
      teacherLogs.value = res.data.data
    } else {
      teacherLogs.value = { edits: [], deletes: [] }
    }
  } catch (err) {
    console.error(err)
    teacherLogs.value = { edits: [], deletes: [] }
  } finally {
    logsLoading.value = false
  }
}
const loadTeacherMonthlyAttendance = async () => {
  if (!selectedTeacher.value || !selectedSalaryMonth.value) {
    return
  }

  try {
    const res = await axios.get(
      `${BASE_API}/teacher_attendance/month_summary.php`,
      {
        params: {
          teacher_id: selectedTeacher.value.id,
          month: selectedSalaryMonth.value
        }
      }
    )

    console.log("Teacher Monthly Attendance:", res.data)

    if (res.data.success) {

    // Working days for selected month
    workingDays.value = Number(res.data.working_days || 0)

    // Present days for selected teacher and month
    presentDays.value = Number(res.data.present_days || 0)

} else {

    workingDays.value = 0
    presentDays.value = 0

}

  } catch (err) {
    console.error("Failed to load teacher attendance:", err)
    presentDays.value = 0
  }
}

const calculateMonthlySalary = () => {

    if (!selectedTeacher.value) return

    const netMonthlySalary =
        calculateNetSalary(selectedTeacher.value)

    const perDaySalary =
        workingDays.value > 0
            ? netMonthlySalary / workingDays.value
            : 0

    const basePayableSalary =
        perDaySalary * presentDays.value

    const allowanceTotal =
        salaryAllowances.value.reduce(
            (total, allowance) => {
                return total + Number(allowance.amount || 0)
            },
            0
        )

    const payableSalary =
        basePayableSalary + allowanceTotal

    calculatedSalaryData.value = {

        month: selectedSalaryMonth.value,

        workingDays: workingDays.value,

        presentDays: presentDays.value,

        absentDays:
            workingDays.value - presentDays.value,

        perDaySalary,

        netMonthlySalary,

        // Important
        basePayableSalary,

        totalAllowance:
            allowanceTotal,

        payableSalary
    }
}
const paySalary = async () => {

    if (!selectedTeacher.value || !calculatedSalaryData.value.month) {
        alert('Please calculate salary first')
        return
    }

    const extraAllowances = salaryAllowances.value
        .filter(a =>
            a.type &&
            a.type.trim() !== '' &&
            Number(a.amount || 0) > 0
        )
        .map(a => ({
            type: a.type.trim(),
            amount: Number(a.amount || 0)
        }))

    const salaryRecord = {

        teacher_id: selectedTeacher.value.id,

        month: calculatedSalaryData.value.month,

        working_days: calculatedSalaryData.value.workingDays,

        present_days: calculatedSalaryData.value.presentDays,

        absent_days: calculatedSalaryData.value.absentDays,

        per_day_salary: calculatedSalaryData.value.perDaySalary,

        base_payable_salary:
            calculatedSalaryData.value.basePayableSalary,

        extra_allowances: extraAllowances,

        total_allowance:
            calculatedSalaryData.value.totalAllowance,

        payable_salary:
            calculatedSalaryData.value.payableSalary,

        paid_date:
            new Date().toISOString().split('T')[0]
    }

    console.log("Salary Record:", salaryRecord)

    try {

        const res = await axios.post(
            `${BASE_API}/salary/pay_salary.php`,
            salaryRecord
        )

        if (res.data.success) {

            alert('Salary Paid Successfully')

            await loadSalaryHistory()

            calculatedSalaryData.value = {}

            salaryAllowances.value = []

            selectedSalaryMonth.value = ''

            workingDays.value = 26

            presentDays.value = 0

        } else {

            alert(res.data.message)

        }

    } catch (err) {

        console.error(err)
        alert('Failed to pay salary')

    }
}


const loadSalaryHistory = async () => {
  if (!selectedTeacher.value) return

  try {
    const res = await axios.get(
      `${BASE_API}/salary/history.php`,
      {
        params: {
          teacher_id: selectedTeacher.value.id
        }
      }
    )

    console.log("Salary History API:", res.data)

    teacherSalaryHistory.value = res.data.data || []
  } catch (err) {
    console.error(err)
  }
}
// Edit salary field (left column)
const showEditSalaryFieldModal = ref(false)
const editSalaryFieldKey = ref('')
const editSalaryFieldValue = ref(0)
const editSalaryFieldLabel = ref('')
const openEditSalaryField = (fieldKey) => {
  editSalaryFieldKey.value = fieldKey
  editSalaryFieldValue.value = selectedTeacher.value[fieldKey] || 0
  const labels = { basicSalary: 'Basic Salary', hra: 'HRA', da: 'DA', otherAllowances: 'Other Allowances', pfDeduction: 'PF Deduction', professionalTax: 'Professional Tax', otherDeductions: 'Other Deductions' }
  editSalaryFieldLabel.value = labels[fieldKey] || fieldKey
  showEditSalaryFieldModal.value = true
}
const closeEditSalaryFieldModal = () => { showEditSalaryFieldModal.value = false }
const saveSalaryFieldEdit = async () => {
  if (!selectedTeacher.value) return
  const prevValue = selectedTeacher.value[editSalaryFieldKey.value]
  selectedTeacher.value[editSalaryFieldKey.value] = editSalaryFieldValue.value
  const teacherIndex = teachers.value.findIndex(t => t.id === selectedTeacher.value.id)
  if (teacherIndex !== -1) teachers.value[teacherIndex][editSalaryFieldKey.value] = editSalaryFieldValue.value
  try {
    const res = await axios.post(
      `${BASE_API}/teachers/update.php`,
      {
        ...selectedTeacher.value,
        netSalary: calculateNetSalary(selectedTeacher.value)
      }
    )
    if (res.data?.success) {
      alert('Salary component updated successfully')
      closeEditSalaryFieldModal()
    } else {
      selectedTeacher.value[editSalaryFieldKey.value] = prevValue
      if (teacherIndex !== -1) teachers.value[teacherIndex][editSalaryFieldKey.value] = prevValue
      alert(res.data?.message || 'Failed to update salary component')
    }
  } catch (err) {
    console.log(err)
    selectedTeacher.value[editSalaryFieldKey.value] = prevValue
    if (teacherIndex !== -1) teachers.value[teacherIndex][editSalaryFieldKey.value] = prevValue
    alert('Failed to update salary component')
  }
}

// Edit salary record (history table)
const showEditSalaryModal = ref(false)
const editSalaryRecordIndex = ref(-1)
const editSalaryRecord = ref({ month: '', workingDays: 0, presentDays: 0 })
const openEditSalaryModal = (record, index) => {
  editSalaryRecord.value = { ...record }
  editSalaryRecordIndex.value = index
  showEditSalaryModal.value = true
}
const closeEditSalaryModal = () => { showEditSalaryModal.value = false; editSalaryRecord.value = {}; editSalaryRecordIndex.value = -1 }
const updateSalaryRecord = () => {
  if (!selectedTeacher.value) return
  const idx = editSalaryRecordIndex.value
  if (idx === -1) return
  const netMonthlySalary = calculateNetSalary(selectedTeacher.value)
  const perDaySalary = editSalaryRecord.value.workingDays > 0 ? netMonthlySalary / editSalaryRecord.value.workingDays : 0
  const payableSalary = perDaySalary * editSalaryRecord.value.presentDays
  const updatedRecord = { ...editSalaryRecord.value, absentDays: editSalaryRecord.value.workingDays - editSalaryRecord.value.presentDays, perDaySalary, payableSalary, dateSaved: new Date().toISOString() }
  selectedTeacher.value.salaryHistory[idx] = updatedRecord
  const teacherIndex = teachers.value.findIndex(t => t.id === selectedTeacher.value.id)
  if (teacherIndex !== -1) teachers.value[teacherIndex].salaryHistory = [...selectedTeacher.value.salaryHistory]
  closeEditSalaryModal()
  alert('Salary record updated successfully')
}
const deleteSalaryRecord = (index) => {
  if (confirm('Delete this salary record?')) {
    selectedTeacher.value.salaryHistory.splice(index, 1)
    const teacherIndex = teachers.value.findIndex(t => t.id === selectedTeacher.value.id)
    if (teacherIndex !== -1) teachers.value[teacherIndex].salaryHistory = [...selectedTeacher.value.salaryHistory]
  }
}


watch(showProfile, (newVal) => {
  if (!newVal) { selectedSalaryMonth.value = ''; workingDays.value = 26; presentDays.value = 0; calculatedSalaryData.value = {}; activeTab.value = 'personal' }
})

// ----- Computed for filtered staff -----
const filteredTeachers = computed(() => {
  let result = teachers.value
  if (filterSubject.value !== 'all') result = result.filter(t => t.subject === filterSubject.value)
  if (filterDepartment.value !== 'all') result = result.filter(t => t.department === filterDepartment.value)
  if (filterTeacherType.value !== 'all') result = result.filter(t => t.teacherType === filterTeacherType.value)
  if (filterStaffType.value !== 'all') result = result.filter(t => t.staffType === filterStaffType.value)
  if (searchName.value.trim()) result = result.filter(t => t.name.toLowerCase().includes(searchName.value.toLowerCase()))
  return result
})

// ----- CRUD Methods -----
const clearFilters = () => { searchName.value = ''; filterSubject.value = 'all'; filterDepartment.value = 'all'; filterTeacherType.value = 'all'; filterStaffType.value = 'all' }
const viewProfile = async (teacher) => {

  selectedTeacher.value = teacher
  showProfile.value = true
  activeTab.value = 'personal'

  // Automatically select current month
  selectedSalaryMonth.value = getCurrentMonth()

  // Reset first
  presentDays.value = 0

  // Load salary history
  await loadSalaryHistory()

  // Load activity logs
  await loadTeacherLogs()

  // Load current month's attendance
  await loadTeacherMonthlyAttendance()
}
const closeProfile = () => { showProfile.value = false; selectedTeacher.value = null }
const deleteTeacher = async (id) => {
  if (!confirm("Delete Staff ?")) return
  try {
    const res = await axios.post(`${BASE_API}/teachers/delete.php`, { id })
    if (res.data.success) { await loadTeachers(); alert("Staff Deleted") }
    else alert(res.data?.message || "Failed to delete staff")
  } catch (err) { console.log(err); alert("Failed to delete staff") }
}
const openAddModal = () => {
  newTeacher.value = {
    name: '', employeeId: '', dob: '', gender: '', bloodGroup: '', qualification: '',
    subject: '', department: '', experience: 0, phone: '', email: '', address: '',
    teacherType: 'Continuing', previousSchoolName: '', previousExperienceYears: '', reasonForLeaving: '',
    staffType: 'teaching', designation: '',
    basicSalary: 0, hra: 0, da: 0, otherAllowances: 0, pfDeduction: 0, professionalTax: 0, otherDeductions: 0
  }
  calculatedAddNetSalary.value = 0; showAddModal.value = true
}
const closeAddModal = () => { showAddModal.value = false }
const addTeacher = async () => {
  try {
    const payload = { ...newTeacher.value, netSalary: calculatedAddNetSalary.value }
    const res = await axios.post(
  `${BASE_API}/teachers/create.php`,
  payload
)
    if (res.data.success) { await loadTeachers(); closeAddModal(); alert("Staff Added") }
    else alert(res.data?.message || "Failed to add staff")
  } catch (err) { console.log(err); alert("Failed to add staff") }
}
const openEditModal = (teacher) => { editTeacherData.value = { ...teacher }; updateEditNetSalary(); showEditModal.value = true }
const closeEditModal = () => { showEditModal.value = false }
const updateTeacher = async () => {
  try {
    const payload = { ...editTeacherData.value, netSalary: calculatedEditNetSalary.value }
    const res = await axios.post(
  `${BASE_API}/teachers/update.php`,
  payload
)
    if (res.data.success) {
      await loadTeachers()
      closeEditModal()
      if (showProfile.value && selectedTeacher.value) {
        const updated = teachers.value.find(t => t.id === selectedTeacher.value.id)
        if (updated) selectedTeacher.value = updated
      }
      alert("Staff Updated")
    } else {
      alert(res.data?.message || "Failed to update staff")
    }
  } catch (err) { console.log(err); alert("Failed to update staff") }
}
const exportToCSV = () => {
  let csv = "Name,Emp ID,Staff Type,Role,Department,Experience,Phone,Net Salary\n"
  filteredTeachers.value.forEach(t => {
    const role = t.staffType === 'teaching' ? t.subject : t.designation
    csv += `"${t.name}",${t.employeeId || ''},${t.staffType === 'teaching' ? 'Teaching' : 'Non-Teaching'},${role || ''},${t.department || ''},${t.experience},${t.phone || ''},${calculateNetSalary(t)}\n`
  })
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'staff.csv'
  a.click()
  URL.revokeObjectURL(url)
}
const showLogModal = ref(false)

const selectedLog = ref({
    old_data: '',
    new_data: '',
    edited_by: '',
    edited_at: ''
})

const openLogPopup = (log) => {
    selectedLog.value = log
    showLogModal.value = true
}

const closeLogPopup = () => {
    showLogModal.value = false
}
const selectedLogMonth = ref('')
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
/* ALL ORIGINAL STYLES – exactly as in your previous version */
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* { margin: 0; padding: 0; box-sizing: border-box; }

.admin-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

/* Add Staff Modal - Thin Blue Scrollbar */
.modal-content {
    scrollbar-width: thin; /* Firefox */
    scrollbar-color: #96afe6 #eaf1ff; /* Thumb / Track */
}

/* Chrome, Edge, Safari */
.modal-content::-webkit-scrollbar {
    width: 3px;
}

.modal-content::-webkit-scrollbar-track {
    background: #eaf1ff;
    border-radius: 10px;
}

.modal-content::-webkit-scrollbar-thumb {
    background: #89aaf1;
    border-radius: 10px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
    background: #83a0f0;
}


.btn-export {
  background: #10b981;
  color: white;
  border: none;
  padding: 5px 12px;
  border-radius: 18px;
  font-size: 0.7rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.btn-calculate {
  background: #8b5cf6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-save-salary {
  background: #10b981;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.btn-save-salary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

@media (max-width: 700px) { .cards-grid { grid-template-columns: repeat(2, 1fr); } }




/* Filters */
.filters-bar {
  background: white;
  border-radius: 18px;
  padding: 12px 18px;
  margin-bottom: 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.search-wrapper {
  flex: 2;
  min-width: 200px;
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-radius: 34px;
  padding: 0 14px;
  gap: 8px;
}
.search-input {
  background: transparent;
  border: none;
  padding: 9px 0;
  width: 100%;
  outline: none;
  font-size: 0.8rem;
}
.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.filter-select {
  padding: 7px 14px;
  border-radius: 24px;
  border: 1px solid #e2e8f0;
  background: white;
  font-size: 0.75rem;
  cursor: pointer;
}


.table-header h2 { font-size: 0.9rem; font-weight: 600; }

.responsive-table { overflow-x: auto; }


.teacher-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
.avatar {
  width: 30px;
  height: 30px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
  font-size: 0.75rem;
}
.badge-id {
  background: #f1f5f9;
  padding: 3px 8px;
  border-radius: 14px;
  font-size: 0.7rem;
}
.actions-cell { display: flex; gap: 5px; }
.btn-icon-action {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  border-radius: 24px;
  font-size: 0.8rem;
}
.btn-icon-action.view { color: #3b82f6; }
.btn-icon-action.edit { color: #f59e0b; }
.btn-icon-action.delete { color: #ef4444; }
.empty-state {
  text-align: center;
  padding: 36px;
  color: #94a3b8;
  font-size: 0.8rem;
}

/* Profile Mode */
.profile-mode {
  background: white;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  overflow: hidden;
}
.profile-nav {
  display: flex;
  justify-content: space-between;
  padding: 14px 24px;
  background: #f8fafc;
  border-bottom: 1px solid #eef2ff;
}
.back-btn {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.profile-actions { display: flex; gap: 10px; }
.action-btn {
  padding: 8px 20px;
  border-radius: 18px;
  font-size: 0.85rem;
  border: 1px solid #3b82f6;
  color: #3b82f6;
  cursor: pointer;
}
.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  border-bottom: 1px solid #eef2ff;
}
.avatar-large {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border-radius: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  color: white;
}
.header-info h1 { font-size: 1.3rem; margin-bottom: 8px; }
.badge-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 8px 0;
}
.badge {
  padding: 4px 10px;
  border-radius: 24px;
  font-size: 0.7rem;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: #eef2ff;
}
.quick-info { font-size: 0.7rem; color: #64748b; }

/* Tabs */
.tabs {
  display: flex;
  gap: 4px;
  padding: 0 24px;
  border-bottom: 1px solid #eef2ff;
}
.tab-btn {
  background: none;
  border: none;
  padding: 10px 16px;
  font-size: 0.8rem;
  color: #64748b;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.tab-btn.active { color: #3b82f6; border-bottom-color: #3b82f6; }
.tab-content { padding: 20px 24px; }

/* Info Cards */
.info-card {
  background: #f8fafc;
  border-radius: 16px;
  padding: 18px;
  margin-bottom: 16px;
}
.info-card h3 {
  font-size: 0.9rem;
  margin-bottom: 14px;
  border-left: 3px solid #3b82f6;
  padding-left: 10px;
}
.info-row {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px solid #eef2ff;
  font-size: 0.75rem;
}
.info-label { font-weight: 600; width: 150px; color: #475569; }
.info-value { color: #1e293b; flex: 1; }
.highlight { font-weight: 600; color: #3b82f6; }
.net-salary-row { border-bottom: none; margin-top: 8px; padding-top: 8px; border-top: 2px solid #e2e8f0; }
.net-salary { font-weight: 700; font-size: 1rem; color: #10b981; }

/* Salary Tab Layout */
.salary-layout {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 20px;
}
@media (max-width: 900px) { .salary-layout { grid-template-columns: 1fr; } }
.salary-left, .salary-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.salary-calc-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
  margin-bottom: 20px;
}
.salary-calc-controls .form-group {
  flex: 1;
  min-width: 120px;
}
.month-picker, .days-input {
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.75rem;
  width: 100%;
}
.calc-result {
  background: #f1f5f9;
  border-radius: 14px;
  padding: 14px;
  margin-top: 12px;
}
.calc-result h4 {
  font-size: 0.85rem;
  margin-bottom: 12px;
  color: #1e293b;
}
.calc-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.calc-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  padding: 4px 0;
}
.calc-row.total {
  border-top: 1px solid #cbd5e1;
  margin-top: 6px;
  padding-top: 10px;
  font-weight: 700;
  color: #10b981;
}
.salary-history {
  margin-top: 8px;
}
.small-table {
  overflow-x: auto;
}
.salary-amount {
  font-weight: 600;
  color: #059669;
}

/* Editable rows */
.editable-row { position: relative; }
.edit-icon {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 0.7rem;
  margin-left: 8px;
  opacity: 0.6;
  transition: opacity 0.2s;
}
.edit-icon:hover { opacity: 1; }

/* Type badges */
.type-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 24px;
  font-size: 0.7rem;
  font-weight: 600;
}
.type-continuing { background: #dbeafe; color: #1e40af; }
.type-nonteaching { background: #e0e7ff; color: #3730a3; }

.modal-header h2 { font-size: 1rem; }
.modal-close { font-size: 22px; background: none; border: none; cursor: pointer; }
.modal-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.form-row { display: flex; gap: 14px; flex-wrap: wrap; }
.form-group { flex: 1; display: flex; flex-direction: column; gap: 5px; }
.form-group label { font-size: 0.7rem; font-weight: 600; }
.form-group input, .form-group select, .form-group textarea {
  padding: 7px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  font-size: 0.75rem;
  font-family: inherit;
}
.net-salary-preview .net-preview {
  background: #f3f4f6;
  font-weight: 600;
  color: #059669;
}
.salary-section-title {
  font-size: 0.85rem;
  font-weight: 600;
  background: #eef2ff;
  padding: 8px 12px;
  border-radius: 12px;
  margin: 8px 0 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sub-dep {
  padding: 2% 4%;
  border: 1px solid rgb(200, 200, 200);
  border-radius: 10px;
}


/* NEW: Staff Tabs */
.staff-tabs {
  display: flex;
  gap: 8px;
  margin: 16px 0 20px 0;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 8px;
}
.staff-tab-btn {
  background: none;
  border: none;
  padding: 8px 20px;
  font-size: 0.85rem;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  border-radius: 24px;
  transition: all 0.2s;
}
.staff-tab-btn.active {
  background: #3b82f6;
  color: white;
}
.staff-tab-btn:hover:not(.active) {
  background: #eef2ff;
  color: #1e293b;
}

/* Activity Logs (Data Changes) */
.changes-details { cursor: pointer; }

.changes-box { background-color: #f9fafb; color: #374151; border: 1px solid #e5e7eb; }
.deleted-box { background-color: #fef2f2; color: #374151; border: 1px solid #fecaca; }
.old-label { font-weight: bold; color: #ef4444; }
.new-label { font-weight: bold; color: #22c55e; }
.mt-1 { margin-top: 4px; }

/* Responsive */
@media (max-width: 768px) {
  .admin-container { padding: 14px 18px; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .filter-group { width: 100%; justify-content: stretch; }
  .filter-select { flex: 1; }
  .cards-grid { gap: 12px; }
  .profile-header { flex-direction: column; text-align: center; }
  .badge-group { justify-content: center; }
  .staff-tabs { justify-content: center; }
}

.clickable-row {
    cursor: pointer;
    transition: all .2s ease;
}

.clickable-row:hover {
    background: #f8fbff;
}
.month-filter label{
    font-weight:600;
    color:#475569;
}

.month-filter input{
    padding:10px 14px;
    border:1px solid #dbe4ff;
    border-radius:10px;
    background:#fff;
}
/* ==========================================
   INLINE ALLOWANCE SECTION
========================================== */

.allowance-section {
    width: 100%;
    margin-top: 12px;
    padding: 12px 0 8px;
    border-top: 1px dashed #d9e1ec;
}

/* Each allowance row */
.allowance-row {
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    gap: 10px;
    margin-bottom: 10px;
}

/* Allowance Type */
.allowance-type {
    width: 230px;
}

.allowance-type label,
.allowance-amount label {
    display: block;
    margin-bottom: 5px;
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
}

/* Amount */
.allowance-amount {
    width: 140px;
}

/* Inputs */
.allowance-type input,
.allowance-amount input {
    width: 100%;
    height: 38px;
    box-sizing: border-box;

    padding: 0 12px;

    border: 1px solid #d7dfeb;
    border-radius: 8px;

    background: #ffffff;
    color: #1e293b;

    font-size: 13px;
    font-weight: 500;

    outline: none;

    transition:
        border-color 0.2s ease,
        box-shadow 0.2s ease,
        background 0.2s ease;
}

/* Placeholder */
.allowance-type input::placeholder,
.allowance-amount input::placeholder {
    color: #94a3b8;
}

/* Focus */
.allowance-type input:focus,
.allowance-amount input:focus {
    border-color: #6366f1;
    background: #fff;

    box-shadow:
        0 0 0 3px rgba(99, 102, 241, 0.10);
}

/* ==========================================
   REMOVE ALLOWANCE BUTTON
========================================== */

.btn-remove-allowance {
    width: 38px;
    height: 38px;

    flex: 0 0 38px;

    border: 1px solid #fecaca;
    border-radius: 8px;

    background: #fff1f2;
    color: #ef4444;

    display: flex;
    align-items: center;
    justify-content: center;

    cursor: pointer;

    transition:
        background 0.2s ease,
        border-color 0.2s ease,
        transform 0.2s ease;
}

.btn-remove-allowance:hover {
    background: #fee2e2;
    border-color: #fca5a5;
    transform: translateY(-1px);
}

.btn-remove-allowance i {
    font-size: 13px;
}

/* ==========================================
   ADD ALLOWANCE BUTTON
========================================== */

.allowance-add-row {
    width: 100%;

    display: flex;
    justify-content: flex-end;

    margin-top: 4px;
}

.btn-add-allowance {
    height: 36px;

    padding: 0 14px;

    border: 1px solid #c7d2fe;
    border-radius: 8px;

    background: #eef2ff;
    color: #4f46e5;

    font-size: 12px;
    font-weight: 600;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    cursor: pointer;

    transition:
        background 0.2s ease,
        border-color 0.2s ease,
        color 0.2s ease,
        transform 0.2s ease;
}

.btn-add-allowance:hover {
    background: #e0e7ff;
    border-color: #a5b4fc;
    color: #4338ca;

    transform: translateY(-1px);
}

.btn-add-allowance i {
    font-size: 13px;
}

/* ==========================================
   TOTAL ALLOWANCE
========================================== */

.allowance-total-row {
    margin-top: 8px;
    padding-top: 10px;

    border-top: 1px dashed #d9e1ec;
}

.allowance-total-row strong {
    color: #2563eb;
    font-weight: 700;
}
</style>
