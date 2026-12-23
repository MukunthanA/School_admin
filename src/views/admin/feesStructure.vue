  <template>
    <div class="admin-container">
      <!-- Header -->
      <div class="header">

          <div class="title-row">

            <div class="icon-wrapper">
              <i class="fas fa-money-bill-wave"></i>
            </div>

            <h1 class="title">
              Student Fees Management (Term 1, 2, 3)
            </h1>

            <span class="active-year-badge">
              <i class="fas fa-calendar-alt"></i>
              {{ activeAcademicYearName }}
            </span>

          </div>

          <div class="header-actions">
          </div>

        </div>

      <ClassSetupPrompt
        v-if="setupLoaded"
        mode="banner"
        :academic-year-name="activeAcademicYearName"
        :has-active-year="Boolean(activeAcademicYearName)"
        :has-sections="sectionsList.length > 0"
        :has-grades="gradesList.length > 0"
      />
      <!-- Summary Cards -->
      <div class="cards-grid">
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-users"></i></div>
          <div class="stat-info">
            <h3>Total Students</h3>
            <p class="stat-number">{{ students.length }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
          <div class="stat-info">
            <h3>Total Collected</h3>
            <p class="stat-number">₹{{ totalCollected.toLocaleString() }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-hourglass-half"></i></div>
          <div class="stat-info">
            <h3>Total Pending</h3>
            <p class="stat-number">₹{{ totalPending.toLocaleString() }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
          <div class="stat-info">
            <h3>Fully Paid Students</h3>
            <p class="stat-number">{{ fullyPaidCount }}</p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs-container">
        <button v-for="tab in tabs" :key="tab.key" class="tab-btn" :class="{ active: activeTab === tab.key }" @click="activeTab = tab.key; resetInfiniteScroll()">
          {{ tab.label }}
          <span class="tab-count">{{ tab.count }}</span>
          <span class="tab-percent">({{ tab.percent }}%)</span>
        </button>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="search-wrapper">
          <i class="fas fa-search search-icon"></i>
          <input v-model="searchName" type="text" placeholder="Search by student name..." class="search-input" @input="resetInfiniteScroll" />
        </div>
        <select v-model="filterGrade" class="filter-select" @change="resetInfiniteScroll">
          <option value="all">All Classes</option>
          <option
              v-for="grade in gradesList"
              :key="grade.id"
              :value="grade.grade_value"
            >
              {{ grade.grade_name }}
            </option>
        </select>
        <select v-model="filterSection" class="filter-select" @change="resetInfiniteScroll">
          <option value="all">All Sections</option>
          <option
    v-for="section in sectionsList"
    :key="section.id"
    :value="section.section_value"
  >
    {{ section.section_name }}
  </option>
        </select>
        <button @click="resetFilters" class="btn-clear"><i class="fas fa-eraser"></i> Reset</button>
      </div>

      <!-- Infinite Scroll Table -->
      <div class="table-container" ref="scrollContainer" @scroll="handleScroll">
        <div class="table-header">
          <h2><i class="fas fa-list-ul"></i> Student Fees Details (Term 1,2,3)</h2>
          <span class="table-count">{{ filteredStudents.length }} students (showing {{ visibleStudents.length }})</span>
        </div>
        <div class="responsive-table">
          <table class="modern-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class & Section</th>

                <th>Annual Total</th>
                <th>Paid</th>
                <th>Pending</th>
                <th>Status</th>
                <th>Invoice</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="student in visibleStudents"
                :key="student.id"
                @click="openStudentDetails(student)"
                class="clickable-row"
              >
                <td data-label="Student">
                  <div class="student-name-cell">

                    <div class="avatar-placeholder">
                      {{ student.name.charAt(0) }}
                    </div>

                    <div>

                      <div>
                        {{ student.name }}
                      </div>

                      <div class="student-badges">

                        <span
                          v-if="getTotalRTE(student) > 0"
                          class="badge-rte"
                        >
                          RTE
                        </span>

                        <span
                          v-if="getTotalDiscount(student) > 0"
                          class="badge-discount"
                        >
                          Discount
                        </span>

                      </div>

                    </div>

                  </div>
                </td>
                <td>
  Class {{ getGradeValue(student.grade) }}
  <span v-if="student.section">
    - {{ student.section }}
  </span>
</td>

                <td data-label="Annual Total">
  ₹{{ getAnnualFee(student).toLocaleString() }}
</td>
                <td data-label="Paid">₹{{ getTotalPaid(student).toLocaleString() }}</td>
                <td data-label="Pending">₹{{ getPendingFee(student).toLocaleString() }}</td>
                <td data-label="Status">
                  <span :class="['status-badge', getStatusClass(student)]">
                    {{ getStatusText(student) }}
                  </span>
                </td>
                <td>
                  <button @click="downloadInvoice(student)" class="btn-icon invoice" title="Download Invoice">
                    <i class="fas fa-download"></i>
                  </button>
                </td>
                <td class="actions-cell">
                  <button @click="deleteStudent(student.id)" class="btn-icon delete" title="Delete Student">
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="11" class="loading-state">Loading more students...</td>
              </tr>
              <tr v-if="!loading && visibleStudents.length === 0 && filteredStudents.length > 0">
                <td colspan="11" class="empty-state">No more students to load</td>
              </tr>
              <tr v-if="filteredStudents.length === 0">
                <td colspan="11" class="empty-state">No students found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

     <div
  v-if="showStudentDetails"
  class="modal-overlay"
  @click.self="closeStudentDetails"
>
  <div class="student-details-modal">

    <!-- Header -->
    <div class="modal-header">
      <h2>Student Fee Details</h2>

      <button
        class="modal-close"
        @click="closeStudentDetails"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <!-- Student Summary -->
      <div class="student-summary">

        <!-- Student Information -->
        <div class="summary-card">
          <h3>Student Information</h3>

          <div class="info-row1">
            <span><i class="bi bi-person" style="color:#2563eb"></i> Name</span>
            <strong>{{ selectedStudentDetails?.name }}</strong>
          </div>

          <div class="info-row1">
            <span><i class="bi bi-credit-card-2-front" style="color:#2563eb"></i>Roll No</span>
            <strong>{{ selectedStudentDetails?.roll_no }}</strong>
          </div>

          <div class="info-row1">
            <span><i class="bi bi-mortarboard" style="color:#2563eb"></i>Class</span>
            <strong>{{ selectedStudentDetails?.grade }}</strong>
          </div>

          <div class="info-row1">
            <span><i class="bi bi-diagram-3" style="color:#2563eb"></i>Section</span>
            <strong>{{ selectedStudentDetails?.section }}</strong>
          </div>


        </div>

        <!-- Fee Summary -->
        <div class="summary-card">
          <h3>Fee Summary</h3>

          <div class="fee-row1">
            <span><i class="bi bi-cash-stack" style="color:#2563eb"></i>
              Annual Fee

              <template v-if="isBookFeeIncluded(selectedStudentDetails)">
                (+ Book Fee)
              </template>
            </span>


<strong>
 ₹{{ getAnnualFee(selectedStudentDetails).toLocaleString() }}
</strong>
          </div>

          <div
            v-if="hasBookFee(selectedStudentDetails)"
            class="fee-row1"
          >
            <span><i class="bi bi-book" style="color:#2563eb"></i>Book Fee</span>

            <strong style="color:#2563eb">
              ₹{{ getBookFee(selectedStudentDetails).toLocaleString() }}
            </strong>
          </div>



<div
  v-if="getTotalRTE(selectedStudentDetails) > 0"
  class="fee-row1"
>
  <span><i class="bi bi-tag" style="color:#2563eb"></i>RTE Amount</span>
  <strong style="color:blue">
    ₹{{ getTotalRTE(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>

<div
  v-if="getTotalDiscount(selectedStudentDetails) > 0"
  class="fee-row1"
>
  <span><i class="bi bi-percent" style="color:#2563eb"></i>Discount</span>
  <strong style="color:brown">
    ₹{{ getTotalDiscount(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>

<div
  v-if="getTransportFee(selectedStudentDetails) > 0"
  class="fee-row1"
>
  <span><i class="bi bi-bus-front" style="color:#2563eb"></i>Transport Fee</span>

  <strong style="color:#2563eb">
    ₹{{ getTransportFee(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>
<div
  v-if="selectedStudentDetails?.discount_amount > 0"
  class="fee-row1"
>
  <span>
    <i class="bi bi-percent" style="color:#2563eb"></i>
    Student Discount
  </span>

  <strong style="color:green;text-align:end">
    ₹{{ Number(selectedStudentDetails.discount_amount).toLocaleString() }}
    <br> <span style="color:black;font-size: 12px;">By :</span>{{ selectedStudentDetails.discount_assigned_by }} -
    <span style="color:black;font-size: 12px;">Reason :</span>{{ selectedStudentDetails.discount_reason }}
  </strong>
</div>


<div class="fee-row1">
  <span><i class="bi bi-wallet2" style="color:#2563eb"></i>Total Fee</span>

  <strong>
    ₹{{ getGrandTotalFee(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>
<div class="fee-row1 paid">
  <span><i class="bi bi-check2-all" style="color:green"></i>Cash Paid</span>
  <strong style="color:green">
    ₹{{ getTotalPaid(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>
<div class="fee-row1 pending">
  <span><i class="bi bi-exclamation-circle-fill" style="color:red"></i>Total Pending</span>
  <strong>
    ₹{{ getPendingFee(selectedStudentDetails).toLocaleString() }}
  </strong>
</div>
        </div>

      </div>


      <!-- Payment History -->
      <div class="section-block history-section">
        <div class="history-section-header">
          <div class="history-title-group">
            <div class="history-heading-icon">
              <i class="bi bi-clock-history"></i>
            </div>
            <div>
              <h3>Payment History</h3>
              <p class="history-subtitle">
                {{ selectedStudentDetails?.paymentHistory?.length || 0 }}
                {{ (selectedStudentDetails?.paymentHistory?.length || 0) === 1 ? "transaction" : "transactions" }} recorded
              </p>
            </div>
          </div>

          <div
            v-if="selectedStudentDetails?.paymentHistory?.length"
            class="history-total-pill"
          >
            <span>Total Paid</span>
            <strong>₹{{ getTotalPaid(selectedStudentDetails).toLocaleString("en-IN") }}</strong>
          </div>
        </div>

        <div
          v-if="selectedStudentDetails?.paymentHistory?.length"
          class="history-list"
        >
          <div
            v-for="(payment, pIndex) in selectedStudentDetails.paymentHistory"
            :key="payment.id || pIndex"
            class="history-card"
          >
            <div class="history-top">
              <div class="history-meta-left">
                <div class="history-receipt-badge">
                  <i class="bi bi-receipt"></i>
                </div>
                <div>
                  <div class="history-term-row">
                    <span class="history-term-pill">
                      {{ payment.term_name || "Fee Payment" }}
                    </span>
                    <span class="history-receipt-id">{{ getPaymentReceiptLabel(payment, pIndex) }}</span>
                  </div>
                  <div class="history-date">
                    <i class="bi bi-calendar3"></i>
                    {{ formatPaymentDate(payment.payment_date || payment.date || payment.created_at) }}
                  </div>
                </div>
              </div>

              <div class="history-top-actions">
                <span :class="['history-mode', getPaymentMethodMeta(payment.payment_method).cls]">
                  <i :class="['bi', getPaymentMethodMeta(payment.payment_method).icon]"></i>
                  {{ payment.payment_method || "Cash" }}
                </span>
                <button
                  type="button"
                  class="history-print-btn"
                  title="Print Bill"
                  @click="printHistoryReceipt(payment, pIndex)"
                >
                  <i class="bi bi-printer"></i>
                </button>
              </div>
            </div>

            <div class="history-amount-box">
              <div>
                <span class="history-amount-label">Amount Paid</span>
                <strong class="history-amount-value">
                  ₹{{ getPaymentReceiptTotal(payment).toLocaleString("en-IN") }}
                </strong>
              </div>
              <div
                v-if="getPaymentReceiptTotal(payment) !== Number(payment.amount || 0)"
                class="history-term-sub"
              >
                Term: ₹{{ Number(payment.amount || 0).toLocaleString("en-IN") }}
              </div>
            </div>

            <div
              v-if="
                Number(payment.book_fee) > 0 ||
                Number(payment.van_fee) > 0 ||
                Number(payment.rte_fee) > 0 ||
                Number(payment.discount) > 0 ||
                (payment.additional_fees && payment.additional_fees.length)
              "
              class="history-chips"
            >
              <span
                v-if="Number(payment.book_fee) > 0"
                class="history-chip chip-book"
              >
                <i class="bi bi-book"></i>
                Book: ₹{{ Number(payment.book_fee).toLocaleString("en-IN") }}
              </span>

              <span
                v-if="Number(payment.van_fee) > 0"
                class="history-chip chip-van"
              >
                <i class="bi bi-bus-front"></i>
                Van: ₹{{ Number(payment.van_fee).toLocaleString("en-IN") }}
              </span>

              <span
                v-if="Number(payment.rte_fee) > 0"
                class="history-chip chip-rte"
              >
                <i class="bi bi-tag"></i>
                RTE: ₹{{ Number(payment.rte_fee).toLocaleString("en-IN") }}
              </span>

              <span
                v-if="Number(payment.discount) > 0"
                class="history-chip chip-discount"
              >
                <i class="bi bi-percent"></i>
                Discount: ₹{{ Number(payment.discount).toLocaleString("en-IN") }}
              </span>

              <span
                v-for="fee in payment.additional_fees || []"
                :key="fee.label"
                class="history-chip chip-extra"
              >
                <i class="bi bi-plus-circle"></i>
                {{ fee.label }}: ₹{{ Number(fee.amount || 0).toLocaleString("en-IN") }}
              </span>
            </div>

            <div
              v-if="payment.remarks"
              class="history-remarks"
            >
              <i class="bi bi-chat-left-text"></i>
              <span>{{ payment.remarks }}</span>
            </div>
          </div>
        </div>

        <div
          v-else
          class="no-history"
        >
          <div class="no-history-icon">
            <i class="bi bi-receipt-cutoff"></i>
          </div>
          <h4>No payment history found</h4>
          <p>Recorded fee transactions for this student will appear here.</p>
        </div>
      </div>

      <!-- Add New Payment -->
      <div class="section-block add-fees-section">
        <div class="add-fees-header">
          <div class="add-fees-title-group">
            <div class="add-fees-icon">
              <i class="bi bi-wallet2"></i>
            </div>
            <div>
              <h3 class="section-title">Add New Fees</h3>
              <p class="add-fees-subtitle">
                Enter fee amounts up to the student's remaining pending balance
              </p>
            </div>
          </div>

          <div class="add-fees-status-pills">
            <div
              :class="[
                'pending-balance-pill',
                currentPendingAmount <= 0 ? 'is-settled' : ''
              ]"
            >
              <span>Total Pending</span>
              <strong>₹{{ currentPendingAmount.toLocaleString("en-IN") }}</strong>
            </div>
            <div class="entering-balance-pill">
              <span>Entering Now</span>
              <strong>₹{{ enteredFeeTotal.toLocaleString("en-IN") }}</strong>
            </div>
          </div>
        </div>

        <div
          v-if="paymentLimitMessage"
          class="payment-limit-alert"
        >
          <i class="bi bi-exclamation-triangle-fill"></i>
          <span>{{ paymentLimitMessage }}</span>
        </div>

        <div
          v-if="currentPendingAmount <= 0"
          class="payment-settled-banner"
        >
          <i class="bi bi-check-circle-fill"></i>
          <span>All fees for this student are fully settled (₹0 pending).</span>
        </div>

        <div class="add-fees-grid">
          <!-- Left: Term, Date & Fee Breakdown -->
          <div class="add-fees-card">
            <div class="add-fees-top-fields">
              <div class="add-field-group">
                <label>Select Term</label>
                <div class="add-select-wrap">
                  <i class="bi bi-layers"></i>
                  <select
                    v-model="newPayment.term"
                    class="add-select-input"
                  >
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Term 3">Term 3</option>
                  </select>
                </div>
              </div>

              <div class="add-field-group">
                <label>Payment Date</label>
                <div class="add-select-wrap">
                  <i class="bi bi-calendar-event"></i>
                  <input
                    v-model="newPayment.date"
                    type="date"
                    class="add-select-input"
                  />
                </div>
              </div>
            </div>

            <div class="fee-inputs-list">
              <div class="fee-input-row">
                <div class="fee-input-label">
                  <span class="fee-dot dot-blue"></span>
                  <span>Term Fee</span>
                </div>
                <div class="currency-input-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="newPayment.termFee"
                    type="number"
                    min="0"
                    :max="currentPendingAmount"
                    :disabled="currentPendingAmount <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('termFee')"
                  />
                </div>
              </div>

              <div
                v-if="hasBookFee(selectedStudentDetails)"
                class="fee-input-row"
              >
                <div class="fee-input-label">
                  <span class="fee-dot dot-purple"></span>
                  <span>
                    Book Fee
                    <small class="book-fee-hint">
                      ({{ remainingBookFee > 0 ? `Pending: ₹${remainingBookFee.toLocaleString("en-IN")}` : "Paid" }})
                    </small>
                  </span>
                </div>
                <div class="currency-input-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="newPayment.bookFee"
                    type="number"
                    min="0"
                    :max="Math.min(currentPendingAmount, remainingBookFee)"
                    :disabled="currentPendingAmount <= 0 || remainingBookFee <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('bookFee')"
                  />
                </div>
              </div>

              <div
                v-if="getTransportFee(selectedStudentDetails) > 0"
                class="fee-input-row"
              >
                <div class="fee-input-label">
                  <span class="fee-dot dot-green"></span>
                  <span>Van Fee</span>
                </div>
                <div class="currency-input-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="newPayment.vanFee"
                    type="number"
                    min="0"
                    :max="currentPendingAmount"
                    :disabled="currentPendingAmount <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('vanFee')"
                  />
                </div>
              </div>

              <div class="fee-input-row">
                <div class="fee-input-label">
                  <span class="fee-dot dot-indigo"></span>
                  <span>RTE Fee</span>
                </div>
                <div class="currency-input-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="newPayment.rteFee"
                    type="number"
                    min="0"
                    :max="currentPendingAmount"
                    :disabled="currentPendingAmount <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('rteFee')"
                  />
                </div>
              </div>

              <div class="fee-input-row">
                <div class="fee-input-label">
                  <span class="fee-dot dot-amber"></span>
                  <span>Discount</span>
                </div>
                <div class="currency-input-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="newPayment.discount"
                    type="number"
                    min="0"
                    :max="currentPendingAmount"
                    :disabled="currentPendingAmount <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('discount')"
                  />
                </div>
              </div>

              <!-- Dynamic Fees -->
              <div
                v-for="(fee, index) in additionalFees"
                :key="index"
                class="extra-fee-row"
              >
                <input
                  v-model="fee.label"
                  type="text"
                  :disabled="currentPendingAmount <= 0"
                  placeholder="Fee Label (Books, Uniform, Exam...)"
                  class="fee-label"
                />

                <div class="currency-input-wrap extra-currency-wrap">
                  <span class="currency-prefix">₹</span>
                  <input
                    v-model="fee.amount"
                    type="number"
                    min="0"
                    :max="currentPendingAmount"
                    :disabled="currentPendingAmount <= 0"
                    placeholder="0"
                    class="amount-input"
                    @wheel.prevent
                    @input="enforcePendingLimit('additional', index)"
                  />
                </div>

                <button
                  type="button"
                  class="remove-fee-btn"
                  title="Remove fee row"
                  @click="removeFee(index)"
                >
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>
            </div>

            <button
              type="button"
              class="add-more-btn"
              :disabled="currentPendingAmount <= 0"
              @click="addMoreFee"
            >
              <i class="bi bi-plus-circle"></i>
              Add More Fee
            </button>
          </div>

          <!-- Right: Payment Method, Live Summary & Remarks -->
          <div class="add-fees-side">
            <div class="add-fees-card">
              <h4 class="side-card-title">
                Payment Method <span class="required">*</span>
              </h4>

              <div class="payment-options">
                <label
                  v-for="method in paymentMethodOptions"
                  :key="method.value"
                  :class="[
                    'payment-option',
                    newPayment.payment_method === method.value ? 'is-selected' : ''
                  ]"
                >
                  <input
                    v-model="newPayment.payment_method"
                    type="radio"
                    :value="method.value"
                  />
                  <i :class="['bi', method.icon]"></i>
                  <span>{{ method.value }}</span>
                </label>
              </div>

              <div class="live-payment-summary">
                <div class="summary-line">
                  <span>Pending Balance</span>
                  <strong>₹{{ currentPendingAmount.toLocaleString("en-IN") }}</strong>
                </div>
                <div class="summary-line">
                  <span>Current Entry</span>
                  <strong class="text-primary">₹{{ enteredFeeTotal.toLocaleString("en-IN") }}</strong>
                </div>
                <div class="summary-line summary-line-total">
                  <span>Remaining After Pay</span>
                  <strong :class="remainingAfterPayment === 0 ? 'text-success' : 'text-danger'">
                    ₹{{ remainingAfterPayment.toLocaleString("en-IN") }}
                  </strong>
                </div>
              </div>

              <div class="remarks-section">
                <label>Remarks <span class="optional-tag">(Optional)</span></label>
                <textarea
                  v-model="newPayment.remarks"
                  rows="3"
                  placeholder="Enter receipt note or payment reference..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        <!-- Buttons -->
        <div class="popup-actions">
          <button
            type="button"
            class="cancel-btn"
            @click="closeStudentDetails"
          >
            <i class="bi bi-x-circle"></i>
            Cancel
          </button>

          <button
            type="button"
            class="submit-btn"
            :disabled="isSubmittingPayment || currentPendingAmount <= 0 || enteredFeeTotal <= 0 || isExceedingPending"
            @click="submitStudentPayment"
          >
            <i :class="['bi', isSubmittingPayment ? 'bi-hourglass-split' : 'bi-check2-circle']"></i>
            {{ isSubmittingPayment ? "Recording..." : "Submit Payment" }}
          </button>
        </div>
      </div>

    </div>
  </div>
</div>

      <!-- Payment Success Modal -->
      <div
        v-if="showPaymentSuccess"
        class="modal-overlay pay-success-overlay"
        @click.self="closePaymentSuccess"
      >
        <div class="pay-success-card">
          <div class="pay-success-top">
            <div class="pay-check-ring-wrap">
              <div class="pay-check-ripple"></div>
              <div class="pay-check-circle">
                <svg class="pay-check-svg" viewBox="0 0 52 52" aria-hidden="true">
                  <circle class="pay-check-track" cx="26" cy="26" r="23" />
                  <path class="pay-check-tick" d="M15.5 27.2 L22.8 34.2 L36.8 18.8" />
                </svg>
              </div>
            </div>

            <div class="pay-success-amount">
              ₹{{ Number(paymentSuccessData.amount || 0).toLocaleString("en-IN") }}
            </div>
            <h3 class="pay-success-title">Payment Successful</h3>
            <p class="pay-success-student">
              {{ paymentSuccessData.studentName }}
              <span v-if="paymentSuccessData.grade">
                • Class {{ getGradeValue(paymentSuccessData.grade) }}{{ paymentSuccessData.section ? `-${paymentSuccessData.section}` : "" }}
              </span>
            </p>
          </div>

          <div class="pay-success-receipt">
            <div v-if="paymentSuccessData.receiptNo" class="receipt-row">
              <span>Receipt No</span>
              <strong>{{ paymentSuccessData.receiptNo }}</strong>
            </div>
            <div v-if="paymentSuccessData.rollNo" class="receipt-row">
              <span>Roll No</span>
              <strong>{{ paymentSuccessData.rollNo }}</strong>
            </div>
            <div class="receipt-row">
              <span>Term</span>
              <strong>{{ paymentSuccessData.term }}</strong>
            </div>
            <div class="receipt-row">
              <span>Payment Method</span>
              <span class="receipt-method-badge">
                <i :class="['bi', getPaymentMethodMeta(paymentSuccessData.paymentMethod).icon]"></i>
                {{ paymentSuccessData.paymentMethod }}
              </span>
            </div>
            <div class="receipt-row">
              <span>Date</span>
              <strong>{{ paymentSuccessData.date }}</strong>
            </div>

            <div class="receipt-breakdown">
              <div class="receipt-breakdown-title">Entered Fee Details</div>
              <div v-if="Number(paymentSuccessData.termFee) > 0" class="receipt-row">
                <span>Term Fee</span>
                <strong>₹{{ Number(paymentSuccessData.termFee).toLocaleString("en-IN") }}</strong>
              </div>
              <div v-if="Number(paymentSuccessData.bookFee) > 0" class="receipt-row">
                <span>Book Fee</span>
                <strong>₹{{ Number(paymentSuccessData.bookFee).toLocaleString("en-IN") }}</strong>
              </div>
              <div v-if="Number(paymentSuccessData.vanFee) > 0" class="receipt-row">
                <span>Van Fee</span>
                <strong>₹{{ Number(paymentSuccessData.vanFee).toLocaleString("en-IN") }}</strong>
              </div>
              <div v-if="Number(paymentSuccessData.rteFee) > 0" class="receipt-row">
                <span>RTE Fee</span>
                <strong>₹{{ Number(paymentSuccessData.rteFee).toLocaleString("en-IN") }}</strong>
              </div>
              <div v-if="Number(paymentSuccessData.discount) > 0" class="receipt-row">
                <span>Discount</span>
                <strong>₹{{ Number(paymentSuccessData.discount).toLocaleString("en-IN") }}</strong>
              </div>
              <div
                v-for="(extra, idx) in paymentSuccessData.additionalFees || []"
                :key="idx"
                class="receipt-row"
              >
                <span>{{ extra.label || "Additional Fee" }}</span>
                <strong>₹{{ Number(extra.amount || 0).toLocaleString("en-IN") }}</strong>
              </div>
            </div>

            <div v-if="paymentSuccessData.remarks" class="receipt-row">
              <span>Remarks</span>
              <strong>{{ paymentSuccessData.remarks }}</strong>
            </div>

            <div class="receipt-row receipt-row-highlight">
              <span>Total Entered</span>
              <strong>₹{{ Number(paymentSuccessData.amount || 0).toLocaleString("en-IN") }}</strong>
            </div>
            <div class="receipt-row">
              <span>Remaining Pending</span>
              <strong :class="paymentSuccessData.remainingPending === 0 ? 'text-paid' : ''">
                ₹{{ Number(paymentSuccessData.remainingPending || 0).toLocaleString("en-IN") }}
              </strong>
            </div>
          </div>

          <div class="pay-success-actions">
            <button
              type="button"
              class="pay-print-bill-btn"
              @click="printPaymentBill(paymentSuccessData)"
            >
              <i class="bi bi-printer"></i>
              Print Bill
            </button>
            <button
              type="button"
              class="pay-success-done-btn"
              @click="closePaymentSuccess"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      <!-- Bulk Payment Modal -->
      <div v-if="showBulkModal" class="modal-overlay" @click.self="closeBulkModal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Bulk Payment – Select Term</h2>
            <button class="modal-close" @click="closeBulkModal">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group"><label>Select Class</label><select v-model="bulkGrade"><option value="all">All Classes</option><option v-for="g in gradesList" :key="g.id" :value="g.value">Class {{ g.value }}</option></select></div>
            <div class="form-group"><label>Select Term</label><select v-model="bulkTerm"><option v-for="t in termsList" :key="t">{{ t }}</option></select></div>
            <div class="form-group"><label>Payment Amount per Student (₹)</label><input type="number" v-model="bulkAmount" @wheel.prevent /></div>
          </div>
          <div class="modal-footer">
            <button @click="closeBulkModal" class="btn-cancel">Cancel</button>
            <button @click="applyBulkTermPayment" class="btn-primary">Apply Payment</button>
          </div>
        </div>
      </div>
    </div>





  </template>

  <script setup>
  import { ref, computed, onMounted, } from 'vue'
  import axios from "axios";
  import BASE_API from '@/config/api'
  import ClassSetupPrompt from '@/components/ClassSetupPrompt.vue'
  const setupLoaded = ref(false)
  const API = `${BASE_API}/fees`
  // ==================== GRADES & SECTIONS ====================
  const gradesList = ref([])
  const sectionsList = ref([])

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

  const loadSections = async () => {

    try {

      const res = await axios.get(
  `${BASE_API}/sections/list.php`
)

      sectionsList.value = res.data

    } catch (err) {

      console.error(err)
    }
  }
  const termsList = ['Term 1', 'Term 2', 'Term 3']



  // ==================== DEFAULT STUDENTS ====================


  const students = ref([])
const feeStructures = ref([])
  const showStudentDetails = ref(false)
const selectedStudentDetails = ref(null)

const openStudentDetails = async (student) => {

  try {

    const feeStructure =
      feeStructures.value.find(
        fee =>
          String(fee.grade_value) === String(student.grade) &&
          (!student.academic_year || String(fee.academic_year_id) === String(student.academic_year))
      ) ||
      feeStructures.value.find(
        fee =>
          String(fee.grade_value) ===
          String(student.grade)
      )

    const res = await axios.get(
  `${BASE_API}/fees/get_student_fees.php?student_id=${student.id}`
)

    selectedStudentDetails.value = {
  ...student,

  feeStructure: feeStructure || {},

  annual_fee: Number(res.data.annual_fee || 0),
  transport_fee: Number(res.data.transport_fee || 0),
  book_fee: Number(res.data.book_fee || 0),
  include_book_fee: Number(
    res.data.include_book_fee ??
    student.include_book_fee ??
    feeStructure?.include_book_fee ??
    0
  ),

  total_fee: Number(res.data.total_fee || 0),
  discount_amount: Number(res.data.student_discount || 0),

  paymentHistory: (res.data.paymentHistory || []).map(payment => ({
    ...payment,
    date: payment.payment_date || payment.date || payment.created_at || "",
    additional_fees:
      typeof payment.additional_fees === "string"
        ? JSON.parse(payment.additional_fees || "[]")
        : (payment.additional_fees || [])
  }))
}

    showStudentDetails.value = true

  } catch (err) {

    console.error(err)
  }
}

const formatPaymentDate = (rawDate) => {
  if (!rawDate) return "Date unavailable"

  const parsed = new Date(String(rawDate).replace(" ", "T"))
  if (Number.isNaN(parsed.getTime())) return String(rawDate)

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })
}

const getPaymentMethodMeta = (method) => {
  const normalized = String(method || "Cash").trim().toLowerCase()

  if (normalized.includes("upi") || normalized.includes("gpay") || normalized.includes("phonepe")) {
    return { icon: "bi-qr-code-scan", cls: "mode-upi" }
  }
  if (normalized.includes("card")) {
    return { icon: "bi-credit-card-2-front", cls: "mode-card" }
  }
  if (normalized.includes("bank") || normalized.includes("neft") || normalized.includes("online") || normalized.includes("cheque")) {
    return { icon: "bi-bank", cls: "mode-bank" }
  }
  return { icon: "bi-cash-coin", cls: "mode-cash" }
}

const getPaymentReceiptTotal = (payment) => {
  if (!payment) return 0

  const additionalTotal = (payment.additional_fees || []).reduce(
    (sum, fee) => sum + Number(fee.amount || 0),
    0
  )

  return (
    Number(payment.amount || 0) +
    Number(payment.book_fee || 0) +
    Number(payment.van_fee || 0) +
    additionalTotal
  )
}

const loadFeeStructures = async () => {
  try {

    const res = await axios.get(
  `${BASE_API}/fees/get_fee_structure.php`
)

    feeStructures.value = res.data.data || []

    console.log(
      "Loaded Fee Structures",
      feeStructures.value
    )

  } catch (err) {
    console.error(err)
  }
}

const closeStudentDetails = () => {
  showStudentDetails.value = false
  selectedStudentDetails.value = null
  paymentLimitMessage.value = ""
  additionalFees.value = []
  newPayment.value = {
    term: "Term 1",
    termFee: "",
    bookFee: "",
    vanFee: "",
    rteFee: "",
    discount: "",
    date: new Date().toISOString().split("T")[0],
    payment_method: "Cash",
    remarks: ""
  }
}

  // ==================== TERM FEE HELPERS ====================
const getTermAmount = (student, term) => {

  if (!student) return 0

  const fee =
    student.feeStructure || student

  switch (term) {

    case "Term 1":
      return Number(fee.term1_fee || 0)

    case "Term 2":
      return Number(fee.term2_fee || 0)

    case "Term 3":
      return Number(fee.term3_fee || 0)

    default:
      return 0
  }
}
  const getTermPaid = (student, term) => student.termPayments?.[term] || 0
  const getTermPending = (student, term) => Math.max(0, getTermAmount(student, term) - getTermPaid(student, term))
const getAnnualFee = (student) => {

  if (!student) return 0

  if (student.annual_fee) {
    return Number(student.annual_fee)
  }

  return (
    getTermAmount(student, "Term 1") +
    getTermAmount(student, "Term 2") +
    getTermAmount(student, "Term 3")
  )
}
const getGrandTotalFee = (student) => {
  if (!student) return 0;

  const annualFee = getAnnualFee(student);
  const bookFee = getBookFee(student);
  const transportFee = getTransportFee(student);
  const additionalFees = getAdditionalFeesTotal(student);

  const rteAmount = getTotalRTE(student);
  const paymentDiscount = getTotalDiscount(student);
  const studentDiscount = Number(student.discount_amount || 0);

  return (
    annualFee +
    bookFee +
    transportFee +
    additionalFees -
    rteAmount -
    paymentDiscount -
    studentDiscount
  );
};
const isBookFeeIncluded = (student) => {
  if (!student) return false

  const flag =
    student.include_book_fee ??
    student.feeStructure?.include_book_fee ??
    0

  return Number(flag) === 1
}

const getBookFee = (student) => {

  if (!student || isBookFeeIncluded(student)) return 0

  if (student.book_fee) {
    return Number(student.book_fee)
  }

  const fee =
    student.feeStructure || student

  return Number(fee.book_fee || 0)
}

const getAdditionalFeesTotal = (student) => {

  if (!student) return 0

  return (
    student.paymentHistory?.reduce((sum, payment) => {

      const fees = Array.isArray(payment.additional_fees)
        ? payment.additional_fees
        : []

      return (
        sum +
        fees.reduce((s, fee) => {
          return s + Number(fee.amount || 0)
        }, 0)
      )

    }, 0) || 0
  )
}
const getTransportFee = (student) => {

  if (!student) return 0

  // Edited transport fee exists
  if (
    student.transport_fee &&
    Number(student.transport_fee) > 0
  ) {
    return Number(student.transport_fee)
  }

  // Same bus morning + evening
  if (
    Number(student.different_transport) === 0 &&
    student.stage_name
  ) {

    const stage = stages.value.find(
      s =>
        s.stage_name === student.stage_name
    )

    return Number(stage?.fee || 0)
  }

  // Different transport
  let total = 0

  if (student.morning_stage) {

    const morning = stages.value.find(
      s =>
        s.stage_name === student.morning_stage
    )

    total += Number(morning?.fee || 0) / 2
  }

  if (student.evening_stage) {

    const evening = stages.value.find(
      s =>
        s.stage_name === student.evening_stage
    )

    total += Number(evening?.fee || 0) / 2
  }

  return total
}

const hasBookFee = (student) => {
  if (!student || isBookFeeIncluded(student)) return false

  return getBookFee(student) > 0
}
  const getTotalPaid = (student) => {
  if (!student) return 0

  return (
    student.paymentHistory?.reduce((sum, payment) => {

      const additionalTotal = (payment.additional_fees || []).reduce(
        (s, fee) => s + Number(fee.amount || 0),
        0
      )

      return (
        sum +
        Number(payment.amount || 0) +
        Number(payment.book_fee || 0) +
        Number(payment.van_fee || 0) +
        additionalTotal
      )

    }, 0) || 0
  )
}

const getTotalRTE = (student) => {

  if (!student) return 0

  return (
    student.paymentHistory?.reduce(
      (sum, payment) =>
        sum + Number(payment.rte_fee || 0),
      0
    ) || 0
  )
}

const getTotalDiscount = (student) => {

  if (!student) return 0

  return (
    student.paymentHistory?.reduce(
      (sum, payment) =>
        sum + Number(payment.discount || 0),
      0
    ) || 0
  )
}
const getPendingFee = (student) => {

  const effectivePaid =
      getTotalPaid(student)
    + getTotalRTE(student)
    + getTotalDiscount(student)

  return Math.max(
    0,
    getGrandTotalFee(student) - effectivePaid
  )
}

  const getTermStatus = (student, term) => {
    const pending = getTermPending(student, term)
    if (pending === 0) return 'paid'
    if (getTermPaid(student, term) > 0) return 'partial'
    return 'pending'
  }
  const getTermStatusText = (student, term) => {
    const s = getTermStatus(student, term)
    return s === 'paid' ? 'Paid' : s === 'partial' ? 'Partial' : 'Pending'
  }

  const getStudentStatus = (student) => {
  if (!student) return 'pending'

  const totalFee = getGrandTotalFee(student)
  const paid = getTotalPaid(student)
  const pending = getPendingFee(student)

  // No fee assigned
  if (totalFee <= 0) {
    return 'pending'
  }

  // Fully paid only when an actual fee exists
  // and some amount has actually been paid
  if (pending <= 0 && paid > 0) {
    return 'paid'
  }

  // Partially paid
  if (paid > 0 && pending > 0) {
    return 'partial'
  }

  // Fee exists but nothing has been paid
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

  // ==================== SUMMARY STATS ====================
  const totalCollected = computed(() => students.value.reduce((sum, s) => sum + getTotalPaid(s), 0))
  const totalPending = computed(() => students.value.reduce((sum, s) => sum + getPendingFee(s), 0))
  const fullyPaidCount = computed(() => students.value.filter(s => getStudentStatus(s) === 'paid').length)

  // ==================== TABS & FILTERS ====================
  const activeTab = ref('all')
  const searchName = ref('')
  const filterGrade = ref('all')
  const filterSection = ref('all')
const academicYears = ref([])
const filterAcademicYear = ref('')
const activeAcademicYearName = ref('')
  const filteredByTab = computed(() => {
    if (activeTab.value === 'all') return students.value
    if (activeTab.value === 'paid') return students.value.filter(s => getStudentStatus(s) === 'paid')
    return students.value.filter(s => getStudentStatus(s) !== 'paid')
  })
const loadAcademicYears = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    academicYears.value = res.data.data || []

    const activeYear = academicYears.value.find(
      y => Number(y.is_active) === 1
    )

    if (activeYear) {
      filterAcademicYear.value = String(activeYear.id)
      activeAcademicYearName.value = activeYear.academic_year
    } else {
      filterAcademicYear.value = ''
      activeAcademicYearName.value = ''
    }
  } catch (err) {
    console.error('Error loading academic years:', err)
    academicYears.value = []
    filterAcademicYear.value = ''
    activeAcademicYearName.value = ''
  }
}
  const tabs = computed(() => {
    const all = students.value.length
    const paid = students.value.filter(s => getStudentStatus(s) === 'paid').length
    const unpaid = all - paid
    return [
      { key: 'all', label: 'All Students', count: all, percent: 100 },
      { key: 'paid', label: 'Fully Paid', count: paid, percent: all ? Math.round((paid / all) * 100) : 0 },
      { key: 'unpaid', label: 'Partial / Pending', count: unpaid, percent: all ? Math.round((unpaid / all) * 100) : 0 }
    ]
  })

  // ==================== INFINITE SCROLL ====================
  const ITEMS_PER_LOAD = 20
  const visibleCount = ref(ITEMS_PER_LOAD)
  const loading = ref(false)
  const scrollContainer = ref(null)
  const visibleStudents = computed(() => filteredStudents.value.slice(0, visibleCount.value))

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
    if (container.scrollHeight - container.scrollTop <= container.clientHeight + 100) loadMore()
  }
  function resetInfiniteScroll() {
    visibleCount.value = ITEMS_PER_LOAD
    if (scrollContainer.value) scrollContainer.value.scrollTop = 0
  }
  function resetFilters() {

    searchName.value = ''

    filterGrade.value = 'all'

    filterSection.value = 'all'

    resetInfiniteScroll()
  }

  // ==================== EDIT TERM AMOUNTS ====================




  // ==================== BULK PAYMENT ====================
  const showBulkModal = ref(false)
  const bulkGrade = ref('all')
  const bulkTerm = ref('Term 1')
  const bulkAmount = ref(0)

  const closeBulkModal = () => { showBulkModal.value = false }
  const applyBulkTermPayment = async () => {

    try {

      const res = await axios.post(
  `${API}/bulk_payment.php`,
  {
    grade_id: bulkGrade.value,
    term: bulkTerm.value,
    amount: bulkAmount.value
  }
)

      if (res.data.success) {

        alert("Bulk Payment Success");

        closeBulkModal();

        await loadStudents();
      } else {
        alert(res.data?.message || "Bulk payment failed");
      }

    } catch (err) {
      console.error(err);
      alert("Bulk payment failed");
    }
  };

  // ==================== DELETE STUDENT ====================
  const deleteStudent = async (id) => {

    if (!confirm("Delete Fee Records?"))
      return;

    try {

      const res = await axios.post(
  `${API}/delete.php`,
  {
    student_id: id
  }
)

      if (res.data.success) {

        alert("Deleted");

        await loadStudents();
      } else {
        alert(res.data?.message || "Delete failed");
      }

    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  // ==================== INVOICE ====================
  const downloadInvoice = (student) => {
    let csv = `"Fees Invoice for ${student.name}"\n`
    csv += `"Student Name","${student.name}"\n"Class","${student.grade} - ${student.section}"\n"Roll No","${student.rollNo || 'N/A'}"\n\n`
    csv += `"Term","Fee Amount","Paid","Pending","Status"\n`
    for (let term of termsList) {
      const fee = getTermAmount(student, term)
      const paid = getTermPaid(student, term)
      const pending = getTermPending(student, term)
      const status = getTermStatusText(student, term)
      csv += `"${term}",${fee},${paid},${pending},"${status}"\n`
    }

    const totalPaid = getTotalPaid(student)
    const totalPending = getPendingFee(student)
const annual = getGrandTotalFee(student)

csv += `\n"Annual Total",${annual},${totalPaid},${totalPending},"${getStatusText(student)}"\n`
    csv += `"Generated on","${new Date().toLocaleString()}"\n`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Invoice_${student.name.replace(/\s/g, '_')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const loadStudents = async () => {

  try {
    console.log("Students Data", students.value)

    const res = await axios.get(`${API}/list.php`, {
  params: {
    academic_year_id: filterAcademicYear.value
  }
})

    if (res.data.success) {

students.value = res.data.data.map(student => {

  const discountData = (() => {
    try {
      return student.fee_discount
        ? JSON.parse(student.fee_discount)
        : {}
    } catch {
      return {}
    }
  })()

  const feeStructure =
    feeStructures.value.find(
      fee =>
        String(fee.grade_value) === String(student.grade) &&
        (!student.academic_year || String(fee.academic_year_id) === String(student.academic_year))
    ) ||
    feeStructures.value.find(
      fee =>
        String(fee.grade_value) ===
        String(student.grade)
    )

  return {
    ...student,

    discount_amount: Number(discountData.amount || 0),

    discount_assigned_by:
      discountData.assigned_by || "",

    discount_reason:
      discountData.reason || "",

    feeStructure: feeStructure || {}
  }
})
    }

  } catch (err) {

    console.error(err)
  }
}
  const filteredStudents = computed(() => {


    let result = filteredByTab.value

    if (filterGrade.value !== 'all') {
      result = result.filter(
        s =>
          String(s.grade) ===
          String(filterGrade.value)
      )
    }

    if (filterSection.value !== 'all') {
      result = result.filter(
        s => s.section === filterSection.value
      )
    }

    if (
    filterAcademicYear.value &&
    filterAcademicYear.value !== 'all'
  ) {
      result = result.filter(
        s =>
          s.academic_year ===
          filterAcademicYear.value
      )
    }

    if (searchName.value.trim()) {

      const q =
        searchName.value.toLowerCase()

      result = result.filter(
        s =>
          s.name
            .toLowerCase()
            .includes(q)
      )
    }

    return result

  })




const schoolInfo = ref({
  name: "School Management Portal",
  address: "",
  phone: ""
})

const loadSchoolInfo = async () => {
  try {
    const res = await axios.get(`${BASE_API}/settings/get.php`)
    const s = res.data?.settings || {}
    schoolInfo.value = {
      name: s.school_name || "School Management Portal",
      address: s.address || "",
      phone: s.phone || ""
    }
  } catch (err) {
    console.error("Failed to load school settings:", err)
  }
}

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const printPaymentBill = (bill) => {
  if (!bill) return
  const win = window.open("", "_blank", "width=820,height=720")
  if (!win) {
    alert("Please allow pop-ups to print the fee bill.")
    return
  }

  const rows = []
  if (Number(bill.termFee) > 0) {
    rows.push({ label: `Term Fee (${bill.term || "Term"})`, amount: Number(bill.termFee) })
  }
  if (Number(bill.bookFee) > 0) {
    rows.push({ label: "Book Fee", amount: Number(bill.bookFee) })
  }
  if (Number(bill.vanFee) > 0) {
    rows.push({ label: "Van / Transport Fee", amount: Number(bill.vanFee) })
  }
  if (Number(bill.rteFee) > 0) {
    rows.push({ label: "RTE Fee", amount: Number(bill.rteFee) })
  }
  if (Number(bill.discount) > 0) {
    rows.push({ label: "Discount", amount: Number(bill.discount) })
  }
  ;(bill.additionalFees || []).forEach((fee) => {
    const amt = Number(fee?.amount || 0)
    if (amt > 0) {
      rows.push({ label: fee.label || "Additional Fee", amount: amt })
    }
  })

  const classDisplay = bill.grade
    ? `Class ${getGradeValue(bill.grade)}${bill.section ? ` - ${bill.section}` : ""}`
    : "-"

  const itemRowsHtml = rows
    .map(
      (r, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.label)}</td>
          <td class="amt">₹${r.amount.toLocaleString("en-IN")}</td>
        </tr>
      `
    )
    .join("")

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Fee Receipt ${escapeHtml(bill.receiptNo || "")}</title>
      <style>
        * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
        body { margin: 24px; color: #0f172a; background: #fff; }
        .bill-box { max-width: 720px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 24px; }
        .school-head { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 12px; margin-bottom: 16px; }
        .school-head h1 { margin: 0; font-size: 22px; color: #1e3a8a; }
        .school-head p { margin: 4px 0 0; font-size: 12px; color: #475569; }
        .bill-title { display: inline-block; margin-top: 8px; padding: 4px 14px; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-weight: 700; font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; }
        .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; font-size: 13px; margin-bottom: 18px; background: #f8fafc; padding: 12px 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .meta-grid div span { color: #64748b; }
        .meta-grid div strong { color: #0f172a; margin-left: 4px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13.5px; }
        th { background: #f1f5f9; color: #334155; text-align: left; padding: 10px 12px; border-bottom: 1.5px solid #cbd5e1; }
        td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
        th.amt, td.amt { text-align: right; }
        .totals-box { margin-left: auto; width: 290px; font-size: 13.5px; }
        .total-line { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #cbd5e1; }
        .total-line.grand { font-size: 16px; font-weight: 800; color: #1e3a8a; border-bottom: 2px solid #1e40af; padding: 8px 0; }
        .remarks-line { margin-top: 12px; font-size: 12.5px; color: #475569; }
        .footer-sign { display: flex; justify-content: space-between; margin-top: 40px; font-size: 12px; color: #64748b; }
        .sign-line { border-top: 1px solid #94a3b8; width: 170px; text-align: center; padding-top: 6px; }
        @media print { body { margin: 0; } .bill-box { border: none; } }
      </style>
    </head>
    <body>
      <div class="bill-box">
        <div class="school-head">
          <h1>${escapeHtml(schoolInfo.value.name)}</h1>
          ${schoolInfo.value.address ? `<p>${escapeHtml(schoolInfo.value.address)}</p>` : ""}
          ${schoolInfo.value.phone ? `<p>Phone: ${escapeHtml(schoolInfo.value.phone)}</p>` : ""}
          <div class="bill-title">Fee Payment Receipt</div>
        </div>

        <div class="meta-grid">
          <div><span>Student Name:</span><strong>${escapeHtml(bill.studentName)}</strong></div>
          <div><span>Receipt No:</span><strong>${escapeHtml(bill.receiptNo || "-")}</strong></div>
          <div><span>Class / Section:</span><strong>${escapeHtml(classDisplay)}</strong></div>
          <div><span>Payment Date:</span><strong>${escapeHtml(bill.date)}</strong></div>
          <div><span>Roll No:</span><strong>${escapeHtml(bill.rollNo || "-")}</strong></div>
          <div><span>Payment Mode:</span><strong>${escapeHtml(bill.paymentMethod || "Cash")}</strong></div>
          <div><span>Term:</span><strong>${escapeHtml(bill.term || "-")}</strong></div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 50px;">#</th>
              <th>Fee Particulars</th>
              <th class="amt" style="width: 150px;">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml || '<tr><td colspan="3" style="text-align:center;">No itemized rows</td></tr>'}
          </tbody>
        </table>

        <div class="totals-box">
          <div class="total-line grand">
            <span>Total Paid / Entered</span>
            <span>₹${Number(bill.amount || 0).toLocaleString("en-IN")}</span>
          </div>
          ${
            bill.remainingPending !== null && bill.remainingPending !== undefined
              ? `<div class="total-line"><span>Remaining Pending</span><strong>₹${Number(bill.remainingPending).toLocaleString("en-IN")}</strong></div>`
              : ""
          }
        </div>

        ${bill.remarks ? `<div class="remarks-line"><strong>Remarks:</strong> ${escapeHtml(bill.remarks)}</div>` : ""}

        <div class="footer-sign">
          <div>Printed on ${escapeHtml(new Date().toLocaleDateString("en-IN"))}</div>
          <div class="sign-line">Authorized Signature</div>
        </div>
      </div>
      <script>
        window.onload = function () { window.print(); };
      <\/script>
    </body>
    </html>
  `

  win.document.open()
  win.document.write(html)
  win.document.close()
}

const getPaymentReceiptLabel = (payment, index = null) => {
  if (payment?.receipt_no) return String(payment.receipt_no)
  if (typeof index === "number" && selectedStudentDetails.value?.paymentHistory?.length) {
    return `#${selectedStudentDetails.value.paymentHistory.length - index}`
  }
  return ""
}

const printHistoryReceipt = (payment, index = null) => {
  if (!payment || !selectedStudentDetails.value) return
  const s = selectedStudentDetails.value
  const additional = Array.isArray(payment.additional_fees) ? payment.additional_fees : []
  const total =
    Number(payment.amount || 0) +
    Number(payment.book_fee || 0) +
    Number(payment.van_fee || 0) +
    Number(payment.rte_fee || 0) +
    Number(payment.discount || 0) +
    additional.reduce((sum, f) => sum + Number(f.amount || 0), 0)

  printPaymentBill({
    receiptNo: getPaymentReceiptLabel(payment, index),
    amount: total,
    studentName: s.name || "",
    rollNo: s.roll_no || "",
    grade: s.grade || "",
    section: s.section || "",
    term: payment.term_name || "Fee Payment",
    paymentMethod: payment.payment_method || "Cash",
    date: formatPaymentDate(payment.payment_date || payment.date || payment.created_at),
    remarks: payment.remarks || "",
    termFee: Number(payment.amount || 0),
    bookFee: Number(payment.book_fee || 0),
    vanFee: Number(payment.van_fee || 0),
    rteFee: Number(payment.rte_fee || 0),
    discount: Number(payment.discount || 0),
    additionalFees: additional,
    remainingPending: getPendingFee(s)
  })
}

const isSubmittingPayment = ref(false)
const showPaymentSuccess = ref(false)
const paymentSuccessData = ref({
  receiptNo: "",
  amount: 0,
  studentName: "",
  rollNo: "",
  grade: "",
  section: "",
  term: "",
  paymentMethod: "Cash",
  date: "",
  remarks: "",
  termFee: 0,
  bookFee: 0,
  vanFee: 0,
  rteFee: 0,
  discount: 0,
  additionalFees: [],
  remainingPending: 0
})

const closePaymentSuccess = () => {
  showPaymentSuccess.value = false
}

const submitStudentPayment = async () => {
  if (isSubmittingPayment.value) return

  if (!selectedStudentDetails.value) {
    paymentLimitMessage.value = "Student not selected."
    return;
  }

  const termFee = Number(newPayment.value.termFee || 0);
  const bookFee = hasBookFee(selectedStudentDetails.value)
    ? Number(newPayment.value.bookFee || 0)
    : 0;
  const vanFee = getTransportFee(selectedStudentDetails.value) > 0
    ? Number(newPayment.value.vanFee || 0)
    : 0;
  const rteFee = Number(newPayment.value.rteFee || 0);
  const discount = Number(newPayment.value.discount || 0);

  if (bookFee > remainingBookFee.value) {
    paymentLimitMessage.value =
      remainingBookFee.value <= 0
        ? "Book Fee is already fully paid."
        : `Book Fee cannot exceed remaining Book Fee (₹${remainingBookFee.value.toLocaleString("en-IN")}).`;
    return;
  }

  const normalizedAdditionalFees = additionalFees.value
    .map(fee => ({
      label: String(fee.label || "").trim() || "Additional Fee",
      amount: Number(fee.amount || 0)
    }))
    .filter(fee => fee.amount > 0);

  const additionalFeeTotal = normalizedAdditionalFees.reduce(
    (sum, fee) => sum + fee.amount,
    0
  );

  const totalPaymentEntered = termFee + bookFee + vanFee + rteFee + discount + additionalFeeTotal;

  // Verify that at least one fee input has a value greater than 0
  if (totalPaymentEntered <= 0) {
    paymentLimitMessage.value = "Enter at least one fee amount before submitting.";
    return;
  }
  const pendingAmount = getPendingFee(selectedStudentDetails.value);

  if (totalPaymentEntered > pendingAmount) {
    paymentLimitMessage.value = `Entered fee cannot exceed Total Pending (₹${pendingAmount.toLocaleString("en-IN")}).`;
    return;
  }

  isSubmittingPayment.value = true
  paymentLimitMessage.value = ""

  try {
    const payload = {
      student_id: selectedStudentDetails.value.id,
      term_name: newPayment.value.term,

      // Pass ONLY the term fee for the amount column
      amount: termFee,

      book_fee: bookFee,
      van_fee: vanFee,
      rte_fee: rteFee,
      discount: discount,
      additional_fees: normalizedAdditionalFees,
      payment_date: newPayment.value.date,
      payment_method: newPayment.value.payment_method,
      remarks: newPayment.value.remarks
    };

    const res = await axios.post(`${API}/payment.php`, payload);

    if (res.data.success) {
      paymentSuccessData.value = {
        receiptNo: res.data.receipt_no || `#${(selectedStudentDetails.value?.paymentHistory?.length || 0) + 1}`,
        amount: totalPaymentEntered,
        studentName: selectedStudentDetails.value.name || "",
        rollNo: selectedStudentDetails.value.roll_no || "",
        grade: selectedStudentDetails.value.grade || "",
        section: selectedStudentDetails.value.section || "",
        term: newPayment.value.term,
        paymentMethod: newPayment.value.payment_method || "Cash",
        date: formatPaymentDate(newPayment.value.date),
        remarks: newPayment.value.remarks || "",
        termFee,
        bookFee,
        vanFee,
        rteFee,
        discount,
        additionalFees: normalizedAdditionalFees,
        remainingPending: Math.max(0, pendingAmount - totalPaymentEntered)
      }
      await loadStudents();
      closeStudentDetails();
      showPaymentSuccess.value = true
    } else {
      paymentLimitMessage.value = res.data.message || "Unable to record payment.";
    }
  } catch (err) {
    console.error(err);
    paymentLimitMessage.value = "Server error while submitting payment. Please try again.";
  } finally {
    isSubmittingPayment.value = false
  }
};
const paymentLimitMessage = ref("")

const paymentMethodOptions = [
  { value: "Cash", icon: "bi-cash-coin" },
  { value: "UPI", icon: "bi-qr-code-scan" },
  { value: "Card", icon: "bi-credit-card-2-front" },
  { value: "Bank Transfer", icon: "bi-bank" }
]

const additionalFees = ref([])

const addMoreFee = () => {
  additionalFees.value.push({
    label: "",
    amount: ""
  })
}
const removeFee = (index) => {
  additionalFees.value.splice(index, 1)
  paymentLimitMessage.value = ""
}

const newPayment = ref({

  term: "Term 1",

  termFee: "",

  bookFee: "",

  vanFee: "",

  rteFee: "",

  discount: "",

  date:
    new Date()
      .toISOString()
      .split("T")[0],

  payment_method: "Cash",

  remarks: ""
})

const currentPendingAmount = computed(() =>
  getPendingFee(selectedStudentDetails.value)
)

const totalBookPaid = computed(() => {
  const s = selectedStudentDetails.value
  if (!s) return 0
  return (s.paymentHistory || []).reduce(
    (sum, payment) => sum + Number(payment.book_fee || 0),
    0
  )
})

const remainingBookFee = computed(() => {
  const s = selectedStudentDetails.value
  if (!s || !hasBookFee(s)) return 0
  return Math.max(0, getBookFee(s) - totalBookPaid.value)
})

const enteredFeeTotal = computed(() => {
  const baseTotal =
    Number(newPayment.value.termFee || 0) +
    Number(newPayment.value.bookFee || 0) +
    Number(newPayment.value.vanFee || 0) +
    Number(newPayment.value.rteFee || 0) +
    Number(newPayment.value.discount || 0)

  const extraTotal = additionalFees.value.reduce(
    (sum, fee) => sum + Number(fee.amount || 0),
    0
  )

  return baseTotal + extraTotal
})

const isExceedingPending = computed(() =>
  enteredFeeTotal.value > currentPendingAmount.value ||
  (hasBookFee(selectedStudentDetails.value) && Number(newPayment.value.bookFee || 0) > remainingBookFee.value)
)

const remainingAfterPayment = computed(() =>
  Math.max(0, currentPendingAmount.value - enteredFeeTotal.value)
)

const enforcePendingLimit = (field, extraIndex = -1) => {
  const pending = currentPendingAmount.value
  paymentLimitMessage.value = ""

  const rawVal =
    field === "additional"
      ? Number(additionalFees.value[extraIndex]?.amount || 0)
      : Number(newPayment.value[field] || 0)

  if (Number.isNaN(rawVal) || rawVal < 0) {
    if (field === "additional" && additionalFees.value[extraIndex]) {
      additionalFees.value[extraIndex].amount = ""
    } else if (field !== "additional") {
      newPayment.value[field] = ""
    }
    return
  }

  const otherFixedTotal =
    (field === "termFee" ? 0 : Number(newPayment.value.termFee || 0)) +
    (field === "bookFee" ? 0 : Number(newPayment.value.bookFee || 0)) +
    (field === "vanFee" ? 0 : Number(newPayment.value.vanFee || 0)) +
    (field === "rteFee" ? 0 : Number(newPayment.value.rteFee || 0)) +
    (field === "discount" ? 0 : Number(newPayment.value.discount || 0))

  const otherExtraTotal = additionalFees.value.reduce((sum, fee, idx) => {
    if (field === "additional" && idx === extraIndex) return sum
    return sum + Number(fee.amount || 0)
  }, 0)

  const pendingAllowance = Math.max(0, pending - (otherFixedTotal + otherExtraTotal))
  const maxAllowed = field === "bookFee"
    ? Math.min(pendingAllowance, remainingBookFee.value)
    : pendingAllowance

  if (rawVal > maxAllowed) {
    const cappedVal = maxAllowed > 0 ? maxAllowed : ""
    if (field === "additional" && additionalFees.value[extraIndex]) {
      additionalFees.value[extraIndex].amount = cappedVal
    } else if (field !== "additional") {
      newPayment.value[field] = cappedVal
    }

    if (field === "bookFee" && rawVal > remainingBookFee.value) {
      paymentLimitMessage.value =
        remainingBookFee.value <= 0
          ? "Book Fee is already fully paid."
          : `Book Fee cannot exceed remaining Book Fee (₹${remainingBookFee.value.toLocaleString("en-IN")}). Adjusted to ₹${maxAllowed.toLocaleString("en-IN")}.`
    } else {
      paymentLimitMessage.value =
        pending <= 0
          ? "No pending balance remaining for this student."
          : `Entered fee cannot exceed Total Pending (₹${pending.toLocaleString("en-IN")}). Adjusted to ₹${maxAllowed.toLocaleString("en-IN")}.`
    }
  }
}

const stages = ref([])
const loadStages = async () => {

  try {

    const res = await axios.get(
  `${BASE_API}/transport/get_bus_stages.php`
)

    console.log("Stages API:", res.data)

    stages.value =
      Array.isArray(res.data)
        ? res.data
        : (res.data.data || [])

  } catch (err) {

    console.error(err)

    stages.value = []
  }
}
const getGradeValue = (gradeId) => {
  const grade = gradesList.value.find(
    g => String(g.id) === String(gradeId)
  )

  return grade?.grade_value ?? gradeId
}
onMounted(async () => {
  await Promise.allSettled([loadAcademicYears(), loadGrades(), loadSections()])
  setupLoaded.value = true
  await Promise.allSettled([
    loadSchoolInfo(),
    loadFeeStructures(),
    loadStudents(),
    loadStages()
  ])
})
  </script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
  <style scoped>
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
  @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

  * { margin:0; padding:0; box-sizing:border-box; }
  .admin-container {
    font-family: 'Inter', system-ui, sans-serif;
    background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
    min-height: 100vh;
    padding: 24px 32px;
    width: 100%;
  }
  .btn-warning { background:#f97316; border:none; padding:7px 14px; border-radius:30px; color:white; font-weight:600; cursor:pointer; font-size:0.7rem; display:inline-flex; align-items:center; gap:6px; }
  .btn-warning:hover { background:#ea580c; transform:translateY(-1px); }
  .btn-warning.small, .btn-primary.small { padding:4px 12px; font-size:0.7rem; }
  .cards-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:22px; margin-bottom:40px; }
  .stat-card { background:white; border-radius:28px; padding:12px 18px; display:flex; align-items:center; gap:16px; box-shadow:0 8px 20px rgba(0,0,0,.05); border:1px solid rgba(203,213,225,.4); }
  .stat-icon { font-size:1.2rem; background:#eef2ff; width:50px; height:50px; display:flex; align-items:center; justify-content:center; border-radius:30px; color:#3b82f6; }
  .stat-info h3 { font-size:.8rem; font-weight:600; color:#475569; }
  .stat-number { font-size:1.2rem; font-weight:600; color:#0f172a; }
  .tabs-container { display:flex; gap:8px; margin-bottom:24px; border-bottom:1px solid #e2e8f0; padding-bottom:8px; }
  .tab-btn { background:none; border:none; padding:8px 16px; font-size:0.85rem; font-weight:500; color:#64748b; cursor:pointer; border-radius:30px; transition:0.2s; display:inline-flex; align-items:center; gap:6px; }
  .tab-btn:hover { background:#eef2ff; color:#1e293b; }
  .tab-btn.active { background:#3b82f6; color:white; }
  .tab-count { background:rgba(0,0,0,0.1); padding:2px 6px; border-radius:20px; font-size:0.7rem; }
  .tab-btn.active .tab-count { background:rgba(255,255,255,0.2); }
  .tab-percent { font-size:0.7rem; opacity:0.8; }
  .filters-bar { display:flex; flex-wrap:wrap; gap:14px; margin-bottom:22px; background:white; padding:10px 18px; border-radius:28px; align-items:center; }
  .search-wrapper { flex:2; min-width:200px; display:flex; align-items:center; background:#f1f5f9; border-radius:40px; padding:0 16px; gap:8px; }
  .search-input { background:transparent; border:none; padding:12px 0; width:100%; outline:none; }
  .filter-select { padding:10px 16px; border-radius:40px; border:1px solid #e2e8f0; background:white; cursor:pointer; }
  .btn-clear { background:#eef2ff; border:1px solid #cbd5e1; padding:8px 18px; border-radius:30px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
  .table-container { background:white; border-radius:28px; padding:20px 0; margin-top:28px; max-height:70vh; overflow-y:auto; box-shadow:0 12px 30px rgba(0,0,0,.05); }
  .table-header { display:flex; justify-content:space-between; padding:0 24px 18px 24px; border-bottom:1px solid #eef2ff; flex-wrap:wrap; }
  .table-header h2 { font-size:1.1rem; font-weight:600; }
  .table-count { background:#eef2ff; padding:5px 12px; border-radius:40px; font-size:.85rem; font-weight:500; }
  .responsive-table { overflow-x:auto; }
  .modern-table { width:100%; border-collapse:collapse; font-size:.75rem; }
  .modern-table th, .modern-table td { padding:14px 12px; text-align:left; border-bottom:1px solid #f1f5f9; white-space:nowrap; }
  .modern-table th { background:#f9fafb; font-weight:600; font-size:0.7rem; }
  .student-name-cell { display:flex; align-items:center; gap:8px; white-space:nowrap; }
  .avatar-placeholder { width:28px; height:28px; background:#3b82f6; color:white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; text-transform:uppercase; font-size:0.7rem; }
  .actions-cell { display:flex; gap:8px; white-space:nowrap; }
  .btn-icon { background:none; border:none; font-size:0.9rem; cursor:pointer; padding:6px; border-radius:30px; transition:.2s; width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; }
  .btn-icon.payment { color:#10b981; }
  .btn-icon.annual-payment { color:#8b5cf6; }
  .btn-icon.edit { color:#f59e0b; }
  .btn-icon.delete { color:#ef4444; }
  .btn-icon.invoice { color:#0ea5e9; }
  .btn-icon:hover { background:#eef2ff; transform:scale(1.05); }
  .term-paid-cell { background-color:#fef9c3; }
  .status-badge { padding:4px 10px; border-radius:30px; font-size:0.7rem; font-weight:600; white-space:nowrap; }
  .status-paid { background:#dcfce7; color:#15803d; }
  .status-partial { background:#fef3c7; color:#b45309; }
  .status-pending { background:#fee2e2; color:#b91c1c; }
  .term-status { display:flex; justify-content:space-between; margin:8px 0; padding:8px; background:#f8fafc; border-radius:12px; }
  .term-badge { padding:4px 12px; border-radius:30px; font-size:0.7rem; font-weight:500; }
  .term-badge.paid { background:#fef3c7; color:#b45309; }
  .term-badge.partial { background:#fed7aa; color:#9a3412; }
  .term-badge.pending { background:#fee2e2; color:#b91c1c; }
  .loading-state, .empty-state { text-align:center; padding:32px; color:#64748b; }
  .modal-overlay { position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,.5); display:flex; align-items:center; justify-content:center; z-index:1000; }
  .modal-content { background:white; border-radius:28px; width:90%; max-width:520px; max-height:85vh; overflow-y:auto; }
  .modal-header { display:flex; justify-content:space-between; padding:18px 20px; border-bottom:1px solid #e2e8f0; }
  .modal-close { font-size:24px; background:none; border:none; cursor:pointer; }
  .modal-body { padding:20px; }
  .modal-footer { padding:16px 20px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:12px; }
  .form-group { margin-bottom:16px; }
  .form-group label { display:block; font-weight:600; font-size:.75rem; margin-bottom:6px; }
  .form-group input, .form-group select { width:100%; padding:8px 12px; border:1px solid #cbd5e1; border-radius:14px; font-size:0.75rem; }
  .info-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #e2e8f0; font-size:0.75rem; }
  .btn-cancel { background:#f1f5f9; border:1px solid #cbd5e1; padding:6px 16px; border-radius:40px; cursor:pointer; font-size:0.7rem; }
  @media (max-width:768px) {
    .admin-container { padding:16px; }
    .cards-grid { grid-template-columns:repeat(2,1fr); gap:12px; }
    .filters-bar { flex-direction:column; align-items:stretch; }
    .search-wrapper, .filter-select, .btn-clear { width:100%; }
    .modern-table th, .modern-table td { padding:10px 8px; white-space:normal; }
  }
  @media (max-width:480px) {
    .cards-grid { grid-template-columns:1fr; }
  }
  .manage-fees{
    padding: 2% 2%;
    border:1px solid #78a2e6;
    border-radius: 5px;
  }
  .header-actions{
    display: flex;
    gap:10px
  }

  .clickable-row{
  cursor:pointer;
}

.clickable-row:hover{
  background:#f8fafc;
}

.student-details-modal{
  width:95%;
  max-width:1000px;
  max-height:90vh;
  overflow-y:auto;
  background:#fff;
  border-radius:20px;
}

.details-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:20px;
}

.details-card{
  padding:20px;
  background:#f8fafc;
  border-radius:12px;
}

.popup-table{
  width:100%;
  border-collapse:collapse;
}

.popup-table th,
.popup-table td{
  padding:10px;
  border-bottom:1px solid #ddd;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
}

.student-details-modal {
  width: 95%;
  max-width: 1100px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 15px 50px rgba(0,0,0,0.2);
}
/* =========================
   SUMMARY SECTION
========================= */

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
}

.info-row,
.fee-row {
  display: flex;
  /* justify-content: space-between; */
  gap:4%;
  align-items: center;
  padding:0.5% 0;
  /* border-bottom: 1px solid #e5e7eb; */
}

.info-row1,.fee-row1{
  display: flex;
  justify-content: space-between;
  gap:4%;
  align-items: center;
  padding:2% 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-row:last-child,
.fee-row:last-child {
  border-bottom: none;
}

.info-row span,
.fee-row span {
  color: #64748b;
}

.info-row strong,
.fee-row strong {
  color: #111827;
}

.paid strong {
  color: #16a34a;
}

.pending strong {
  color: #dc2626;
}

/* =========================
   SECTION BLOCKS
========================= */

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

/* =========================
   TABLE
========================= */

.popup-table {
  width: 100%;
  border-collapse: collapse;
}

.popup-table th {
  background: #f1f5f9;
  padding: 12px;
  text-align: center;
  font-weight: 600;
}

.popup-table td {
  padding: 12px;
  text-align: center;
  border-top: 1px solid #e5e7eb;
}

.popup-table tr:hover {
  background: #f8fafc;
}

/* =========================
   STATUS
========================= */

.status-paid {
  background: #dcfce7;
  color: #15803d;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.status-pending {
  background: #fee2e2;
  color: #dc2626;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

/* =========================
   PAYMENT HISTORY
========================= */

.history-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
}

.history-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}

.history-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.history-heading-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.history-title-group h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.history-subtitle {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: #64748b;
}

.history-total-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: #ecfdf5;
  border: 1px solid #bbf7d0;
  color: #166534;
  font-size: 13px;
}

.history-total-pill span {
  font-weight: 500;
  color: #15803d;
}

.history-total-pill strong {
  font-size: 15px;
  font-weight: 700;
  color: #15803d;
}

.history-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 14px;
}

.history-card {
  position: relative;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid #e2e8f0;
  border-top: 3px solid #2563eb;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.history-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  border-color: #cbd5e1;
  border-top-color: #1d4ed8;
}

.history-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.history-meta-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.history-receipt-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.history-term-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.history-term-pill {
  background: #e0e7ff;
  color: #3730a3;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 6px;
}

.history-receipt-id {
  font-size: 11.5px;
  font-weight: 600;
  color: #94a3b8;
}

.history-date {
  margin-top: 4px;
  font-size: 12.5px;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 5px;
}

.history-mode {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.history-mode.mode-cash {
  background: #ecfdf5;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.history-mode.mode-upi {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.history-mode.mode-card {
  background: #f5f3ff;
  color: #6d28d9;
  border: 1px solid #ddd6fe;
}

.history-mode.mode-bank {
  background: #fefce8;
  color: #a16207;
  border: 1px solid #fde68a;
}

.history-amount-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #f1f5f9;
  border-radius: 10px;
  padding: 11px 14px;
}

.history-amount-label {
  display: block;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  font-weight: 600;
}

.history-amount-value {
  display: block;
  font-size: 20px;
  font-weight: 800;
  color: #15803d;
  line-height: 1.25;
}

.history-term-sub {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 4px 9px;
  border-radius: 8px;
}

.history-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.history-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
}

.chip-van {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.chip-rte {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.chip-discount {
  background: #fff7ed;
  color: #c2410c;
  border: 1px solid #fed7aa;
}

.chip-extra {
  background: #f8fafc;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.history-remarks {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12.5px;
  color: #475569;
  background: #fffbeb;
  border: 1px solid #fef3c7;
  padding: 8px 10px;
  border-radius: 8px;
  line-height: 1.4;
}

.history-remarks i {
  color: #d97706;
  margin-top: 2px;
}

.no-history {
  text-align: center;
  color: #64748b;
  padding: 28px 20px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
}

.no-history-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 10px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.no-history h4 {
  margin: 0 0 4px;
  font-size: 15px;
  color: #334155;
}

.no-history p {
  margin: 0;
  font-size: 13px;
  color: #94a3b8;
}

/* =========================
   PAYMENT FORM (ADD NEW FEES)
========================= */
.add-fees-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
}

.add-fees-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  margin-bottom: 18px;
  border-bottom: 1px solid #f1f5f9;
}

.add-fees-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.add-fees-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.22);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #0f172a;
}

.add-fees-subtitle {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: #64748b;
}

.add-fees-status-pills {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.pending-balance-pill,
.entering-balance-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 13px;
}

.pending-balance-pill {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

.pending-balance-pill.is-settled {
  background: #ecfdf5;
  border-color: #bbf7d0;
  color: #15803d;
}

.entering-balance-pill {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1d4ed8;
}

.pending-balance-pill strong,
.entering-balance-pill strong {
  font-size: 14.5px;
  font-weight: 700;
}

.payment-limit-alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  margin-bottom: 16px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #b91c1c;
  font-size: 13px;
  font-weight: 600;
}

.payment-settled-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  margin-bottom: 16px;
  border-radius: 10px;
  background: #ecfdf5;
  border: 1px solid #86efac;
  color: #15803d;
  font-size: 13px;
  font-weight: 600;
}

.add-fees-grid {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 18px;
  align-items: start;
}

.add-fees-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 18px;
}

.add-fees-top-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.add-field-group label {
  display: block;
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 6px;
}

.add-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.add-select-wrap i {
  position: absolute;
  left: 12px;
  color: #64748b;
  font-size: 14px;
  pointer-events: none;
}

.add-select-input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  color: #1e293b;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.add-select-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.fee-inputs-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fee-input-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  padding: 8px 10px 8px 14px;
}

.fee-input-label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.fee-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  flex-shrink: 0;
}

.dot-blue { background: #2563eb; }
.dot-green { background: #16a34a; }
.dot-indigo { background: #4f46e5; }
.dot-amber { background: #d97706; }

.currency-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 185px;
  flex-shrink: 0;
}

.currency-prefix {
  position: absolute;
  left: 11px;
  font-size: 13.5px;
  font-weight: 700;
  color: #64748b;
  pointer-events: none;
}

.amount-input {
  width: 100%;
  padding: 9px 12px 9px 26px;
  border: 1px solid #dbe2ea;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  background: #f8fafc;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
}

.amount-input:focus {
  outline: none;
  background: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.amount-input:disabled,
.fee-label:disabled {
  background: #f1f5f9;
  color: #94a3b8;
  cursor: not-allowed;
}

.extra-fee-row {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px dashed #cbd5e1;
  border-radius: 11px;
  padding: 8px 10px;
}

.fee-label {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid #dbe2ea;
  border-radius: 9px;
  font-size: 13.5px;
  background: #f8fafc;
}

.fee-label:focus {
  outline: none;
  background: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.extra-currency-wrap {
  width: 135px;
}

.remove-fee-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 8px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.18s ease;
}

.remove-fee-btn:hover {
  background: #fecaca;
}

.add-more-btn {
  margin-top: 12px;
  width: 100%;
  padding: 10px 14px;
  border: 1px dashed #818cf8;
  background: #eef2ff;
  color: #4338ca;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.add-more-btn:hover:not(:disabled) {
  background: #e0e7ff;
  border-color: #6366f1;
}

.add-more-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.side-card-title {
  margin: 0 0 12px;
  font-size: 14.5px;
  font-weight: 700;
  color: #1e293b;
}

.required {
  color: #dc2626;
}

.payment-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  transition: all 0.18s ease;
}

.payment-option input {
  display: none;
}

.payment-option i {
  font-size: 16px;
  color: #64748b;
}

.payment-option:hover {
  border-color: #93c5fd;
  background: #f8fafc;
}

.payment-option.is-selected {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1d4ed8;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.payment-option.is-selected i {
  color: #2563eb;
}

.live-payment-summary {
  margin-top: 16px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #64748b;
}

.summary-line strong {
  color: #0f172a;
}

.summary-line .text-primary {
  color: #2563eb;
}

.summary-line .text-success {
  color: #16a34a;
}

.summary-line .text-danger {
  color: #dc2626;
}

.summary-line-total {
  padding-top: 8px;
  border-top: 1px dashed #e2e8f0;
  font-weight: 600;
}

.remarks-section {
  margin-top: 16px;
}

.remarks-section label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.optional-tag {
  font-weight: 500;
  font-size: 12px;
  color: #94a3b8;
}

.remarks-section textarea {
  width: 100%;
  box-sizing: border-box;
  background: #ffffff;
  border: 1px solid #dbe2ea;
  border-radius: 10px;
  padding: 10px 12px;
  resize: vertical;
  font-size: 13.5px;
  color: #1e293b;
}

.remarks-section textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.popup-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
}

.cancel-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: #ffffff;
  padding: 10px 18px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 14px;
  color: #475569;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.cancel-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  padding: 10px 22px;
  border-radius: 10px;
  border: none;
  font-size: 14px;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.32);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

@media (max-width: 900px) {
  .add-fees-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .add-fees-top-fields,
  .payment-options {
    grid-template-columns: 1fr;
  }

  .fee-input-row,
  .extra-fee-row {
    flex-direction: column;
    align-items: stretch;
  }

  .currency-input-wrap,
  .extra-currency-wrap {
    width: 100%;
  }

  .popup-actions {
    flex-direction: column-reverse;
  }

  .cancel-btn,
  .submit-btn {
    width: 100%;
    justify-content: center;
  }
}

.student-badges{
  display:flex;
  gap:5px;
  margin-top:4px;
}

.badge-rte{
  background:#dbeafe;
  color:#2563eb;
  padding:8px 10px;
  border-radius:20px;
  font-size:10px;
  font-weight:700;
}

.badge-discount{
  background:#dcfce7;
  color:#16a34a;
  padding:8px 10px;
  border-radius: 20px;
  font-size:10px;
  font-weight:700;
}
.info-row1 i,.fee-row1 i{
  font-size: 20px;
  margin:10px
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

/* =========================
   PAYMENT SUCCESS MODAL
========================= */
.pay-success-overlay {
  z-index: 1200;
  backdrop-filter: blur(5px);
  background: rgba(15, 23, 42, 0.45);
}

.pay-success-card {
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 24px;
  padding: 28px 24px 24px;
  text-align: center;
  box-shadow: 0 24px 56px rgba(15, 23, 42, 0.22);
  border: 1px solid #e2e8f0;
  animation: payPopIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.pay-success-top {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pay-check-ring-wrap {
  position: relative;
  width: 84px;
  height: 84px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-check-ripple {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, rgba(16, 185, 129, 0.08) 70%, transparent 100%);
  animation: payRingPulse 1.4s ease-out infinite;
}

.pay-check-circle {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb 0%, #10b981 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(16, 185, 129, 0.28);
}

.pay-check-svg {
  width: 44px;
  height: 44px;
  fill: none;
}

.pay-check-track {
  stroke: rgba(255, 255, 255, 0.28);
  stroke-width: 2.5;
  stroke-dasharray: 145;
  stroke-dashoffset: 145;
  animation: payCircleDraw 0.45s ease-out forwards;
}

.pay-check-tick {
  stroke: #ffffff;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 42;
  stroke-dashoffset: 42;
  animation: payCheckDraw 0.36s 0.22s ease-out forwards;
}

.pay-success-amount {
  font-size: 32px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.pay-success-title {
  margin: 6px 0 4px;
  font-size: 16px;
  font-weight: 700;
  color: #15803d;
}

.pay-success-student {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.pay-success-receipt {
  margin: 20px 0;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.receipt-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #64748b;
}

.receipt-row strong {
  color: #0f172a;
  font-weight: 600;
}

.receipt-method-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
  font-size: 12px;
}

.receipt-row-highlight {
  padding-top: 10px;
  border-top: 1px dashed #cbd5e1;
}

.receipt-row-highlight .text-paid {
  color: #15803d;
}

.pay-success-done-btn {
  width: 100%;
  padding: 12px 20px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.pay-success-done-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.32);
}

.dot-purple {
  background: #9333ea;
}

.book-fee-hint {
  color: #64748b;
  font-weight: 500;
  margin-left: 4px;
}

.history-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.history-print-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #1d4ed8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.history-print-btn:hover {
  background: #eff6ff;
  border-color: #93c5fd;
}

.chip-book {
  background: #f3e8ff;
  color: #7e22ce;
  border: 1px solid #e9d5ff;
}

.receipt-breakdown {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px dashed #cbd5e1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.receipt-breakdown-title {
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #475569;
}

.pay-success-actions {
  display: flex;
  gap: 10px;
}

.pay-print-bill-btn {
  flex: 1;
  padding: 12px 16px;
  border: 1.5px solid #2563eb;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background-color 0.15s ease;
}

.pay-print-bill-btn:hover {
  background: #dbeafe;
}

.pay-success-actions .pay-success-done-btn {
  flex: 1;
}

@keyframes payPopIn {
  from {
    opacity: 0;
    transform: scale(0.92) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes payRingPulse {
  0% {
    transform: scale(0.86);
    opacity: 0.75;
  }
  70% {
    transform: scale(1.16);
    opacity: 0;
  }
  100% {
    transform: scale(1.16);
    opacity: 0;
  }
}

@keyframes payCircleDraw {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes payCheckDraw {
  to {
    stroke-dashoffset: 0;
  }
}
  </style>
