<template>
  <div class="inventory-billing-page">

    <!-- =========================================================
         BILLING HISTORY PAGE
    ========================================================== -->

    <template v-if="currentView === 'history'">

      <!-- Header -->
      <div class="page-header">

        <div class="header-left">

          <div class="title-icon">
            <i class="fas fa-file-invoice-dollar"></i>
          </div>

          <div>
            <h1>Inventory Billing</h1>
            <p>
              Manage student inventory bills
            </p>
          </div>

        </div>

        <button
          class="btn-primary"
          @click="startNewBill"
        >
          <i class="fas fa-plus"></i>
          New Bill
        </button>

      </div>


      <!-- QR Scanner URL -->
      <div class="scanner-url-banner">
        <div class="scanner-url-info">
          <div class="scanner-url-icon">
            <i class="fas fa-qrcode"></i>
          </div>
          <div>
            <h3>Mobile QR Scanner URL</h3>
            <p>Open this link on a mobile device to scan product QR codes into active bills</p>
          </div>
        </div>
        <div class="scanner-url-actions">
          <input
            type="text"
            class="scanner-url-input"
            :value="qrScannerUrl"
            readonly
            aria-label="QR Scanner URL"
            @focus="$event.target.select()"
          />
          <button
            type="button"
            class="copy-link-btn"
            :class="{ copied: scannerUrlCopied }"
            @click="copyQrScannerUrl"
          >
            <i :class="scannerUrlCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
            <span>{{ scannerUrlCopied ? 'Copied!' : 'Copy Link' }}</span>
          </button>
        </div>
      </div>


      <!-- Summary Cards -->
      <div class="summary-cards">

        <div class="summary-card">

          <div class="summary-card-icon purple">
            <i class="fas fa-file-invoice"></i>
          </div>

          <div>
            <span>Total Bills</span>
            <strong>{{ billingHistory.length }}</strong>
          </div>

        </div>


        <div class="summary-card">

          <div class="summary-card-icon green">
            <i class="fas fa-check-circle"></i>
          </div>

          <div>
            <span>Paid Bills</span>
            <strong>{{ paidBills }}</strong>
          </div>

        </div>


        <div class="summary-card">

          <div class="summary-card-icon orange">
            <i class="fas fa-clock"></i>
          </div>

          <div>
            <span>Pending Bills</span>
            <strong>{{ pendingBills }}</strong>
          </div>

        </div>


        <div class="summary-card">

          <div class="summary-card-icon blue">
            <i class="fas fa-rupee-sign"></i>
          </div>

          <div>
            <span>Total Amount</span>
            <strong>
              ₹{{ formatPrice(totalBillingAmount) }}
            </strong>
          </div>

        </div>

      </div>


      <!-- Billing History -->
      <div class="card history-card">

        <div class="card-header">

          <div>

            <h2>
              <i class="fas fa-history"></i>
              Billing History
            </h2>

            <p>
              View and manage previously created inventory bills
            </p>

          </div>

          <div class="history-search">

            <i class="fas fa-search"></i>

            <input
              v-model="historySearch"
              type="text"
              placeholder="Search bill or student..."
            />

          </div>

        </div>


        <!-- Table -->
        <div class="table-wrapper">

          <table class="billing-table">

            <thead>

              <tr>

                <th>Bill No</th>

                <th>Student</th>

                <th>Admission No</th>

                <th>Date</th>

                <th>Items</th>

                <th>Amount</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>


            <tbody>

              <tr
                v-for="bill in filteredBillingHistory"
                :key="bill.id"
              >

                <td>

                  <strong class="bill-number">
                    {{ bill.billNo }}
                  </strong>

                </td>


                <td>

                  <div class="history-student">

                    <div class="student-avatar">
                      {{ bill.studentName.charAt(0) }}
                    </div>

                    <div>

                      <strong>
                        {{ bill.studentName }}
                      </strong>

                      <small>
                        {{ bill.grade }} - {{ bill.section }}
                      </small>

                    </div>

                  </div>

                </td>


                <td>
                  {{ bill.admissionNo }}
                </td>


                <td>
                  {{ bill.date }}
                </td>


                <td>
                  {{ bill.itemCount }}
                </td>


                <td>

                  <strong>
                    ₹{{ formatPrice(bill.amount) }}
                  </strong>

                </td>


                <td>

                  <span
                    :class="[
                      'status-badge',
                      bill.status
                    ]"
                  >
                    {{ bill.statusLabel }}
                  </span>

                </td>


                <td>

                  <div class="action-buttons">

                    <button
                      class="action-btn view"
                      title="View Bill"
                      @click="viewBill(bill)"
                    >
                      <i class="fas fa-eye"></i>
                    </button>


                    <button
                      class="action-btn print"
                      title="Print Bill"
                      @click="printBill(bill)"
                    >
                      <i class="fas fa-print"></i>
                    </button>

                  </div>

                </td>

              </tr>


              <tr
                v-if="filteredBillingHistory.length === 0"
              >

                <td
                  colspan="8"
                  class="empty-history"
                >

                  <div class="empty-icon">
                    <i class="fas fa-file-invoice"></i>
                  </div>

                  <h3>No bills found</h3>

                  <p>
                    Create a new inventory bill to get started.
                  </p>

                </td>

              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </template>


    <!-- =========================================================
         NEW BILL - SELECT STUDENT
    ========================================================== -->

    <template v-if="currentView === 'student'">

      <div class="page-header">

        <div class="header-left">
          <div class="title-icon">
            <i class="fas fa-user-graduate"></i>
          </div>

          <div>

            <h1>New Inventory Bill</h1>

            <p>
              Select a student to create a new bill
            </p>

          </div>

        </div>

      </div>


      <div class="student-selection-card">

        <div class="selection-header">

          <div class="selection-icon">
            <i class="fas fa-user-graduate"></i>
          </div>

          <div>

            <h2>Select Student</h2>

            <p>
              Search and select the student for this bill
            </p>

          </div>
          <div class="bill-filters">

  <!-- Grade -->
  <div class="filter-group">

    <label>Grade</label>

    <select
      v-model="selectedGrade"
      @change="selectedSection = 'all'"
    >

      <option value="all">
        All Grades
      </option>

      <option
        v-for="grade in gradesList"
        :key="grade.id"
        :value="grade.id"
      >
        {{ grade.name }}
      </option>

    </select>

  </div>


  <!-- Section -->
  <div class="filter-group">

    <label>Section</label>

    <select
      v-model="selectedSection"
      :disabled="selectedGrade === 'all'"
    >

      <option value="all">
        All Sections
      </option>

      <option
        v-for="section in availableSections"
        :key="section.id"
        :value="section.id"
      >
        {{ section.name }}
      </option>

    </select>

  </div>

</div>

        </div>


        <!-- Search -->
        <div class="student-search-container">

          <label>
            Search Student
          </label>

          <div class="student-search-box">

            <i class="fas fa-search"></i>

            <input
              v-model="studentSearch"
              type="text"
              autofocus
              placeholder="Search by student name or admission number..."
            />

            <button
              v-if="studentSearch"
              class="clear-search"
              @click="studentSearch = ''"
            >
              <i class="fas fa-times"></i>
            </button>

          </div>

        </div>


        <!-- Search Results -->
        <div class="student-list">

          <div
            v-for="student in filteredStudents"
            :key="student.id"
            class="student-list-item"
            @click="selectStudent(student)"
          >

            <div class="student-avatar large">
              {{ student.name.charAt(0) }}
            </div>


            <div class="student-list-info">

              <h3>
                {{ student.name }}
              </h3>

              <div class="student-meta">

                <span>
                  <i class="fas fa-id-card"></i>
                  {{ student.admissionNo }}
                </span>

                <span>
                  <i class="fas fa-layer-group"></i>
                  {{ student.grade }}
                </span>

                <span>
                  <i class="fas fa-users"></i>
                  Section {{ student.section }}
                </span>

              </div>

            </div>


            <div class="student-arrow">

              <i class="fas fa-chevron-right"></i>

            </div>

          </div>


          <!-- Empty -->
          <div
            v-if="filteredStudents.length === 0"
            class="student-empty"
          >

            <div class="empty-icon">
              <i class="fas fa-user-slash"></i>
            </div>

            <h3>
              No student found
            </h3>

            <p>
              Try searching with another name or admission number.
            </p>

          </div>

        </div>

      </div>

    </template>


    <!-- =========================================================
         ACTIVE BILL
    ========================================================== -->

    <template v-if="currentView === 'bill'">

      <div class="page-header">

        <div class="header-left">

          <button
            class="back-button"
            @click="backToStudentSelection"
          >
            <i class="fas fa-arrow-left"></i>
          </button>


          <div class="title-icon">
            <i class="fas fa-file-invoice-dollar"></i>
          </div>


          <div>

            <h1>Inventory Bill</h1>

            <p>
              {{ billNumber }}
            </p>

          </div>

        </div>


        <button
          class="btn-secondary"
          @click="goToHistory"
        >
          <i class="fas fa-times"></i>
          Cancel Bill
        </button>

      </div>


      <div class="bill-layout">


        <!-- =====================================================
             LEFT SIDE
        ====================================================== -->

        <div class="bill-main">


          <!-- Student -->
          <div class="card student-card">

            <div class="card-header">

              <div>

                <h2>
                  <i class="fas fa-user-graduate"></i>
                  Student
                </h2>

                <p>
                  Inventory bill is being created for this student
                </p>

              </div>


              <button
                class="change-student-btn"
                @click="backToStudentSelection"
              >
                <i class="fas fa-exchange-alt"></i>
                Change Student
              </button>

            </div>


            <div class="selected-student">

              <div class="student-avatar large">

                {{ selectedStudent.name.charAt(0) }}

              </div>


              <div class="selected-student-info">

                <h3>
                  {{ selectedStudent.name }}
                </h3>


                <div class="student-details">

                  <span>
                    <i class="fas fa-id-card"></i>
                    {{ selectedStudent.admissionNo }}
                  </span>

                  <span>
                    <i class="fas fa-layer-group"></i>
                    {{ selectedStudent.grade }}
                  </span>

                  <span>
                    <i class="fas fa-users"></i>
                    Section {{ selectedStudent.section }}
                  </span>

                </div>

              </div>


              <div class="bill-status">

                <span class="active-dot"></span>

                Bill Active

              </div>

            </div>

          </div>


          <!-- =================================================
               SCANNED PRODUCTS
          ================================================== -->

          <div class="card products-card">

            <div class="card-header">

              <div>

                <h2>
                  <i class="fas fa-shopping-basket"></i>
                  Scanned Products
                </h2>

                <p>
                  Products scanned for this student's bill
                </p>

              </div>


              <span class="item-count">
                {{ billItems.length }} Items
              </span>

            </div>


            <!-- Empty -->
            <div
              v-if="billItems.length === 0"
              class="products-empty"
            >

              <div class="large-empty-icon">
                <i class="fas fa-qrcode"></i>
              </div>

              <h3>
                Waiting for products
              </h3>

              <p>
                Scan an inventory QR code to add the product
                to this bill.
              </p>

              <div class="scan-hint">

                <i class="fas fa-info-circle"></i>

                <span>
                  The scanned product will automatically appear here.
                </span>

              </div>

            </div>


            <!-- Product Table -->
            <div
              v-else
              class="table-wrapper"
            >

              <table class="products-table">

                <thead>

                  <tr>

                    <th>Copy ID</th>

                    <th>Product</th>

                    <th>Category</th>

                    <th>Price</th>

                    <th>Qty</th>

                    <th>Total</th>

                    <th></th>

                  </tr>

                </thead>


                <tbody>

                  <tr
                    v-for="item in billItems"
                    :key="item.id"
                  >

                    <!-- Copy ID -->
                    <td>

                      <div class="copy-id-cell">

                        <div class="qr-small">
                          <i class="fas fa-qrcode"></i>
                        </div>

                        <strong>
                          {{ item.copyId }}
                        </strong>

                      </div>

                    </td>


                    <!-- Product -->
                    <td>

                      <div class="product-name">

                        <strong>
                          {{ item.itemName }}
                        </strong>

                        <small v-if="item.details">
                          {{ item.details }}
                        </small>

                      </div>

                    </td>


                    <!-- Category -->
                    <td>

                      <span
                        :class="[
                          'category-badge',
                          item.categoryClass
                        ]"
                      >
                        {{ item.category }}
                      </span>

                    </td>


                    <!-- Price -->
                    <td>
                      ₹{{ formatPrice(item.unitPrice) }}
                    </td>


                    <!-- Quantity -->
                    <td>

                      <div class="quantity-control">

                        <button
                          @click="decreaseQuantity(item)"
                        >
                          −
                        </button>

                        <span>
                          {{ item.quantity }}
                        </span>

                        <button
                          @click="increaseQuantity(item)"
                        >
                          +
                        </button>

                      </div>

                    </td>


                    <!-- Total -->
                    <td>

                      <strong>
                        ₹{{ formatPrice(
                          item.quantity * item.unitPrice
                        ) }}
                      </strong>

                    </td>


                    <!-- Remove -->
                    <td>

                      <button
                        class="remove-item-btn"
                        title="Remove"
                        @click="removeItem(item)"
                      >
                        <i class="fas fa-trash"></i>
                      </button>

                    </td>

                  </tr>

                </tbody>

              </table>

            </div>

          </div>


          <!-- Hidden scanner input
               NOT VISIBLE TO THE USER.
               A USB QR scanner can type into this field. -->
          <input
            ref="qrInput"
            v-model="hiddenQrValue"
            class="hidden-qr-input"
            type="text"
            autocomplete="off"
            @keyup.enter="handleHiddenQrScan"
          />

        </div>


        <!-- =====================================================
             RIGHT SIDE BILL SUMMARY
        ====================================================== -->

        <div class="bill-sidebar">

          <div class="card bill-summary-card">

            <div class="bill-summary-header">

              <div>

                <span>
                  Bill Number
                </span>

                <h2>
                  {{ billNumber }}
                </h2>

              </div>


              <div class="receipt-icon">

                <i class="fas fa-receipt"></i>

              </div>

            </div>


            <!-- Student -->
            <div class="summary-student">

              <div class="student-avatar">

                {{ selectedStudent.name.charAt(0) }}

              </div>

              <div>

                <strong>
                  {{ selectedStudent.name }}
                </strong>

                <span>
                  {{ selectedStudent.admissionNo }}
                </span>

              </div>

            </div>


            <!-- Amount -->
            <div class="amount-section">

              <div class="amount-row">

                <span>
                  Total Items
                </span>

                <strong>
                  {{ totalItems }}
                </strong>

              </div>


              <div class="amount-row">

                <span>
                  Subtotal
                </span>

                <strong>
                  ₹{{ formatPrice(subtotal) }}
                </strong>

              </div>


              <div class="amount-row">

                <span>
                  Discount
                </span>


                <div class="discount-box">

                  <span>₹</span>

                  <input
                    v-model.number="discount"
                    type="number"
                    min="0"
                    @wheel.prevent
                  />

                </div>

              </div>

            </div>


            <!-- Grand Total -->
            <div class="grand-total">

              <span>
                Grand Total
              </span>

              <strong>
                ₹{{ formatPrice(grandTotal) }}
              </strong>

            </div>


            <!-- Payment -->
            <div class="payment-section">

              <h3>
                Payment Details
              </h3>


              <div class="form-group">

                <label>
                  Payment Status
                </label>

                <select v-model="paymentStatus">

                  <option value="paid">
                    Paid
                  </option>

                  <option value="pending">
                    Pending
                  </option>

                  <option value="partial">
                    Partial
                  </option>

                </select>

              </div>


              <div class="form-group">

                <label>
                  Payment Method
                </label>

                <select v-model="paymentMethod">

                  <option value="cash">
                    Cash
                  </option>

                  <option value="upi">
                    UPI
                  </option>

                  <option value="card">
                    Card
                  </option>

                  <option value="online">
                    Online
                  </option>

                </select>

              </div>

            </div>


            <!-- Save -->
            <div class="save-section">

              <button
                class="btn-primary save-bill-btn"
                :disabled="billItems.length === 0"
                @click="saveBill"
              >

                <i class="fas fa-check-circle"></i>

                Save & Print Bill

              </button>

            </div>

          </div>


          <!-- Info -->
          <div class="billing-info">

            <div class="billing-info-icon">

              <i class="fas fa-qrcode"></i>

            </div>

            <div>

              <h3>
                Automatic QR Billing
              </h3>

              <p>
                Once the student is selected, scanned
                inventory products will automatically
                appear in this bill.
              </p>

              <div class="sidebar-scanner-url">
                <input
                  type="text"
                  class="scanner-url-input compact"
                  :value="qrScannerUrl"
                  readonly
                  aria-label="QR Scanner URL"
                  @focus="$event.target.select()"
                />
                <button
                  type="button"
                  class="copy-link-btn compact"
                  :class="{ copied: scannerUrlCopied }"
                  @click="copyQrScannerUrl"
                >
                  <i :class="scannerUrlCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
                  <span>{{ scannerUrlCopied ? 'Copied!' : 'Copy Link' }}</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>

    </template>


    <!-- =========================================================
         VIEW BILL MODAL
    ========================================================== -->

    <div
      v-if="showViewBillModal"
      class="modal-overlay"
      @click.self="closeViewBill"
    >

      <div class="view-bill-modal">

        <div class="modal-header">

          <div>

            <h2>
              Bill Details
            </h2>

            <p>
              {{ selectedHistoryBill?.billNo }}
            </p>

          </div>

          <button
            class="modal-close"
            @click="closeViewBill"
          >
            ×
          </button>

        </div>


        <div class="modal-body">

          <!-- Student -->
          <div class="modal-student">

              <strong>
                  {{ selectedHistoryBill?.studentName }}
              </strong>

              <span>
                  {{ selectedHistoryBill?.admissionNo }}
              </span>

              <span class="bill-student-class">
                  Grade {{ selectedHistoryBill?.grade }}
                  •
                  Section {{ selectedHistoryBill?.section }}
              </span>

          </div>


          <!-- Purchased Products -->
          <div class="bill-products">

              <div class="bill-products-header">

                  <h3>
                      Purchased Products
                  </h3>

                  <span>
                      {{ selectedHistoryBill?.items?.length || 0 }} Items
                  </span>

              </div>


              <!-- Products -->
              <div
                  v-if="
                      selectedHistoryBill?.items &&
                      selectedHistoryBill.items.length
                  "
                  class="bill-product-list"
              >

                  <div
                      v-for="(item, index) in selectedHistoryBill.items"
                      :key="item.copy_id || item.inventory_id || index"
                      class="bill-product-row"
                  >

                      <div class="bill-product-info">

                          <div class="bill-product-number">
                              {{ index + 1 }}
                          </div>

                          <div>

                              <strong>
                                  {{ item.item_name }}
                              </strong>

                              <span>
                                  {{ item.copy_id }}
                              </span>

                          </div>

                      </div>


                      <div class="bill-product-category">
                          {{ item.category || '—' }}
                      </div>


                      <div class="bill-product-qty">
                          Qty: {{ item.quantity }}
                      </div>


                      <div class="bill-product-price">

                          <span>
                              ₹{{ formatPrice(item.unit_price) }}
                          </span>

                          <strong>
                              ₹{{ formatPrice(item.total) }}
                          </strong>

                      </div>

                  </div>

              </div>


              <!-- No products -->
              <div
                  v-else
                  class="bill-no-products"
              >

                  <i class="fas fa-box-open"></i>

                  <p>
                      No products found for this bill.
                  </p>

              </div>

          </div>


          <!-- Bill Summary -->
          <div class="bill-summary">

              <div class="bill-summary-row">

                  <span>
                      Subtotal
                  </span>

                  <strong>
                      ₹{{ formatPrice(
                          selectedHistoryBill?.subtotal || 0
                      ) }}
                  </strong>

              </div>


              <div
                  v-if="
                      Number(
                          selectedHistoryBill?.discount || 0
                      ) > 0
                  "
                  class="bill-summary-row discount"
              >

                  <span>
                      Discount
                  </span>

                  <strong>
                      -₹{{ formatPrice(
                          selectedHistoryBill.discount
                      ) }}
                  </strong>

              </div>


              <div class="bill-summary-total">

                  <span>
                      Total Amount
                  </span>

                  <strong>
                      ₹{{ formatPrice(
                          selectedHistoryBill?.amount || 0
                      ) }}
                  </strong>

              </div>

          </div>


          <!-- Payment Information -->
          <div class="bill-payment-info">

              <div>

                  <span>
                      Payment Status
                  </span>

                  <strong>
                      {{ selectedHistoryBill?.statusLabel }}
                  </strong>

              </div>


              <div>

                  <span>
                      Payment Method
                  </span>

                  <strong>
                      {{ selectedHistoryBill?.paymentMethod }}
                  </strong>

              </div>

          </div>

      </div>


        <div class="modal-footer">

          <button
            class="btn-secondary"
            @click="closeViewBill"
          >
            Close
          </button>

          <button
            class="btn-primary"
            @click="printBill(selectedHistoryBill)"
          >
            <i class="fas fa-print"></i>
            Print Bill
          </button>

        </div>

      </div>

    </div>

  </div>
</template>


<script setup>

import {
    ref,
    computed,
    nextTick,
    onMounted,
    onBeforeUnmount
} from 'vue'
import { useRouter } from 'vue-router'
import BASE_API from '@/config/api'
import { resolveAppUrl, copyToClipboard } from '@/utils/clipboard'

const router = useRouter()

const qrScannerUrl = computed(() =>
  resolveAppUrl(router, '/inventory-mobile-scanner')
)

const scannerUrlCopied = ref(false)
let scannerCopyTimer = null

async function copyQrScannerUrl() {
  const ok = await copyToClipboard(qrScannerUrl.value)
  if (!ok) {
    alert('Unable to copy link. Please copy it manually.')
    return
  }
  scannerUrlCopied.value = true
  if (scannerCopyTimer) clearTimeout(scannerCopyTimer)
  scannerCopyTimer = setTimeout(() => {
    scannerUrlCopied.value = false
  }, 2000)
}

/* ============================================================
   VIEW
============================================================ */

const currentView = ref('history')


/* ============================================================
   BILLING HISTORY
============================================================ */

const historySearch = ref('')


const billingHistory = ref([])

const billingLoading = ref(false)
const billingError = ref('')
async function loadBillingHistory() {

  billingLoading.value = true
  billingError.value = ''

  try {

    const response = await fetch(
      `${BASE_API}/inventory/billing/list.php`
    )

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const result = await response.json()

    console.log('Billing history from backend:', result)

    if (!result.success) {
      throw new Error(
        result.message || 'Failed to load billing history'
      )
    }

    billingHistory.value = Array.isArray(result.data)
      ? result.data
      : []

  } catch (error) {

    console.error(
      'Failed to load billing history:',
      error
    )

    billingHistory.value = []

    billingError.value =
      'Failed to load billing history from database.'

  } finally {

    billingLoading.value = false

  }
}
const filteredBillingHistory = computed(() => {

  const search = historySearch.value
    .trim()
    .toLowerCase()

  if (!search) {
    return billingHistory.value
  }

  return billingHistory.value.filter(bill =>

    bill.billNo
      .toLowerCase()
      .includes(search)

    ||

    bill.studentName
      .toLowerCase()
      .includes(search)

    ||

    bill.admissionNo
      .toLowerCase()
      .includes(search)

  )

})

async function loadActiveBillItems() {
    const response = await fetch(
        `${BASE_API}/inventory/billing/get-active-bill-items.php`
    )

    const data = await response.json()

    if (!data.success) {
        return
    }

    billItems.value = data.items.map(item => ({
        id: item.id,
        copyId: item.copyId,
        itemName: item.itemName,
        category: item.category,
        unitPrice: Number(item.unitPrice),
        quantity: Number(item.quantity),
        total: Number(item.total),
        details: '',
        categoryClass: 'default'
    }))
}
let billEventSource = null

function startBillEventListener() {

    // Close previous connection if any
    if (billEventSource) {
        billEventSource.close()
        billEventSource = null
    }

    billEventSource = new EventSource(
        `${BASE_API}/inventory/billing/bill-events.php`
    )

    billEventSource.addEventListener(
        'bill_updated',
        async (event) => {

            console.log(
                'New product scanned:',
                event.data
            )

            // Reload products ONLY when scan.php
            // has added a new product
            await loadActiveBillItems()
        }
    )

    billEventSource.addEventListener(
        'waiting',
        (event) => {

            console.log(
                'Waiting for active bill:',
                event.data
            )
        }
    )

    billEventSource.addEventListener(
        'timeout',
        () => {

            console.log(
                'Bill event connection timed out. Reconnecting...'
            )

            billEventSource?.close()

            // Reconnect after timeout
            setTimeout(() => {

                if (currentView.value === 'bill') {
                    startBillEventListener()
                }

            }, 100)

        }
    )

    billEventSource.onerror = (error) => {

        console.error(
            'Bill event connection error:',
            error
        )

        /*
        EventSource automatically reconnects,
        so we don't need setInterval here.
        */
    }
}
const paidBills = computed(() => {

  return billingHistory.value.filter(
    bill => bill.status === 'paid'
  ).length

})


const pendingBills = computed(() => {

  return billingHistory.value.filter(
    bill => bill.status === 'pending'
  ).length

})


const totalBillingAmount = computed(() => {

  return billingHistory.value.reduce(
    (total, bill) =>
      total + Number(bill.amount || 0),
    0
  )

})


/* ============================================================
   STUDENTS
============================================================ */

const studentSearch = ref('')


const selectedStudent = ref(null)


/*
 * Demo data for UI.
 *
 * Later this will come from your student API.
 */

const students = ref([])
const gradesList = ref([])
const sectionsList = ref([])

const selectedGrade = ref('all')
const selectedSection = ref('all')

const activeAcademicYearId = ref(null)
const activeAcademicYearName = ref('')
async function loadActiveAcademicYear() {

  try {

    const response = await fetch(
      `${BASE_API}/academic_years/list.php`
    )

    const data = await response.json()

    const years = data.data || []

    const activeYear = years.find(
      year => Number(year.is_active) === 1
    )

    if (!activeYear) {
      throw new Error(
        'No active academic year found.'
      )
    }

    activeAcademicYearId.value =
      activeYear.id

    activeAcademicYearName.value =
      activeYear.academic_year || ''

    console.log(
      'Active Academic Year:',
      activeAcademicYearId.value
    )

  } catch (error) {

    console.error(
      'Failed to load active academic year:',
      error
    )

    activeAcademicYearId.value = null
    activeAcademicYearName.value = ''

  }

}
async function loadGrades() {

  try {

    if (!activeAcademicYearId.value) {
      return
    }

    const response = await fetch(
      `${BASE_API}/grades/list.php`
    )

    if (!response.ok) {
      throw new Error(
        `HTTP error: ${response.status}`
      )
    }

    const data = await response.json()

    const grades =
      data.data || data || []

    gradesList.value =
      grades
        .filter(grade =>
          String(grade.academic_year_id) ===
          String(activeAcademicYearId.value)
        )
        .map(grade => {

          let sectionIds = []

          try {

            sectionIds =
              Array.isArray(grade.section_ids)
                ? grade.section_ids
                : JSON.parse(
                    grade.section_ids || '[]'
                  )

          } catch {

            sectionIds = []

          }

          return {
            id: grade.id,

            name:
              grade.grade_name ||
              `Grade ${grade.grade_value}`,

            value:
              Number(grade.grade_value),

            academicYearId:
              grade.academic_year_id,

            sectionIds:
              sectionIds.map(
                id => id && typeof id === 'object' ? String(id.section_id) : String(id)
              )
          }

        })

    console.log(
      'Active academic year grades:',
      gradesList.value
    )

  } catch (error) {

    console.error(
      'Failed to load grades:',
      error
    )

    gradesList.value = []

  }

}
async function loadSections() {

  try {

    const response = await fetch(
      `${BASE_API}/sections/list.php`
    )

    if (!response.ok) {
      throw new Error(
        `HTTP error: ${response.status}`
      )
    }

    const data = await response.json()

    const sections =
      data.data || data || []

    sectionsList.value =
      sections.map(section => ({

        id:
          section.id,

        name:
          section.section_name ||
          section.name ||
          section.section_value ||
          ''

      }))

    console.log(
      'Sections:',
      sectionsList.value
    )

  } catch (error) {

    console.error(
      'Failed to load sections:',
      error
    )

    sectionsList.value = []

  }

}
const availableSections = computed(() => {

  if (
    selectedGrade.value === 'all'
  ) {
    return []
  }

  const grade =
    gradesList.value.find(
      grade =>
        String(grade.id) ===
        String(selectedGrade.value)
    )

  if (!grade) {
    return []
  }

  return sectionsList.value.filter(
    section =>
      grade.sectionIds.includes(
        String(section.id)
      )
  )

})
const filteredStudents = computed(() => {

  const search =
    studentSearch.value
      .trim()
      .toLowerCase()

  return students.value.filter(student => {

    // ==========================================
    // SEARCH FILTER
    // ==========================================

    const searchMatch =
      !search ||
      String(student.name || '')
        .toLowerCase()
        .includes(search) ||
      String(student.admissionNo || '')
        .toLowerCase()
        .includes(search)


    // ==========================================
    // GRADE FILTER
    // ==========================================

    let gradeMatch = true

    if (selectedGrade.value !== 'all') {

      const selectedGradeData =
        gradesList.value.find(
          grade =>
            String(grade.id) ===
            String(selectedGrade.value)
        )

      if (selectedGradeData) {

        const studentGrade =
          String(student.grade || '')
            .trim()
            .toLowerCase()

        const gradeValue =
          String(selectedGradeData.value || '')
            .trim()
            .toLowerCase()

        const gradeName =
          String(selectedGradeData.name || '')
            .trim()
            .toLowerCase()

        /*
         * Match either:
         *
         * student.grade = "1"
         * selected grade value = "1"
         *
         * OR
         *
         * student.grade = "Grade 1"
         * selected grade name = "Grade 1"
         */

        gradeMatch =
          studentGrade === gradeValue ||
          studentGrade === gradeName ||
          studentGrade ===
            `grade ${gradeValue}`

      }

    }


    // ==========================================
    // SECTION FILTER
    // ==========================================

    let sectionMatch = true

    if (
      selectedSection.value !== 'all' &&
      selectedGrade.value !== 'all'
    ) {

      const selectedSectionData =
        sectionsList.value.find(
          section =>
            String(section.id) ===
            String(selectedSection.value)
        )

      if (selectedSectionData) {

        const studentSection =
          String(student.section || '')
            .trim()
            .toLowerCase()
            .replace(/^section\s+/i, '')

        const selectedSectionName =
          String(selectedSectionData.name || '')
            .trim()
            .toLowerCase()
            .replace(/^section\s+/i, '')

        /*
         * Examples:
         *
         * student.section = "A"
         * selected section = "Section A"
         *
         * Both become:
         *
         * "a"
         */

        sectionMatch =
          studentSection ===
          selectedSectionName

      }

    }


    // ==========================================
    // FINAL RESULT
    // ==========================================

    return (
      searchMatch &&
      gradeMatch &&
      sectionMatch
    )

  })

})
const studentsLoading = ref(false)
const studentsError = ref('')

async function loadStudents() {

  studentsLoading.value = true
  studentsError.value = ''

  try {

    const response = await fetch(
      `${BASE_API}/students/list.php`
    )

    if (!response.ok) {
      throw new Error(
        `HTTP error: ${response.status}`
      )
    }

    const data = await response.json()

    console.log(
      'All students from API:',
      data
    )

    /*
    |--------------------------------------------------------------------------
    | GET ACTIVE ACADEMIC YEAR
    |--------------------------------------------------------------------------
    */

    const yearResponse = await fetch(
      `${BASE_API}/academic_years/list.php`
    )

    const yearData =
      await yearResponse.json()

    const academicYears =
      yearData.data || []

    const activeYear =
      academicYears.find(
        year =>
          Number(year.is_active) === 1
      )

    if (!activeYear) {

      console.error(
        'No active academic year found'
      )

      students.value = []

      studentsError.value =
        'No active academic year found.'

      return
    }

    const activeAcademicYearId =
      activeYear.id

    console.log(
      'Active Academic Year ID:',
      activeAcademicYearId
    )


    /*
    |--------------------------------------------------------------------------
    | FILTER ONLY ACTIVE ACADEMIC YEAR STUDENTS
    |--------------------------------------------------------------------------
    */

    const studentData =
  Array.isArray(data)
    ? data
    : (data.data || [])

const activeStudents =
  studentData.filter(student =>
    String(student.academic_year) ===
    String(activeAcademicYearId)
  )


    console.log(
      'Active Academic Year Students:',
      activeStudents
    )


    /*
    |--------------------------------------------------------------------------
    | MAP STUDENTS
    |--------------------------------------------------------------------------
    */

    students.value =
  activeStudents.map(student => ({

    id: student.id,

    name: student.name || '',

    admissionNo: student.admission_no || '',

    grade: student.grade || '',

    section: student.section || '',

    gradeId:
      student.grade_id || '',

    sectionId:
      student.section_id || '',

    academicYear:
      student.academic_year,

    original: student

  }))


  } catch (error) {

    console.error(
      'Failed to load students:',
      error
    )

    students.value = []

    studentsError.value =
      'Failed to load students from database.'

  } finally {

    studentsLoading.value = false

  }
}


/* ============================================================
   BILL
============================================================ */

const billNumber = ref('INV-2026-00004')


const billItems = ref([])


const discount = ref(0)


const paymentStatus = ref('paid')


const paymentMethod = ref('cash')


/* ============================================================
   HIDDEN QR SCANNER
============================================================ */

/*
 * This input is intentionally invisible.
 *
 * A USB QR scanner behaves like a keyboard.
 *
 * Later, when the backend is connected:
 *
 * QR
 * ↓
 * copy_id
 * ↓
 * find-copy.php
 * ↓
 * inventory product
 * ↓
 * automatically add to bill
 */

const hiddenQrValue = ref('')

const qrInput = ref(null)


function focusQrScanner() {

  nextTick(() => {

    qrInput.value?.focus()

  })

}


function handleHiddenQrScan() {
  const qr = hiddenQrValue.value.trim()

  if (!qr) {
    return
  }

  console.log('QR scanned:', qr)

  hiddenQrValue.value = ''
  focusQrScanner()
}

/* ============================================================
   START NEW BILL
============================================================ */

async function startNewBill() {

  selectedStudent.value = null
  studentSearch.value = ''

  // Reset Grade & Section
  selectedGrade.value = 'all'
  selectedSection.value = 'all'

  billItems.value = []
  discount.value = 0
  paymentStatus.value = 'paid'
  paymentMethod.value = 'cash'

  generateBillNumber()

  currentView.value = 'student'

  // -----------------------------------------
  // LOAD ACTIVE ACADEMIC YEAR
  // -----------------------------------------
  await loadActiveAcademicYear()

  // -----------------------------------------
  // LOAD GRADES FOR ACTIVE ACADEMIC YEAR
  // -----------------------------------------
  await loadGrades()

  // -----------------------------------------
  // LOAD ALL SECTIONS
  // -----------------------------------------
  await loadSections()

  // -----------------------------------------
  // LOAD STUDENTS
  // -----------------------------------------
  await loadStudents()

    // console.log('Grade List:', gradesList.value)
    // console.log('Section List:', sectionsList.value)
    // console.log('Student List:', students.value)
}
/* ============================================================
   SELECT STUDENT
============================================================ */

async function selectStudent(student) {

  try {

    /*
    |--------------------------------------------------------------------------
    | Create active bill in backend
    |--------------------------------------------------------------------------
    */

    const response = await fetch(
      `${BASE_API}/inventory/billing/create-active-bill.php`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          student_id: student.id
        })
      }
    )

    const data = await response.json()

    console.log(
      'Create active bill response:',
      data
    )

    if (!response.ok || !data.success) {

      throw new Error(
        data.message ||
        `HTTP ${response.status}`
      )
    }

    /*
    |--------------------------------------------------------------------------
    | Store selected student
    |--------------------------------------------------------------------------
    */

    selectedStudent.value = student

    billItems.value = []

    discount.value = 0

    /*
    |--------------------------------------------------------------------------
    | Use bill number generated by backend
    |--------------------------------------------------------------------------
    */

    billNumber.value =
      data.bill.bill_no

    /*
    |--------------------------------------------------------------------------
    | Open active bill
    |--------------------------------------------------------------------------
    */

    currentView.value = 'bill'

    await loadActiveBillItems()

    // Start real-time scanner listener
    startBillEventListener()

    nextTick(() => {
        focusQrScanner()
    })

  } catch (error) {

    console.error(
      'Failed to create active bill:',
      error
    )

    alert(
      error.message ||
      'Unable to create active bill.'
    )

  }

}

/* ============================================================
   BACK TO STUDENT
============================================================ */

function backToStudentSelection() {

    if (billEventSource) {
        billEventSource.close()
        billEventSource = null
    }

    currentView.value = 'student'
}


/* ============================================================
   HISTORY
============================================================ */

function goToHistory() {

  currentView.value = 'history'

  selectedStudent.value = null

  billItems.value = []

}


function viewBill(bill) {

  selectedHistoryBill.value = bill

  showViewBillModal.value = true

}


function printBill(bill) {

  if (!bill) {
    return
  }

  /*
   * Printing will be implemented later.
   */

  alert(
    `Print bill ${bill.billNo}`
  )

}


/* ============================================================
   VIEW BILL MODAL
============================================================ */

const showViewBillModal = ref(false)

const selectedHistoryBill = ref(null)


function closeViewBill() {

  showViewBillModal.value = false

  selectedHistoryBill.value = null

}


/* ============================================================
   BILL ITEMS
============================================================ */

function increaseQuantity(item) {

  item.quantity++

}


function decreaseQuantity(item) {

  if (item.quantity <= 1) {
    return
  }

  item.quantity--

}


function removeItem(item) {

  const index = billItems.value.findIndex(
    existing => existing.id === item.id
  )

  if (index !== -1) {

    billItems.value.splice(
      index,
      1
    )

  }

}


/* ============================================================
   CALCULATIONS
============================================================ */

const totalItems = computed(() => {

  return billItems.value.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  )

})


const subtotal = computed(() => {

  return billItems.value.reduce(
    (total, item) => {

      return total +
        (
          Number(item.quantity || 0) *
          Number(item.unitPrice || 0)
        )

    },
    0
  )

})


const grandTotal = computed(() => {

  const value =
    subtotal.value -
    Number(discount.value || 0)

  return Math.max(
    value,
    0
  )

})


/* ============================================================
   SAVE BILL
============================================================ */

async function saveBill() {

  if (!selectedStudent.value) {

    alert('Please select a student.')
    return

  }

  if (!billItems.value.length) {

    alert('Please scan at least one inventory item.')
    return

  }

  try {

    const response = await fetch(
      `${BASE_API}/inventory/billing/save-bill.php`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          student_id: selectedStudent.value.id,

          discount: Number(discount.value || 0),

          payment_status: paymentStatus.value,

          payment_method: paymentMethod.value,

          items: billItems.value.map(item => ({
            id: item.id || null,

            copy_id: item.copyId,

            quantity: Number(item.quantity || 1)
          }))
        })
      }
    )

    const result = await response.json()

    console.log(
      'Save bill response:',
      result
    )

    if (!response.ok || !result.success) {

      throw new Error(
        result.message ||
        'Failed to save bill'
      )
    }

    /*
     * Bill saved successfully
     */

    alert(
      `Bill ${result.bill.bill_no} saved successfully`
    )

    /*
     * Reload billing history
     */

    await loadBillingHistory()

    /*
     * TODO:
     * Print the saved bill here.
     */

    goToHistory()

  } catch (error) {

    console.error(
      'Save bill error:',
      error
    )

    alert(
      error.message ||
      'Failed to save bill'
    )
  }
}
/* ============================================================
   BILL NUMBER
============================================================ */

function generateBillNumber() {

  const number =
    billingHistory.value.length + 1

  billNumber.value =
    `INV-2026-${String(number).padStart(5, '0')}`

}


/* ============================================================
   FORMAT PRICE
============================================================ */

function formatPrice(value) {

  return Number(value || 0)
    .toLocaleString(
      'en-IN',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    )

}


/* ============================================================
   INITIALIZE
============================================================ */

onMounted(() => {

    loadBillingHistory()
})
onBeforeUnmount(() => {

    if (scannerCopyTimer) {
        clearTimeout(scannerCopyTimer)
    }

    if (billEventSource) {
        billEventSource.close()
        billEventSource = null
    }

})

</script>


<style scoped>

* {
  box-sizing: border-box;
}


/* ============================================================
   PAGE
============================================================ */

.inventory-billing-page {

  min-height: 100vh;

  padding: 24px;

  background: #f6f7fb;

  color: #1f2937;

}


/* ============================================================
   HEADER
============================================================ */

.page-header {

  display: flex;

  align-items: center;

  justify-content: space-between;

  margin-bottom: 24px;

}


.header-left {

  display: flex;

  align-items: center;

  gap: 14px;

}


.title-icon {

  width: 52px;

  height: 52px;

  border-radius: 14px;

  display: flex;

  align-items: center;

  justify-content: center;

  background: #eef2ff;

  color: #4f46e5;

  font-size: 22px;

}


.page-header h1 {

  margin: 0;

  font-size: 25px;

  font-weight: 700;

}


.page-header p {

  margin: 5px 0 0;

  font-size: 13px;

  color: #7b8494;

}


.btn-primary {

  border: none;

  background: #4f46e5;

  color: white;

  padding: 11px 18px;

  border-radius: 10px;

  font-size: 13px;

  font-weight: 600;

  cursor: pointer;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  transition: .2s;

}


.btn-primary:hover {

  background: #4338ca;

}


.btn-primary:disabled {

  opacity: .45;

  cursor: not-allowed;

}


.btn-secondary {

  border: 1px solid #dfe3ea;

  background: white;

  color: #374151;

  padding: 10px 16px;

  border-radius: 10px;

  font-size: 13px;

  font-weight: 600;

  cursor: pointer;

}


.btn-secondary:hover {

  background: #f8fafc;

}


.back-button {

  width: 40px;

  height: 40px;

  border: 1px solid #dfe3ea;

  background: white;

  color: #374151;

  border-radius: 10px;

  cursor: pointer;

}


.back-button:hover {

  background: #f3f4f6;

}


/* ============================================================
   SUMMARY CARDS
============================================================ */

.summary-cards {

  display: grid;

  grid-template-columns:
    repeat(4, minmax(0, 1fr));

  gap: 16px;

  margin-bottom: 22px;

}


.summary-card {

  background: white;

  border: 1px solid #e6e9ef;

  border-radius: 14px;

  padding: 18px;

  display: flex;

  align-items: center;

  gap: 14px;

}


.summary-card-icon {

  width: 44px;

  height: 44px;

  border-radius: 11px;

  display: flex;

  align-items: center;

  justify-content: center;

}


.summary-card-icon.purple {

  background: #eef2ff;

  color: #4f46e5;

}


.summary-card-icon.green {

  background: #ecfdf5;

  color: #059669;

}


.summary-card-icon.orange {

  background: #fff7ed;

  color: #ea580c;

}


.summary-card-icon.blue {

  background: #eff6ff;

  color: #2563eb;

}


.summary-card span {

  display: block;

  color: #7b8494;

  font-size: 12px;

}


.summary-card strong {

  display: block;

  margin-top: 4px;

  font-size: 20px;

}


/* ============================================================
   CARD
============================================================ */

.card {

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 15px;

  box-shadow:
    0 2px 8px rgba(15, 23, 42, .04);

  overflow: hidden;

}


.card-header {

  padding: 20px 22px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  border-bottom: 1px solid #eef0f4;

}


.card-header h2 {

  margin: 0;

  font-size: 17px;

}


.card-header h2 i {

  color: #4f46e5;

  margin-right: 8px;

}


.card-header p {

  margin: 5px 0 0;

  color: #7b8494;

  font-size: 12px;

}


/* ============================================================
   HISTORY
============================================================ */

.history-card {

  overflow: hidden;

}


.history-search {

  width: 280px;

  height: 40px;

  border: 1px solid #dfe3ea;

  border-radius: 9px;

  display: flex;

  align-items: center;

  padding: 0 11px;

  gap: 8px;

}


.history-search i {

  color: #9ca3af;

}


.history-search input {

  flex: 1;

  border: none;

  outline: none;

  font-size: 13px;

}


.table-wrapper {

  width: 100%;

  overflow-x: auto;

}


.billing-table {

  width: 100%;

  border-collapse: collapse;

}


.billing-table th {

  padding: 13px 16px;

  background: #f8f9fb;

  color: #6b7280;

  font-size: 11px;

  font-weight: 700;

  text-transform: uppercase;

  text-align: left;

  white-space: nowrap;

}


.billing-table td {

  padding: 15px 16px;

  border-top: 1px solid #eef0f4;

  font-size: 13px;

  color: #4b5563;

}


.bill-number {

  color: #4f46e5;

}


.history-student {

  display: flex;

  align-items: center;

  gap: 9px;

}


.history-student strong {

  display: block;

  color: #1f2937;

}


.history-student small {

  display: block;

  margin-top: 3px;

  color: #8a93a1;

}


.student-avatar {

  width: 36px;

  height: 36px;

  flex-shrink: 0;

  border-radius: 50%;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

  font-weight: 700;

}


.student-avatar.large {

  width: 52px;

  height: 52px;

  font-size: 17px;

}


.status-badge {

  padding: 5px 10px;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;

}


.status-badge.paid {

  background: #ecfdf5;

  color: #059669;

}


.status-badge.pending {

  background: #fff7ed;

  color: #ea580c;

}


.status-badge.partial {

  background: #eff6ff;

  color: #2563eb;

}


.action-buttons {

  display: flex;

  gap: 6px;

}


.action-btn {

  width: 32px;

  height: 32px;

  border: none;

  border-radius: 7px;

  cursor: pointer;

}


.action-btn.view {

  background: #eef2ff;

  color: #4f46e5;

}


.action-btn.print {

  background: #f3f4f6;

  color: #374151;

}


.empty-history {

  text-align: center;

  padding: 65px 20px !important;

}


.empty-history .empty-icon {

  width: 60px;

  height: 60px;

  margin: auto;

  border-radius: 50%;

  background: #f3f4f6;

  color: #9ca3af;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 23px;

}


.empty-history h3 {

  margin: 14px 0 5px;

}


.empty-history p {

  margin: 0;

  color: #9ca3af;

}


/* ============================================================
   STUDENT SELECTION
============================================================ */

.student-selection-card {

  max-width: 850px;

  margin: 30px auto;

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 16px;

  overflow: hidden;

}


.selection-header {

  padding: 25px;

  display: flex;

  align-items: center;

  gap: 14px;

  border-bottom: 1px solid #eef0f4;

}


.selection-icon {

  width: 48px;

  height: 48px;

  border-radius: 12px;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 21px;

}


.selection-header h2 {

  margin: 0;

  font-size: 18px;

}


.selection-header p {

  margin: 5px 0 0;

  color: #7b8494;

  font-size: 13px;

}


.student-search-container {

  padding: 24px 25px 15px;

}


.student-search-container label {

  display: block;

  margin-bottom: 8px;

  font-size: 13px;

  font-weight: 600;

}


.student-search-box {

  height: 48px;

  border: 1px solid #dfe3ea;

  border-radius: 10px;

  display: flex;

  align-items: center;

  padding: 0 14px;

  gap: 10px;

}


.student-search-box:focus-within {

  border-color: #4f46e5;

}


.student-search-box > i {

  color: #9ca3af;

}


.student-search-box input {

  flex: 1;

  border: none;

  outline: none;

  font-size: 14px;

}


.clear-search {

  border: none;

  background: transparent;

  color: #9ca3af;

  cursor: pointer;

}


.student-list {

  padding: 10px 25px 25px;

}


.student-list-item {

  display: flex;

  align-items: center;

  gap: 14px;

  padding: 14px;

  border: 1px solid #edf0f4;

  border-radius: 11px;

  margin-bottom: 9px;

  cursor: pointer;

  transition: .2s;

}


.student-list-item:hover {

  border-color: #cdd2ff;

  background: #fafaff;

  transform: translateY(-1px);

}


.student-list-info {

  flex: 1;

}


.student-list-info h3 {

  margin: 0;

  font-size: 14px;

  color: #1f2937;

}


.student-meta {

  display: flex;

  gap: 14px;

  margin-top: 6px;

  flex-wrap: wrap;

}


.student-meta span {

  font-size: 11px;

  color: #7b8494;

}


.student-meta i {

  margin-right: 4px;

}


.student-arrow {

  color: #9ca3af;

}


.student-empty {

  text-align: center;

  padding: 50px 20px;

}


.student-empty .empty-icon {

  width: 60px;

  height: 60px;

  margin: auto;

  border-radius: 50%;

  background: #f3f4f6;

  color: #9ca3af;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 23px;

}


.student-empty h3 {

  margin: 14px 0 5px;

}


.student-empty p {

  margin: 0;

  color: #9ca3af;

  font-size: 13px;

}


/* ============================================================
   BILL LAYOUT
============================================================ */

.bill-layout {

  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    360px;

  gap: 20px;

  align-items: start;

}


.bill-main {

  display: flex;

  flex-direction: column;

  gap: 20px;

}


.bill-sidebar {

  position: sticky;

  top: 20px;

  display: flex;

  flex-direction: column;

  gap: 15px;

}


/* ============================================================
   STUDENT CARD
============================================================ */

.change-student-btn {

  border: 1px solid #dfe3ea;

  background: white;

  color: #4f46e5;

  padding: 8px 12px;

  border-radius: 8px;

  cursor: pointer;

  font-size: 12px;

  font-weight: 600;

}


.selected-student {

  padding: 20px 22px;

  display: flex;

  align-items: center;

  gap: 14px;

}


.selected-student-info {

  flex: 1;

}


.selected-student-info h3 {

  margin: 0 0 7px;

  font-size: 17px;

}


.student-details {

  display: flex;

  gap: 16px;

  flex-wrap: wrap;

}


.student-details span {

  font-size: 12px;

  color: #6b7280;

}


.student-details i {

  color: #4f46e5;

  margin-right: 4px;

}


.bill-status {

  background: #ecfdf5;

  color: #059669;

  padding: 7px 11px;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;

}


.active-dot {

  display: inline-block;

  width: 7px;

  height: 7px;

  background: #10b981;

  border-radius: 50%;

  margin-right: 5px;

}


/* ============================================================
   PRODUCTS
============================================================ */

.products-empty {

  text-align: center;

  padding: 65px 20px;

}


.large-empty-icon {

  width: 72px;

  height: 72px;

  border-radius: 50%;

  margin: auto;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 28px;

}


.products-empty h3 {

  margin: 15px 0 6px;

}


.products-empty p {

  margin: 0;

  color: #8a93a1;

  font-size: 13px;

}


.scan-hint {

  display: inline-flex;

  align-items: center;

  gap: 8px;

  margin-top: 20px;

  padding: 9px 13px;

  background: #f8f9ff;

  border: 1px solid #e2e5ff;

  color: #5b5f82;

  border-radius: 8px;

  font-size: 11px;

}


.item-count {

  padding: 6px 10px;

  background: #eef2ff;

  color: #4f46e5;

  border-radius: 20px;

  font-size: 11px;

  font-weight: 700;

}


.products-table {

  width: 100%;

  border-collapse: collapse;

}


.products-table th {

  padding: 13px 15px;

  background: #f8f9fb;

  color: #6b7280;

  font-size: 10px;

  text-transform: uppercase;

  text-align: left;

  white-space: nowrap;

}


.products-table td {

  padding: 14px 15px;

  border-top: 1px solid #eef0f4;

  font-size: 13px;

}


.copy-id-cell {

  display: flex;

  align-items: center;

  gap: 8px;

}


.qr-small {

  width: 30px;

  height: 30px;

  background: #f3f4f6;

  border-radius: 6px;

  display: flex;

  align-items: center;

  justify-content: center;

}


.product-name strong {

  display: block;

}


.product-name small {

  display: block;

  margin-top: 3px;

  color: #8a93a1;

  font-size: 11px;

}


.category-badge {

  padding: 5px 9px;

  border-radius: 15px;

  font-size: 10px;

  font-weight: 700;

}


.category-badge.books {

  background: #eff6ff;

  color: #2563eb;

}


.category-badge.uniforms {

  background: #fdf4ff;

  color: #a21caf;

}


.category-badge.accessories {

  background: #fff7ed;

  color: #ea580c;

}


.quantity-control {

  display: inline-flex;

  align-items: center;

  border: 1px solid #e1e5eb;

  border-radius: 7px;

  overflow: hidden;

}


.quantity-control button {

  width: 27px;

  height: 27px;

  border: none;

  background: #f8fafc;

  cursor: pointer;

}


.quantity-control span {

  min-width: 30px;

  text-align: center;

  font-weight: 600;

}


.remove-item-btn {

  width: 31px;

  height: 31px;

  border: none;

  border-radius: 7px;

  background: #fff1f2;

  color: #e11d48;

  cursor: pointer;

}


/* ============================================================
   BILL SUMMARY
============================================================ */

.bill-summary-card {

  overflow: hidden;

}


.bill-summary-header {

  padding: 20px;

  display: flex;

  align-items: center;

  justify-content: space-between;

}


.bill-summary-header > div > span {

  font-size: 11px;

  color: #8a93a1;

}


.bill-summary-header h2 {

  margin: 4px 0 0;

  font-size: 17px;

}


.receipt-icon {

  width: 43px;

  height: 43px;

  border-radius: 11px;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

}


.summary-student {

  margin: 0 20px 18px;

  padding: 11px;

  background: #f8f9fb;

  border-radius: 9px;

  display: flex;

  align-items: center;

  gap: 9px;

}


.summary-student strong {

  display: block;

  font-size: 12px;

}


.summary-student span {

  display: block;

  margin-top: 3px;

  color: #8a93a1;

  font-size: 10px;

}


.amount-section {

  padding: 17px 20px;

  border-top: 1px solid #eef0f4;

  border-bottom: 1px solid #eef0f4;

}


.amount-row {

  display: flex;

  align-items: center;

  justify-content: space-between;

  margin-bottom: 13px;

  color: #6b7280;

  font-size: 13px;

}


.amount-row:last-child {

  margin-bottom: 0;

}


.amount-row strong {

  color: #1f2937;

}


.discount-box {

  width: 90px;

  height: 32px;

  border: 1px solid #dfe3ea;

  border-radius: 7px;

  display: flex;

  align-items: center;

}


.discount-box span {

  padding-left: 7px;

  color: #9ca3af;

}


.discount-box input {

  width: 100%;

  border: none;

  outline: none;

  padding: 5px;

  text-align: right;

}


.grand-total {

  padding: 19px 20px;

  display: flex;

  align-items: center;

  justify-content: space-between;

}


.grand-total span {

  font-weight: 600;

}


.grand-total strong {

  color: #4f46e5;

  font-size: 21px;

}


.payment-section {

  padding: 17px 20px;

  border-top: 1px solid #eef0f4;

}


.payment-section h3 {

  margin: 0 0 14px;

  font-size: 13px;

}


.form-group {

  margin-bottom: 13px;

}


.form-group:last-child {

  margin-bottom: 0;

}


.form-group label {

  display: block;

  margin-bottom: 6px;

  color: #4b5563;

  font-size: 11px;

  font-weight: 600;

}


.form-group select {

  width: 100%;

  height: 40px;

  border: 1px solid #dfe3ea;

  border-radius: 8px;

  padding: 0 10px;

  background: white;

  outline: none;

}


.save-section {

  padding: 18px 20px;

  border-top: 1px solid #eef0f4;

}


.save-bill-btn {

  width: 100%;

  justify-content: center;

  height: 45px;

}


/* ============================================================
   INFO
============================================================ */

.billing-info {

  padding: 15px;

  border-radius: 13px;

  background: #f8f9ff;

  border: 1px solid #e0e5ff;

  display: flex;

  gap: 11px;

}


.billing-info-icon {

  color: #4f46e5;

  font-size: 19px;

}


.billing-info h3 {

  margin: 0 0 5px;

  font-size: 12px;

}


.billing-info p {

  margin: 0;

  color: #6b7280;

  font-size: 11px;

  line-height: 1.5;

}


/* ============================================================
   HIDDEN QR INPUT
============================================================ */

.hidden-qr-input {

  position: fixed;

  left: -99999px;

  top: -99999px;

  width: 1px;

  height: 1px;

  opacity: 0;

  pointer-events: none;

}


/* ============================================================
   MODAL
============================================================ */

.modal-overlay {

  position: fixed;

  inset: 0;

  background: rgba(15, 23, 42, .55);

  z-index: 9999;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 20px;

}


.view-bill-modal {

  width: 100%;

  max-width: 500px;

  background: white;

  border-radius: 15px;

  overflow: hidden;

}


.modal-header {

  padding: 18px 20px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  border-bottom: 1px solid #eef0f4;

}


.modal-header h2 {

  margin: 0;

  font-size: 17px;

}


.modal-header p {

  margin: 4px 0 0;

  color: #8a93a1;

  font-size: 12px;

}


.modal-close {

  border: none;

  background: transparent;

  font-size: 25px;

  cursor: pointer;

  color: #6b7280;

}


.modal-body {

  padding: 22px;

}


.modal-student {

  padding: 14px;

  background: #f8f9fb;

  border-radius: 10px;

  display: flex;

  align-items: center;

  gap: 10px;

}


.modal-student strong {

  display: block;

}


.modal-student span {

  display: block;

  color: #8a93a1;

  margin-top: 3px;

  font-size: 11px;

}


.modal-total {

  margin-top: 18px;

  display: flex;

  align-items: center;

  justify-content: space-between;

}


.modal-total span {

  color: #6b7280;

}


.modal-total strong {

  color: #4f46e5;

  font-size: 21px;

}


.modal-footer {

  padding: 15px 20px;

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  border-top: 1px solid #eef0f4;

}


/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 1100px) {

  .summary-cards {

    grid-template-columns:
      repeat(2, 1fr);

  }


  .bill-layout {

    grid-template-columns: 1fr;

  }


  .bill-sidebar {

    position: static;

  }

}


@media (max-width: 700px) {

  .inventory-billing-page {

    padding: 14px;

  }


  .page-header {

    gap: 12px;

    align-items: flex-start;

  }


  .page-header h1 {

    font-size: 20px;

  }


  .summary-cards {

    grid-template-columns: 1fr;

  }


  .history-search {

    width: 100%;

    margin-top: 12px;

  }


  .card-header {

    align-items: flex-start;

    flex-direction: column;

    gap: 12px;

  }


  .student-meta {

    flex-direction: column;

    gap: 5px;

  }


  .selected-student {

    align-items: flex-start;

    flex-wrap: wrap;

  }


  .bill-status {

    width: 100%;

    text-align: center;

  }


  .change-student-btn {

    width: 100%;

  }

}

/* =========================================================
   BILL DETAILS - PRODUCTS
========================================================= */

.bill-products {
    margin-top: 22px;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    overflow: hidden;
    background: #fff;
}

.bill-products-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 18px;
    background: #f8f9fc;
    border-bottom: 1px solid #e5e7eb;
}

.bill-products-header h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #172033;
}

.bill-products-header span {
    padding: 5px 10px;
    border-radius: 20px;
    background: #eef0ff;
    color: #4f46e5;
    font-size: 12px;
    font-weight: 700;
}


/* Product list */

.bill-product-list {
    display: flex;
    flex-direction: column;
}

.bill-product-row {
    display: grid;
    grid-template-columns: minmax(180px, 1fr) 100px 70px 110px;
    align-items: center;
    gap: 15px;
    padding: 14px 18px;
    border-bottom: 1px solid #edf0f5;
}

.bill-product-row:last-child {
    border-bottom: none;
}


/* Product */

.bill-product-info {
    display: flex;
    align-items: center;
    gap: 11px;
}

.bill-product-number {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #eef0ff;
    color: #4f46e5;
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
}

.bill-product-info strong {
    display: block;
    font-size: 14px;
    color: #172033;
    margin-bottom: 3px;
}

.bill-product-info span {
    display: block;
    font-size: 11px;
    color: #8a93a6;
}


/* Category */

.bill-product-category {
    font-size: 12px;
    color: #697386;
    text-transform: capitalize;
}


/* Quantity */

.bill-product-qty {
    font-size: 12px;
    color: #697386;
}


/* Price */

.bill-product-price {
    text-align: right;
}

.bill-product-price span {
    display: block;
    font-size: 11px;
    color: #8a93a6;
}

.bill-product-price strong {
    display: block;
    margin-top: 2px;
    font-size: 14px;
    color: #172033;
}


/* No products */

.bill-no-products {
    padding: 30px;
    text-align: center;
    color: #8a93a6;
}

.bill-no-products i {
    font-size: 25px;
    margin-bottom: 8px;
}

.bill-no-products p {
    margin: 0;
    font-size: 13px;
}


/* =========================================================
   BILL SUMMARY
========================================================= */

.bill-summary {
    margin-top: 18px;
    padding: 16px 18px;
    border-radius: 14px;
    background: #f8f9fc;
}

.bill-summary-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 0;
    font-size: 13px;
    color: #697386;
}

.bill-summary-row strong {
    color: #172033;
}

.bill-summary-row.discount {
    color: #16a34a;
}

.bill-summary-row.discount strong {
    color: #16a34a;
}

.bill-summary-total {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 10px;
    padding-top: 13px;
    border-top: 1px solid #e1e5ec;
}

.bill-summary-total span {
    font-size: 15px;
    font-weight: 700;
    color: #172033;
}

.bill-summary-total strong {
    font-size: 20px;
    font-weight: 800;
    color: #4f46e5;
}


/* =========================================================
   PAYMENT
========================================================= */

.bill-payment-info {
    display: flex;
    gap: 35px;
    margin-top: 16px;
    padding: 14px 18px;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
}

.bill-payment-info div {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.bill-payment-info span {
    font-size: 11px;
    color: #8a93a6;
}

.bill-payment-info strong {
    font-size: 13px;
    color: #172033;
    text-transform: capitalize;
}


/* =========================================================
   MOBILE
========================================================= */

@media (max-width: 700px) {

    .bill-product-row {
        grid-template-columns: 1fr auto;
        gap: 10px;
    }

    .bill-product-category,
    .bill-product-qty {
        display: none;
    }

    .bill-product-price {
        grid-column: 2;
        grid-row: 1;
    }

    .bill-payment-info {
        flex-direction: column;
        gap: 12px;
    }
}
/* ============================================================
   GRADE & SECTION FILTERS
============================================================ */

.bill-filters {
  display: flex;
  align-items: flex-end;
  gap: 18px;
  margin-bottom: 24px;
  padding: 0 0 4px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 190px;
}

.filter-group label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.filter-group select {
  width: 100%;
  height: 42px;
  padding: 0 38px 0 13px;

  border: 1px solid #dfe3ea;
  border-radius: 9px;

  background-color: #ffffff;
  color: #1f2937;

  font-size: 13px;
  font-weight: 500;

  outline: none;
  cursor: pointer;

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;

  appearance: auto;
}

.filter-group select:hover {
  border-color: #aeb5c2;
}

.filter-group select:focus {
  border-color: #4f46e5;

  box-shadow:
    0 0 0 3px rgba(79, 70, 229, 0.10);
}

.filter-group select:disabled {
  background: #f5f6f8;
  color: #9ca3af;
  cursor: not-allowed;
  border-color: #e5e7eb;
}


/* ============================================================
   RESPONSIVE
============================================================ */

@media (max-width: 700px) {

  .bill-filters {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .filter-group {
    width: 100%;
  }

  .filter-group select {
    width: 100%;
  }

}

/* ============================================================
   QR SCANNER URL BANNER
============================================================ */

.scanner-url-banner {
  background: #ffffff;
  border: 1px solid #e6e9ef;
  border-radius: 14px;
  padding: 15px 18px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.scanner-url-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.scanner-url-icon {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: #eef2ff;
  color: #4f46e5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.scanner-url-info h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
}

.scanner-url-info p {
  margin: 3px 0 0;
  font-size: 12px;
  color: #6b7280;
}

.scanner-url-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 260px;
  max-width: 520px;
}

.scanner-url-input {
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #dfe3ea;
  border-radius: 9px;
  background: #f8f9fb;
  color: #1f2937;
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  outline: none;
}

.scanner-url-input:focus {
  border-color: #4f46e5;
  background: #ffffff;
}

.copy-link-btn {
  border: none;
  background: #4f46e5;
  color: #ffffff;
  height: 38px;
  padding: 0 15px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  transition: background 0.2s ease;
}

.copy-link-btn:hover {
  background: #4338ca;
}

.copy-link-btn.copied {
  background: #059669;
}

.sidebar-scanner-url {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.scanner-url-input.compact {
  height: 32px;
  font-size: 11px;
  padding: 0 9px;
}

.copy-link-btn.compact {
  height: 32px;
  padding: 0 10px;
  font-size: 11px;
}

@media (max-width: 700px) {
  .scanner-url-actions {
    width: 100%;
    max-width: none;
    min-width: 0;
  }
}
</style>
