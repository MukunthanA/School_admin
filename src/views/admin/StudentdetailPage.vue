<template>
  <div class="admin-container">
<div class="profile-nav-inline">
        <button @click="closeProfile" class="back-btn">
          <i class="fas fa-arrow-left"></i> Back to Dashboard
        </button>
        <div class="profile-actions">
          <button class="action-btn edit-btn" @click="openEditModal(selectedStudent)">
            <i class="fas fa-edit"></i> Edit
          </button>
          <button class="action-btn delete-btn" @click="deleteStudent(selectedStudent.id)">
            <i class="fas fa-trash-alt"></i> Delete
          </button>
           <button
              class="action-btn transfer-btn"
              @click="openTransferConfirm"
            >
              <i class="fas fa-right-left"></i> Transfer
            </button>
        </div>
      </div>
    <!-- ==================== PROFILE MODE ==================== -->
    <div class="profile-mode">


      <div class="profile-header">
        <div class="avatar-large">
          {{ selectedStudent?.name?.charAt(0) || '?' }}
        </div>
          <div class="header-info">
  <div
    style="
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    "
  >
    <h1 style="margin: 0;">
      {{ selectedStudent?.name }}
    </h1>

    <!-- TRANSFERRED BADGE -->
    <span
      v-if="
        selectedStudent?.isTransferred ||
        selectedStudent?.transfer_details?.status === 'transferred' ||
        selectedStudent?.transfer_details?.status === 'TRANSFERRED'
      "
      style="
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 20px;
        background: #fff1f2;
        color: #dc2626;
        border: 1px solid #fecdd3;
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
      "
    >
      <i class="fas fa-right-left"></i>
      TRANSFERRED
    </span>
  </div>

  <div class="badge-group">
    <span class="badge grade-badge">
      <i class="fas fa-book-open"></i>
      Grade {{ selectedStudent?.grade }} - Section {{ selectedStudent?.section }}
    </span>

    <span
      class="badge type-badge"
      :class="
        selectedStudent?.studentType === 'Continuing'
          ? 'type-continuing'
          : 'type-new'
      "
    >
      <i class="fas fa-user-check"></i>
      {{ selectedStudent?.studentType || 'Continuing' }}
    </span>

    <span
      v-if="selectedStudent?.addedByTeacherName"
      class="badge teacher-added-badge"
    >
      <i class="fas fa-chalkboard-teacher"></i>
      Added by {{ selectedStudent.addedByTeacherName }}
    </span>
  </div>


  <div class="quick-info">
  <span>
    <i class="fas fa-id-card"></i>
    Student Code: {{ selectedStudent?.studentCode || 'N/A' }}
  </span>

  <span>
    <i class="fas fa-list-ol"></i>
    Roll No: {{ selectedStudent?.rollNo || 'N/A' }}
  </span>
</div>
</div>
      </div>

      <div class="tabs">
  <template
    v-for="tab in tabs"
    :key="tab.key"
  >
    <button
      v-if="tab.key !== 'transport' || selectedStudent?.transportRequired"
      class="tab-btn"
      :class="{ active: activeTab === tab.key }"
      @click="changeTab(tab.key)"
    >
      <i :class="tab.icon"></i>
      {{ tab.label }}
    </button>
  </template>
</div>

      <div class="tab-content">
        <!-- Personal Tab -->
        <div v-show="activeTab === 'personal'" class="tab-pane">
          <div class="info-main" >
            <div class="info-card" style="width: 50%;">
            <h3><i class="fas fa-user-circle"></i> Basic Information</h3>
            <div class="info-row"><span class="info-label">Full Name</span><span class="info-value">{{ selectedStudent?.name }}</span></div>
            <div class="info-row"><span class="info-label">Date of Birth</span><span class="info-value">{{ selectedStudent?.dob || 'N/A' }}</span></div>

            <div class="info-row"><span class="info-label">Gender</span><span class="info-value">{{ selectedStudent?.gender || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Blood Group</span><span class="info-value">{{ selectedStudent?.bloodGroup || 'Not specified' }}</span></div>
            <div class="info-row"><span class="info-label">Nationality</span><span class="info-value">{{ selectedStudent?.nationality || 'Indian' }}</span></div>
            <div class="info-row"><span class="info-label">Aadhar / ID Number</span><span class="info-value">{{ selectedStudent?.aadhar || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span class="info-value">{{ selectedStudent?.address || 'N/A' }}</span></div>
            <div v-if="selectedStudent?.addedByTeacherName" class="info-row">
              <span class="info-label">Added By Teacher</span>
              <span class="info-value">{{ selectedStudent.addedByTeacherName }}</span>
            </div>
          </div>
          <div class="info-card" style="width: 50%;">
            <h3><i class="fas fa-family"></i> Parent / Guardian Information</h3>
            <div class="info-row"><span class="info-label">Father's Name</span><span class="info-value">{{ selectedStudent?.fatherName || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Father's Occupation</span><span class="info-value">{{ selectedStudent?.fatherOccupation || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Father's Phone</span><span class="info-value">{{ selectedStudent?.fatherPhone || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Mother's Name</span><span class="info-value">{{ selectedStudent?.motherName || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Mother's Occupation</span><span class="info-value">{{ selectedStudent?.motherOccupation || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Mother's Phone</span><span class="info-value">{{ selectedStudent?.motherPhone || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Parent Email</span><span class="info-value">{{ selectedStudent?.parentEmail || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Guardian Name (if any)</span><span class="info-value">{{ selectedStudent?.guardianName || 'N/A' }}</span></div>
          </div>

          </div>

          <div class="info-card">
            <h3><i class="fas fa-phone-alt"></i> Contact Details</h3>
            <div class="info-row"><span class="info-label">Student Phone</span><span class="info-value">{{ selectedStudent?.studentPhone || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Student Email</span><span class="info-value">{{ selectedStudent?.studentEmail || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Emergency Contact Name</span><span class="info-value">{{ selectedStudent?.emergencyName || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Emergency Contact Number</span><span class="info-value">{{ selectedStudent?.emergencyPhone || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Relationship</span><span class="info-value">{{ selectedStudent?.emergencyRelation || 'N/A' }}</span></div>
          </div>
        </div>

        <!-- Academics Tab -->
        <div v-show="activeTab === 'academics'" class="tab-pane">

          <div class="info-card">
            <h3><i class="fas fa-school"></i> Current Academics</h3>
            <div class="info-row"><span class="info-label">Academic Year</span><span class="info-value">{{ selectedStudent?.academicYear || '2024-2025' }}</span></div>
            <div class="info-row"><span class="info-label">Grade / Class</span><span class="info-value">{{ selectedStudent?.grade }}</span></div>
            <div class="info-row"><span class="info-label">Section</span><span class="info-value">{{ selectedStudent?.section }}</span></div>
            <div class="info-row"><span class="info-label">Roll Number</span><span class="info-value">{{ selectedStudent?.rollNo || 'N/A' }}</span></div>
            <div class="info-row">
  <span class="info-label">School Name</span>
  <span class="info-value">
    {{ selectedStudent?.schoolName || 'N/A' }}
  </span>
</div>

<div class="info-row">
  <span class="info-label">School Code</span>
  <span class="info-value">
    {{ selectedStudent?.schoolCode || 'N/A' }}
  </span>
</div>
          </div>
          <div v-if="selectedStudent?.studentType === 'Continuing'" class="info-card previous-academics">
            <h3><i class="fas fa-history"></i> Previous Academic Year</h3>
            <div class="info-row"><span class="info-label">Previous Grade</span><span class="info-value">{{ selectedStudent?.previousGrade
    ? getGradeName(selectedStudent.previousGrade)
    : 'N/A'
}}</span></div>
            <div class="info-row"><span class="info-label">Previous Section</span><span class="info-value">{{ selectedStudent?.previousSection || 'N/A' }}</span></div>
            <div class="info-row">
  <span class="info-label">Academic Year</span>
  <span class="info-value">
    {{ getAcademicYearName(selectedStudent?.previousAcademicYear) }}
  </span>
</div>
            <div class="info-row"><span class="info-label">Percentage / GPA</span><span class="info-value">{{ selectedStudent?.previousPercentage || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Remarks</span><span class="info-value">{{ selectedStudent?.previousRemarks || 'N/A' }}</span></div>
          </div>
          <div v-if="selectedStudent?.studentType === 'New Admission'" class="info-card">
            <h3><i class="fas fa-building"></i> Previous School Details</h3>
            <div class="info-row"><span class="info-label">Previous School</span><span class="info-value">{{ selectedStudent?.previousSchoolName || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">School Location</span><span class="info-value">{{ selectedStudent?.previousSchoolLocation || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Last Attended Grade</span><span class="info-value">{{ selectedStudent?.lastAttendedGrade || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Last Exam Percentage</span><span class="info-value">{{ selectedStudent?.lastExamPercentage || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Transfer Certificate Received</span><span class="info-value">{{ selectedStudent?.tcReceived ? 'Yes' : 'No' }}</span></div>
            <div class="info-row"><span class="info-label">Reason for Leaving</span><span class="info-value">{{ selectedStudent?.reasonForLeaving || 'N/A' }}</span></div>
          </div>

        </div>
        <!-- Attendance Tab -->
<div
  v-show="activeTab === 'attendance'"
  class="tab-pane"
>
  <div class="attendance-layout">

    <!-- LEFT SIDE -->
    <div class="attendance-summary">

      <div class="attendance-overview-card">

        <h3>
          <i class="fas fa-chart-bar"></i>
          Attendance Overview
        </h3>

        <div class="attendance-grid">

          <div class="attendance-box percentage">

            <h3 style="font-size:28px">
              {{ attendanceStats.percentage }}%
            </h3>

            <p>
              Overall Attendance
            </p>

          </div>

          <div class="attendance-box present">
            <h3 style="font-size:28px">{{ attendanceStats.present }}</h3>
            <p>Present</p>
          </div>

          <div class="attendance-box absent">
            <h3 style="font-size:28px">{{ attendanceStats.absent }}</h3>
            <p>Absent</p>
          </div>

          <div class="attendance-box halfday">
            <h3 style="font-size:28px">{{ attendanceStats.halfday }}</h3>
            <p>Half Day</p>
          </div>



        </div>

      </div>

    </div>

    <!-- RIGHT SIDE -->
    <div class="attendance-calendar-card">

      <div class="calendar-header">

  <button
    class="month-btn"
    @click="previousMonth"
  >
    <i class="fas fa-chevron-left"></i>
  </button>

  <h3 style="color:#3b82f6">
    <i class="fas fa-calendar-alt"></i>
    {{ currentMonthName }}
    {{ currentYear }}
  </h3>

  <button
    class="month-btn"
    @click="nextMonth"
  >
    <i class="fas fa-chevron-right"></i>
  </button>

</div>

      <div class="calendar-weekdays">

  <div>Sun</div>
  <div>Mon</div>
  <div>Tue</div>
  <div>Wed</div>
  <div>Thu</div>
  <div>Fri</div>
  <div>Sat</div>

</div>

<div class="calendar-grid">

  <div
    v-for="(day,index) in calendarDays"
    :key="index"
    class="calendar-cell"
    :class="{
      present: day?.status === 'Present',
      absent: day?.status === 'Absent',
      halfday: day?.status === 'Half Day'
    }"
  >

    <template v-if="day">

  <div class="day-number">
    {{ day.day }}
  </div>

  <div
    v-if="day.status === 'Present'"
    class="attendance-icon present"
  >
    ✓
  </div>

  <div
    v-if="day.status === 'Absent'"
    class="attendance-icon absent"
  >
    ✕
  </div>

  <div
    v-if="day.status === 'Half Day'"
    class="attendance-icon halfday"
  >
    ◐
  </div>

</template>

  </div>

</div>

      <div class="calendar-legend">

        <div class="legend-item">
          <span class="dot present"></span>
          Present
        </div>

        <div class="legend-item">
          <span class="dot absent"></span>
          Absent
        </div>

        <div class="legend-item">
          <span class="dot halfday"></span>
          Half Day
        </div>

      </div>

    </div>

  </div>
</div>
<!-- FEES TAB -->
<div
  v-show="activeTab === 'fees'"
  class="tab-pane"
>
  <!-- Fee Summary -->
  <div class="info-card">

    <div
      style="
        display:flex;
        justify-content:space-between;
        align-items:center;
      "
    >
      <h3>
        <i class="fas fa-money-bill-wave"></i>
        Fee Details
      </h3>

      <button
        class="btn-primary"
        @click="showDiscountModal = true"
      >
        <i class="fas fa-percent"></i>
        Assign Discount
      </button>
    </div>

    <div v-if="studentFees">

      <!-- Annual Fee -->
      <div class="info-row">
  <span class="info-label">
    Annual Fee
  </span>

  <span class="info-value">
    ₹{{ Number(studentFees.annual_fee || 0).toLocaleString() }}

    <button
      class="btn-icon edit"
      @click="openFeeEditModal('annual_fee', studentFees.annual_fee)"
    >
      <i class="fas fa-edit"></i>
    </button>
  </span>
</div>
      <!-- Book Fee -->
<div class="info-row">
  <span class="info-label">
    Book Fee
  </span>

  <span
    class="info-value"
    style="color:#2563eb;font-weight:600;"
  >
    ₹{{ Number(studentFees.book_fee || 0).toLocaleString() }}
  </span>
</div>

<!-- Transport Fee -->
<div class="info-row">
  <span class="info-label">
    Transport Fee
  </span>

  <span class="info-value">
    ₹{{ Number(studentFees.transport_fee || 0).toLocaleString() }}

    <button
      class="btn-icon edit"
      @click="openFeeEditModal('transport_fee', studentFees.transport_fee)"
    >
      <i class="fas fa-edit"></i>
    </button>
  </span>
</div>

<!-- Total Fee -->
<div class="info-row">
  <span class="info-label">
    Total Fee
  </span>

  <span
    class="info-value"
    style="font-weight:700;"
  >
    ₹{{ Number(studentFees.total_fee || 0).toLocaleString() }}
  </span>
</div>

      <!-- Student Discount -->

      <div
        class="info-row"
        v-if="Number(studentFees.student_discount || 0) > 0"
      >
        <span class="info-label">
          Student Discount
        </span>

        <span
          class="info-value"
          style="
            color: green;
            font-weight: 600;
          "
        >
          ₹{{ Number(studentFees.student_discount || 0).toLocaleString() }}

          <span
            style="
              font-size: 15px;
              color: orange;
            "
          >
            / Offered By :
            {{ studentFees.discount_assigned_by }}

            <template v-if="studentFees.discount_reason">
              - Reason :
              {{ studentFees.discount_reason }}
            </template>
          </span>
        </span>
      </div>


      <!-- Net Fee -->
      <div class="info-row">
        <span class="info-label">
          Net Fee
        </span>

        <span
          class="info-value"
          style="font-weight:600;"
        >
          ₹{{ Number(studentFees.net_fee || 0).toLocaleString() }}
        </span>
      </div>

      <!-- Paid -->
      <div class="info-row">
        <span class="info-label">
          Paid Amount
        </span>

        <span
          class="info-value"
          style="
            color:#16a34a;
            font-weight:600;
          "
        >
          ₹{{ Number(studentFees.paid || 0).toLocaleString() }}
        </span>
      </div>

      <!-- RTE -->
      <div
        class="info-row"
        v-if="Number(studentFees.rte_amount || 0) > 0"
      >
        <span class="info-label">
          RTE Amount
        </span>

        <span
          class="info-value"
          style="color:#0ea5e9;"
        >
          ₹{{ Number(studentFees.rte_amount || 0).toLocaleString() }}
        </span>
      </div>

      <!-- Pending -->
      <div class="info-row">
        <span class="info-label">
          Pending Amount
        </span>

        <span
          class="info-value"
          :style="{
            color:
              (studentFees.pending || 0) > 0
                ? '#ef4444'
                : '#16a34a',
            fontWeight:'600'
          }"
        >
          ₹{{ Number(studentFees.pending || 0).toLocaleString() }}
        </span>
      </div>

      <!-- Status -->
      <div class="info-row">
        <span class="info-label">
          Status
        </span>

        <span
          class="info-value badge" style="width:150px;"
          :class="{
            'badge-success':
              studentFees.status === 'Fully Paid',

            'badge-warning':
              studentFees.status === 'Partial',

            'badge-danger':
              studentFees.status === 'Pending'
          }"
        >
          {{ studentFees.status }}
        </span>
      </div>

    </div>

    <div v-else>
      No Fee Details Found
    </div>

  </div>

  <!-- PAYMENT HISTORY -->
  <div class="info-card">

    <h3>
      <i class="fas fa-history"></i>
      Payment History
    </h3>

    <table
      v-if="studentFees?.paymentHistory?.length"
      class="modern-table"
    >
      <thead>
        <tr >
          <th style="color:#357af3">Date</th>
          <th style="color:#357af3">Term</th>
          <th style="color:#357af3">Amount</th>
          <th style="color:#357af3">Van Fee</th>
          <th style="color:#357af3">RTE</th>
          <th style="color:#357af3">Discount</th>
          <th style="color:#357af3">Method</th>
        </tr>
      </thead>

      <tbody>

        <tr
          v-for="payment in studentFees.paymentHistory"
          :key="payment.id"
        >
          <td>
            {{ payment.payment_date || '-' }}
          </td>

          <td>
            {{ payment.term_name }}
          </td>

          <td :style="{
            color: Number(payment.amount || 0) > 0 ? '#16a34a' : ''
          }">
            ₹{{ Number(payment.amount || 0).toLocaleString() }}
          </td>

          <td :style="{
            color: Number(payment.van_fee || 0) > 0 ? '#16a34a' : ''
          }">
            ₹{{ Number(payment.van_fee || 0).toLocaleString() }}
          </td>

          <td :style="{
            color: Number(payment.rte_fee || 0) > 0 ? '#16a34a' : ''
          }">
            ₹{{ Number(payment.rte_fee || 0).toLocaleString() }}
          </td>

          <td :style="{
            color: Number(payment.discount || 0) > 0 ? '#16a34a' : ''
          }">
            ₹{{ Number(payment.discount || 0).toLocaleString() }}
          </td>

          <td >
            {{ payment.payment_method }}
          </td>
        </tr>

      </tbody>
    </table>

    <div
      v-else
      class="empty-state"
    >
      <i class="fas fa-receipt"></i>
      <p>No Payments Recorded</p>
    </div>

  </div>

  <!-- DISCOUNT MODAL -->
  <div
    v-if="showDiscountModal"
    class="modal-overlay"
  >
    <div
      class="modal-content"
      style="max-width:500px;"
    >

      <div class="modal-header">
        <h2>
          Assign Student Discount
        </h2>

        <button
          class="modal-close"
          @click="showDiscountModal = false"
        >
          ×
        </button>
      </div>

      <div class="modal-body">

        <div class="form-group">
          <label>
            Discount Amount
          </label>

          <input
            type="number"
            v-model="discountForm.amount"
          >
        </div>

        <div class="form-group">
          <label>
            Assigned By
          </label>

          <input
            type="text"
            v-model="discountForm.assigned_by"
          >
        </div>

        <div class="form-group">
          <label>
            Reason
          </label>

          <textarea
            rows="3"
            v-model="discountForm.reason"
          ></textarea>
        </div>

      </div>

      <div class="modal-footer">

        <button
          class="btn-cancel"
          @click="showDiscountModal = false"
        >
          Cancel
        </button>

        <button
          class="btn-primary"
          @click="saveStudentDiscount"
        >
          Save Discount
        </button>

      </div>

    </div>
  </div>

</div>

<!-- Achievements & Complaints Tab -->
<div
  v-show="activeTab === 'achievements'"
  class="tab-pane"
>
<div class="info-main">
  <div class="info-card" style="width: 50%;">
            <div class="achievement-header" style="display: flex; justify-content: space-between;">
              <h3><i class="fas fa-trophy"></i> Achievements & Awards</h3><button
                class="btn-primary"
                @click="openAchievementModal"
              >
                <i class="fas fa-plus"></i>
                Add Achievement
              </button>
            </div>



            <div
  v-for="(achievement, index) in (selectedStudent?.achievements || [])"
  :key="index"
  class="achievement-card"
>
  <div class="achievement-header-row">

    <div>
      <strong>{{ achievement.title }}</strong>

      <div class="achievement-meta">
        {{ achievement.type }}
      </div>

      <div class="achievement-date">
        {{ achievement.date }}
      </div>

      <div class="achievement-desc">
        {{ achievement.description }}
      </div>
    </div>


    <div class="achievement-actions">

      <button
        class="edit-achievement-btn"
        @click="editAchievement(index)"
      >
        <i class="fas fa-edit"></i>
      </button>

      <button
        class="delete-achievement-btn"
        @click="deleteAchievement(index)"
      >
        <i class="fas fa-trash"></i>
      </button>

    </div>

  </div>
</div>
          </div>
          <div class="info-card" style="width: 50%;">

  <div
    class="achievement-header"
    style="display:flex;justify-content:space-between;"
  >

    <h3>
      <i class="fas fa-exclamation-triangle"></i>
      Complaints
    </h3>

    <button
      class="btn-primary"
      @click="openComplaintModal"
    >
      <i class="fas fa-plus"></i>
      Add Complaint
    </button>

  </div>

  <div
  v-for="(complaint, index) in (selectedStudent?.complaints || [])"
  :key="index"
  class="achievement-card"
>

    <div class="achievement-header-row">

      <div>

        <strong>
    {{ complaint.title }}
</strong>

<div class="achievement-date">
    {{ complaint.date }}
</div>

<div class="achievement-desc">
    {{ complaint.description }}
</div>

<div
    class="achievement-meta"
    v-if="getTeacher(complaint.teacher_id)"
>
    <i class="fas fa-user"></i>

    {{ getTeacher(complaint.teacher_id).name }}

    ({{ getTeacher(complaint.teacher_id).employee_id }})
</div>

<div class="achievement-date">
    {{ complaint.created_at }}
</div>

      </div>


      <div class="achievement-actions">

        <button
          class="edit-achievement-btn"
          @click="editComplaint(index)"
        >
          <i class="fas fa-edit"></i>
        </button>

        <button
          class="delete-achievement-btn"
          @click="deleteComplaint(index)"
        >
          <i class="fas fa-trash"></i>
        </button>

      </div>

    </div>

  </div>

</div>

</div>

</div>

    <!-- ==================== TRANSPORT TAB ==================== -->
<div
  v-show="activeTab === 'transport'"
  class="tab-pane"
>

  <!-- Transport Header -->
  <div class="info-card transport-main-card">

    <div class="transport-title">
      <div>
        <h3>
          <i class="fas fa-bus"></i>
          Transport Details
        </h3>

        <p class="transport-subtitle">
          Student's assigned school transportation
        </p>
      </div>

      <span class="transport-active-badge">
        <i class="fas fa-check-circle"></i>
        Transport Active
      </span>
    </div>


    <!-- ================= SAME TRANSPORT ================= -->
    <div
      v-if="!Number(selectedStudent?.different_transport)"
      class="transport-section"
    >




      <div class="transport-grid">

        <!-- Bus -->
        <div class="transport-detail-card">

          <div class="transport-detail-icon">
            <i class="fas fa-bus"></i>
          </div>

          <div>
            <span class="transport-label">
              Bus
            </span>

            <strong>
              {{ getTransportBus(selectedStudent?.bus_id)?.busNumber || 'N/A' }}
            </strong>

            <small>
              {{
                getTransportBus(selectedStudent?.bus_id)?.routeName
                || 'Route not assigned'
              }}
            </small>
          </div>

        </div>


        <!-- Route -->
        <div class="transport-detail-card">

          <div class="transport-detail-icon">
            <i class="fas fa-route"></i>
          </div>

          <div>
            <span class="transport-label">
              Route
            </span>

            <strong>
              {{
                getTransportBus(selectedStudent?.bus_id)?.routeName
                || 'N/A'
              }}
            </strong>
          </div>

        </div>


        <!-- Stage -->
        <div class="transport-detail-card">

          <div class="transport-detail-icon">
            <i class="fas fa-location-dot"></i>
          </div>

          <div>
            <span class="transport-label">
              Pickup / Drop Stage
            </span>

            <strong>
              {{ selectedStudent?.stage_name || 'N/A' }}
            </strong>
          </div>

        </div>


        <!-- Transport Type -->
        <div class="transport-detail-card">

          <div class="transport-detail-icon">
            <i class="fas fa-arrows-rotate"></i>
          </div>

          <div>
            <span class="transport-label">
              Transport Type
            </span>

            <strong>
              Same Bus
            </strong>

            <small>
              Morning & Evening
            </small>
          </div>

        </div>

      </div>

    </div>


    <!-- ================= DIFFERENT TRANSPORT ================= -->
    <div
      v-else
      class="different-transport-section"
    >

      <div class="transport-section-header">
        <div class="transport-section-icon">
          <i class="fas fa-route"></i>
        </div>

        <div>
          <h4>Different Morning & Evening Transport</h4>
          <span>Separate buses assigned</span>
        </div>
      </div>


      <!-- MORNING -->
      <div class="transport-time-section">

        <div class="transport-time-header">
          <span class="time-icon morning">
            <i class="fas fa-sun"></i>
          </span>

          <div>
            <h4>Morning Transport</h4>
            <small>Home → School</small>
          </div>
        </div>


        <div class="transport-grid">

          <!-- Morning Bus -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-bus"></i>
            </div>

            <div>
              <span class="transport-label">
                Bus
              </span>

              <strong>
                {{
                  getTransportBus(selectedStudent?.morning_bus_id)?.busNumber
                  || 'N/A'
                }}
              </strong>

              <small>
                {{
                  getTransportBus(selectedStudent?.morning_bus_id)?.routeName
                  || 'Route not assigned'
                }}
              </small>
            </div>

          </div>


          <!-- Morning Route -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-route"></i>
            </div>

            <div>
              <span class="transport-label">
                Route
              </span>

              <strong>
                {{
                  getTransportBus(selectedStudent?.morning_bus_id)?.routeName
                  || 'N/A'
                }}
              </strong>
            </div>

          </div>


          <!-- Morning Stage -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-location-dot"></i>
            </div>

            <div>
              <span class="transport-label">
                Stage
              </span>

              <strong>
                {{ selectedStudent?.morning_stage || 'N/A' }}
              </strong>
            </div>

          </div>

        </div>

      </div>


      <!-- EVENING -->
      <div class="transport-time-section evening-section">

        <div class="transport-time-header">
          <span class="time-icon evening">
            <i class="fas fa-moon"></i>
          </span>

          <div>
            <h4>Evening Transport</h4>
            <small>School → Home</small>
          </div>
        </div>


        <div class="transport-grid">

          <!-- Evening Bus -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-bus"></i>
            </div>

            <div>
              <span class="transport-label">
                Bus
              </span>

              <strong>
                {{
                  getTransportBus(selectedStudent?.evening_bus_id)?.busNumber
                  || 'N/A'
                }}
              </strong>

              <small>
                {{
                  getTransportBus(selectedStudent?.evening_bus_id)?.routeName
                  || 'Route not assigned'
                }}
              </small>
            </div>

          </div>


          <!-- Evening Route -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-route"></i>
            </div>

            <div>
              <span class="transport-label">
                Route
              </span>

              <strong>
                {{
                  getTransportBus(selectedStudent?.evening_bus_id)?.routeName
                  || 'N/A'
                }}
              </strong>
            </div>

          </div>


          <!-- Evening Stage -->
          <div class="transport-detail-card">

            <div class="transport-detail-icon">
              <i class="fas fa-location-dot"></i>
            </div>

            <div>
              <span class="transport-label">
                Stage
              </span>

              <strong>
                {{ selectedStudent?.evening_stage || 'N/A' }}
              </strong>
            </div>

          </div>

        </div>

      </div>

    </div>

  </div>

</div>

      </div>
    </div>

    <!-- ==================== ACADEMIC REPORT MODAL (summary) ==================== -->
    <div v-if="showAcademicModal" class="modal-overlay" @click.self="closeAcademicModal">
      <div class="modal-content glass-modal">
        <div class="modal-header">
          <h2><i class="fas fa-chart-line"></i>
            {{ selectedStudent?.studentType === 'Continuing' ? 'Previous Academic Year Report' : 'Previous School Report' }}
          </h2>
          <button class="modal-close" @click="closeAcademicModal">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedStudent?.studentType === 'Continuing'">
            <div v-if="selectedStudent?.previousGrade">
              <div class="info-card">
                <div class="info-row"><span class="info-label">Academic Year</span><span class="info-value">{{ selectedStudent?.previousAcademicYear || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Grade</span><span class="info-value">{{ selectedStudent?.previousGrade }}</span></div>
                <div class="info-row"><span class="info-label">Section</span><span class="info-value">{{ selectedStudent?.previousSection }}</span></div>
                <div class="info-row"><span class="info-label">Percentage / GPA</span><span class="info-value">{{ selectedStudent?.previousPercentage || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Class Rank</span><span class="info-value">{{ selectedStudent?.previousRank || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Remarks</span><span class="info-value">{{ selectedStudent?.previousRemarks || 'N/A' }}</span></div>
              </div>
              <div class="modal-footer" style="justify-content: center;">
                <button @click="openFullAcademicReport" class="btn-primary">📖 View Complete Academic Report (A to Z)</button>
              </div>
            </div>
            <div v-else>
              <p style="text-align:center; padding:16px;">⚠️ No previous academic data available for this continuing student.</p>
            </div>
          </div>

          <div v-else-if="selectedStudent?.studentType === 'New Admission'">
            <div v-if="selectedStudent?.previousSchoolName">
              <div class="info-card">
                <div class="info-row"><span class="info-label">Previous School Name</span><span class="info-value">{{ selectedStudent?.previousSchoolName }}</span></div>
                <div class="info-row"><span class="info-label">School Location</span><span class="info-value">{{ selectedStudent?.previousSchoolLocation || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Last Attended Grade</span><span class="info-value">{{ selectedStudent?.lastAttendedGrade || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Last Exam Percentage</span><span class="info-value">{{ selectedStudent?.lastExamPercentage || 'N/A' }}</span></div>
                <div class="info-row"><span class="info-label">Transfer Certificate Received</span><span class="info-value">{{ selectedStudent?.tcReceived ? 'Yes' : 'No' }}</span></div>
                <div class="info-row"><span class="info-label">Reason for Leaving</span><span class="info-value">{{ selectedStudent?.reasonForLeaving || 'N/A' }}</span></div>
              </div>
              <div class="modal-footer" style="justify-content: center;">
                <button @click="openFullPreviousSchoolReport" class="btn-primary">📖 View Complete Previous School Report</button>
              </div>
            </div>
            <div v-else>
              <p style="text-align:center; padding:16px;">📢 No previous school details recorded for this new admission student.</p>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeAcademicModal" class="btn-secondary">Close</button>
        </div>
      </div>
    </div>

    <!-- ==================== FULL DETAILED ACADEMIC REPORT (Continuing) ==================== -->
    <div v-if="showFullReportModal" class="modal-overlay" @click.self="closeFullReportModal">
      <div class="modal-content glass-modal wide-modal" style="max-width: 800px;">
        <div class="modal-header">
          <h2><i class="fas fa-file-alt"></i> Complete Academic Report – {{ selectedStudent?.name }}</h2>
          <button class="modal-close" @click="closeFullReportModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-card">
            <div class="info-row"><span class="info-label">Academic Year</span><span class="info-value">{{ selectedStudent?.previousAcademicYear || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Grade</span><span class="info-value">{{ selectedStudent?.previousGrade || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Section</span><span class="info-value">{{ selectedStudent?.previousSection || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Student Name</span><span class="info-value">{{ selectedStudent?.name }}</span></div>
            <div class="info-row"><span class="info-label">Roll Number</span><span class="info-value">{{ selectedStudent?.rollNo }}</span></div>
          </div>
          <h4>📚 Subject-wise Performance</h4>
          <div class="responsive-table">
            <table class="modern-table">
              <thead>
                <tr><th>Subject</th><th>Marks Obtained</th><th>Maximum Marks</th><th>Percentage</th><th>Grade</th><th>Remarks</th></tr>
              </thead>
              <tbody>
                <tr v-for="sub in getSubjectMarks()" :key="sub.name">
                  <td>{{ sub.name }}</td>
                  <td>{{ sub.obtained }}</td>
                  <td>{{ sub.max }}</td>
                  <td>{{ sub.percentage }}%</td>
                  <td>{{ sub.grade }}</td>
                  <td>{{ sub.remarks }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="info-card" style="margin-top: 16px;">
            <h3>📊 Overall Summary</h3>
            <div class="info-row"><span class="info-label">Total Marks</span><span class="info-value">{{ getTotalMarks() }}</span></div>
            <div class="info-row"><span class="info-label">Overall Percentage</span><span class="info-value">{{ selectedStudent?.previousPercentage || 'N/A' }}%</span></div>
            <div class="info-row"><span class="info-label">Class Rank</span><span class="info-value">{{ selectedStudent?.previousRank || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Attendance Percentage</span><span class="info-value">92% (Mock)</span></div>
            <div class="info-row"><span class="info-label">Final Grade</span><span class="info-value">{{ getFinalGrade() }}</span></div>
          </div>
          <div class="info-card">
            <h3>📝 Teacher's Comments</h3>
            <div class="info-value">{{ selectedStudent?.previousRemarks || 'Excellent performance. Keep it up!' }}</div>
          </div>
          <div class="info-card">
            <h3>🏆 Co-curricular Achievements</h3>
            <div class="info-value">{{ getCoCurricular() }}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeFullReportModal" class="btn-secondary">Close</button>
          <button @click="downloadReportAsPDF" class="btn-primary">📎 Download Report (CSV)</button>
        </div>
      </div>
    </div>

    <!-- ==================== FULL DETAILED PREVIOUS SCHOOL REPORT (New Admission) ==================== -->
    <div v-if="showFullPreviousSchoolModal" class="modal-overlay" @click.self="closeFullPreviousSchoolModal">
      <div class="modal-content glass-modal wide-modal" style="max-width: 720px;">
        <div class="modal-header">
          <h2><i class="fas fa-building"></i> Complete Previous School Report – {{ selectedStudent?.name }}</h2>
          <button class="modal-close" @click="closeFullPreviousSchoolModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="info-card">
            <div class="info-row"><span class="info-label">Previous School Name</span><span class="info-value">{{ selectedStudent?.previousSchoolName || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">School Location</span><span class="info-value">{{ selectedStudent?.previousSchoolLocation || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Last Attended Grade</span><span class="info-value">{{ selectedStudent?.lastAttendedGrade || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Last Exam Percentage</span><span class="info-value">{{ selectedStudent?.lastExamPercentage || 'N/A' }}</span></div>
            <div class="info-row"><span class="info-label">Transfer Certificate Received</span><span class="info-value">{{ selectedStudent?.tcReceived ? 'Yes' : 'No' }}</span></div>
            <div class="info-row"><span class="info-label">Reason for Leaving</span><span class="info-value">{{ selectedStudent?.reasonForLeaving || 'N/A' }}</span></div>
          </div>
          <div class="info-card">
            <h3>📊 Additional Details</h3>
            <div class="info-row"><span class="info-label">School Contact (if known)</span><span class="info-value">{{ selectedStudent?.previousSchoolContact || 'Not provided' }}</span></div>
            <div class="info-row"><span class="info-label">School Board</span><span class="info-value">{{ selectedStudent?.previousSchoolBoard || 'Not specified' }}</span></div>
            <div class="info-row"><span class="info-label">Remarks</span><span class="info-value">{{ selectedStudent?.previousRemarks || 'No remarks' }}</span></div>
          </div>
          <div class="info-card">
            <h3>🏆 Achievements at Previous School</h3>
            <div class="info-value">{{ selectedStudent?.previousSchoolAchievements || 'None recorded' }}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeFullPreviousSchoolModal" class="btn-secondary">Close</button>
          <button @click="downloadPreviousSchoolReport" class="btn-primary">📎 Download Report (CSV)</button>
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
            <div class="form-row"><div class="form-group"><label>Previous School Name</label><input v-model="editStudentData.previousSchoolName" /></div><div class="form-group"><label>School Location</label><input v-model="editStudentData.previousSchoolLocation" /></div></div>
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

          <div class="form-row"><div class="form-group"><label>Transport Required</label><select v-model="editStudentData.transportRequired"><option value="true">Yes</option><option value="false">No</option></select></div></div>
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

      <div class="form-group">
        <label>Select Stage</label>

        <select v-model="editStudentData.stageName">

          <option value="">Select Stage</option>

          <option
            v-for="stage in editSelectedBusStages"
            :key="stage.stageName"
            :value="stage.stageName"
          >
            {{ stage.stageName }}
          </option>

        </select>
      </div>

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

      <div class="form-group" >
        <label style="margin: 5px 10px;">Morning Stage</label>

        <select v-model="editStudentData.morningStage">

          <option value="">Select Morning Stage</option>

          <option
            v-for="stage in editMorningStages"
            :key="stage.stageName"
            :value="stage.stageName"
          >
            {{ stage.stageName }}
          </option>

        </select>
      </div>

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

      <div class="form-group">
        <label style="margin: 5px 10px;">Evening Stage</label>

        <select v-model="editStudentData.eveningStage">

          <option value="">Select Evening Stage</option>

          <option
            v-for="stage in editEveningStages"
            :key="stage.stageName"
            :value="stage.stageName"
          >
            {{ stage.stageName }}
          </option>

        </select>
      </div>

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

  <div
  v-if="showAchievementModal"
  class="modal-overlay"
  @click.self="closeAchievementModal"
>
  <div class="modal-content">
    <div class="modal-header">
      <h2>
        <i class="fas fa-trophy"></i>
        Add Achievement
      </h2>

      <button
        class="modal-close"
        @click="closeAchievementModal"
      >
        &times;
      </button>
    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>Achievement Title</label>

        <input
          v-model="achievementForm.title"
          placeholder="State Level Cricket Winner"
        >
      </div>

      <div class="form-group">
        <label>Achievement Type</label>

        <select v-model="achievementForm.type">
          <option>Academic</option>
          <option>Sports</option>
          <option>Cultural</option>
          <option>Other</option>
        </select>
      </div>

      <div class="form-group">
        <label>Description</label>

        <textarea
          v-model="achievementForm.description"
          rows="4"
        ></textarea>
      </div>

      <div class="form-group">
        <label>Date</label>

        <input
          type="date"
          v-model="achievementForm.date"
        >
      </div>

    </div>

    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="closeAchievementModal"
      >
        Cancel
      </button>

      <button
        class="save-btn btn-primary"
        @click="saveAchievement"
      >
        Save Achievement
      </button>

    </div>
  </div>
</div>

<div
  v-if="showComplaintModal"
  class="modal-overlay"
>
  <div
    class="modal-content"
    style="max-width:600px;"
  >

    <div class="modal-header">
      <h2>Complaint</h2>

      <button
        class="modal-close"
        @click="showComplaintModal = false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>Title</label>

        <input
          v-model="complaintForm.title"
          type="text"
        />
      </div>

      <div class="form-group">
        <label>Date</label>

        <input
          v-model="complaintForm.date"
          type="date"
        />
      </div>

      <div class="form-group">
        <label>Description</label>

        <textarea
          v-model="complaintForm.description"
          rows="4"
        ></textarea>
      </div>

    </div>

    <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="showComplaintModal = false"
      >
        Cancel
      </button>

      <button
        class="btn-primary"
        @click="saveComplaint"
      >
        Save
      </button>

    </div>

  </div>
</div>

<div
  v-if="showFeeEditModal"
  class="modal-overlay"
>
  <div
    class="modal-content"
    style="max-width:500px;"
  >

    <div class="modal-header">
      <h2>Edit Fee</h2>

      <button
        class="modal-close"
        @click="showFeeEditModal=false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>New Fee</label>

        <input
          type="number"
          v-model="feeEditForm.new_fee"
        />
      </div>

      <div class="form-group">
        <label>Edited By</label>

        <input
          type="text"
          v-model="feeEditForm.edited_by"
        />
      </div>

      <div class="form-group">
        <label>Reason</label>

        <textarea
          rows="3"
          v-model="feeEditForm.reason"
        ></textarea>
      </div>

    </div>

        <div class="modal-footer">

      <button
        class="btn-cancel"
        @click="showFeeEditModal=false"
      >
        Cancel
      </button>

      <button
        class="btn-primary"
        @click="saveFeeEdit"
      >
        Save
      </button>

    </div>

  </div>

  </div>

<!-- ==================== TRANSFER CONFIRMATION MODAL ==================== -->

<div
  v-if="showTransferConfirmModal"
  class="modal-overlay"
  @click.self="cancelTransfer"
>
  <div
    class="modal-content transfer-confirm-modal"
  >

    <div class="modal-header">

      <h2>
        <i class="fas fa-right-left"></i>
        Transfer Student
      </h2>

      <button
        class="modal-close"
        @click="cancelTransfer"
      >
        &times;
      </button>

    </div>

    <div class="modal-body">

      <div class="transfer-warning">

        <div class="transfer-warning-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>

        <div>
          <h3>Are you sure?</h3>

          <p>
            Are you sure you want to make
            <strong>
              {{ selectedStudent?.name }}
            </strong>
            as a transferred student?
          </p>
        </div>

      </div>

    </div>

    <div class="modal-footer">

      <button
        class="btn-secondary"
        @click="cancelTransfer"
      >
        No, Cancel
      </button>

      <button
        class="transfer-confirm-btn"
        @click="proceedTransfer"
      >
        <i class="fas fa-check"></i>
        Yes, Transfer
      </button>

    </div>

  </div>
</div>

<!-- ==================== TRANSFER DETAILS MODAL ==================== -->

<div
  v-if="showTransferModal"
  class="modal-overlay"
  @click.self="closeTransferModal"
>
  <div
    class="modal-content transfer-details-modal"
  >

    <div class="modal-header">

      <h2>
        <i class="fas fa-file-signature"></i>
        Transfer Details
      </h2>

      <button
        class="modal-close"
        @click="closeTransferModal"
      >
        &times;
      </button>

    </div>


    <div class="modal-body">

      <!-- Student Information -->

      <div class="transfer-student-info">

        <div class="transfer-avatar">
          {{ selectedStudent?.name?.charAt(0) || '?' }}
        </div>

        <div>

          <h3>
            {{ selectedStudent?.name }}
          </h3>

          <p>
            Grade {{ selectedStudent?.grade }}
            -
            Section {{ selectedStudent?.section }}
          </p>

        </div>

      </div>


      <!-- Transfer Date -->

      <div class="form-group">

        <label>
          Transfer Date *
        </label>

        <input
          v-model="transferForm.date"
          type="date"
          required
        />

      </div>


      <!-- Transfer Reason -->

      <div class="form-group">

        <label>
          Transfer Reason *
        </label>

        <textarea
          v-model="transferForm.reason"
          rows="4"
          placeholder="Enter the reason for transferring this student..."
          required
        ></textarea>

      </div>

    </div>


    <div class="modal-footer">

      <button
        class="btn-secondary"
        @click="closeTransferModal"
      >
        Cancel
      </button>

      <button
        class="transfer-confirm-btn"
        @click="saveTransfer"
      >
        <i class="fas fa-check"></i>
        Confirm Transfer
      </button>

    </div>


</div>
</div>
</div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped>
.teacher-added-badge {
  background: #f3e8ff;
  color: #7e22ce;
  border: 1px solid #e9d5ff;
}
</style>
<script setup>

import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import BASE_API from '@/config/api'

const route = useRoute()
const router = useRouter()

// The id of the student this page is showing, taken from the route: /StudentDetail/:id
const studentId = route.params.id

const selectedStudent = ref({
  achievements: [],
  complaints: []
})
const settings = ref({
  schoolName: '',
  schoolCode: ''
})
const buses = ref([])
const gradesList = ref([])
const sectionsList = ref([])
const academicYears = ref([])
const teachers = ref([])
const loadSettings = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/settings/get.php`
    )

    console.log('SETTINGS RESPONSE:', res.data)

    const data = res.data?.settings || {}

    settings.value = {
      schoolName: data.school_name || '',
      schoolCode: data.school_code || ''
    }

    console.log(
      'School Name:',
      settings.value.schoolName
    )

    console.log(
      'School Code:',
      settings.value.schoolCode
    )

  } catch (error) {
    console.error('Settings Error:', error)

    settings.value = {
      schoolName: '',
      schoolCode: ''
    }
  }
}
const getGradeName = (gradeId) => {
  const grade = gradesList.value.find(
    g => String(g.id) === String(gradeId)
  )

  return grade?.name || `Grade ${gradeId}`
}

const getAcademicYearName = (yearId) => {
  if (!yearId) return 'N/A'

  const year = academicYears.value.find(
    y => String(y.id) === String(yearId)
  )

  return year?.academic_year || 'N/A'
}

const getTransportBus = (busId) => {
  if (!busId) return null

  return buses.value.find(
    bus => String(bus.id) === String(busId)
  ) || null
}

const getTeacher = (teacherId) => {
  if (!teacherId) return null;

  const id = String(teacherId);
  const teacher = teachers.value.find(t => String(t.id) === id);

  if (teacher) {
    return {
      name: teacher.name || teacher.teacher_name || 'Unknown',
      employee_id: teacher.employee_id || teacher.id || 'N/A'
    };
  }

  return null;
};

const loadTeachers = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/teachers/list.php`
    );

    if (res.data && res.data.data) {
      teachers.value = res.data.data;
    } else if (res.data && res.data.teachers) {
      teachers.value = res.data.teachers;
    } else if (Array.isArray(res.data)) {
      teachers.value = res.data;
    } else {
      teachers.value = [];
    }

  } catch (err) {
    console.error('Error loading teachers:', err);
    teachers.value = [];
  }
};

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

const loadAcademicYears = async () => {
  const res = await axios.get(
    `${BASE_API}/academic_years/list.php`
  )

  academicYears.value = res.data.data || []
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

// Same mapping used on the dashboard, so every field lines up exactly with the existing UI
const mapStudent = (student) => {

  let transferDetails = null

  if (student.transfer_details) {
    try {
      transferDetails =
        typeof student.transfer_details === 'string'
          ? JSON.parse(student.transfer_details)
          : student.transfer_details
    } catch {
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
    // SCHOOL DETAILS
  schoolName: settings.value.schoolName,
  schoolCode: settings.value.schoolCode,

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

    // Previous School Details
    previousSchoolName: student.previous_school_name,
    previousSchoolLocation: student.previous_school_location,
    lastAttendedGrade: student.last_attended_grade,
    lastExamPercentage: student.last_exam_percentage,
    tcReceived: Number(student.tc_received) === 1,
    reasonForLeaving: student.reason_for_leaving,

    previousSchoolContact: student.previous_school_contact,
    previousSchoolBoard: student.previous_school_board,
    previousSchoolAchievements: student.previous_school_achievements,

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

    transportRequired: student.transport_required == 1,

    bus_id: student.bus_id,
    stage_name: student.stage_name,
    different_transport: student.different_transport,
    morning_bus_id: student.morning_bus_id,
    morning_stage: student.morning_stage,
    evening_bus_id: student.evening_bus_id,
    evening_stage: student.evening_stage,

    remarks: student.remarks,

    source: student.source || 'admin',
    addedByTeacherId: student.added_by_teacher_id || null,
    addedByTeacherName: student.added_by_teacher_name || '',

    achievements: student.achievements
      ? JSON.parse(student.achievements)
      : [],

    complaints: student.complaints || '[]',

    transfer_details: transferDetails,

    isTransferred:
      !!(transferDetails && transferDetails.status === 'transferred')
  }
}

// Loads the student for this page. Uses the same students/list.php endpoint the
// dashboard uses (no backend change needed) and picks out the one matching studentId.
const loadStudent = async () => {
  try {

    const res = await axios.get(
      `${BASE_API}/students/list.php`
    )

    const raw = res.data.find(
      s => String(s.id) === String(studentId)
    )

    if (!raw) {
      alert('Student not found')
      router.back()
      return
    }

    selectedStudent.value = mapStudent(raw)

    // Achievements
    if (typeof selectedStudent.value.achievements === 'string') {
      try {
        selectedStudent.value.achievements =
          JSON.parse(selectedStudent.value.achievements || '[]')
      } catch {
        selectedStudent.value.achievements = []
      }
    }

    if (!Array.isArray(selectedStudent.value.achievements)) {
      selectedStudent.value.achievements = []
    }

    // Complaints
    if (typeof selectedStudent.value.complaints === 'string') {
      try {
        selectedStudent.value.complaints =
          JSON.parse(selectedStudent.value.complaints || '[]')
      } catch {
        selectedStudent.value.complaints = []
      }
    }

    if (!Array.isArray(selectedStudent.value.complaints)) {
      selectedStudent.value.complaints = []
    }

  } catch (error) {
    console.error('Error loading student:', error)
  }
}

onMounted(async () => {
  await loadAcademicYears()
  await loadGrades()
  await loadSections()
  await loadBuses()
  await loadTeachers()

  // LOAD SCHOOL SETTINGS FIRST
  await loadSettings()

  // THEN LOAD STUDENT
  await loadStudent()

  await loadStudentFees(studentId)
  await loadAttendanceSummary(studentId)
})

const closeProfile = () => {
  router.back()
}

// ==================== EDIT / DELETE (same behaviour as the dashboard) ====================
const showEditModal = ref(false)
const editStudentData = ref({})

const editSelectedBusStages = computed(() => {
  const bus = buses.value.find(
    b => String(b.id) === String(editStudentData.value.busId)
  )

  if (!bus) return []

  try {
    return typeof bus.stages === 'string'
      ? JSON.parse(bus.stages)
      : bus.stages
  } catch {
    return []
  }
})

const editMorningStages = ref([])
const editEveningStages = ref([])

watch(
  () => editStudentData.value.morningBusId,
  (busId) => {
    if (!busId) return

    const bus = buses.value.find(
      b => String(b.id) === String(busId)
    )

    editMorningStages.value = bus?.stages || []
  },
  { immediate: true }
)

watch(
  () => editStudentData.value.eveningBusId,
  (busId) => {
    if (!busId) return

    const bus = buses.value.find(
      b => String(b.id) === String(busId)
    )

    editEveningStages.value = bus?.stages || []
  },
  { immediate: true }
)

const openEditModal = (student) => {

  editStudentData.value = {
    ...student,

    academicYearId:
      student.academicYearId ||
      student.academicYear ||
      student.academic_year_id ||
      '',

    differentTransport:
      Number(student.different_transport) === 1,

    busId: student.bus_id || "",
    stageName: student.stage_name || "",

    morningBusId: student.morning_bus_id || "",
    morningStage: student.morning_stage || "",

    eveningBusId: student.evening_bus_id || "",
    eveningStage: student.evening_stage || "",

    username: student.username || "",
    password: ""
  }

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

const updateStudent = async () => {

  try {
    const res = await axios.post(
      `${BASE_API}/students/update.php`,
      {
        ...convertStudentPayload(editStudentData.value)
      }
    )

    if (res.data?.success) {
      alert('Student updated successfully')

      await loadStudent()
      closeEditModal()
    } else {
      alert(res.data?.message || 'Failed to update student')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to update student')
  }
}

const deleteStudent = async (id) => {

  if (!confirm('Delete this student permanently?')) return

  try {

    const res = await axios.post(
      `${BASE_API}/students/delete.php`,
      { id }
    )

    if (res.data.success) {

      alert('Student deleted successfully')

      router.push('/Students')

    } else {
      alert(res.data.message || 'Delete failed')
    }

  } catch (error) {
    console.error(error)
    alert('Error deleting student')
  }
}

// ==================== TABS ====================
const activeTab = ref('personal')

const tabs = [
  { key: 'personal', label: 'Personal', icon: 'fas fa-user' },
  { key: 'academics', label: 'Academics', icon: 'fas fa-book' },
  { key: 'attendance', label: 'Attendance', icon: 'fas fa-calendar-check' },
  { key: 'fees', label: 'Fees', icon: 'fas fa-money-bill-wave' },
  {
  key: 'achievements',
  label: 'Achievements & Complaints',
  icon: 'fas fa-trophy'
},{
    key: 'transport',
    label: 'Transport',
    icon: 'fas fa-bus'
  }
]

const changeTab = async (tab) => {
  activeTab.value = tab

  if (tab === "attendance" && selectedStudent.value?.id) {
    await loadAttendance(selectedStudent.value.id)
  }
}

// ==================== FEES ====================
const studentFees = ref(null)
const loadStudentFees = async (id) => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/get_student_fees.php?student_id=${id}`
    )

    studentFees.value = res.data
  } catch (err) {
    console.error(err)
  }
}

const showDiscountModal = ref(false)

const discountForm = ref({
  amount: 0,
  assigned_by: '',
  reason: ''
})

const saveStudentDiscount = async () => {

  try {
    const res = await axios.post(
      `${BASE_API}/students/update_discount.php`,
      {
        student_id: selectedStudent.value.id,
        amount: discountForm.value.amount,
        assigned_by: discountForm.value.assigned_by,
        reason: discountForm.value.reason
      }
    )

    if (res.data?.success) {
      showDiscountModal.value = false
      await loadStudentFees(selectedStudent.value.id)
    } else {
      alert(res.data?.message || 'Failed to update discount')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Failed to update discount')
  }
}

const showFeeEditModal = ref(false)

const feeEditForm = ref({
  fee_type: '',
  new_fee: 0,
  edited_by: '',
  reason: ''
})

const openFeeEditModal = (type, amount) => {

  if (
    !confirm(
      "This may save your data. Are you sure you want to edit the fee?"
    )
  ) {
    return;
  }

  feeEditForm.value = {
    fee_type: type,
    new_fee: amount,
    edited_by: '',
    reason: ''
  };

  showFeeEditModal.value = true;
};

const saveFeeEdit = async () => {

  if (!feeEditForm.value.reason) {
    alert("Reason is required");
    return;
  }

  try {

    const res = await axios.post(
      `${BASE_API}/fees/update_student_fee.php`,
      {
        student_id: selectedStudent.value.id,
        fee_type: feeEditForm.value.fee_type,
        new_fee: feeEditForm.value.new_fee,
        edited_by: feeEditForm.value.edited_by,
        reason: feeEditForm.value.reason
      }
    )

    if (res.data?.success) {
      alert("Fee Updated Successfully");

      showFeeEditModal.value = false;

      await loadStudentFees(selectedStudent.value.id);
    } else {
      alert(res.data?.message || "Failed to update fee");
    }

  } catch (e) {

    console.error(e);

    alert(e.response?.data?.message || "Failed to update fee");
  }
};

// ==================== ACHIEVEMENTS / COMPLAINTS ====================
const saveStudentRecords = async () => {

  try {
    const res = await axios.post(
      `${BASE_API}/students/save-student-records.php`,
      {
        student_id: selectedStudent.value.id,
        achievements: selectedStudent.value.achievements || [],
        complaints: selectedStudent.value.complaints || []
      }
    )

    if (!res.data?.success) {
      alert(res.data?.message || 'Failed to save student records')
      return false
    }

    return true
  } catch (error) {
    console.error(error)
    alert(error.response?.data?.message || 'Failed to save student records')
    return false
  }
}

const saveAchievementsToDatabase = async () => {

  try {

    const response = await axios.post(
      `${BASE_API}/students/save-student-records.php`,
      {
        student_id: selectedStudent.value.id,
        achievements: selectedStudent.value.achievements || [],
        complaints: selectedStudent.value.complaints || []
      }
    )

    if (!response.data?.success) {
      alert(response.data?.message || 'Failed to save achievements')
      return false
    }

    return true

  } catch (error) {

    console.error(error)
    alert(error.response?.data?.message || 'Failed to save achievements')

    return false

  }

}

const showAchievementModal = ref(false)

const achievementForm = ref({
  title: '',
  type: 'Academic',
  description: '',
  date: ''
})

const editingAchievementIndex = ref(null)

const openAchievementModal = () => {

  if (typeof selectedStudent.value.achievements === "string") {
    try {
      selectedStudent.value.achievements =
        JSON.parse(selectedStudent.value.achievements || "[]")
    } catch {
      selectedStudent.value.achievements = []
    }
  }

  if (!Array.isArray(selectedStudent.value.achievements)) {
    selectedStudent.value.achievements = []
  }

  achievementForm.value = {
    title: '',
    type: 'Academic',
    description: '',
    date: ''
  }

  showAchievementModal.value = true
}

const closeAchievementModal = () => {
  showAchievementModal.value = false
}

const editAchievement = (index) => {

  if (typeof selectedStudent.value.achievements === "string") {
    selectedStudent.value.achievements =
      JSON.parse(selectedStudent.value.achievements || "[]")
  }

  editingAchievementIndex.value = index

  achievementForm.value = {
    ...selectedStudent.value.achievements[index]
  }

  showAchievementModal.value = true
}

const saveAchievement = async () => {

  try {

    if (!selectedStudent.value) return;

    if (!selectedStudent.value.achievements) {
      selectedStudent.value.achievements = [];
    }

    const newAchievement = {
      title: achievementForm.value.title || '',
      description: achievementForm.value.description || '',
      date: achievementForm.value.date || '',
      type: achievementForm.value.type || ''
    }

    if (
      editingAchievementIndex.value !== null &&
      editingAchievementIndex.value >= 0
    ) {

      selectedStudent.value.achievements.splice(
        editingAchievementIndex.value,
        1,
        newAchievement
      )

    } else {

      selectedStudent.value.achievements.push(newAchievement)

    }

    const saved = await saveAchievementsToDatabase()

    if (saved) {

      achievementForm.value = {
        title: '',
        description: '',
        date: '',
        type: ''
      }

      editingAchievementIndex.value = null

    }

  }

  catch (error) {

    console.error('Save Achievement Error:', error)

  }

}

const deleteAchievement = async (index) => {

  if (!confirm('Delete this achievement?')) {
    return
  }

  selectedStudent.value.achievements.splice(index, 1)

  const saved = await saveAchievementsToDatabase()

  if (saved) {
    alert('Achievement deleted successfully')
  }

}

const complaintForm = ref({
  title: '',
  description: '',
  date: ''
})

const showComplaintModal = ref(false)
const editingComplaintIndex = ref(null)

const openComplaintModal = () => {

  complaintForm.value = {
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  }

  editingComplaintIndex.value = null

  showComplaintModal.value = true
}

const saveComplaint = async () => {

  let complaints = selectedStudent.value.complaints || []

  if (typeof complaints === 'string') {
    try {
      complaints = JSON.parse(complaints)
    } catch {
      complaints = []
    }
  }

  if (!Array.isArray(complaints)) {
    complaints = []
  }

  if (editingComplaintIndex.value !== null) {

    complaints[editingComplaintIndex.value] = {
      ...complaintForm.value
    }

  } else {

    complaints.push({
      ...complaintForm.value
    })

  }

  selectedStudent.value.complaints = complaints

  await saveStudentRecords()

  showComplaintModal.value = false
}

const editComplaint = (index) => {

  complaintForm.value = {
    ...selectedStudent.value.complaints[index]
  }

  editingComplaintIndex.value = index

  showComplaintModal.value = true
}

const deleteComplaint = async (index) => {

  if (!confirm('Delete this complaint?')) {
    return
  }

  selectedStudent.value.complaints.splice(index, 1)

  await saveStudentRecords()
}

// ==================== ACADEMIC REPORT MODALS ====================
const showAcademicModal = ref(false)
const showFullReportModal = ref(false)
const showFullPreviousSchoolModal = ref(false)

const closeAcademicModal = () => {
  showAcademicModal.value = false
}
const openFullAcademicReport = () => {
  closeAcademicModal()
  showFullReportModal.value = true
}
const closeFullReportModal = () => {
  showFullReportModal.value = false
}
const openFullPreviousSchoolReport = () => {
  closeAcademicModal()
  showFullPreviousSchoolModal.value = true
}
const closeFullPreviousSchoolModal = () => {
  showFullPreviousSchoolModal.value = false
}

const getSubjectMarks = () => {
  const percentage = parseInt(selectedStudent.value?.previousPercentage) || 85
  const subjects = [
    { name: 'Mathematics', max: 100, obtained: Math.round(percentage) },
    { name: 'Science', max: 100, obtained: Math.round(percentage + 2) },
    { name: 'English', max: 100, obtained: Math.round(percentage - 1) },
    { name: 'Social Studies', max: 100, obtained: Math.round(percentage + 1) },
    { name: 'Computer Science', max: 100, obtained: Math.round(percentage + 3) }
  ]
  return subjects.map(sub => {
    const pct = Math.min(100, Math.max(0, sub.obtained))
    let grade = 'A'
    if (pct >= 90) grade = 'A+'
    else if (pct >= 80) grade = 'A'
    else if (pct >= 70) grade = 'B+'
    else if (pct >= 60) grade = 'B'
    else if (pct >= 50) grade = 'C'
    else grade = 'D'
    return {
      ...sub,
      percentage: pct,
      grade,
      remarks: pct >= 80 ? 'Excellent' : pct >= 60 ? 'Good' : 'Needs Improvement'
    }
  })
}
const getTotalMarks = () => {
  const subjects = getSubjectMarks()
  const totalObtained = subjects.reduce((sum, s) => sum + s.obtained, 0)
  const totalMax = subjects.reduce((sum, s) => sum + s.max, 0)
  return `${totalObtained} / ${totalMax}`
}
const getFinalGrade = () => {
  const pct = parseInt(selectedStudent.value?.previousPercentage) || 85
  if (pct >= 90) return 'A+ (Outstanding)'
  if (pct >= 80) return 'A (Excellent)'
  if (pct >= 70) return 'B+ (Very Good)'
  if (pct >= 60) return 'B (Good)'
  if (pct >= 50) return 'C (Average)'
  return 'D (Needs Improvement)'
}
const getCoCurricular = () => {
  const achievements = selectedStudent.value?.sportsAchievements || selectedStudent.value?.otherAwards
  if (achievements && achievements !== 'None') return achievements
  return 'Participated in school sports day, Cultural events'
}
const downloadReportAsPDF = () => {
  let csv = "Subject,Marks Obtained,Maximum Marks,Percentage,Grade,Remarks\n"
  getSubjectMarks().forEach(s => {
    csv += `"${s.name}",${s.obtained},${s.max},${s.percentage}%,${s.grade},"${s.remarks}"\n`
  })
  csv += `\nOverall Percentage,${selectedStudent.value?.previousPercentage}%\n`
  csv += `Class Rank,${selectedStudent.value?.previousRank}\n`
  csv += `Final Grade,${getFinalGrade()}\n`
  csv += `Teacher's Remarks,"${selectedStudent.value?.previousRemarks || 'Good performance'}"\n`
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${selectedStudent.value?.name}_Academic_Report.csv`
  a.click()
  URL.revokeObjectURL(url)
  alert('Report downloaded as CSV')
}

const downloadPreviousSchoolReport = () => {
  let csv = "Field,Value\n"
  csv += `Previous School Name,${selectedStudent.value?.previousSchoolName || ''}\n`
  csv += `School Location,${selectedStudent.value?.previousSchoolLocation || ''}\n`
  csv += `Last Attended Grade,${selectedStudent.value?.lastAttendedGrade || ''}\n`
  csv += `Last Exam Percentage,${selectedStudent.value?.lastExamPercentage || ''}\n`
  csv += `Transfer Certificate Received,${selectedStudent.value?.tcReceived ? 'Yes' : 'No'}\n`
  csv += `Reason for Leaving,${selectedStudent.value?.reasonForLeaving || ''}\n`
  csv += `School Contact,${selectedStudent.value?.previousSchoolContact || ''}\n`
  csv += `School Board,${selectedStudent.value?.previousSchoolBoard || ''}\n`
  csv += `Achievements at Previous School,${selectedStudent.value?.previousSchoolAchievements || ''}\n`
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${selectedStudent.value?.name}_Previous_School_Report.csv`
  a.click()
  URL.revokeObjectURL(url)
  alert('Report downloaded as CSV')
}

// ==================== TRANSFER ====================
const showTransferConfirmModal = ref(false)
const showTransferModal = ref(false)

const transferForm = ref({
  reason: '',
  date: new Date().toISOString().split('T')[0]
})

const openTransferConfirm = () => {

  if (!selectedStudent.value) {
    return
  }

  showTransferConfirmModal.value = true
}

const cancelTransfer = () => {
  showTransferConfirmModal.value = false
}

const proceedTransfer = () => {

  showTransferConfirmModal.value = false

  transferForm.value = {
    reason: '',
    date: new Date().toISOString().split('T')[0]
  }

  showTransferModal.value = true
}

const closeTransferModal = () => {
  showTransferModal.value = false
}

const saveTransfer = async () => {

  if (!selectedStudent.value?.id) {
    alert('Student not found')
    return
  }

  if (!transferForm.value.reason.trim()) {
    alert('Please enter the transfer reason')
    return
  }

  if (!transferForm.value.date) {
    alert('Please select the transfer date')
    return
  }

  try {

    const res = await axios.post(
      `${BASE_API}/students/transfer.php`,
      {
        student_id: selectedStudent.value.id,
        reason: transferForm.value.reason.trim(),
        date: transferForm.value.date
      }
    )

    if (res.data.success) {

      selectedStudent.value.transfer_details =
        res.data.transfer_details

      showTransferModal.value = false

      await loadStudent()

      alert('Student transferred successfully')

    } else {

      alert(
        res.data.message ||
        'Failed to transfer student'
      )

    }

  } catch (error) {

    console.error('Transfer Error:', error)

    alert(
      error.response?.data?.message ||
      'Error transferring student'
    )
  }
}

// ==================== ATTENDANCE ====================
const attendanceStats = ref({
  present: 0,
  absent: 0,
  halfday: 0,
  percentage: 0
})

const attendanceCalendar = ref([])

const loadAttendanceSummary = async (id) => {

  const res = await axios.get(
    `${BASE_API}/attendance/student_summary.php`,
    {
      params: {
        student_id: id
      }
    }
  )

  attendanceStats.value = res.data
}

async function loadAttendance(id) {

  try {

    const response = await fetch(
      `${BASE_API}/attendance/student_summary.php?student_id=${id}`
    )

    const data = await response.json();

    attendanceStats.value = {
      present: data.present || 0,
      absent: data.absent || 0,
      halfday: data.halfday || 0,
      percentage: data.percentage || 0
    };

    attendanceCalendar.value = data.calendar || [];

  } catch (error) {

    console.error("Attendance Error:", error);

  }

}

const currentDate = ref(new Date())

const currentYear = computed(() => {
  return currentDate.value.getFullYear()
})

const currentMonthName = computed(() => {
  return currentDate.value.toLocaleString("default", { month: "long" })
})

const calendarDays = computed(() => {

  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const days = []

  for (let i = 0; i < firstDay.getDay(); i++) {
    days.push(null)
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {

    const fullDate =
      `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`

    const attendance = attendanceCalendar.value.find(
      item => item.date === fullDate
    )

    days.push({
      day: d,
      status: attendance?.status || null
    })
  }

  return days

})

const previousMonth = () => {

  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() - 1,
    1
  )

}
const nextMonth = () => {

  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + 1,
    1
  )

}
</script>
