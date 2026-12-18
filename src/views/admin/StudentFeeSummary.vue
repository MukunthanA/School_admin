<template>
  <div class="admin-container">
    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-money-bill-wave"></i>
    </div>

    <h1 class="title">
      Student Fee Summary
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYearName }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      @click="refreshData"
    >
      <i class="fas fa-sync"></i>
      Refresh
    </button>

    <button
      class="btn-primary"
      @click="exportSummary"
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
          <h3>Total Students</h3>
          <p class="stat-number">{{ summary.total_students }}</p>
        </div>
      </div>
      <div class="stat-card success">
        <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
        <div class="stat-info">
          <h3>Fully Paid</h3>
          <p class="stat-number">{{ summary.fully_paid }}</p>
        </div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-info">
          <h3>Partially Paid</h3>
          <p class="stat-number">{{ summary.partial_paid }}</p>
        </div>
      </div>
      <div class="stat-card danger">
        <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="stat-info">
          <h3>Pending</h3>
          <p class="stat-number">{{ summary.pending }}</p>
        </div>
      </div>
    </div>

    <!-- Second Row - Amount Cards -->
    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-wallet"></i></div>
        <div class="stat-info">
          <h3>Total Collected</h3>
          <p class="stat-number">₹{{ summary.total_collected?.toLocaleString() || 0 }}</p>
        </div>
      </div>
      <div class="stat-card danger">
        <div class="stat-icon"><i class="fas fa-hourglass-half"></i></div>
        <div class="stat-info">
          <h3>Total Pending Amount</h3>
          <p class="stat-number">₹{{ summary.total_pending_amount?.toLocaleString() || 0 }}</p>
        </div>
      </div>
    </div>

    <!-- Grade Cards Section -->
    <div class="section-header">
      <div class="section-title-group">
        <h2><i class="fas fa-chalkboard-teacher"></i> Browse by Grade</h2>
        <span class="section-hint">Click a grade to filter</span>
      </div>
    </div>
    <div class="grades-cards">
      <div
        v-for="grade in gradesList"
        :key="grade.id"
        class="grade-card"
        :class="{ active: filterGrade === String(grade.grade_value) }"
        @click="filterGrade = String(grade.grade_value); filterSection = 'all'; resetInfiniteScroll()"
      >
        <span class="grade-number">{{ grade.grade_value }}</span>
        <span class="grade-label">Standard</span>
      </div>
    </div>

    <!-- Section Cards -->
    <div v-if="filterGrade !== 'all'" class="section-header">
      <div class="section-title-group">
        <h2><i class="fas fa-layer-group"></i> Sections for Grade {{ filterGrade }}</h2>
        <span class="section-hint">Click a section to filter</span>
      </div>
    </div>
    <div v-if="filterGrade !== 'all'" class="sections-cards">
      <div
        v-for="section in filteredSectionsList"
        :key="section.id"
        class="section-card"
        :class="{ active: filterSection === String(section.section_value) }"
        @click="filterSection = String(section.section_value); resetInfiniteScroll()"
      >
        Section {{ section.section_value }}
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="searchName" type="text" placeholder="Search by name..." class="search-input" />
      </div>
      <select v-model="filterStatus" class="filter-select" @change="resetInfiniteScroll">
        <option value="all">All Status</option>
        <option value="Fully Paid">Fully Paid</option>
        <option value="Partial">Partial</option>
        <option value="Pending">Pending</option>
      </select>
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
        <span class="tab-percent">({{ tab.percent }}%)</span>
      </button>
    </div>

    <!-- Student Table -->
    <div class="table-container" ref="scrollContainer" @scroll="handleScroll">
      <div class="table-header">
        <h2><i class="fas fa-list-ul"></i> Student Fee Details</h2>
        <span class="table-count">{{ filteredStudents.length }} students</span>
      </div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Class</th>
              <th>Section</th>
              <th>Annual Fee</th>
              <th>Total Fee</th>
<th>Book Fee</th>
<th>Transport</th>
<th>Paid</th>
<th>Pending</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="student in visibleStudents"
              :key="student.id"
              class="clickable-row"
              @click="openStudentDetails(student)"
            >
              <td data-label="Student">
                <div class="student-name-cell">
                  <div class="avatar-placeholder">{{ student.name.charAt(0) }}</div>
                  <span>{{ student.name }}</span>
                </div>
              </td>
              <td data-label="Class">{{ student.grade }}</td>
              <td data-label="Section">{{ student.section }}</td>
              <td data-label="Annual Fee">₹{{ getAnnualFee(student).toLocaleString() }}</td>
              <td data-label="Total Fee">
  ₹{{ getGrandTotalFee(student).toLocaleString() }}
</td>

<td data-label="Book Fee">
  <span
    v-if="getBookFee(student) > 0"
    class="fee-badge book"
  >
    ₹{{ getBookFee(student).toLocaleString() }}
  </span>

  <span v-else>-</span>
</td>

<td data-label="Transport">
  <span
    v-if="getTransportFee(student) > 0"
    class="fee-badge transport"
  >
    ₹{{ getTransportFee(student).toLocaleString() }}
  </span>

  <span v-else>-</span>
</td>
              <td data-label="Paid" style="color:#16a34a;font-weight:600;">
                ₹{{ getTotalPaid(student).toLocaleString() }}
              </td>
              <td data-label="Pending" style="color:#dc2626;font-weight:600;">
                ₹{{ getPendingFee(student).toLocaleString() }}
              </td>
              <td data-label="Status">
                <span :class="['status-badge', getStatusClass(student)]">
                  {{ getStatusText(student) }}
                </span>
              </td>
              <td data-label="Actions" class="actions-cell">
                <button @click.stop="viewStudentProfile(student)" class="btn-icon view" title="View Profile">
                  <i class="fas fa-eye"></i>
                </button>
                <button @click.stop="downloadInvoice(student)" class="btn-icon invoice" title="Download Invoice">
                  <i class="fas fa-download"></i>
                </button>
              </td>
            </tr>
            <tr v-if="loading">
              <td colspan="8" class="loading-state">Loading more students...</td>
            </tr>
            <tr v-if="!loading && visibleStudents.length === 0 && filteredStudents.length > 0">
              <td colspan="8" class="empty-state">No more students to load</td>
            </tr>
            <tr v-if="filteredStudents.length === 0">
              <td colspan="8" class="empty-state">No students found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Student Details Modal -->
    <div v-if="showStudentDetails" class="modal-overlay" @click.self="closeStudentDetails">
      <div class="student-details-modal">
        <div class="modal-header">
          <h2>
            <i class="fas fa-user-graduate"></i>
            Fee Details - {{ selectedStudentDetails?.name }}
          </h2>
          <button class="modal-close" @click="closeStudentDetails">&times;</button>
        </div>
        <div class="modal-body">
          <!-- Student Summary -->
          <div class="student-summary">
            <div class="summary-card">
              <h3><i class="fas fa-info-circle"></i> Student Information</h3>
              <div class="info-row1">
                <span><i class="fas fa-user"></i> Name</span>
                <strong>{{ selectedStudentDetails?.name }}</strong>
              </div>
              <div class="info-row1">
                <span><i class="fas fa-id-card"></i> Roll No</span>
                <strong>{{ selectedStudentDetails?.roll_no || 'N/A' }}</strong>
              </div>
              <div class="info-row1">
                <span><i class="fas fa-chalkboard"></i> Class</span>
                <strong>{{ selectedStudentDetails?.grade }}</strong>
              </div>
              <div class="info-row1">
                <span><i class="fas fa-layer-group"></i> Section</span>
                <strong>{{ selectedStudentDetails?.section }}</strong>
              </div>
              <div class="info-row1">
                <span><i class="fas fa-tag"></i> Status</span>
                <strong>
                  <span :class="['status-badge', getStatusClass(selectedStudentDetails)]">
                    {{ getStatusText(selectedStudentDetails) }}
                  </span>
                </strong>
              </div>
            </div>

            <div class="summary-card">
              <h3><i class="fas fa-money-bill-wave"></i> Fee Summary</h3>
              <div class="fee-row1">
                <span><i class="fas fa-calculator"></i> Annual Fee</span>
                <strong>₹{{ getAnnualFee(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
              <div class="fee-row1" v-if="getBookFee(selectedStudentDetails) > 0">
                <span><i class="fas fa-book"></i> Book Fee</span>
                <strong style="color:#2563eb;">₹{{ getBookFee(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
              <div class="fee-row1" v-if="getTransportFee(selectedStudentDetails) > 0">
                <span><i class="fas fa-bus"></i> Transport Fee</span>
                <strong style="color:#2563eb;">₹{{ getTransportFee(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
              <div class="fee-row1" v-if="selectedStudentDetails?.discount_amount > 0">
                <span><i class="fas fa-percent"></i> Discount</span>
                <strong style="color:#16a34a;">
                  -₹{{ Number(selectedStudentDetails.discount_amount).toLocaleString() }}
                  <span style="font-size:12px;color:#64748b;display:block;">
                    By: {{ selectedStudentDetails.discount_assigned_by || 'N/A' }}
                    {{ selectedStudentDetails.discount_reason ? `- ${selectedStudentDetails.discount_reason}` : '' }}
                  </span>
                </strong>
              </div>
              <div class="fee-row1" style="border-bottom:2px solid #e2e8f0;padding-bottom:10px;">
                <span><i class="fas fa-wallet"></i> Grand Total</span>
                <strong style="font-size:18px;">₹{{ getGrandTotalFee(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
              <div class="fee-row1 paid">
                <span><i class="fas fa-check-circle" style="color:#16a34a;"></i> Total Paid</span>
                <strong style="color:#16a34a;font-size:18px;">₹{{ getTotalPaid(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
              <div class="fee-row1 pending">
                <span><i class="fas fa-exclamation-circle" style="color:#dc2626;"></i> Pending</span>
                <strong style="color:#dc2626;font-size:18px;">₹{{ getPendingFee(selectedStudentDetails).toLocaleString() }}</strong>
              </div>
            </div>
          </div>

          <!-- Payment History -->
          <div class="section-block">
            <h3><i class="fas fa-history"></i> Payment History</h3>
            <div v-if="selectedStudentDetails?.paymentHistory?.length" class="history-list">
              <div v-for="payment in selectedStudentDetails.paymentHistory" :key="payment.id" class="history-card">
                <div class="history-top">
                  <strong>{{ payment.payment_date || payment.date || 'N/A' }}</strong>
                  <span class="history-mode">{{ payment.payment_method || 'Cash' }}</span>
                </div>
                <div class="history-row">
                  <span>Term</span>
                  <strong>{{ payment.term_name }}</strong>
                </div>
                <div class="history-row">
                  <span>Amount</span>
                  <strong style="color:#16a34a;">₹{{ Number(payment.amount || 0).toLocaleString() }}</strong>
                </div>
                <div class="history-row" v-if="Number(payment.van_fee || 0) > 0">
                  <span>Van Fee</span>
                  <strong>₹{{ Number(payment.van_fee || 0).toLocaleString() }}</strong>
                </div>
                <div class="history-row" v-if="Number(payment.rte_fee || 0) > 0">
                  <span>RTE Fee</span>
                  <strong style="color:#2563eb;">₹{{ Number(payment.rte_fee || 0).toLocaleString() }}</strong>
                </div>
                <div class="history-row" v-if="Number(payment.discount || 0) > 0">
                  <span>Discount</span>
                  <strong style="color:#16a34a;">-₹{{ Number(payment.discount || 0).toLocaleString() }}</strong>
                </div>
                <div class="history-row" v-if="payment.remarks">
                  <span>Remarks</span>
                  <strong>{{ payment.remarks }}</strong>
                </div>
              </div>
            </div>
            <div v-else class="no-history">
              <i class="fas fa-receipt" style="font-size:24px;color:#94a3b8;"></i>
              <p>No payment history found</p>
            </div>
          </div>

          <!-- Quick Action Buttons -->
          <div class="popup-actions">
            <button class="cancel-btn" @click="closeStudentDetails">
              <i class="fas fa-times"></i> Close
            </button>
            <button class="submit-btn" @click="downloadInvoice(selectedStudentDetails)">
              <i class="fas fa-download"></i> Download Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'

// ==================== STATE ====================
const students = ref([])
const summary = ref({
  total_students: 0,
  fully_paid: 0,
  partial_paid: 0,
  pending: 0,
  total_collected: 0,
  total_pending_amount: 0
})
const gradesList = ref([])
const sectionsList = ref([])
const academicYears = ref([])
const activeAcademicYearId = ref('')
const activeAcademicYearName = ref('')

// Filters
const searchName = ref('')
const filterGrade = ref('all')
const filterSection = ref('all')
const filterStatus = ref('all')
const activeTab = ref('all')
const loading = ref(false)
const scrollContainer = ref(null)
const ITEMS_PER_LOAD = 20
const visibleCount = ref(ITEMS_PER_LOAD)

// Student Details Modal
const showStudentDetails = ref(false)
const selectedStudentDetails = ref(null)
const feeStructures = ref([])
// ==================== COMPUTED ====================
const loadFeeStructures = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/get_fee_structure.php`
    )

    feeStructures.value = res.data.data || []

    console.log("Fee Structures:", feeStructures.value)
  } catch (err) {
    console.error(err)
  }
}
// Get filtered sections based on selected grade
const filteredSectionsList = computed(() => {
  if (filterGrade.value === 'all') {
    return sectionsList.value
  }

  const grade = gradesList.value.find(
    g => String(g.grade_value) === String(filterGrade.value)
  )

  if (!grade) return []

  let sectionIds = []

  const rawSections = grade.section_ids

  // Handle Array
  if (Array.isArray(rawSections)) {
    sectionIds = rawSections.map(item =>
      item && typeof item === 'object'
        ? String(item.section_id)
        : String(item)
    )
  }

  // Handle JSON String
  else if (typeof rawSections === 'string') {
    try {
      const parsed = JSON.parse(rawSections)

      sectionIds = parsed.map(item =>
        item && typeof item === 'object'
          ? String(item.section_id)
          : String(item)
      )
    } catch (err) {
      console.error(err)
    }
  }

  console.log('Selected Grade:', grade.grade_name)
  console.log('Section IDs:', sectionIds)
  console.log('Sections List:', sectionsList.value)

  return sectionsList.value.filter(section =>
    sectionIds.includes(String(section.id))
  )
})

const tabs = computed(() => {
  const all = students.value.length
const paid = students.value.filter(
  s => getStudentStatus(s) === 'paid'
).length

const partial = students.value.filter(
  s => getStudentStatus(s) === 'partial'
).length

const pending = students.value.filter(
  s => getStudentStatus(s) === 'pending'
).length

  return [
    { key: 'all', label: 'All Students', count: all, percent: all ? 100 : 0, icon: 'fas fa-users' },
    { key: 'paid', label: 'Fully Paid', count: paid, percent: all ? Math.round((paid / all) * 100) : 0, icon: 'fas fa-check-circle' },
    { key: 'partial', label: 'Partial', count: partial, percent: all ? Math.round((partial / all) * 100) : 0, icon: 'fas fa-clock' },
    { key: 'pending', label: 'Pending', count: pending, percent: all ? Math.round((pending / all) * 100) : 0, icon: 'fas fa-exclamation-triangle' }
  ]
})

const filteredByTab = computed(() => {
  if (activeTab.value === 'all') return students.value
  if (activeTab.value === 'paid') return students.value.filter(s => getStudentStatus(s) === 'paid')
  if (activeTab.value === 'partial') return students.value.filter(s => getStudentStatus(s) === 'partial')
  return students.value.filter(s => getStudentStatus(s) === 'pending')
})

const filteredStudents = computed(() => {
  let result = filteredByTab.value

  if (filterGrade.value !== 'all') {
    result = result.filter(s => String(s.grade) === String(filterGrade.value))
  }

  if (filterSection.value !== 'all') {
    result = result.filter(s => s.section === filterSection.value)
  }

  if (filterStatus.value !== 'all') {
    result = result.filter(s => getStatusText(s) === filterStatus.value)
  }

  if (searchName.value.trim()) {
    const q = searchName.value.toLowerCase()
    result = result.filter(s => s.name.toLowerCase().includes(q))
  }

  return result
})

const visibleStudents = computed(() => filteredStudents.value.slice(0, visibleCount.value))

// ==================== FEE HELPER FUNCTIONS ====================
const getAnnualFee = (student) => {

  if (!student) return 0

  const fee = student.feeStructure || {}

  return (
    Number(fee.term1_fee || 0) +
    Number(fee.term2_fee || 0) +
    Number(fee.term3_fee || 0)
  )
}

const getBookFee = (student) => {
  if (!student) return 0

  const fee = student.feeStructure || {}

  return Number(fee.book_fee || 0)
}

const getTransportFee = (student) => {
  if (!student) return 0
  return Number(student.transport_fee || 0)
}

const getGrandTotalFee = (student) => {
  if (!student) return 0
  const total = getAnnualFee(student) + getBookFee(student) + getTransportFee(student)
  const discount = Number(student.discount_amount || 0)
  return Math.max(0, total - discount)
}

const getTotalPaid = (student) => {
  if (!student?.paymentHistory) return 0

  return student.paymentHistory.reduce((total, payment) => {

    let paid = Number(payment.amount || 0)

    // Van Fee
    paid += Number(payment.van_fee || 0)

    // Additional Fees (Book Fee, etc.)
    if (Array.isArray(payment.additional_fees)) {
      payment.additional_fees.forEach(fee => {
        paid += Number(fee.amount || 0)
      })
    }

    return total + paid

  }, 0)
}

const getPendingFee = (student) => {
  if (!student) return 0
  const total = getGrandTotalFee(student)
  const paid = getTotalPaid(student)
  // Include RTE and discount from payment history
  const rteTotal = (student.paymentHistory || []).reduce((sum, p) => sum + Number(p.rte_fee || 0), 0)
  const discountTotal = (student.paymentHistory || []).reduce((sum, p) => sum + Number(p.discount || 0), 0)
  const effectivePaid = paid + rteTotal + discountTotal
  return Math.max(0, total - effectivePaid)
}

const getStudentStatus = (student) => {
  if (!student) return 'pending'

  const total = getGrandTotalFee(student)
  const paid = getTotalPaid(student)
  const pending = getPendingFee(student)

  // No fee structure / total fee is zero
  if (total <= 0) {
    return 'pending'
  }

  // Fully paid
  if (pending <= 0 && paid > 0) {
    return 'paid'
  }

  // Partially paid
  if (paid > 0 && pending > 0) {
    return 'partial'
  }

  // Nothing paid
  return 'pending'
}

const getStatusText = (student) => {
  const s = getStudentStatus(student)
  return s === 'paid' ? 'Fully Paid' : s === 'partial' ? 'Partial' : 'Pending'
}

const getStatusClass = (student) => {
  const s = getStudentStatus(student)
  return s === 'paid' ? 'status-paid' : s === 'partial' ? 'status-partial' : 'status-pending'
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
    console.log('Grades API:', res.data.data)
    gradesList.value = res.data.data || []
    console.log('Grades loaded:', gradesList.value)
  } catch (err) {
    console.error('Error loading grades:', err)
  }
}

const loadSections = async () => {
  try {
    const res = await axios.get(`${BASE_API}/sections/list.php`)
    console.log('Sections API:', res.data)
    sectionsList.value = res.data || []
    console.log('Sections loaded:', sectionsList.value)
  } catch (err) {
    console.error('Error loading sections:', err)
  }
}

const loadSummary = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/accounts/student_payment_summary.php?academic_year_id=${activeAcademicYearId.value}`
    )
    if (res.data.success) {
      summary.value = res.data.data
    }
  } catch (err) {
    console.error('Error loading summary:', err)
  }
}

const loadStudents = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/list.php?academic_year_id=${activeAcademicYearId.value}`
    )

    if (res.data.success) {

      console.log('Active Academic Year:', activeAcademicYearId.value)
      console.log('Students API Response:', res.data.data)

      const activeStudents = (res.data.data || []).filter(
        student =>
          String(student.academic_year) ===
          String(activeAcademicYearId.value)
      )

      console.log('Filtered Students:', activeStudents)

      students.value = activeStudents.map(student => {

        console.log("Student =>", {
    grade: student.grade,
    grade_id: student.grade_id,
    academic_year: student.academic_year
})

feeStructures.value.forEach(fee => {
    console.log("Fee =>", {
        grade_id: fee.grade_id,
        grade_value: fee.grade_value,
        academic_year: fee.academic_year
    })
})

const feeStructure = feeStructures.value.find(fee =>
    String(fee.grade_id) === String(student.grade_id) &&
    String(fee.academic_year_id) === String(student.academic_year)
)

        return {
          ...student,
          feeStructure: feeStructure || {},
          discount_amount: Number(student.discount_amount || 0),
          discount_assigned_by:
            student.discount_assigned_by || '',
          discount_reason:
            student.discount_reason || '',
          paymentHistory:
            student.paymentHistory || []
        }
      })

      updateSummaryCounts()
    }
  } catch (err) {
    console.error('Error loading students:', err)
  }
}

const updateSummaryCounts = () => {
  const total = students.value.length
const paid = students.value.filter(
  s => getStudentStatus(s) === 'paid'
).length

const partial = students.value.filter(
  s => getStudentStatus(s) === 'partial'
).length

const pending = students.value.filter(
  s => getStudentStatus(s) === 'pending'
).length

  summary.value.total_students = total
  summary.value.fully_paid = paid
  summary.value.partial_paid = partial
  summary.value.pending = pending

  // Calculate total collected and pending amounts
  let totalCollected = 0
  let totalPending = 0
  students.value.forEach(s => {
    totalCollected += getTotalPaid(s)
    totalPending += getPendingFee(s)
  })
  summary.value.total_collected = totalCollected
  summary.value.total_pending_amount = totalPending
}

const refreshData = async () => {
  loading.value = true
  await loadStudents()
  await loadSummary()
  loading.value = false
  resetInfiniteScroll()
}

// ==================== INFINITE SCROLL ====================
function loadMore() {
  if (loading.value) return
  if (visibleCount.value >= filteredStudents.value.length) return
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

// ==================== FILTERS ====================
function clearFilters() {
  searchName.value = ''
  filterGrade.value = 'all'
  filterSection.value = 'all'
  filterStatus.value = 'all'
  resetInfiniteScroll()
}

// ==================== STUDENT DETAILS ====================
const openStudentDetails = async (student) => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/get_student_fees.php?student_id=${student.id}`
    )
    selectedStudentDetails.value = {
      ...student,
      paymentHistory: res.data.paymentHistory || []
    }
    showStudentDetails.value = true
  } catch (err) {
    console.error('Error loading student details:', err)
  }
}

const closeStudentDetails = () => {
  showStudentDetails.value = false
  selectedStudentDetails.value = null
}

const viewStudentProfile = (student) => {
  // Navigate to student profile or open in new tab
  window.open(`/student-profile/${student.id}`, '_blank')
}

// ==================== EXPORT ====================
const downloadInvoice = (student) => {
  let csv = `"Fees Invoice for ${student.name}"\n`
  csv += `"Student Name","${student.name}"\n`
  csv += `"Class","${student.grade} - ${student.section}"\n`
  csv += `"Roll No","${student.roll_no || 'N/A'}"\n\n`
  csv += `"Fee Type","Amount","Paid","Pending","Status"\n`

  const total = getGrandTotalFee(student)
  const paid = getTotalPaid(student)
  const pending = getPendingFee(student)
  const status = getStatusText(student)

  csv += `"Grand Total",${total},${paid},${pending},"${status}"\n`
  csv += `\n"Generated on","${new Date().toLocaleString()}"\n`

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Invoice_${student.name.replace(/\s/g, '_')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

const exportSummary = () => {
  let csv = `"Student Fee Summary Report"\n`
  csv += `"Total Students","${summary.value.total_students}"\n`
  csv += `"Fully Paid","${summary.value.fully_paid}"\n`
  csv += `"Partially Paid","${summary.value.partial_paid}"\n`
  csv += `"Pending","${summary.value.pending}"\n`
  csv += `"Total Collected","₹${summary.value.total_collected?.toLocaleString() || 0}"\n`
  csv += `"Total Pending Amount","₹${summary.value.total_pending_amount?.toLocaleString() || 0}"\n\n`
  csv += `"Student Name","Class","Section","Annual Fee","Paid","Pending","Status"\n`

  students.value.forEach(s => {
    csv += `"${s.name}",${s.grade},"${s.section}",${getAnnualFee(s)},${getTotalPaid(s)},${getPendingFee(s)},"${getStatusText(s)}"\n`
  })

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Fee_Summary_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ==================== LIFECYCLE ====================
onMounted(async () => {
  await loadAcademicYears()
  await loadGrades()
  await loadSections()

  await loadFeeStructures() // add this

  await loadStudents()

  // await loadSummary()
})
</script>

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


.btn-icon.view { color: #3b82f6; }
.btn-icon.view:hover { background: #eef2ff; transform: scale(1.1); }
.btn-icon.invoice { color: #0ea5e9; }
.btn-icon.invoice:hover { background: #eef2ff; transform: scale(1.1); }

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

.stat-card.success { border-left: 4px solid #22c55e; }
.stat-card.warning { border-left: 4px solid #f59e0b; }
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

.stat-card.success .stat-icon { background: #dcfce7; color: #22c55e; }
.stat-card.warning .stat-icon { background: #fef3c7; color: #f59e0b; }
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
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
  margin-bottom: 16px;
}

.grade-card {
  background: white;
  border-radius: 26px;
  padding: 10px 19px;
  text-align: center;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  min-width: 64px;
  transition: 0.2s;
}

.grade-card:hover {
  transform: translateY(-2px);
  border-color: #3b82f6;
  background: #eff6ff;
}

.grade-card.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
  box-shadow: 0 6px 13px rgba(59, 130, 246, 0.2);
}

.grade-number {
  font-size: 1.44rem;
  font-weight: 800;
  display: block;
}

.grade-label {
  font-size: 0.6rem;
  opacity: 0.8;
}

/* Section Cards */
.sections-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
  margin-bottom: 16px;
}

.section-card {
  background: white;
  border-radius: 48px;
  padding: 6px 18px;
  cursor: pointer;
  font-weight: 600;
  border: 1px solid #cbd5e1;
  transition: 0.2s;
}

.section-card:hover {
  background: #eef2ff;
  border-color: #3b82f6;
}

.section-card.active {
  background: #3b82f6;
  color: white;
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

.tab-percent {
  font-size: 0.65rem;
  opacity: 0.8;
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
  text-align: left;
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
  width: 27px;
  height: 27px;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  text-transform: uppercase;
}

.actions-cell {
  display: flex;
  gap: 6px;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 30px;
  font-size: 0.7rem;
  font-weight: 600;
}

.status-paid {
  background: #dcfce7;
  color: #15803d;
}

.status-partial {
  background: #fef3c7;
  color: #b45309;
}

.status-pending {
  background: #fee2e2;
  color: #b91c1c;
}

.empty-state,
.loading-state {
  text-align: center;
  padding: 38px;
  color: #64748b;
}

/* Student Details Modal */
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

.student-details-modal {
  width: 95%;
  max-width: 1000px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 26px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  background: #2563eb;
  color: white;
  border-radius: 26px 26px 0 0;
}

.modal-header h2 {
  font-size: 1.2rem;
  font-weight: 700;
}

.modal-header h2 i {
  margin-right: 10px;
}

.modal-close {
  width: 40px;
  height: 40px;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border-radius: 50%;
  font-size: 24px;
  cursor: pointer;
  transition: 0.2s;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.modal-body {
  padding: 24px;
}

/* Student Summary */
.student-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 25px;
}

.summary-card {
  background: #f8fafc;
  border-radius: 14px;
  padding: 20px;
  border: 1px solid #e2e8f0;
}

.summary-card h3 {
  margin-top: 0;
  margin-bottom: 18px;
  color: #1e293b;
  font-size: 0.96rem;
}

.summary-card h3 i {
  margin-right: 8px;
  color: #3b82f6;
}

.info-row1,
.fee-row1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-row1:last-child,
.fee-row1:last-child {
  border-bottom: none;
}

.info-row1 span,
.fee-row1 span {
  color: #64748b;
}

.info-row1 strong,
.fee-row1 strong {
  color: #111827;
}

.fee-row1.paid strong {
  color: #16a34a;
}

.fee-row1.pending strong {
  color: #dc2626;
}

/* Section Block */
.section-block {
  margin-top: 25px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 20px;
}

.section-block h3 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #1e293b;
}

.section-block h3 i {
  margin-right: 8px;
  color: #3b82f6;
}

/* Payment History */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-card {
  border-left: 4px solid #2563eb;
  background: #f8fafc;
  padding: 15px;
  border-radius: 10px;
}

.history-top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.history-mode {
  background: #dbeafe;
  color: #2563eb;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
}

.history-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
}

.history-row span {
  color: #64748b;
}

.no-history {
  text-align: center;
  color: #94a3b8;
  padding: 30px;
}

.no-history i {
  display: block;
  margin-bottom: 10px;
}

/* Popup Actions */
.popup-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn {
  background: #ef4444;
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: 0.2s;
}

.cancel-btn:hover {
  background: #dc2626;
}

.submit-btn {
  background: #2563eb;
  padding: 10px 24px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: 0.2s;
}

.submit-btn:hover {
  background: #1d4ed8;
}

.cancel-btn i,
.submit-btn i {
  margin-right: 8px;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-container { padding: 16px; }
  .cards-grid { grid-template-columns: 1fr 1fr; }
  .filters-bar { flex-direction: column; align-items: stretch; }
  .search-wrapper, .filter-select, .btn-clear { width: 100%; }
  .student-summary { grid-template-columns: 1fr; }
  .tabs-container { overflow-x: auto; flex-wrap: nowrap; }
  .tab-btn { white-space: nowrap; }
}

@media (max-width: 480px) {
  .cards-grid { grid-template-columns: 1fr; }
}
</style>
