<template>
  <div class="graphics-container">
    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-chart-pie"></i>
    </div>

    <h1 class="title">
      Fee Payment Analytics
    </h1>

    <span class="active-year-badge">
      <i class="fas fa-calendar-alt"></i>
      {{ activeAcademicYear || 'No Active Academic Year' }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-back"
      @click="goBack"
    >
      <i class="fas fa-arrow-left"></i>
      Back to Accounts
    </button>

    <button
      class="btn-export"
      @click="exportAllCharts"
    >
      <i class="fas fa-file-export"></i>
      Export All
    </button>

  </div>

</div>

    <!-- Date Filter Controls -->
    <div class="filter-section">
      <div class="filter-controls">
        <div class="filter-group">
          <label><i class="fas fa-calendar-day"></i> Date Range</label>
          <div class="date-range">
            <input type="date" v-model="dateRange.from" class="date-input" />
            <span class="date-separator">to</span>
            <input type="date" v-model="dateRange.to" class="date-input" />
          </div>
        </div>

        <div class="filter-group">
          <label><i class="fas fa-clock"></i> View By</label>
          <select v-model="chartPeriod" class="period-select">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <button class="btn-apply" @click="applyFilters">
          <i class="fas fa-filter"></i> Apply Filters
        </button>
        <button class="btn-reset" @click="resetFilters">
          <i class="fas fa-undo"></i> Reset
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="cards-grid">
      <div class="stat-card income">
        <div class="stat-icon"><i class="fas fa-arrow-up"></i></div>
        <div class="stat-info">
          <h3>Total Income</h3>
          <p class="stat-number">₹ {{ formatCurrency(filteredTotalIncome) }}</p>
        </div>
      </div>

      <div class="stat-card expense">
        <div class="stat-icon"><i class="fas fa-arrow-down"></i></div>
        <div class="stat-info">
          <h3>Total Expenses</h3>
          <p class="stat-number">₹ {{ formatCurrency(filteredTotalExpense) }}</p>
        </div>
      </div>

      <!-- <div class="stat-card pending">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-info">
          <h3>Pending Fees</h3>
          <p class="stat-number">₹ {{ formatCurrency(studentSummary.total_pending_amount || 0) }}</p>
          <span class="stat-trend warning">
            <i class="fas fa-exclamation-triangle"></i>
            {{ studentSummary.pending || 0 }} students
          </span>
        </div>
      </div> -->

      <div class="stat-card profit">
        <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
        <div class="stat-info">
          <h3>Net Profit</h3>
          <p class="stat-number">₹ {{ formatCurrency(filteredNetProfit) }}</p>
        </div>
      </div>
    </div>

    <!-- Charts Grid -->
    <div class="charts-grid">
      <!-- Income vs Expense Chart -->
      <div class="chart-card large">
        <div class="chart-header">
          <h3><i class="fas fa-chart-bar"></i> Income vs Expenses</h3>
        </div>
        <div class="chart-wrapper">
          <canvas ref="incomeExpenseChart"></canvas>
        </div>
      </div>

      <!-- Revenue Distribution Chart -->
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-pie"></i> Revenue Distribution</h3>
        </div>
        <div class="chart-wrapper">
          <canvas ref="revenueDistributionChart"></canvas>
        </div>
      </div>

      <!-- Expense Breakdown Chart -->
      <div class="chart-card">
        <div class="chart-header">
          <h3><i class="fas fa-chart-doughnut"></i> Expense Breakdown</h3>
        </div>
        <div class="chart-wrapper">
          <canvas ref="expenseBreakdownChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Payment History Table -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-history"></i> Fee Payment History</h2>
        <div class="table-controls">
          <label class="page-size-control">
            <span>Show</span>
            <select
              v-model.number="pageSize"
              class="page-size-select"
              aria-label="Payment records per page"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
            <span>entries</span>
          </label>
          <span class="table-count">{{ filteredPaymentHistory.length }} entries</span>
          <button class="btn-export-table" @click="exportTableData">
            <i class="fas fa-file-excel"></i> Export
          </button>
        </div>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Term</th>
              <th>Amount</th>
              <th>Payment Date</th>
              <th>Method</th>

            </tr>
          </thead>
          <tbody>
            <tr v-for="(payment, index) in paginatedHistory" :key="index">
              <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
              <td>{{ payment.student_id || '-' }}</td>
              <td>{{ payment.student_name || '-' }}</td>
              <td>{{ payment.term_name || '-' }}</td>
              <td class="income-text">₹ {{ formatCurrency(payment.amount) }}</td>
              <td>{{ payment.payment_date || '-' }}</td>
              <td><span class="method-badge">{{ payment.payment_method || 'Cash' }}</span></td>

            </tr>
            <tr v-if="paginatedHistory.length === 0">
              <td colspan="7" class="empty-state">No payment records found for the selected filters</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-section" v-if="filteredPaymentHistory.length > 0">
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * pageSize + 1 }} -
          {{ Math.min(currentPage * pageSize, filteredPaymentHistory.length) }}
          of {{ filteredPaymentHistory.length }} entries
        </div>
        <div class="pagination-controls">
          <button type="button" @click="prevPage" :disabled="currentPage === 1" class="page-btn">
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
          <button type="button" @click="nextPage" :disabled="currentPage >= totalPages" class="page-btn">
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const router = useRouter()

// ==================== STATE ====================
// const activeAcademicYearId = ref(null)
const activeAcademicYearName = ref('')
const chartPeriod = ref('monthly')
const studentSummary = ref({
  pending: 0,
  total_pending_amount: 0
})

const dateRange = ref({
  from: '',
  to: ''
})
const activeDateFilter = ref({
  from: '',
  to: ''
})

const incomeList = ref([])
const expenseList = ref([])

const salaryPayments = ref([])

const paymentHistory = ref([])
const filteredPaymentHistory = ref([])

// Pagination
const pageSizeOptions = [10, 20, 30, 100]
const currentPage = ref(1)
const pageSize = ref(10)

// Chart references
const incomeExpenseChart = ref(null)
const revenueDistributionChart = ref(null)
const expenseBreakdownChart = ref(null)

let chartInstances = {
  incomeExpense: null,
  revenueDistribution: null,
  expenseBreakdown: null
}

// ==================== COMPUTED ====================
const allExpenses = computed(() => [
  ...expenseList.value
    .filter(item => item.source_type !== 'salary')
    .map(item => ({
      id: `exp-${item.id}`,
      date: item.date || item.expense_date || '',
      category: item.category || 'Other',
      description: item.description || '',
      amount: Number(item.amount || 0),
      source_type: 'expense'
    })),
  ...salaryPayments.value.map(salary => ({
    id: `sal-${salary.id}`,
    date: salary.paid_date || salary.date || '',
    category: 'Salary',
    description: salary.teacher_name || salary.teacher || 'Teacher Salary',
    amount: Number(salary.amount || 0),
    source_type: 'salary'
  }))
])

const filteredExpenses = computed(() =>
  allExpenses.value.filter(item => {
    if (activeDateFilter.value.from && (!item.date || item.date < activeDateFilter.value.from)) {
      return false
    }
    if (activeDateFilter.value.to && (!item.date || item.date > activeDateFilter.value.to)) {
      return false
    }
    return true
  })
)

const filteredTotalIncome = computed(() =>
  filteredPaymentHistory.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const filteredTotalExpense = computed(() =>
  filteredExpenses.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const filteredNetProfit = computed(() => filteredTotalIncome.value - filteredTotalExpense.value)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredPaymentHistory.value.length / pageSize.value)))

const paginatedHistory = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredPaymentHistory.value.slice(start, end)
})

// ==================== METHODS ====================
const formatCurrency = (value) => {
  return Number(value || 0).toLocaleString('en-IN')
}

const goBack = () => {
  router.push('/AccountsPage')
}

const exportAllCharts = () => {
  const charts = ['incomeExpenseChart', 'revenueDistributionChart', 'expenseBreakdownChart']
  charts.forEach(refName => {
    const canvas = document.querySelector(`[ref="${refName}"]`)
    if (canvas) {
      const link = document.createElement('a')
      link.download = `${refName}.png`
      link.href = canvas.toDataURL('image/png', 1.0)
      link.click()
    }
  })
}

const exportTableData = () => {
  const headers = ['Student ID', 'Student Name', 'Term', 'Amount', 'Payment Date',
                    'Method', 'Remarks', 'Receipt No', 'Van Fee', 'RTE Fee', 'Discount', 'Additional Fees']

  const csvContent = [
    headers.join(','),
    ...filteredPaymentHistory.value.map(row => [
      row.student_id || '',
      row.student_name || '',
      row.term_name || '',
      row.amount || 0,
      row.payment_date || '',
      row.payment_method || 'Cash',
      row.remarks || '',
      row.receipt_no || '',
      row.van_fee || 0,
      row.rte_fee || 0,
      row.discount || 0,
      row.additional_fees || 0
    ].join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `payment_history_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  window.URL.revokeObjectURL(url)
}

const applyFilters = () => {
  activeDateFilter.value = { ...dateRange.value }
  filterPayments()
  nextTick(() => {
    createAllCharts()
  })
  currentPage.value = 1
}

const resetFilters = () => {
  dateRange.value = { from: '', to: '' }
  activeDateFilter.value = { from: '', to: '' }
  chartPeriod.value = 'monthly'
  filteredPaymentHistory.value = [...paymentHistory.value]
  currentPage.value = 1
  nextTick(() => {
    createAllCharts()
  })
}

const filterPayments = () => {
  let filtered = [...paymentHistory.value]

  if (dateRange.value.from) {
    filtered = filtered.filter(p =>
      p.payment_date && p.payment_date >= dateRange.value.from
    )
  }

  if (dateRange.value.to) {
    filtered = filtered.filter(p =>
      p.payment_date && p.payment_date <= dateRange.value.to
    )
  }

  filteredPaymentHistory.value = filtered
}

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

// ==================== DATA LOADING ====================
const loadAcademicYears = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    if (res.data.data) {
      const activeYear = res.data.data.find(y => Number(y.is_active) === 1)
      if (activeYear) {
        activeAcademicYearId.value = activeYear.id
        activeAcademicYearName.value = activeYear.name || `${activeYear.start_year}-${activeYear.end_year}`
      }
    }
  } catch (err) {
    console.error(err)
  }
}

const loadStudentSummary = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/accounts/student_payment_summary.php`,
      { params: { academic_year_id: activeAcademicYearId.value } }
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
    const res = await axios.get(`${BASE_API}/fees/get_expenses.php`)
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
  } catch (err) {
    console.error(err)
  }
}

const loadFeeIncome = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/list.php`)
    if (res.data.success) {
      incomeList.value = res.data.data
        .filter(student => student.paymentHistory && student.paymentHistory.length > 0)
        .map(student => {
          const latestPayment = student.paymentHistory[student.paymentHistory.length - 1]
          const totalPaid = Object.values(student.termPayments || {})
            .reduce((sum, amt) => sum + Number(amt || 0), 0)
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

const loadSalaryPayments = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/get_salary_payments.php`)
    salaryPayments.value = res.data.data || []
  } catch (err) {
    console.error(err)
  }
}

// Load payment history from database
const loadPaymentHistory = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/list.php`);

    if (res.data.success) {

      const history = [];

      res.data.data.forEach(student => {

        if (student.paymentHistory && student.paymentHistory.length > 0) {

          student.paymentHistory.forEach(payment => {

            const termName =
              payment.term_name ||
              student.term ||
              "Term 1";

            // Calculate total additional fees
            // Base fee
const baseAmount = Number(payment.amount || 0);

// Van fee
const vanFee = Number(payment.van_fee || 0);

// RTE fee
const rteFee = Number(payment.rte_fee || 0);

// Discount
const discount = Number(payment.discount || 0);

// Additional fees
let additionalTotal = 0;

if (Array.isArray(payment.additional_fees)) {
  additionalTotal = payment.additional_fees.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
}

// Final amount
const totalAmount =
  baseAmount +
  vanFee +
  rteFee +
  additionalTotal -
  discount;

history.push({
  student_id: student.id,
  student_name: student.name,
  term_name: termName,

  amount: totalAmount,

  base_amount: baseAmount,

  van_fee: vanFee,

  rte_fee: rteFee,

  discount: discount,

  additional_fee_total: additionalTotal,

  additional_fees: payment.additional_fees || [],

  payment_date:
    payment.date ||
    payment.payment_date ||
    "",

  payment_method:
    payment.payment_method || "Cash",

  remarks:
    payment.remarks || "",

  receipt_no:
    payment.receipt_no || "",

  created_at:
    payment.created_at || ""
});

          });

        }

      });

      paymentHistory.value = history;
      filteredPaymentHistory.value = [...history];

    }

  } catch (err) {

    console.error("Error loading payment history:", err);

  }
};

// ==================== CHART CREATION ====================
const getIncomeExpenseData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const currentMonth = new Date().getMonth()

  let incomeData
  let expenseData
  let labels

  if (chartPeriod.value === 'daily' || chartPeriod.value === 'weekly') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const dayIndexes = [1, 2, 3, 4, 5, 6, 0]
    labels = days
    incomeData = dayIndexes.map(dayIdx =>
      filteredPaymentHistory.value
        .filter(p => {
          if (!p.payment_date) return false
          const d = new Date(p.payment_date)
          return !isNaN(d.getTime()) && d.getDay() === dayIdx
        })
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)
    )
    expenseData = dayIndexes.map(dayIdx =>
      filteredExpenses.value
        .filter(e => {
          if (!e.date) return false
          const d = new Date(e.date)
          return !isNaN(d.getTime()) && d.getDay() === dayIdx
        })
        .reduce((sum, e) => sum + Number(e.amount || 0), 0)
    )
  } else if (chartPeriod.value === 'yearly') {
    const years = ['2022', '2023', '2024', '2025', '2026']
    labels = years
    incomeData = years.map(year => {
      const yearData = filteredPaymentHistory.value.filter(p =>
        p.payment_date && p.payment_date.startsWith(year)
      )
      return yearData.reduce((sum, p) => sum + Number(p.amount || 0), 0)
    })
    expenseData = years.map(year => {
      const yearData = filteredExpenses.value.filter(e =>
        e.date && e.date.startsWith(year)
      )
      return yearData.reduce((sum, e) => sum + Number(e.amount || 0), 0)
    })
  } else {
    // Monthly
    const startMonth = Math.max(0, currentMonth - 5)
    labels = []
    for (let i = startMonth; i <= currentMonth; i++) {
      labels.push(months[i])
    }
    incomeData = labels.map((month, index) => {
      const monthNum = startMonth + index
      const monthData = filteredPaymentHistory.value.filter(p => {
        if (!p.payment_date) return false
        const date = new Date(p.payment_date)
        return !isNaN(date.getTime()) && date.getMonth() === monthNum
      })
      return monthData.reduce((sum, p) => sum + Number(p.amount || 0), 0)
    })
    expenseData = labels.map(month => {
      const monthIndex = months.indexOf(month)

      return filteredExpenses.value
        .filter(expense => {
          if (!expense.date) return false

          const date = new Date(expense.date)
          return !isNaN(date.getTime()) && date.getMonth() === monthIndex
        })
        .reduce((sum, expense) => sum + Number(expense.amount || 0), 0)
    })
  }

  return { labels, income: incomeData, expense: expenseData }
}

const getRevenueDistribution = () => {
  const sources = ['Student Fees', 'Donations', 'Grants', 'Events', 'Other']
  const amounts = [0, 0, 0, 0, 0]

  filteredPaymentHistory.value.forEach(payment => {
    // Use term_name as source identifier
    const source = payment.term_name || 'Student Fees'
    const index = sources.findIndex(s => source.includes(s))
    if (index !== -1) {
      amounts[index] += Number(payment.amount || 0)
    } else {
      amounts[0] += Number(payment.amount || 0)
    }
  })

  if (amounts.every(a => a === 0)) {
    return { labels: sources, amounts }
  }

  return { labels: sources, amounts }
}

const getExpenseBreakdown = () => {
  const categories = ['Salary', 'Electricity', 'Transport', 'Maintenance', 'Stationery', 'Other']
  const amounts = [0, 0, 0, 0, 0, 0]

  filteredExpenses.value.forEach(expense => {
    const cat = String(expense.category || '').toLowerCase()
    const index = categories.slice(0, 5).findIndex(c => cat.includes(c.toLowerCase()))
    if (index !== -1) {
      amounts[index] += Number(expense.amount || 0)
    } else {
      amounts[5] += Number(expense.amount || 0)
    }
  })

  return { labels: categories, amounts }
}

const createIncomeExpenseChart = () => {
  const ctx = incomeExpenseChart.value?.getContext('2d')
  if (!ctx) return

  const data = getIncomeExpenseData()

  if (chartInstances.incomeExpense) {
    chartInstances.incomeExpense.destroy()
  }

  const gradientIncome = ctx.createLinearGradient(0, 0, 0, 400)
  gradientIncome.addColorStop(0, 'rgba(16, 185, 129, 0.3)')
  gradientIncome.addColorStop(1, 'rgba(16, 185, 129, 0)')

  const gradientExpense = ctx.createLinearGradient(0, 0, 0, 400)
  gradientExpense.addColorStop(0, 'rgba(239, 68, 68, 0.3)')
  gradientExpense.addColorStop(1, 'rgba(239, 68, 68, 0)')

  chartInstances.incomeExpense = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'Income',
          data: data.income,
          borderColor: '#10b981',
          backgroundColor: gradientIncome,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
        {
          label: 'Expenses',
          data: data.expense,
          borderColor: '#ef4444',
          backgroundColor: gradientExpense,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12,
              weight: '600'
            }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          titleColor: '#1e293b',
          bodyColor: '#475569',
          borderColor: 'rgba(203, 213, 225, 0.5)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 12,
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': ₹' + Number(context.raw).toLocaleString()
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '₹' + (value / 1000) + 'K'
            }
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const createRevenueDistributionChart = () => {
  const ctx = revenueDistributionChart.value?.getContext('2d')
  if (!ctx) return

  const data = getRevenueDistribution()

  if (chartInstances.revenueDistribution) {
    chartInstances.revenueDistribution.destroy()
  }

  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899']

  chartInstances.revenueDistribution = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.labels,
      datasets: [{
        data: data.amounts,
        backgroundColor: colors.map(c => c + 'CC'),
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            padding: 15,
            font: {
              size: 12,
              weight: '500'
            }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          titleColor: '#1e293b',
          bodyColor: '#475569',
          borderColor: 'rgba(203, 213, 225, 0.5)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 12,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.parsed / total) * 100).toFixed(1)
              return context.label + ': ₹' + Number(context.parsed).toLocaleString() + ' (' + percentage + '%)'
            }
          }
        }
      }
    }
  })
}

const createExpenseBreakdownChart = () => {
  const ctx = expenseBreakdownChart.value?.getContext('2d')
  if (!ctx) return

  const data = getExpenseBreakdown()

  if (chartInstances.expenseBreakdown) {
    chartInstances.expenseBreakdown.destroy()
  }

  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899']

  chartInstances.expenseBreakdown = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Expenses by Category',
        data: data.amounts,
        backgroundColor: colors.map(c => c + 'CC'),
        borderColor: colors,
        borderWidth: 2,
        borderRadius: 8,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          titleColor: '#1e293b',
          bodyColor: '#475569',
          borderColor: 'rgba(203, 213, 225, 0.5)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 12,
          callbacks: {
            label: function(context) {
              return '₹' + Number(context.parsed.y).toLocaleString()
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '₹' + (value / 1000) + 'K'
            }
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const createAllCharts = () => {
  nextTick(() => {
    createIncomeExpenseChart()
    createRevenueDistributionChart()
    createExpenseBreakdownChart()
  })
}

// ==================== WATCHERS ====================
watch(chartPeriod, () => {
  createAllCharts()
})

watch(pageSize, () => {
  currentPage.value = 1
})

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal
  }
})
const activeAcademicYearId = ref(null)
const activeAcademicYear = ref('')
const academicYears = ref([])

const loadActiveAcademicYear = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    console.log('ACADEMIC YEAR RESPONSE:', res.data)

    if (!res.data?.success) {
      activeAcademicYearId.value = null
      activeAcademicYear.value = ''
      return
    }

    academicYears.value = Array.isArray(res.data.data)
      ? res.data.data
      : []

    const activeYear = academicYears.value.find(
      item =>
        Number(item.is_active) === 1 ||
        item.is_active === true ||
        item.is_active === '1'
    )

    if (activeYear) {
      activeAcademicYearId.value = activeYear.id

      activeAcademicYear.value =
        activeYear.academic_year ||
        activeYear.name ||
        ''
    } else {
      activeAcademicYearId.value = null
      activeAcademicYear.value = ''
    }

    console.log(
      'ACTIVE ACADEMIC YEAR:',
      activeAcademicYear.value
    )

  } catch (error) {
    console.error(
      'LOAD ACTIVE ACADEMIC YEAR ERROR:',
      error
    )

    activeAcademicYearId.value = null
    activeAcademicYear.value = ''
  }
}

// ==================== ON MOUNT ====================
onMounted(async () => {
  await loadActiveAcademicYear()
  await loadAcademicYears()
  await loadStudentSummary()
  await loadFeeIncome()
  await loadExpenses()
  await loadSalaryPayments()
  await loadPaymentHistory()

  // No default date filter
  dateRange.value.from = ''
  dateRange.value.to = ''

  // Show all records initially
  filteredPaymentHistory.value = [...paymentHistory.value]

  createAllCharts()
})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.graphics-container {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  padding: 20px 28px 20px 40px;
  background: #f8fafc;
  min-height: 100vh;
}




.btn-back {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 9px 20px;
  border-radius: 32px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.2s;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
}

.btn-back:hover {
  background: #e2e8f0;
}

.btn-export {
  background: linear-gradient(105deg, #3b82f6, #2563eb);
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

.btn-export:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.35);
}

/* ==================== FILTER SECTION ==================== */
.filter-section {
  background: white;
  border-radius: 22px;
  padding: 18px 24px;
  margin-bottom: 22px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(203, 213, 225, 0.3);
}

.filter-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-group label {
  font-weight: 600;
  font-size: 0.78rem;
  color: #475569;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 13px;
  font-size: 0.85rem;
  outline: none;
  transition: border-color 0.2s;
}

.date-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.date-separator {
  color: #94a3b8;
  font-weight: 500;
}

.period-select {
  padding: 8px 14px;
  border-radius: 13px;
  border: 1px solid #cbd5e1;
  background: white;
  font-size: 0.85rem;
  cursor: pointer;
  outline: none;
}

.period-select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.btn-apply {
  background: #10b981;
  border: none;
  padding: 8px 20px;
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

.btn-apply:hover {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
}

.btn-reset {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 8px 20px;
  border-radius: 32px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.2s;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
}

.btn-reset:hover {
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

.stat-trend.positive {
  color: #059669;
  background: #d1fae5;
}

.stat-trend.negative {
  color: #dc2626;
  background: #fee2e2;
}

.stat-trend.warning {
  color: #d97706;
  background: #fef3c7;
}

/* ==================== CHARTS ==================== */
.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 22px;
}

.chart-card {
  background: white;
  border-radius: 22px;
  padding: 18px 20px 20px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(203, 213, 225, 0.3);
}

.chart-card.large {
  grid-column: 1 / -1;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.chart-header h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
}

.chart-header h3 i {
  color: #3b82f6;
  margin-right: 8px;
}

.chart-wrapper {
  width: 100%;
  height: 250px;
  position: relative;
}

.chart-card.large .chart-wrapper {
  height: 280px;
}

/* ==================== TABLE ==================== */
.table-container {
  background: white;
  border-radius: 22px;
  padding: 16px 0;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.05);
  overflow-x: auto;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px 14px 20px;
  border-bottom: 1px solid #eef2ff;
  flex-wrap: wrap;
  gap: 10px;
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

.table-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-count {
  background: #eef2ff;
  padding: 4px 12px;
  border-radius: 32px;
  font-size: 0.72rem;
  font-weight: 500;
  color: #475569;
}

.btn-export-table {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 4px 14px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.72rem;
  font-weight: 500;
  color: #1e293b;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: 0.2s;
}

.btn-export-table:hover {
  background: #e2e8f0;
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
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.82rem;
}

.modern-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #334155;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.modern-table tbody tr:hover {
  background: #f8fafc;
}

.income-text {
  color: #10b981;
  font-weight: 600;
}

.method-badge {
  background: #eef2ff;
  padding: 2px 12px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 500;
  color: #475569;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #94a3b8;
  font-style: italic;
}

/* ==================== PAGINATION ==================== */
.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 0 20px;
  border-top: 1px solid #eef2ff;
  flex-wrap: wrap;
  gap: 12px;
}

.pagination-info {
  font-size: 0.82rem;
  color: #475569;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: white;
  cursor: pointer;
  transition: 0.2s;
  color: #1e293b;
  font-size: 0.82rem;
  font-weight: 600;
}

.page-btn:hover:not(:disabled) {
  background: #eff6ff;
  border-color: #3b82f6;
  color: #1d4ed8;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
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
}

.page-size-select:hover,
.page-size-select:focus {
  border-color: #3b82f6;
}

/* ==================== RESPONSIVE ==================== */
@media (max-width: 1024px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }

  .chart-card.large {
    grid-column: 1;
  }
}

@media (max-width: 768px) {
  .graphics-container {
    padding: 14px 18px 14px 24px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .cards-grid {
    grid-template-columns: 1fr 1fr;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .date-range {
    flex-wrap: wrap;
  }

  .chart-wrapper {
    height: 200px;
  }
}

@media (max-width: 480px) {
  .graphics-container {
    padding: 10px 14px;
  }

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

  .modern-table th,
  .modern-table td {
    padding: 10px 12px;
    font-size: 0.7rem;
  }

  .chart-wrapper {
    height: 180px;
  }

  .pagination-section {
    flex-direction: column;
    align-items: center;
  }
}
</style>
