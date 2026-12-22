<template>
  <div class="accounts-container">

    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-coins"></i>
    </div>

    <h1 class="title">
      Accounts Management
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYearName }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-graphics"
      @click="goToGraphics"
    >
      <i class="fas fa-chart-pie"></i>
      View Analytics
    </button>

    <button
      class="btn-expense"
      @click="showExpenseModal = true"
    >
      <i class="fas fa-plus-circle"></i>
      Add Expense
    </button>

  </div>

</div>

    <!-- ==================== FILTER BAR ==================== -->
    <div class="filter-bar">
      <div class="filter-group">
        <label>From Date</label>
        <input
          type="date"
          v-model="filterFrom"
          @change="filterMonth = ''"
        />
      </div>

      <div class="filter-group">
        <label>To Date</label>
        <input
          type="date"
          v-model="filterTo"
          @change="filterMonth = ''"
        />
      </div>

      <div class="filter-divider">OR</div>

      <div class="filter-group">
        <label>Month</label>
        <input
          type="month"
          v-model="filterMonth"
          @change="filterFrom = ''; filterTo = ''"
        />
      </div>

      <div class="filter-actions">
        <button class="btn-cancel" @click="clearFilters">
          <i class="fas fa-times"></i> Clear
        </button>
      </div>

      <div class="filter-active-badge" v-if="isFilterActive">
        <i class="fas fa-filter"></i>
        Showing: {{ filterRangeLabel }}
      </div>
    </div>

    <!-- Dashboard Cards -->
    <div class="cards-grid">
      <div class="stat-card income">
        <div class="stat-icon"><i class="fas fa-arrow-up"></i></div>
        <div class="stat-info">
          <h3>Total Income</h3>
          <p class="stat-number">₹ {{ formatCurrency(totalIncome) }}</p>
        </div>
      </div>

      <div class="stat-card expense">
        <div class="stat-icon"><i class="fas fa-arrow-down"></i></div>
        <div class="stat-info">
          <h3>Total Expenses</h3>
          <p class="stat-number">₹ {{ formatCurrency(totalExpense) }}</p>
        </div>
      </div>

      <!-- <div class="stat-card pending">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-info">
          <h3>Pending Fees</h3>
          <p class="stat-number">₹ {{ formatCurrency(pendingFees) }}</p>
          <span class="stat-trend warning">
            <i class="fas fa-exclamation-triangle"></i>
            {{ studentSummary.pending }} students
          </span>
        </div>
      </div> -->

      <div class="stat-card profit">
        <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
        <div class="stat-info">
          <h3>Net Profit</h3>
          <p class="stat-number">₹ {{ formatCurrency(netProfit) }}</p>
        </div>
      </div>
    </div>

    <!-- Income Table -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-hand-holding-usd"></i> Income Records</h2>
        <div class="table-header-actions">
          <label class="page-size-control">
            <span>Show</span>
            <select
              v-model.number="incomePagination.pageSize"
              class="page-size-select"
              aria-label="Income records per page"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>entries</span>
          </label>
          <span class="table-count">{{ filteredIncomeList.length }} entries</span>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Source</th>
              <th>Description</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="income in incomePagination.paginated" :key="income.id">
              <td>{{ income.date }}</td>
              <td>{{ income.source }}</td>
              <td>{{ income.description }}</td>
              <td class="income-text">₹ {{ formatCurrency(income.amount) }}</td>
            </tr>
            <tr v-if="filteredIncomeList.length === 0">
              <td colspan="4" class="empty-state">No income records found</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredIncomeList.length > 0" class="pagination-section">
        <div class="pagination-info">
          Showing {{ incomePagination.start }} - {{ incomePagination.end }} of {{ filteredIncomeList.length }} entries
        </div>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-btn"
            :disabled="incomePagination.currentPage === 1"
            @click="incomePagination.prevPage"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <span class="page-info">
            Page {{ incomePagination.currentPage }} of {{ incomePagination.totalPages }}
          </span>
          <button
            type="button"
            class="page-btn"
            :disabled="incomePagination.currentPage >= incomePagination.totalPages"
            @click="incomePagination.nextPage"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Expense Table -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-receipt"></i> Expense Records</h2>
        <div class="table-header-actions">
          <label class="page-size-control">
            <span>Show</span>
            <select
              v-model.number="expensePagination.pageSize"
              class="page-size-select"
              aria-label="Expense records per page"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>entries</span>
          </label>
          <span class="table-count">{{ filteredExpenseList.length }} entries</span>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="expense in expensePagination.paginated" :key="expense.id">
              <td>{{ expense.date }}</td>
              <td>{{ expense.category }}</td>
              <td>{{ expense.description }}</td>
              <td class="expense-text">₹ {{ formatCurrency(expense.amount) }}</td>
            </tr>
            <tr v-if="filteredExpenseList.length === 0">
              <td colspan="4" class="empty-state">No expense records found</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredExpenseList.length > 0" class="pagination-section">
        <div class="pagination-info">
          Showing {{ expensePagination.start }} - {{ expensePagination.end }} of {{ filteredExpenseList.length }} entries
        </div>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-btn"
            :disabled="expensePagination.currentPage === 1"
            @click="expensePagination.prevPage"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <span class="page-info">
            Page {{ expensePagination.currentPage }} of {{ expensePagination.totalPages }}
          </span>
          <button
            type="button"
            class="page-btn"
            :disabled="expensePagination.currentPage >= expensePagination.totalPages"
            @click="expensePagination.nextPage"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Teacher Salary Payments -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-user-tie"></i> Teacher Salary Payments</h2>
        <div class="table-header-actions">
          <label class="page-size-control">
            <span>Show</span>
            <select
              v-model.number="salaryPagination.pageSize"
              class="page-size-select"
              aria-label="Salary records per page"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>entries</span>
          </label>
          <span class="table-count">{{ filteredSalaryPayments.length }} entries</span>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Teacher</th>
              <th>Month</th>
              <th>Salary</th>
              <th>Paid Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="salary in salaryPagination.paginated" :key="salary.id">
              <td>{{ salary.teacher }}</td>
              <td>{{ salary.month }}</td>
              <td>₹ {{ formatCurrency(salary.amount) }}</td>
              <td>{{ salary.paid_date }}</td>
              <td>
                <span class="status-paid">
                  <i class="fas fa-check-circle"></i> {{ salary.status }}
                </span>
              </td>
            </tr>
            <tr v-if="filteredSalaryPayments.length === 0">
              <td colspan="5" class="empty-state">No salary records found</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredSalaryPayments.length > 0" class="pagination-section">
        <div class="pagination-info">
          Showing {{ salaryPagination.start }} - {{ salaryPagination.end }} of {{ filteredSalaryPayments.length }} entries
        </div>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-btn"
            :disabled="salaryPagination.currentPage === 1"
            @click="salaryPagination.prevPage"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <span class="page-info">
            Page {{ salaryPagination.currentPage }} of {{ salaryPagination.totalPages }}
          </span>
          <button
            type="button"
            class="page-btn"
            :disabled="salaryPagination.currentPage >= salaryPagination.totalPages"
            @click="salaryPagination.nextPage"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Profit/Loss Summary -->
    <div class="cards-grid" style="grid-template-columns: repeat(3, 1fr);">
      <div class="stat-card income">
        <div class="stat-icon"><i class="fas fa-arrow-up"></i></div>
        <div class="stat-info">
          <h3>Total Income</h3>
          <p class="stat-number">₹ {{ formatCurrency(totalIncome) }}</p>
        </div>
      </div>

      <div class="stat-card expense">
        <div class="stat-icon"><i class="fas fa-arrow-down"></i></div>
        <div class="stat-info">
          <h3>Total Expense</h3>
          <p class="stat-number">₹ {{ formatCurrency(totalExpense) }}</p>
        </div>
      </div>

      <div class="stat-card profit">
        <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
        <div class="stat-info">
          <h3>Net Profit</h3>
          <p class="stat-number">₹ {{ formatCurrency(netProfit) }}</p>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-history"></i> Recent Transactions</h2>
        <div class="table-header-actions">
          <label class="page-size-control">
            <span>Show</span>
            <select
              v-model.number="transactionPagination.pageSize"
              class="page-size-select"
              aria-label="Recent transactions per page"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>entries</span>
          </label>
          <span class="table-count">{{ recentTransactions.length }} entries</span>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Type</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(transaction, index) in transactionPagination.paginated" :key="index">
              <td>{{ transaction.date }}</td>
              <td>{{ transaction.title }}</td>
              <td>
                <span :class="transaction.type === 'Income' ? 'income-badge' : 'expense-badge'">
                  <i :class="transaction.type === 'Income' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ transaction.type }}
                </span>
              </td>
              <td>₹ {{ formatCurrency(transaction.amount) }}</td>
            </tr>
            <tr v-if="recentTransactions.length === 0">
              <td colspan="4" class="empty-state">No transactions found</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="recentTransactions.length > 0" class="pagination-section">
        <div class="pagination-info">
          Showing {{ transactionPagination.start }} - {{ transactionPagination.end }} of {{ recentTransactions.length }} entries
        </div>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-btn"
            :disabled="transactionPagination.currentPage === 1"
            @click="transactionPagination.prevPage"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <span class="page-info">
            Page {{ transactionPagination.currentPage }} of {{ transactionPagination.totalPages }}
          </span>
          <button
            type="button"
            class="page-btn"
            :disabled="transactionPagination.currentPage >= transactionPagination.totalPages"
            @click="transactionPagination.nextPage"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Add Expense Modal -->
    <div v-if="showExpenseModal" class="modal-overlay" @click.self="showExpenseModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2><i class="fas fa-receipt"></i> Add Expense</h2>
          <button class="modal-close" @click="showExpenseModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Category</label>
            <input
              v-model="expenseForm.category"
              type="text"
              placeholder="Enter expense category"
            />
          </div>
          <div class="form-group">
            <label>Description</label>
            <input v-model="expenseForm.description" placeholder="Brief description" />
          </div>
          <div class="form-group">
            <label>Amount (₹)</label>
            <input type="number" v-model="expenseForm.amount" placeholder="Enter amount" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="showExpenseModal = false">Cancel</button>
          <button class="btn-expense" @click="saveExpense">Save Expense</button>
        </div>
      </div>
    </div>

  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, watch, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'

// ==================== ROUTER ====================
const router = useRouter()

// ==================== STATE ====================

const showExpenseModal = ref(false)
const studentSummary = ref({
  pending: 0,
  total_pending_amount: 0
})
const incomeList = ref([])
const expenseList = ref([])
const feeCollectionList = ref([])
const salaryPayments = ref([])
const activeAcademicYearId = ref(null)
const activeAcademicYearName = ref('')



const expenseForm = ref({ category: '', description: '', amount: '' })

// ==================== FILTER STATE ====================
// From/To date-range filter and Month filter are mutually exclusive.
// Selecting one clears the other (handled via @change in the template).
const filterFrom = ref('')
const filterTo = ref('')
const filterMonth = ref('') // format: YYYY-MM

const isFilterActive = computed(() =>
  !!(filterFrom.value || filterTo.value || filterMonth.value)
)

const clearFilters = () => {
  filterFrom.value = ''
  filterTo.value = ''
  filterMonth.value = ''
}

// Resolves the current effective [from, to] date bounds (as Date objects,
// inclusive) based on whichever filter mode is active.
const effectiveRange = computed(() => {
  if (filterMonth.value) {
    const [year, month] = filterMonth.value.split('-').map(Number)
    const from = new Date(year, month - 1, 1)
    const to = new Date(year, month, 0) // last day of month
    to.setHours(23, 59, 59, 999)
    return { from, to }
  }

  const from = filterFrom.value ? new Date(filterFrom.value) : null
  const to = filterTo.value ? new Date(filterTo.value) : null
  if (to) to.setHours(23, 59, 59, 999)

  return { from, to }
})

const filterRangeLabel = computed(() => {
  if (filterMonth.value) {
    const [year, month] = filterMonth.value.split('-').map(Number)
    const d = new Date(year, month - 1, 1)
    return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  }
  if (filterFrom.value && filterTo.value) {
    return `${filterFrom.value} to ${filterTo.value}`
  }
  if (filterFrom.value) return `From ${filterFrom.value}`
  if (filterTo.value) return `Until ${filterTo.value}`
  return ''
})

// Generic helper: does dateStr fall within the active filter range?
// Records with a missing/invalid date are excluded once a filter is active.
const isWithinFilter = (dateStr) => {
  if (!isFilterActive.value) return true
  if (!dateStr || dateStr === '-') return false

  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return false

  const { from, to } = effectiveRange.value

  if (from && date < from) return false
  if (to && date > to) return false

  return true
}

// ==================== FILTERED LISTS ====================
const filteredIncomeList = computed(() =>
  incomeList.value.filter(item => isWithinFilter(item.date))
)

const filteredExpenseList = computed(() => {
  const regularExpenses = expenseList.value
    .filter(item => item.source_type !== 'salary' && isWithinFilter(item.date))

  const salaryExpenses = filteredSalaryPayments.value.map(salary => ({
    id: `sal-${salary.id}`,
    date: salary.paid_date || '-',
    category: 'Teacher Salary',
    description: salary.month
      ? `${salary.teacher || 'Teacher'} (${salary.month})`
      : (salary.teacher || 'Teacher'),
    amount: Number(salary.amount || 0),
    source_type: 'salary'
  }))

  return [...regularExpenses, ...salaryExpenses].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  )
})

const filteredSalaryPayments = computed(() =>
  salaryPayments.value.filter(item => isWithinFilter(item.paid_date))
)

// ==================== COMPUTED (now driven by filtered lists) ====================
const totalIncome = computed(() =>
  filteredIncomeList.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const totalExpense = computed(() =>
  filteredExpenseList.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const netProfit = computed(() => totalIncome.value - totalExpense.value)

const recentTransactions = computed(() => {
  const all = [
    ...filteredIncomeList.value.map(i => ({ ...i, type: 'Income', title: i.source })),
    ...filteredExpenseList.value.map(e => ({
      ...e,
      type: 'Expense',
      title: e.source_type === 'salary' && e.description
        ? `Teacher Salary - ${e.description}`
        : e.category
    }))
  ]
  return all.sort((a, b) => new Date(b.date) - new Date(a.date))
})

// ==================== PAGINATION ====================
const pageSizeOptions = [10, 20, 30, 100]

const createPagination = (items) => {
  const pageSize = ref(10)
  const currentPage = ref(1)

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(items.value.length / pageSize.value))
  )

  const paginated = computed(() => {
    const startIdx = (currentPage.value - 1) * pageSize.value
    return items.value.slice(startIdx, startIdx + pageSize.value)
  })

  const start = computed(() =>
    items.value.length === 0 ? 0 : (currentPage.value - 1) * pageSize.value + 1
  )

  const end = computed(() =>
    Math.min(currentPage.value * pageSize.value, items.value.length)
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

  watch([pageSize, filterFrom, filterTo, filterMonth], () => {
    currentPage.value = 1
  })

  watch(totalPages, (newTotal) => {
    if (currentPage.value > newTotal) {
      currentPage.value = newTotal
    }
  })

  return reactive({
    pageSize,
    currentPage,
    totalPages,
    paginated,
    start,
    end,
    prevPage,
    nextPage
  })
}

const incomePagination = createPagination(filteredIncomeList)
const expensePagination = createPagination(filteredExpenseList)
const salaryPagination = createPagination(filteredSalaryPayments)
const transactionPagination = createPagination(recentTransactions)

// ==================== NAVIGATION ====================
const goToGraphics = () => {
  router.push('/AccountGraphics')
}

// ==================== DATA LOADING ====================
const loadStudentSummary = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/accounts/student_payment_summary.php`,
      {
        params: {
          academic_year_id: activeAcademicYearId.value
        }
      }
    )

    if (res.data.success) {
      studentSummary.value = res.data.data
    }
  } catch (err) {
    console.error(err)
  }
}

const loadExpenses = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/get_expenses.php`
    )

    if (res.data.success) {
      expenseList.value = res.data.data.map(item => ({
        id: item.id,
        date: item.expense_date,
        category: item.category,
        description: item.description,
        amount: Number(item.amount),
        source_type: item.source_type || 'expense'
      }))
    }
  } catch(err) {
    console.error(err)
  }
}

const loadFeeIncome = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/list.php`)

    if (res.data.success) {
      incomeList.value = res.data.data
        .filter(student => {
          return student.paymentHistory &&
                 student.paymentHistory.length > 0
        })
        .map(student => {
          const latestPayment =
            student.paymentHistory[
              student.paymentHistory.length - 1
            ]

          const totalPaid = Object.values(
            student.termPayments || {}
          ).reduce((sum, amt) => sum + Number(amt || 0), 0)

          return {
            id: student.id,
            date: latestPayment?.date || '-',
            source: 'Student Fees',
            description: student.name,
            amount: totalPaid
          }
        })
    }
  } catch (err) {
    console.error(err)
  }
}

const loadFeeCollection = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/list.php`
    )

    if (res.data.success) {
      feeCollectionList.value = res.data.data.map(student => ({
        id: student.id,
        student: student.name,
        grade: student.grade,
        term: 'All Terms',
        amount: Number(student.total_paid || 0),
        pending: Number(student.pending_fee || 0),
        date: student.last_payment_date || '-'
      }))
    }
  } catch (err) {
    console.error(err)
  }
}

const loadSalaryPayments = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/fees/get_salary_payments.php`
    )
    salaryPayments.value = res.data.data || []
  } catch (err) {
    console.error(err)
  }
}

const loadAcademicYears = async () => {
    try {

        const res = await axios.get(
            `${BASE_API}/academic_years/list.php`
        )

        if (res.data.success) {

            const activeYear = res.data.data.find(
                y => Number(y.is_active) === 1
            )

            if (activeYear) {

                activeAcademicYearId.value = activeYear.id
                activeAcademicYearName.value = activeYear.academic_year

            }

        }

    } catch (err) {
        console.error(err)
    }
}

// ==================== METHODS ====================
const formatCurrency = (value) => {
  return Number(value).toLocaleString('en-IN')
}

const saveExpense = async () => {
  if (!expenseForm.value.category || !expenseForm.value.amount) {
    alert('Please fill all fields')
    return
  }

  try {
    const res = await axios.post(
      `${BASE_API}/fees/add_expense.php`,
      expenseForm.value
    )

    if(res.data.success) {
      await loadExpenses()
      expenseForm.value = {
        category:'',
        description:'',
        amount:''
      }
      showExpenseModal.value = false
      alert('Expense Added')
    } else {
      alert(res.data?.message || 'Save Failed')
    }
  } catch(err) {
    console.error(err)
    alert('Save Failed')
  }
}

// ==================== ON MOUNT ====================
onMounted(async () => {
  await loadAcademicYears()
  await loadStudentSummary()
  await loadFeeIncome()
  await loadFeeCollection()
  await loadSalaryPayments()
  await loadExpenses()
})
</script>

<style scoped>
/* ==================== GLOBAL ==================== */
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.accounts-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  padding: 20px 28px;
  background: #f8fafc;
  min-height: 100vh;
}

@media (max-width: 768px) {
  .accounts-container { padding: 14px 18px 14px 24px; }
}
@media (max-width: 480px) {
  .accounts-container { padding: 10px 14px; }
}

/* ==================== HEADER ==================== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 14px;
}

.new-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.title {
  font-size: 1.4rem;
  font-weight: 700;
  background: linear-gradient(135deg, #1e293b, #2d3a4f);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.title i {
  margin-right: 8px;
  background: none;
  -webkit-background-clip: unset;
  color: #3b82f6;
}

.active-year-badge {
  background: #2563eb;
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ==================== FILTER BAR ==================== */
.filter-bar {
  background: white;
  border-radius: 18px;
  padding: 14px 18px;
  margin-bottom: 22px;
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(203, 213, 225, 0.4);
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filter-group label {
  font-weight: 600;
  font-size: 0.72rem;
  color: #334155;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.filter-group input {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.85rem;
  transition: border-color 0.2s;
}

.filter-group input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.filter-divider {
  font-size: 0.72rem;
  font-weight: 700;
  color: #94a3b8;
  padding-bottom: 9px;
}

.filter-actions {
  padding-bottom: 1px;
}

.filter-active-badge {
  background: #eef2ff;
  color: #3730a3;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-active-badge {
    margin-left: 0;
  }
}

/* ==================== BUTTONS ==================== */
.btn-graphics {
  background: linear-gradient(105deg, #8b5cf6, #7c3aed);
  border: none;
  padding: 9px 20px;
  border-radius: 32px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  font-size: 0.78rem;
}

.btn-graphics:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.35);
}

.btn-income {
  background: linear-gradient(105deg, #10b981, #059669);
  border: none;
  padding: 9px 20px;
  border-radius: 32px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  font-size: 0.78rem;
}

.btn-income:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
}

.btn-expense {
  background: linear-gradient(105deg, #ef4444, #dc2626);
  border: none;
  padding: 9px 20px;
  border-radius: 32px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  font-size: 0.78rem;
}

.btn-expense:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(239, 68, 68, 0.35);
}

.btn-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 7px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn-cancel:hover {
  background: #e2e8f0;
}

/* ==================== STAT CARDS ==================== */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 18px;
  margin-bottom: 28px;
}

.stat-card {
  background: white;
  border-radius: 22px;
  padding: 18px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(203, 213, 225, 0.4);
  transition: 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 13px 22px rgba(0, 0, 0, 0.08);
}

.stat-card.income { border-left: 4px solid #10b981; }
.stat-card.expense { border-left: 4px solid #ef4444; }
.stat-card.pending { border-left: 4px solid #f59e0b; }
.stat-card.profit { border-left: 4px solid #3b82f6; }

.stat-icon {
  font-size: 1.6rem;
  background: #eef2ff;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24px;
  color: #3b82f6;
}

.stat-card.income .stat-icon { background: #d1fae5; color: #059669; }
.stat-card.expense .stat-icon { background: #fee2e2; color: #dc2626; }
.stat-card.pending .stat-icon { background: #fef3c7; color: #d97706; }
.stat-card.profit .stat-icon { background: #dbeafe; color: #2563eb; }

.stat-info h3 {
  font-size: 0.78rem;
  font-weight: 500;
  color: #475569;
  margin-bottom: 4px;
}

.stat-number {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
}

.stat-trend {
  font-size: 0.7rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 12px;
  margin-top: 4px;
}

.stat-trend.warning {
  color: #d97706;
  background: #fef3c7;
}

/* ==================== TABLES ==================== */
.table-container {
  background: white;
  border-radius: 22px;
  padding: 16px 0;
  margin-bottom: 22px;
  overflow-x: auto;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
}

.table-header {
  display: flex;
  justify-content: space-between;
  padding: 0 20px 14px 20px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
}

.table-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.table-header h2 i {
  color: #3b82f6;
  margin-right: 8px;
}

.table-count {
  background: #eef2ff;
  padding: 4px 12px;
  border-radius: 32px;
  font-size: 0.72rem;
  font-weight: 500;
  color: #475569;
}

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

.responsive-table {
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  border-collapse: collapse;
}

.modern-table th,
.modern-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #334155;
  font-size: 0.78rem;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

.income-text {
  color: #10b981;
  font-weight: 600;
}

.expense-text {
  color: #ef4444;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-style: italic;
}

/* ==================== BADGES ==================== */
.status-paid {
  background: #dcfce7;
  color: #15803d;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.income-badge {
  background: #dcfce7;
  color: #15803d;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.expense-badge {
  background: #fee2e2;
  color: #dc2626;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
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
  max-width: 480px;
  border-radius: 26px;
  overflow-y: auto;
  max-height: 90vh;
  animation: fadeSlide 0.2s ease;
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
}

.modal-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.modal-header h2 i {
  color: #3b82f6;
  margin-right: 8px;
}

.modal-close {
  font-size: 26px;
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 0 4px;
}

.modal-close:hover {
  color: #1e293b;
}

.modal-body {
  padding: 20px;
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
  font-size: 0.78rem;
  color: #334155;
}

.form-group input,
.form-group select {
  padding: 9px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-family: inherit;
  font-size: 0.9rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.modal-footer {
  padding: 14px 20px;
  background: #f9fafb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #eef2ff;
}

/* ==================== RESPONSIVE ==================== */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .cards-grid {
    grid-template-columns: 1fr 1fr;
  }

  .modal-content {
    width: 95%;
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }

  .stat-number {
    font-size: 1.3rem;
  }

  .title {
    font-size: 1.1rem;
  }

  .active-year-badge {
    font-size: 12px;
    padding: 4px 12px;
  }

  .btn-graphics,
  .btn-income,
  .btn-expense {
    padding: 7px 14px;
    font-size: 0.7rem;
  }

  .modern-table th,
  .modern-table td {
    padding: 10px 12px;
    font-size: 0.78rem;
  }
}
</style>
