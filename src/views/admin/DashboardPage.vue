<template>
  <div class="dashboard-container">
    <!-- Top Header -->
    <header class="top-header">
      <div class="header-left">
        <div class="logo-section">
          <div class="logo-icon">
            <i class="fas fa-calendar-alt"></i>
          </div>
          <div class="date-time">

            <span>{{ currentDateTime }}</span>
          </div>
          <!-- <span class="logo-text">SchoolPro</span> -->
        </div>

      </div>
      <div class="header-right">
        <button class="logout-btn" @click="logout" title="Logout">
          <i class="fas fa-sign-out-alt"></i>
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Welcome Section -->
      <div class="welcome-section">
        <div>
          <div class="welcome-title-row">
            <h1>Dashboard</h1>
            <span v-if="activeAcademicYearName" class="academic-year-pill">
              <i class="fas fa-calendar-alt"></i>
              {{ activeAcademicYearName }}
            </span>
          </div>
          <p class="welcome-text">Welcome back, Admin! Here's a complete overview of your school today.</p>
        </div>
        <button type="button" class="last-updated refresh-pill" @click="refreshAllData" :disabled="isRefreshing">
          <i class="fas fa-sync-alt" :class="{ spinning: loading || isRefreshing }"></i>
          <span>{{ isRefreshing ? 'Refreshing...' : `Last updated: ${lastUpdated}` }}</span>
        </button>
      </div>

      <!-- Tab Navigation -->
      <div class="tab-navigation">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-overlay">
        <div class="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>

      <!-- Tab Content: HOME -->
      <div v-show="activeTab === 'home'" class="tab-content">
        <!-- Stats Cards -->
        <section class="stats-grid">
          <div class="stat-card" style="--accent: #4f46e5">
            <div class="stat-icon"><i class="fas fa-user-graduate"></i></div>
            <div class="stat-info">
              <p>Total Students</p>
              <h3>{{ stats.totalStudents }}</h3>
              <span class="stat-sub">
                <span class="stat-change" :class="stats.studentGrowth >= 0 ? 'positive' : 'negative'">
                  <i :class="stats.studentGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(stats.studentGrowth) }}%
                </span>
                this month
              </span>
            </div>
          </div>
          <div class="stat-card" style="--accent: #10b981">
            <div class="stat-icon"><i class="fas fa-chalkboard-user"></i></div>
            <div class="stat-info">
              <p>Teaching Staff</p>
              <h3>{{ stats.totalTeachers }}</h3>
              <span class="stat-sub">
                {{ departmentDistribution.labels.length }} {{ departmentDistribution.labels.length === 1 ? 'department' : 'departments' }}
              </span>
            </div>
          </div>
          <div class="stat-card" style="--accent: #f59e0b">
            <div class="stat-icon"><i class="fas fa-calendar-check"></i></div>
            <div class="stat-info">
              <p>Attendance Rate</p>
              <h3>{{ stats.attendanceRate }}%</h3>
              <span class="stat-sub">
                {{ attendanceStats.present }} Present · {{ attendanceStats.absent }} Absent · {{ attendanceStats.halfDay }} Half
              </span>
            </div>
          </div>
          <div class="stat-card" style="--accent: #8b5cf6">
            <div class="stat-icon"><i class="fas fa-money-bill-wave"></i></div>
            <div class="stat-info">
              <p>Total Revenue</p>
              <h3>₹{{ formatCurrency(totalIncome) }}</h3>
              <span class="stat-sub">
                Net Profit: <strong>₹{{ formatCurrency(netProfit) }}</strong>
              </span>
            </div>
          </div>
        </section>

        <!-- Detailed School Snapshot -->
        <section class="home-overview-grid">
          <!-- Financial & Expense Snapshot -->
          <div class="overview-card">
            <div class="overview-card-header">
              <div>
                <h3><i class="fas fa-wallet"></i> Financial Summary</h3>
                <p>Income vs expenses including teacher salaries</p>
              </div>
              <router-link to="/AccountsPage" class="overview-link">
                Open Accounts <i class="fas fa-arrow-right"></i>
              </router-link>
            </div>
            <div class="overview-metrics-list">
              <div class="overview-metric-row">
                <span class="metric-dot income"></span>
                <span class="overview-metric-label">Fee Income Collected</span>
                <strong class="overview-metric-val income">₹{{ formatCurrency(totalIncome) }}</strong>
              </div>
              <div class="overview-metric-row">
                <span class="metric-dot expense"></span>
                <span class="overview-metric-label">Total Expenses (incl. Salaries)</span>
                <strong class="overview-metric-val expense">₹{{ formatCurrency(totalExpense) }}</strong>
              </div>
              <div class="overview-metric-row">
                <span class="metric-dot salary"></span>
                <span class="overview-metric-label">Teacher Salary Paid</span>
                <strong class="overview-metric-val">₹{{ formatCurrency(totalSalaryExpense) }}</strong>
              </div>
              <div class="overview-metric-row highlight">
                <span class="metric-dot profit"></span>
                <span class="overview-metric-label">Net Balance</span>
                <strong class="overview-metric-val" :class="netProfit >= 0 ? 'income' : 'expense'">
                  ₹{{ formatCurrency(netProfit) }}
                </strong>
              </div>
            </div>
          </div>

          <!-- Fee Collection Status -->
          <div class="overview-card">
            <div class="overview-card-header">
              <div>
                <h3><i class="fas fa-chart-pie"></i> Fee Collection Status</h3>
                <p>{{ studentSummary.total_students || stats.totalStudents }} active students</p>
              </div>
              <router-link to="/AccountGraphics" class="overview-link">
                Analytics <i class="fas fa-arrow-right"></i>
              </router-link>
            </div>
            <div class="fee-status-bars">
              <div class="fee-status-item">
                <div class="fee-status-label">
                  <span>Fully Paid</span>
                  <strong>{{ studentSummary.fully_paid || 0 }} students</strong>
                </div>
                <div class="fee-progress-track">
                  <div class="fee-progress-fill paid" :style="{ width: feeStatusPercent(studentSummary.fully_paid) + '%' }"></div>
                </div>
              </div>
              <div class="fee-status-item">
                <div class="fee-status-label">
                  <span>Partially Paid</span>
                  <strong>{{ studentSummary.partial_paid || 0 }} students</strong>
                </div>
                <div class="fee-progress-track">
                  <div class="fee-progress-fill partial" :style="{ width: feeStatusPercent(studentSummary.partial_paid) + '%' }"></div>
                </div>
              </div>
              <div class="fee-status-item">
                <div class="fee-status-label">
                  <span>Pending</span>
                  <strong>{{ studentSummary.pending || 0 }} students</strong>
                </div>
                <div class="fee-progress-track">
                  <div class="fee-progress-fill pending" :style="{ width: feeStatusPercent(studentSummary.pending) + '%' }"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Transactions Preview -->
          <div class="overview-card">
            <div class="overview-card-header">
              <div>
                <h3><i class="fas fa-clock-rotate-left"></i> Recent Activity</h3>
                <p>Latest fee & expense records</p>
              </div>
              <button type="button" class="overview-link-btn" @click="activeTab = 'data'">
                View All <i class="fas fa-arrow-right"></i>
              </button>
            </div>
            <div class="home-tx-list">
              <div
                v-for="(tx, idx) in recentTransactions.slice(0, 4)"
                :key="tx.id || idx"
                class="home-tx-row"
              >
                <div class="home-tx-icon" :style="{ background: tx.color }">
                  <i :class="tx.icon"></i>
                </div>
                <div class="home-tx-info">
                  <span class="home-tx-name">{{ tx.name }}</span>
                  <span class="home-tx-date">{{ tx.date }}</span>
                </div>
                <span class="home-tx-amount" :class="tx.type.toLowerCase()">
                  {{ tx.type === 'Income' ? '+' : '-' }}₹{{ formatCurrency(tx.amount) }}
                </span>
              </div>
              <div v-if="recentTransactions.length === 0" class="empty-state">
                No recent activity yet
              </div>
            </div>
          </div>
        </section>

        <!-- Quick Navigation -->
        <section class="quick-actions-section">
          <div class="section-header">
            <h2>Quick Navigation</h2>
            <span class="section-subtitle">Access all modules instantly</span>
          </div>
          <div class="quick-grid">
            <router-link
              v-for="item in allNavItems"
              :key="item.path"
              :to="item.path"
              class="quick-card"
              :class="{ 'active': $route.path === item.path }"
            >
              <div class="quick-icon" :style="{ background: item.color }">
                <i :class="item.icon"></i>
              </div>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </section>
      </div>

      <!-- Tab Content: DATA -->
      <div v-show="activeTab === 'data'" class="tab-content">
        <div class="data-grid">
          <!-- Financial Overview Card -->
          <div class="data-card financial-card">
            <div class="data-card-header">
              <h3>Financial Overview</h3>
              <span class="badge">{{ activeAcademicYearName || currentYear }}</span>
            </div>
            <div class="financial-metrics">
              <div class="metric-item">
                <span class="metric-label">Total Balance</span>
                <span class="metric-value">₹{{ formatCurrency(totalBalance) }}</span>
                <span class="metric-sub" :class="totalBalance >= 0 ? 'positive' : 'negative'">
                  {{ retentionPercent }}% retained of income
                </span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Total Income</span>
                <span class="metric-value">₹{{ formatCurrency(totalIncome) }}</span>
                <span class="metric-sub positive">
                  From {{ incomeList.length }} fee payment(s)
                </span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Total Expenses</span>
                <span class="metric-value">₹{{ formatCurrency(totalExpense) }}</span>
                <span class="metric-sub">
                  {{ expenseSharePercent }}% of income (incl. ₹{{ formatCurrency(totalSalaryExpense) }} salary)
                </span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Net Profit</span>
                <span class="metric-value">₹{{ formatCurrency(netProfit) }}</span>
                <span class="metric-sub" :class="netProfit >= 0 ? 'positive' : 'negative'">
                  Profit Margin: {{ retentionPercent }}%
                </span>
              </div>
            </div>
          </div>

          <!-- Revenue Overview -->
          <div class="data-card revenue-overview-card">
            <div class="data-card-header">
              <div>
                <h3>Revenue Overview</h3>
                <p class="card-sub">All 12 months · hover for revenue &amp; expense details</p>
              </div>
              <div class="revenue-mode-pills">
                <button
                  type="button"
                  class="mode-pill"
                  :class="{ active: revenueChartType === 'bar' }"
                  @click="revenueChartType = 'bar'"
                >
                  <i class="fas fa-chart-bar"></i> Bar
                </button>
                <button
                  type="button"
                  class="mode-pill"
                  :class="{ active: revenueChartType === 'line' }"
                  @click="revenueChartType = 'line'"
                >
                  <i class="fas fa-chart-area"></i> Area
                </button>
              </div>
            </div>

            <div class="revenue-overview-chart-wrap">
              <canvas ref="revenueOverviewChart"></canvas>
            </div>

            <div class="revenue-footer-strip">
              <span>Peak Month: <strong>{{ peakRevenueMonth.month }} (₹{{ formatCurrency(peakRevenueMonth.rawValue) }})</strong></span>
              <span>Active Months: <strong>{{ activeRevenueMonthsCount }} / 12</strong></span>
              <span>Total: <strong>₹{{ formatCurrency(totalMonthlyRevenue) }}</strong></span>
            </div>
          </div>

          <!-- Expense Breakdown -->
          <div class="data-card">
            <div class="data-card-header">
              <h3>Expense Breakdown</h3>
              <span class="badge">This Year</span>
            </div>
            <div class="expense-list">
              <div v-for="(expense, index) in expenseData" :key="index" class="expense-item">
                <div class="expense-info">
                  <span class="expense-name">{{ expense.name }}</span>
                  <span class="expense-amount">₹{{ expense.amount }}</span>
                </div>
                <div class="expense-track">
                  <div class="expense-fill" :style="{ width: expense.percentage + '%', background: getExpenseColor(index) }"></div>
                </div>
                <span class="expense-percent">{{ expense.percentage }}%</span>
              </div>
            </div>
          </div>

          <!-- Recent Transactions -->
          <div class="data-card">
            <div class="data-card-header">
              <div>
                <h3>Recent Transactions</h3>
                <p class="card-sub">Student fees &amp; all expenses</p>
              </div>
              <span class="badge">Last 5</span>
            </div>
            <div class="transaction-list">
              <div
                v-for="(transaction, index) in latestFiveTransactions"
                :key="transaction.id || index"
                class="transaction-item"
              >
                <div class="transaction-icon" :style="{ background: transaction.color }">
                  <i :class="transaction.icon"></i>
                </div>
                <div class="transaction-info">
                  <span class="transaction-name">{{ transaction.name }}</span>
                  <span class="transaction-date">{{ transaction.subtitle }}</span>
                </div>
                <div class="transaction-meta">
                  <span class="transaction-amount" :class="transaction.type.toLowerCase()">
                    {{ transaction.type === 'Income' ? '+' : '-' }}₹{{ formatCurrency(transaction.amount) }}
                  </span>
                  <span class="transaction-status" :class="transaction.type.toLowerCase()">
                    {{ transaction.type }}
                  </span>
                </div>
              </div>
              <div v-if="latestFiveTransactions.length === 0" class="empty-state">
                No recent transactions
              </div>
            </div>
          </div>

          <!-- Grade Strength & Transport -->
          <div class="data-card">
            <div class="data-card-header">
              <div>
                <h3>Grade-Wise Student Strength</h3>
                <p class="card-sub">Active enrollment &amp; bus usage by grade</p>
              </div>
              <router-link to="/students" class="overview-link">
                Manage <i class="fas fa-arrow-right"></i>
              </router-link>
            </div>
            <div class="grade-strength-list">
              <div v-for="g in gradeEnrollmentBreakdown" :key="g.grade" class="grade-strength-row">
                <div class="grade-strength-info">
                  <span class="grade-label">Grade {{ g.grade }}</span>
                  <span class="grade-counts">
                    <strong>{{ g.total }}</strong> students · {{ g.busUsers }} bus
                  </span>
                </div>
                <div class="grade-bar-track">
                  <div class="grade-bar-fill" :style="{ width: g.percentage + '%' }"></div>
                </div>
              </div>
              <div v-if="gradeEnrollmentBreakdown.length === 0" class="empty-state">
                No student records found
              </div>
            </div>
          </div>

          <!-- Today's Operations -->
          <div class="data-card">
            <div class="data-card-header">
              <div>
                <h3>Today's Operations</h3>
                <p class="card-sub">Attendance status &amp; transport fleet readiness</p>
              </div>
              <router-link to="/attendance" class="overview-link">
                Attendance <i class="fas fa-arrow-right"></i>
              </router-link>
            </div>
            <div class="ops-list">
              <div class="ops-block">
                <div class="ops-block-head">
                  <span><i class="fas fa-clipboard-check"></i> Pending Class Attendance Today</span>
                  <span class="ops-pill" :class="pendingAttendanceCount === 0 ? 'ok' : 'warn'">
                    {{ pendingAttendanceCount === 0 ? 'All Marked' : `${pendingAttendanceCount} Pending` }}
                  </span>
                </div>
                <div v-if="pendingAttendanceCount > 0" class="pending-tags">
                  <span v-for="item in pendingAttendanceLabels.slice(0, 6)" :key="item" class="pending-tag">
                    {{ item }}
                  </span>
                </div>
                <p v-else class="ops-muted">Every active class section has submitted attendance for today.</p>
              </div>

              <div class="ops-block">
                <div class="ops-block-head">
                  <span><i class="fas fa-bus"></i> Transport Fleet</span>
                  <router-link to="/bus-details" class="ops-sub-link">View Fleet</router-link>
                </div>
                <div class="ops-mini-grid">
                  <div class="ops-mini-item">
                    <span>Operational</span>
                    <strong>{{ operationalBusesCount }} / {{ busesList.length }}</strong>
                  </div>
                  <div class="ops-mini-item">
                    <span>Bus Students</span>
                    <strong>{{ transportStudentsCount }}</strong>
                  </div>
                  <div class="ops-mini-item">
                    <span>Total Seats</span>
                    <strong>{{ totalBusCapacity }}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab Content: ANALYTICS -->
      <div v-show="activeTab === 'analytics'" class="tab-content">
        <!-- Actionable School Insights KPI Row -->
        <section class="analytics-kpi-grid">
          <div class="analytics-kpi-card">
            <div class="kpi-icon indigo"><i class="fas fa-award"></i></div>
            <div>
              <span class="kpi-label">Exam Pass Rate</span>
              <strong class="kpi-val">{{ academicOverview.passPercentage }}%</strong>
              <span class="kpi-sub">
                Avg Score: {{ academicOverview.averageScore }}% · {{ academicOverview.distinctionsCount }} Distinctions
              </span>
            </div>
          </div>

          <div class="analytics-kpi-card">
            <div class="kpi-icon emerald"><i class="fas fa-coins"></i></div>
            <div>
              <span class="kpi-label">Fee Collection Rate</span>
              <strong class="kpi-val">{{ feeCollectionRate }}%</strong>
              <span class="kpi-sub">
                {{ studentSummary.fully_paid || 0 }} Paid · {{ studentSummary.pending || 0 }} Pending
              </span>
            </div>
          </div>

          <div class="analytics-kpi-card">
            <div class="kpi-icon amber"><i class="fas fa-user-check"></i></div>
            <div>
              <span class="kpi-label">Attendance Rate</span>
              <strong class="kpi-val">{{ stats.attendanceRate }}%</strong>
              <span class="kpi-sub">
                {{ attendanceStats.present }} Present · {{ attendanceStats.absent }} Absent
              </span>
            </div>
          </div>

          <div class="analytics-kpi-card">
            <div class="kpi-icon sky"><i class="fas fa-bus"></i></div>
            <div>
              <span class="kpi-label">Bus Seat Utilization</span>
              <strong class="kpi-val">{{ busUtilizationRate }}%</strong>
              <span class="kpi-sub">
                {{ transportStudentsCount }} / {{ totalBusCapacity }} seats · {{ operationalBusesCount }} Buses
              </span>
            </div>
          </div>
        </section>

        <div class="analytics-grid">
          <!-- 1. Grade-Wise Academic Performance -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Grade-Wise Exam Performance</h3>
                <p class="analytics-subtitle">Spot grades needing academic support (Avg % vs Pass %)</p>
              </div>
              <router-link to="/academic-reports" class="overview-link">Reports</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="gradePerformanceChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Grades Assessed</span>
                <span class="stat-number">{{ academicOverview.gradePerformance.length }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Avg Score</span>
                <span class="stat-number">{{ academicOverview.averageScore }}%</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Need Focus (&lt;60%)</span>
                <span class="stat-number negative">{{ lowPerformingGradesCount }}</span>
              </div>
            </div>
          </div>

          <!-- 2. Subject-Wise Average Performance -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Subject Strength Analysis</h3>
                <p class="analytics-subtitle">Average marks by subject to prioritize remedial coaching</p>
              </div>
              <router-link to="/exam-result" class="overview-link">Results</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="subjectPerformanceChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Subjects Tracked</span>
                <span class="stat-number">{{ academicOverview.subjectAnalysis.length }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Strongest</span>
                <span class="stat-number positive">{{ strongestSubjectLabel }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Needs Attention</span>
                <span class="stat-number negative">{{ weakestSubjectLabel }}</span>
              </div>
            </div>
          </div>

          <!-- 3. Monthly Attendance Trend -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Monthly Attendance Trend</h3>
                <p class="analytics-subtitle">Track absenteeism patterns across the year</p>
              </div>
              <router-link to="/attendance" class="overview-link">Attendance</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="attendanceChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Present</span>
                <span class="stat-number positive">{{ attendanceStats.present }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Absent</span>
                <span class="stat-number negative">{{ attendanceStats.absent }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Half Day</span>
                <span class="stat-number">{{ attendanceStats.halfDay }}</span>
              </div>
            </div>
          </div>

          <!-- 4. Fee Collection Pipeline -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Fee Collection Pipeline</h3>
                <p class="analytics-subtitle">Student fee payment status for active academic year</p>
              </div>
              <router-link to="/AccountGraphics" class="overview-link">Fee Analytics</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="feeCollectionChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Fully Paid</span>
                <span class="stat-number positive">{{ studentSummary.fully_paid || 0 }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Partial</span>
                <span class="stat-number">{{ studentSummary.partial_paid || 0 }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Pending</span>
                <span class="stat-number negative">{{ studentSummary.pending || 0 }}</span>
              </div>
            </div>
          </div>

          <!-- 5. Grade-Wise Enrollment & Bus Demand -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Enrollment &amp; Transport Demand</h3>
                <p class="analytics-subtitle">Students per grade vs bus transport users</p>
              </div>
              <router-link to="/bus-details" class="overview-link">Bus Details</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="enrollmentChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Total Students</span>
                <span class="stat-number">{{ stats.totalStudents }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Bus Riders</span>
                <span class="stat-number">{{ transportStudentsCount }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Bus Adoption</span>
                <span class="stat-number">{{ stats.totalStudents ? Math.round((transportStudentsCount / stats.totalStudents) * 100) : 0 }}%</span>
              </div>
            </div>
          </div>

          <!-- 6. Department Staff Distribution -->
          <div class="analytics-card">
            <div class="analytics-card-header">
              <div>
                <h3>Department Staff Allocation</h3>
                <p class="analytics-subtitle">Teacher distribution across subjects &amp; departments</p>
              </div>
              <router-link to="/teachers" class="overview-link">Teachers</router-link>
            </div>
            <div class="chart-wrapper">
              <canvas ref="departmentChart"></canvas>
            </div>
            <div class="analytics-stats">
              <div class="analytics-stat">
                <span class="stat-label">Departments</span>
                <span class="stat-number">{{ departmentDistribution.labels.length }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Total Teachers</span>
                <span class="stat-number">{{ stats.totalTeachers }}</span>
              </div>
              <div class="analytics-stat">
                <span class="stat-label">Student : Teacher</span>
                <span class="stat-number">{{ stats.totalTeachers ? Math.round(stats.totalStudents / stats.totalTeachers) : 0 }}:1</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Grade Performance Action Table -->
        <div class="analytics-table-card">
          <div class="analytics-card-header">
            <div>
              <h3>Grade-Level Academic Action Summary</h3>
              <p class="analytics-subtitle">Identify classes requiring extra support and recognize top performers</p>
            </div>
            <span class="badge">{{ activeAcademicYearName || currentYear }}</span>
          </div>
          <div class="analytics-table-scroll">
            <table class="analytics-table">
              <thead>
                <tr>
                  <th>Grade</th>
                  <th>Assessed Students</th>
                  <th>Average Score</th>
                  <th>Pass Rate</th>
                  <th>Top Performer</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in academicOverview.gradePerformance" :key="row.grade">
                  <td><strong>{{ row.grade }}</strong></td>
                  <td>{{ row.totalStudents }}</td>
                  <td>{{ row.averagePercentage }}%</td>
                  <td>{{ row.passPercentage }}%</td>
                  <td>{{ row.topPerformer || '—' }}</td>
                  <td>
                    <span v-if="row.totalStudents === 0" class="status-pill neutral">No Exam Data</span>
                    <span v-else-if="row.passPercentage >= 75" class="status-pill strong">Strong</span>
                    <span v-else-if="row.passPercentage >= 50" class="status-pill moderate">Moderate</span>
                    <span v-else class="status-pill focus">Needs Focus</span>
                  </td>
                </tr>
                <tr v-if="academicOverview.gradePerformance.length === 0">
                  <td colspan="6" class="empty-state">No grade exam performance records available yet</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Chart, registerables } from 'chart.js'
import axios from 'axios'
import BASE_API from '@/config/api'

Chart.register(...registerables)

const router = useRouter()
const loading = ref(false)
const lastUpdated = ref('Loading...')
const currentDateTime = ref('')
const activeTab = ref('home')
const isRefreshing = ref(false)

const tabs = [
  { id: 'home', label: 'Home', icon: 'fas fa-home' },
  { id: 'data', label: 'Data', icon: 'fas fa-table' },
  { id: 'analytics', label: 'Analytics', icon: 'fas fa-chart-line' }
]

// ==================== RAW DATA FROM APIs ====================
const incomeList = ref([])
const expenseList = ref([])
const salaryPayments = ref([])
const studentSummary = ref({
  total_students: 0,
  fully_paid: 0,
  partial_paid: 0,
  pending: 0,
  total_pending_amount: 0
})
const activeAcademicYearId = ref(null)
const activeAcademicYearName = ref('')
const studentsList = ref([])   // full records from /students/list.php
const teachersList = ref([])   // full records from /teachers/list.php
const busesList = ref([])
const pendingAttendance = ref([])
const academicOverview = ref({
  totalStudents: 0,
  averageScore: 0,
  passPercentage: 0,
  distinctionsCount: 0,
  subjectAnalysis: [],
  gradePerformance: []
})
const attendanceToday = ref(null) // raw response from attendance API, if available

// Stats derived entirely from real API data (no random values)
const stats = ref({
  totalStudents: 0,
  totalTeachers: 0,
  attendanceRate: 0,
  revenue: 0,
  studentGrowth: 0,
  teacherGrowth: 0,
  attendanceTrend: 0,
  revenueTrend: 0
})

// Attendance stats
const attendanceStats = ref({
  present: 0,
  absent: 0,
  halfDay: 0
})

const monthlyAttendance = ref({
  present: Array(12).fill(0),
  absent: Array(12).fill(0),
  halfDay: Array(12).fill(0)
})

// Chart refs
const enrollmentChart = ref(null)
const attendanceChart = ref(null)
const revenueOverviewChart = ref(null)
const departmentChart = ref(null)
const gradePerformanceChart = ref(null)
const subjectPerformanceChart = ref(null)
const feeCollectionChart = ref(null)
let chartInstances = {}

// ==================== DATE HELPERS ====================
const now = () => new Date()
const isSameMonth = (d, m, y) => !isNaN(d) && d.getMonth() === m && d.getFullYear() === y

// Pull a usable date out of a record, trying the common field names
const pickDate = (record, candidates) => {
  for (const field of candidates) {
    if (record[field]) {
      const d = new Date(record[field])
      if (!isNaN(d.getTime())) return d
    }
  }
  return null
}

// Sum a list's `amount` by calendar month (uses current year, falling back across all records if current year has no entries)
const monthlyTotals = (list, dateFields = ['date']) => {
  const totals = Array(12).fill(0)
  const fallbackTotals = Array(12).fill(0)
  const year = now().getFullYear()
  list.forEach(item => {
    const d = pickDate(item, dateFields)
    if (!d) return
    const amt = Number(item.amount || 0)
    fallbackTotals[d.getMonth()] += amt
    if (d.getFullYear() === year) {
      totals[d.getMonth()] += amt
    }
  })
  return totals.some(v => v > 0) ? totals : fallbackTotals
}

// Month-over-month % change for a monthly totals array
const monthOverMonthChange = (totals) => {
  const thisMonthIdx = now().getMonth()
  const lastMonthIdx = thisMonthIdx === 0 ? 11 : thisMonthIdx - 1
  const current = totals[thisMonthIdx] || 0
  const previous = totals[lastMonthIdx] || 0
  if (previous === 0) return current > 0 ? 100 : 0
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

// ==================== COMPUTED PROPERTIES ====================
const allExpenses = computed(() => [
  ...expenseList.value
    .filter(e => e.source_type !== 'salary')
    .map(e => ({
      id: `exp-${e.id}`,
      date: e.date || e.expense_date,
      category: e.category || 'Expense',
      description: e.description || '',
      amount: Number(e.amount || 0)
    })),
  ...salaryPayments.value.map(s => ({
    id: `sal-${s.id}`,
    date: s.paid_date || s.date,
    category: 'Salary',
    description: s.teacher_name || s.teacher || 'Teacher Salary',
    amount: Number(s.amount || 0)
  }))
])

const totalIncome = computed(() =>
  incomeList.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const totalSalaryExpense = computed(() =>
  salaryPayments.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const totalExpense = computed(() =>
  allExpenses.value.reduce((sum, item) => sum + Number(item.amount || 0), 0)
)

const feeStatusPercent = (count) => {
  const total = Number(studentSummary.value.total_students || stats.value.totalStudents || 0)
  if (total <= 0) return 0
  return Math.min(100, Math.round((Number(count || 0) / total) * 100))
}

const netProfit = computed(() => totalIncome.value - totalExpense.value)
const totalBalance = computed(() => totalIncome.value - totalExpense.value)

const retentionPercent = computed(() => {
  if (totalIncome.value <= 0) return 0
  return Math.round((netProfit.value / totalIncome.value) * 100)
})

const expenseSharePercent = computed(() => {
  if (totalIncome.value <= 0) return totalExpense.value > 0 ? 100 : 0
  return Math.round((totalExpense.value / totalIncome.value) * 100)
})

// Monthly totals derived straight from the fee/expense records already fetched
const monthlyIncomeTotals = computed(() => monthlyTotals(incomeList.value, ['date']))
const monthlyExpenseTotals = computed(() => monthlyTotals(allExpenses.value, ['date', 'expense_date', 'paid_date']))

// Real month-over-month growth
const incomeGrowth = computed(() => monthOverMonthChange(monthlyIncomeTotals.value))

const currentYear = computed(() => new Date().getFullYear())

// ==================== DATA TAB COMPUTED ====================
const revenueChartType = ref('bar')

const revenueData = computed(() => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const totals = monthlyIncomeTotals.value
  const expenseTotals = monthlyExpenseTotals.value

  return months.map((month, index) => ({
    month,
    rawValue: totals[index] || 0,
    expenseValue: expenseTotals[index] || 0
  }))
})

const totalMonthlyRevenue = computed(() =>
  revenueData.value.reduce((sum, item) => sum + item.rawValue, 0)
)

const activeRevenueMonthsCount = computed(() =>
  revenueData.value.filter(item => item.rawValue > 0).length
)

const peakRevenueMonth = computed(() => {
  return revenueData.value.reduce(
    (best, item) => (item.rawValue > best.rawValue ? item : best),
    revenueData.value[0] || { month: 'Jan', rawValue: 0 }
  )
})

const expenseData = computed(() => {
  const categories = ['Salary', 'Electricity', 'Transport', 'Maintenance', 'Stationery']
  const amounts = categories.map(cat => {
    return allExpenses.value
      .filter(e => e.category && e.category.toLowerCase().includes(cat.toLowerCase()))
      .reduce((sum, e) => sum + Number(e.amount || 0), 0)
  })

  const total = amounts.reduce((a, b) => a + b, 0) || 1

  return categories.map((name, index) => ({
    name,
    amount: amounts[index].toLocaleString(),
    percentage: Math.round((amounts[index] / total) * 100)
  }))
})

const recentTransactions = computed(() => {
  const transactions = [
    ...incomeList.value.map(i => ({
      id: `inc-${i.id}`,
      name: i.studentName
        ? `${i.studentName}${i.termName ? ` (${i.termName})` : ''}`
        : (i.description || i.source || 'Fee Payment'),
      subtitle: i.studentName
        ? `Fee Paid · ${i.grade ? `Grade ${i.grade} · ` : ''}${formatDate(i.date)}`
        : formatDate(i.date),
      date: formatDate(i.date),
      rawDate: i.date,
      type: 'Income',
      icon: 'fas fa-arrow-up',
      color: '#10b981',
      amount: Number(i.amount || 0)
    })),
    ...allExpenses.value.map(e => ({
      id: e.id,
      name: e.category === 'Salary' && e.description
        ? `Teacher Salary - ${e.description}`
        : (e.description ? `${e.category} - ${e.description}` : (e.category || 'Expense')),
      subtitle: `${e.category === 'Salary' ? 'Salary Expense' : 'Expense'} · ${formatDate(e.date)}`,
      date: formatDate(e.date),
      rawDate: e.date,
      type: 'Expense',
      icon: 'fas fa-arrow-down',
      color: '#ef4444',
      amount: Number(e.amount || 0)
    }))
  ]

  return transactions
    .sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate))
})

const latestFiveTransactions = computed(() => recentTransactions.value.slice(0, 5))

const hasBusId = (val) => Boolean(val && String(val) !== '0')
const isBusStudent = (student) =>
  Number(student.transport_required) === 1 ||
  hasBusId(student.bus_id) ||
  hasBusId(student.morning_bus_id) ||
  hasBusId(student.evening_bus_id)

const gradeEnrollmentBreakdown = computed(() => {
  const map = {}
  studentsList.value.forEach(s => {
    const grade = String(s.grade ?? 'N/A').trim() || 'N/A'
    if (!map[grade]) {
      map[grade] = { grade, total: 0, busUsers: 0 }
    }
    map[grade].total += 1
    if (isBusStudent(s)) {
      map[grade].busUsers += 1
    }
  })

  const rows = Object.values(map).sort((a, b) => {
    const numA = Number(a.grade)
    const numB = Number(b.grade)
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB
    return a.grade.localeCompare(b.grade)
  })

  const maxTotal = Math.max(...rows.map(r => r.total), 1)
  return rows.map(r => ({
    ...r,
    percentage: Math.round((r.total / maxTotal) * 100)
  }))
})

const transportStudentsCount = computed(() =>
  studentsList.value.filter(isBusStudent).length
)

const operationalBusesCount = computed(() =>
  busesList.value.filter(b => b.status === 'Operational').length
)

const totalBusCapacity = computed(() =>
  busesList.value.reduce((sum, b) => sum + Number(b.capacity || 0), 0)
)

const busUtilizationRate = computed(() => {
  if (totalBusCapacity.value <= 0) return 0
  return Math.min(100, Math.round((transportStudentsCount.value / totalBusCapacity.value) * 100))
})

const feeCollectionRate = computed(() => {
  const total = Number(studentSummary.value.total_students || stats.value.totalStudents || 0)
  if (total <= 0) return 0
  return Math.round((Number(studentSummary.value.fully_paid || 0) / total) * 100)
})

const pendingAttendanceLabels = computed(() => {
  const labels = []
  pendingAttendance.value.forEach(gradeItem => {
    const gName = gradeItem.grade_name || `Grade ${gradeItem.grade_value}`
    ;(gradeItem.sections || []).forEach(sec => {
      labels.push(`${gName} - ${sec.section_name}`)
    })
  })
  return labels
})

const pendingAttendanceCount = computed(() => pendingAttendanceLabels.value.length)

const lowPerformingGradesCount = computed(() =>
  academicOverview.value.gradePerformance.filter(
    g => g.totalStudents > 0 && Number(g.passPercentage) < 60
  ).length
)

const strongestSubjectLabel = computed(() => {
  const list = academicOverview.value.subjectAnalysis
  if (!list.length) return '—'
  const best = [...list].sort((a, b) => b.average - a.average)[0]
  return `${best.subject} (${best.average}%)`
})

const weakestSubjectLabel = computed(() => {
  const list = academicOverview.value.subjectAnalysis
  if (!list.length) return '—'
  const worst = [...list].sort((a, b) => a.average - b.average)[0]
  return `${worst.subject} (${worst.average}%)`
})

// Real department distribution, derived from each teacher's `department` field
const departmentDistribution = computed(() => {
  const counts = {}
  teachersList.value.forEach(t => {
    const dept = t.department || t.subject || 'Unassigned'
    counts[dept] = (counts[dept] || 0) + 1
  })
  const labels = Object.keys(counts)
  const data = labels.map(l => counts[l])
  return { labels, data }
})

// ==================== NAVIGATION ITEMS ====================
const allNavItems = [
  { path: '/AccountsPage', label: 'Accounting', icon: 'fas fa-wallet', color: '#4f46e5' },
  { path: '/AccountGraphics', label: 'Fee Analytics', icon: 'fas fa-chart-pie', color: '#0ea5e9' },
  { path: '/students', label: 'Students', icon: 'fas fa-user-graduate', color: '#10b981' },
  { path: '/teachers', label: 'Teachers', icon: 'fas fa-chalkboard-user', color: '#f59e0b' },
  { path: '/attendance', label: 'Attendance', icon: 'fas fa-clipboard-check', color: '#ef4444' },
  { path: '/student-timetable', label: 'Timetable', icon: 'fas fa-clock', color: '#8b5cf6' },
  { path: '/teacher-timetable', label: 'Teacher Schedule', icon: 'fas fa-calendar-alt', color: '#06b6d4' },
  { path: '/academic-reports', label: 'Reports', icon: 'fas fa-file-alt', color: '#f97316' },
  { path: '/fees-structure', label: 'Fees', icon: 'fas fa-coins', color: '#14b8a6' },
  { path: '/bus-details', label: 'Bus Details', icon: 'fas fa-bus', color: '#8b5cf6' },
  { path: '/driver-details', label: 'Drivers', icon: 'fas fa-user-tie', color: '#6366f1' },
  { path: '/announcements', label: 'Announcements', icon: 'fas fa-bullhorn', color: '#f59e0b' },
  { path: '/uniform-inventory', label: 'Inventory', icon: 'fas fa-tshirt', color: '#10b981' },
  { path: '/settings', label: 'Settings', icon: 'fas fa-cog', color: '#6b7280' }
]

// ==================== API METHODS ====================
const computeStudentFeeSummary = (students) => {
  let fullyPaid = 0
  let partialPaid = 0
  let pending = 0
  let totalPendingAmount = 0

  students.forEach(student => {
    const history = Array.isArray(student.paymentHistory) ? student.paymentHistory : []

    const annualFee = Number(student.annual_fee || 0) || (
      Number(student.termFees?.['Term 1'] || 0) +
      Number(student.termFees?.['Term 2'] || 0) +
      Number(student.termFees?.['Term 3'] || 0)
    )
    const bookFee = Number(student.book_fee ?? student.bookFee ?? 0)
    const transportFee = Number(student.transport_fee || 0)

    let additionalFees = 0
    let rteTotal = 0
    let paymentDiscount = 0
    let totalPaid = 0

    history.forEach(payment => {
      const additionalTotal = Array.isArray(payment.additional_fees)
        ? payment.additional_fees.reduce((sum, item) => sum + Number(item.amount || 0), 0)
        : 0

      additionalFees += additionalTotal
      rteTotal += Number(payment.rte_fee || 0)
      paymentDiscount += Number(payment.discount || 0)
      totalPaid += Number(payment.amount || 0) + Number(payment.van_fee || 0) + additionalTotal
    })

    let studentDiscount = 0
    try {
      if (student.fee_discount) {
        const parsed = typeof student.fee_discount === 'string'
          ? JSON.parse(student.fee_discount)
          : student.fee_discount
        studentDiscount = Number(parsed?.amount || 0)
      }
    } catch {
      studentDiscount = 0
    }

    const grandTotalFee =
      annualFee + bookFee + transportFee + additionalFees - rteTotal - paymentDiscount - studentDiscount
    const effectivePaid = totalPaid + rteTotal + paymentDiscount
    const pendingFee = Math.max(0, grandTotalFee - effectivePaid)

    totalPendingAmount += pendingFee

    if (grandTotalFee <= 0) {
      pending++
    } else if (pendingFee <= 0 && totalPaid > 0) {
      fullyPaid++
    } else if (totalPaid > 0 && pendingFee > 0) {
      partialPaid++
    } else {
      pending++
    }
  })

  return {
    total_students: students.length,
    fully_paid: fullyPaid,
    partial_paid: partialPaid,
    pending,
    total_pending_amount: totalPendingAmount
  }
}

const loadFeeIncome = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/list.php`, {
      params: activeAcademicYearId.value
        ? { academic_year_id: activeAcademicYearId.value }
        : {}
    })

    if (res.data.success) {
      const students = Array.isArray(res.data.data) ? res.data.data : []
      studentSummary.value = computeStudentFeeSummary(students)

      const incomeRecords = []

      students.forEach(student => {
        if (student.paymentHistory && student.paymentHistory.length > 0) {
          student.paymentHistory.forEach(payment => {
            const baseAmount = Number(payment.amount || 0)
            const vanFee = Number(payment.van_fee || 0)
            const rteFee = Number(payment.rte_fee || 0)
            const discount = Number(payment.discount || 0)
            const additionalTotal = Array.isArray(payment.additional_fees)
              ? payment.additional_fees.reduce((sum, item) => sum + Number(item.amount || 0), 0)
              : 0
            const totalAmount = baseAmount + vanFee + rteFee + additionalTotal - discount

            incomeRecords.push({
              id: payment.id || `${student.id}_${Date.now()}`,
              date: payment.date || payment.payment_date || new Date().toISOString().split('T')[0],
              source: 'Student Fees',
              studentName: student.name || '',
              grade: student.grade || '',
              termName: payment.term_name || '',
              description: `${student.name} - ${student.grade || 'N/A'}`,
              amount: totalAmount
            })
          })
        }
      })

      incomeList.value = incomeRecords
    }
  } catch (err) {
    console.error('Error loading fee income:', err)
  }
}

const loadExpenses = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/get_expenses.php`)

    if (res.data.success) {
      expenseList.value = res.data.data.map(item => ({
        id: item.id,
        date: item.expense_date || item.date,
        category: item.category,
        description: item.description,
        amount: Number(item.amount),
        source_type: item.source_type || 'expense'
      }))
    }
  } catch (err) {
    console.error('Error loading expenses:', err)
  }
}

const loadSalaryPayments = async () => {
  try {
    const res = await axios.get(`${BASE_API}/fees/get_salary_payments.php`)

    if (res.data && res.data.data) {
      salaryPayments.value = res.data.data.map(item => ({
        id: item.id,
        teacher: item.teacher_name || item.teacher,
        teacher_name: item.teacher_name || item.teacher,
        month: item.month,
        amount: Number(item.amount),
        paid_date: item.paid_date || item.date,
        status: item.status || 'Paid'
      }))
    }
  } catch (err) {
    console.error('Error loading salary payments:', err)
  }
}

const loadAcademicYears = async () => {
  try {
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)

    if (res.data.data) {
      const activeYear = res.data.data.find(y => Number(y.is_active) === 1)
      if (activeYear) {
        activeAcademicYearId.value = activeYear.id
        activeAcademicYearName.value =
          activeYear.academic_year ||
          activeYear.name ||
          (activeYear.start_year && activeYear.end_year
            ? `${activeYear.start_year}-${activeYear.end_year}`
            : '')
      }
    }
  } catch (err) {
    console.error('Error loading academic years:', err)
  }
}

// Best-effort attendance fetch. Falls back to zeros (not random values) if the
// endpoint isn't available - see chat note about confirming the real path.


const loadBuses = async () => {
  try {
    const res = await axios.get(`${BASE_API}/transport/get_buses.php`)
    if (res.data?.success) {
      busesList.value = res.data.data || []
    }
  } catch (err) {
    console.error('Error loading buses:', err)
  }
}

const loadPendingAttendance = async () => {
  try {
    const today = new Date().toISOString().split('T')[0]
    const res = await axios.get(`${BASE_API}/attendance/pending_sections.php`, {
      params: { date: today }
    })
    if (res.data?.success) {
      pendingAttendance.value = res.data.data || []
    }
  } catch (err) {
    console.error('Error loading pending attendance:', err)
  }
}

const loadAcademicOverview = async () => {
  if (!activeAcademicYearId.value) return
  try {
    const res = await axios.get(`${BASE_API}/reports/get_overview.php`, {
      params: { academic_year_id: activeAcademicYearId.value }
    })
    if (res.data?.success) {
      academicOverview.value = {
        totalStudents: Number(res.data.totalStudents || 0),
        averageScore: Number(res.data.averageScore || 0),
        passPercentage: Number(res.data.passPercentage || 0),
        distinctionsCount: Number(res.data.distinctionsCount || 0),
        subjectAnalysis: Array.isArray(res.data.subjectAnalysis) ? res.data.subjectAnalysis : [],
        gradePerformance: Array.isArray(res.data.gradePerformance) ? res.data.gradePerformance : []
      }
    }
  } catch (err) {
    console.error('Error loading academic overview:', err)
  }
}

// ==================== FETCH DASHBOARD DATA ====================
const fetchDashboardData = async () => {
  try {
    loading.value = true

    const studentsRes = await fetch(`${BASE_API}/students/list.php`)
    const studentsData = await studentsRes.json()
    studentsList.value = Array.isArray(studentsData) ? studentsData : (studentsData.data || [])
    const totalStudents = studentsList.value.length

    const teachersRes = await fetch(`${BASE_API}/teachers/list.php`)
    const teachersData = await teachersRes.json()
    teachersList.value = Array.isArray(teachersData) ? teachersData : (teachersData.data || [])
    const totalTeachers = teachersList.value.length
    await loadMonthlyAttendance()

    if (attendanceToday.value) {
      const present = Number(attendanceToday.value.present ?? 0)
      const absent = Number(attendanceToday.value.absent ?? 0)
      const halfDay = Number(attendanceToday.value.half_day ?? attendanceToday.value.halfDay ?? 0)
      attendanceStats.value = { present, absent, halfDay }
    }

    const totalMarked = attendanceStats.value.present + attendanceStats.value.absent + attendanceStats.value.halfDay
    const attendanceRate = totalMarked > 0
      ? Math.round(((attendanceStats.value.present + attendanceStats.value.halfDay * 0.5) / totalMarked) * 100)
      : 0

    // Real student/teacher growth: % of current roster added this calendar month
    const nowDate = now()
    const newStudentsThisMonth = studentsList.value.filter(s => {
      const d = pickDate(s, ['admission_date', 'created_at', 'joined_date', 'enrollment_date'])
      return d && isSameMonth(d, nowDate.getMonth(), nowDate.getFullYear())
    }).length
    const newTeachersThisMonth = teachersList.value.filter(t => {
      const d = pickDate(t, ['joining_date', 'created_at', 'hired_date'])
      return d && isSameMonth(d, nowDate.getMonth(), nowDate.getFullYear())
    }).length

    const studentGrowth = totalStudents > 0 ? Number(((newStudentsThisMonth / totalStudents) * 100).toFixed(1)) : 0
    const teacherGrowth = totalTeachers > 0 ? Number(((newTeachersThisMonth / totalTeachers) * 100).toFixed(1)) : 0

    stats.value = {
      totalStudents,
      totalTeachers,
      attendanceRate,
      revenue: totalIncome.value,
      studentGrowth,
      teacherGrowth,
      attendanceTrend: 0, // requires a historical attendance endpoint to compute a real trend
      revenueTrend: incomeGrowth.value
    }

    lastUpdated.value = new Date().toLocaleString()

    nextTick(() => {
      createEnrollmentChart()
      createAttendanceChart()
      createRevenueOverviewChart()
      createDepartmentChart()
      createGradePerformanceChart()
      createSubjectPerformanceChart()
      createFeeCollectionChart()
    })

  } catch (error) {
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

// ==================== REFRESH ALL DATA ====================
const refreshAllData = async () => {
  isRefreshing.value = true
  try {
    await loadAcademicYears()
    await Promise.all([
      loadFeeIncome(),
      loadExpenses(),
      loadSalaryPayments(),
      loadBuses(),
      loadPendingAttendance(),
      loadAcademicOverview(),
      fetchDashboardData()
    ])
  } catch (err) {
    console.error('Error refreshing data:', err)
  } finally {
    isRefreshing.value = false
  }
}

// ==================== CHART GENERATION (all real data) ====================
const createEnrollmentChart = () => {
  if (!enrollmentChart.value) return
  if (chartInstances.enrollment) chartInstances.enrollment.destroy()

  const ctx = enrollmentChart.value.getContext('2d')
  if (!ctx) return

  const rows = gradeEnrollmentBreakdown.value
  const labels = rows.length ? rows.map(r => `Grade ${r.grade}`) : ['No Data']
  const totalSeries = rows.length ? rows.map(r => r.total) : [0]
  const busSeries = rows.length ? rows.map(r => r.busUsers) : [0]

  chartInstances.enrollment = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Total Students',
          data: totalSeries,
          backgroundColor: 'rgba(79, 70, 229, 0.85)',
          borderRadius: 6
        },
        {
          label: 'Bus Riders',
          data: busSeries,
          backgroundColor: 'rgba(14, 165, 233, 0.85)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          titleColor: '#fff',
          bodyColor: '#e2e8f0'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
          grid: { color: 'rgba(0,0,0,0.05)' }
        },
        x: { grid: { display: false } }
      }
    }
  })
}

const createAttendanceChart = () => {
  if (!attendanceChart.value) return

  if (chartInstances.attendance) {
    chartInstances.attendance.destroy()
  }

  const ctx = attendanceChart.value.getContext('2d')
  if (!ctx) return

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  chartInstances.attendance = new Chart(ctx, {
    type: 'line',

    data: {
      labels: months,

      datasets: [
        {
          label: 'Present',
          data: monthlyAttendance.value.present,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.10)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        },

        {
          label: 'Absent',
          data: monthlyAttendance.value.absent,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.06)',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        },

        {
          label: 'Half Day',
          data: monthlyAttendance.value.halfDay,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.06)',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#f59e0b',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        mode: 'index',
        intersect: false
      },

      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 18,
            usePointStyle: true,
            boxWidth: 8
          }
        },

        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          titleColor: '#ffffff',
          bodyColor: '#e2e8f0',
          padding: 12,

          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.parsed.y}`
            }
          }
        }
      },

      scales: {
        y: {
          beginAtZero: true,

          ticks: {
            precision: 0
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
const loadMonthlyAttendance = async () => {
  try {
    const res = await axios.get(
      `${BASE_API}/attendance/monthly_summary.php`,
      {
        params: {
          year: new Date().getFullYear()
        }
      }
    )

    if (res.data.success) {

      monthlyAttendance.value = {
        present: res.data.data.map(
          item => Number(item.present || 0)
        ),

        absent: res.data.data.map(
          item => Number(item.absent || 0)
        ),

        halfDay: res.data.data.map(
          item => Number(item.half_day || 0)
        )
      }

      // Current month
      const currentMonth = new Date().getMonth()

      attendanceStats.value = {
        present:
          monthlyAttendance.value.present[currentMonth],

        absent:
          monthlyAttendance.value.absent[currentMonth],

        halfDay:
          monthlyAttendance.value.halfDay[currentMonth]
      }
    }

  } catch (error) {
    console.error(
      "Error loading monthly attendance:",
      error
    )
  }
}
const createGradePerformanceChart = () => {
  if (!gradePerformanceChart.value) return
  if (chartInstances.gradePerformance) chartInstances.gradePerformance.destroy()

  const ctx = gradePerformanceChart.value.getContext('2d')
  if (!ctx) return

  const rows = academicOverview.value.gradePerformance
  const labels = rows.length ? rows.map(r => r.grade) : ['No Exam Data']
  const avgData = rows.length ? rows.map(r => Number(r.averagePercentage || 0)) : [0]
  const passData = rows.length ? rows.map(r => Number(r.passPercentage || 0)) : [0]

  chartInstances.gradePerformance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Average %',
          data: avgData,
          backgroundColor: 'rgba(79, 70, 229, 0.85)',
          borderRadius: 6
        },
        {
          label: 'Pass Rate %',
          data: passData,
          backgroundColor: 'rgba(16, 185, 129, 0.85)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, boxWidth: 8, font: { size: 11 } }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          callbacks: {
            label: (ctxItem) => `${ctxItem.dataset.label}: ${ctxItem.parsed.y}%`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { callback: v => `${v}%` }
        },
        x: { grid: { display: false } }
      }
    }
  })
}

const createSubjectPerformanceChart = () => {
  if (!subjectPerformanceChart.value) return
  if (chartInstances.subjectPerformance) chartInstances.subjectPerformance.destroy()

  const ctx = subjectPerformanceChart.value.getContext('2d')
  if (!ctx) return

  const list = academicOverview.value.subjectAnalysis
  const labels = list.length ? list.map(s => s.subject) : ['No Subject Data']
  const values = list.length ? list.map(s => Number(s.average || 0)) : [0]
  const colors = values.map(v => {
    if (v >= 75) return 'rgba(16, 185, 129, 0.85)'
    if (v >= 50) return 'rgba(245, 158, 11, 0.85)'
    return 'rgba(239, 68, 68, 0.85)'
  })

  chartInstances.subjectPerformance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Average Marks %',
        data: values,
        backgroundColor: colors,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          callbacks: {
            label: (ctxItem) => `Average: ${ctxItem.parsed.y}%`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { callback: v => `${v}%` }
        },
        x: { grid: { display: false } }
      }
    }
  })
}

const createFeeCollectionChart = () => {
  if (!feeCollectionChart.value) return
  if (chartInstances.feeCollection) chartInstances.feeCollection.destroy()

  const ctx = feeCollectionChart.value.getContext('2d')
  if (!ctx) return

  const paid = Number(studentSummary.value.fully_paid || 0)
  const partial = Number(studentSummary.value.partial_paid || 0)
  const pending = Number(studentSummary.value.pending || 0)

  chartInstances.feeCollection = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Fully Paid', 'Partially Paid', 'Pending'],
      datasets: [{
        data: [paid, partial, pending],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'right',
          labels: { padding: 14, usePointStyle: true, boxWidth: 10 }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          callbacks: {
            label: (ctxItem) => {
              const total = ctxItem.dataset.data.reduce((a, b) => a + b, 0) || 1
              const pct = Math.round((ctxItem.parsed / total) * 100)
              return ` ${ctxItem.label}: ${ctxItem.parsed} students (${pct}%)`
            }
          }
        }
      }
    }
  })
}

const createRevenueOverviewChart = () => {
  if (!revenueOverviewChart.value) return
  if (chartInstances.revenueOverview) chartInstances.revenueOverview.destroy()

  const ctx = revenueOverviewChart.value.getContext('2d')
  if (!ctx) return

  const isArea = revenueChartType.value === 'line'
  const gradientIncome = ctx.createLinearGradient(0, 0, 0, 240)
  gradientIncome.addColorStop(0, isArea ? 'rgba(79, 70, 229, 0.32)' : 'rgba(79, 70, 229, 0.88)')
  gradientIncome.addColorStop(1, isArea ? 'rgba(79, 70, 229, 0.02)' : 'rgba(99, 102, 241, 0.45)')

  const gradientExpense = ctx.createLinearGradient(0, 0, 0, 240)
  gradientExpense.addColorStop(0, isArea ? 'rgba(239, 68, 68, 0.22)' : 'rgba(239, 68, 68, 0.8)')
  gradientExpense.addColorStop(1, isArea ? 'rgba(239, 68, 68, 0.02)' : 'rgba(248, 113, 113, 0.4)')

  const labels = revenueData.value.map(item => item.month)
  const incomeSeries = revenueData.value.map(item => item.rawValue)
  const expenseSeries = revenueData.value.map(item => item.expenseValue)

  chartInstances.revenueOverview = new Chart(ctx, {
    type: revenueChartType.value,
    data: {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: incomeSeries,
          backgroundColor: gradientIncome,
          borderColor: '#4f46e5',
          borderWidth: isArea ? 2.5 : 0,
          borderRadius: isArea ? 0 : 6,
          fill: isArea,
          tension: 0.35,
          pointRadius: isArea ? 4 : 0,
          pointHoverRadius: 6,
          pointBackgroundColor: '#4f46e5',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        },
        {
          label: 'Expenses',
          data: expenseSeries,
          backgroundColor: gradientExpense,
          borderColor: '#ef4444',
          borderWidth: isArea ? 2 : 0,
          borderRadius: isArea ? 0 : 6,
          fill: isArea,
          tension: 0.35,
          pointRadius: isArea ? 3.5 : 0,
          pointHoverRadius: 5.5,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            padding: 12,
            font: { size: 11, weight: '600' }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          titleColor: '#ffffff',
          bodyColor: '#e2e8f0',
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context) => `${context.dataset.label}: ₹${Number(context.parsed.y || 0).toLocaleString('en-IN')}`,
            afterBody: (items) => {
              if (!items.length) return ''
              const idx = items[0].dataIndex
              const net = (incomeSeries[idx] || 0) - (expenseSeries[idx] || 0)
              return `Net: ₹${net.toLocaleString('en-IN')}`
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(15, 23, 42, 0.05)' },
          ticks: {
            font: { size: 11 },
            callback: (value) => {
              const num = Number(value)
              if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`
              if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`
              return `₹${num}`
            }
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 11, weight: '600' } }
        }
      }
    }
  })
}

const createDepartmentChart = () => {
  if (!departmentChart.value) return
  if (chartInstances.department) chartInstances.department.destroy()

  const ctx = departmentChart.value.getContext('2d')
  if (!ctx) return

  const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#14b8a6']
  const { labels, data } = departmentDistribution.value

  chartInstances.department = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: labels.map((_, i) => colors[i % colors.length] + 'E6'),
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'right',
          labels: { padding: 15, usePointStyle: true, boxWidth: 10 }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          titleColor: '#fff',
          bodyColor: '#e2e8f0',
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0) || 1
              const pct = Math.round((context.parsed / total) * 100)
              return ` ${context.label}: ${context.parsed} (${pct}%)`
            }
          }
        }
      }
    }
  })
}

// ==================== HELPER FUNCTIONS ====================
const formatCurrency = (value) => {
  if (value === undefined || value === null) return '0'
  return Number(value).toLocaleString('en-IN')
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  } catch {
    return dateStr
  }
}

const getExpenseColor = (index) => {
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#4f46e5', '#8b5cf6']
  return colors[index % colors.length]
}

// ==================== UPDATE DATE/TIME ====================
const updateDateTime = () => {
  const now = new Date()
  currentDateTime.value = now.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ==================== LOGOUT ====================
const logout = () => {
  localStorage.removeItem('adminLoggedIn')
  localStorage.removeItem('adminUser')
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_id')
  localStorage.removeItem('admin_type')
  router.push('/login')
}

// ==================== WATCHERS ====================
const renderAnalyticsCharts = () => {
  nextTick(() => {
    createEnrollmentChart()
    createAttendanceChart()
    createDepartmentChart()
    createGradePerformanceChart()
    createSubjectPerformanceChart()
    createFeeCollectionChart()
  })
}

watch(
  [incomeList, expenseList, salaryPayments, studentsList, teachersList, monthlyAttendance, academicOverview, studentSummary],
  () => {
    renderAnalyticsCharts()
    nextTick(() => {
      createRevenueOverviewChart()
    })
  },
  { deep: true }
)

watch(revenueChartType, () => {
  nextTick(() => {
    createRevenueOverviewChart()
  })
})

watch(activeTab, (tab) => {
  if (tab === 'analytics') {
    renderAnalyticsCharts()
  } else if (tab === 'data') {
    nextTick(() => {
      createRevenueOverviewChart()
    })
  }
})

// ==================== ON MOUNT ====================
let refreshInterval = null
let dateTimeInterval = null

onMounted(async () => {
  updateDateTime()
  dateTimeInterval = setInterval(updateDateTime, 1000)

  await loadAcademicYears()
  await Promise.all([
    loadFeeIncome(),
    loadExpenses(),
    loadSalaryPayments(),
    loadBuses(),
    loadPendingAttendance(),
    loadAcademicOverview()
  ])

  await fetchDashboardData()

  refreshInterval = setInterval(refreshAllData, 300000)
})

onBeforeUnmount(() => {
  if (refreshInterval) clearInterval(refreshInterval)
  if (dateTimeInterval) clearInterval(dateTimeInterval)
  Object.values(chartInstances).forEach(chart => {
    if (chart) chart.destroy()
  })
})
</script>

<style scoped>
/* All existing styles remain the same */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Inter', sans-serif;
}

.dashboard-container {
  min-height: 100vh;
  background: #f1f5f9;
}

/* ── Top Header ── */
.top-header {
  background: white;
  padding: 0.8rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  border-bottom: 1px solid #e2e8f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.logo-icon {
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon i {
  font-size: 1.2rem;
  color: white;
}

.logo-text {
  font-size: 1.2rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.date-time {
  color: #64748b;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-wrapper {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  padding: 0.4rem 1rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.search-wrapper i {
  color: #94a3b8;
  margin-right: 0.6rem;
}

.search-wrapper input {
  border: none;
  outline: none;
  padding: 0.3rem 0;
  font-size: 0.85rem;
  width: 160px;
  background: transparent;
  color: #0f172a;
}

.search-wrapper input::placeholder {
  color: #94a3b8;
}

.notification-btn {
  position: relative;
  background: #f1f5f9;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  color: #64748b;
}

.notification-btn .badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  font-size: 0.6rem;
  font-weight: 700;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.admin-profile img {
  border-radius: 10px;
  width: 38px;
  height: 38px;
  object-fit: cover;
  border: 2px solid #e2e8f0;
}

.logout-btn {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #ef4444;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #fee2e2;
}

/* ── Main Content ── */
.main-content {
  padding: 1.5rem 2rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Welcome Section */
.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.welcome-section h1 {
  font-size: 1.8rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.welcome-text {
  color: #64748b;
  margin: 0.25rem 0 0;
  font-size: 0.95rem;
}

.welcome-title-row {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
}

.academic-year-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.3rem 0.85rem;
  border-radius: 999px;
}

.refresh-pill {
  cursor: pointer;
  transition: all 0.2s ease;
}

.refresh-pill:hover:not(:disabled) {
  border-color: #4f46e5;
  color: #4f46e5;
}

.last-updated {
  font-size: 0.8rem;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  padding: 0.45rem 1rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Tab Navigation ── */
.tab-navigation {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  background: white;
  padding: 0.5rem;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.tab-btn {
  padding: 0.7rem 1.8rem;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #64748b;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.tab-btn i {
  font-size: 1rem;
}

.tab-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.tab-btn.active {
  background: #4f46e5;
  color: white;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.tab-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255,255,255,0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 999;
  backdrop-filter: blur(4px);
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-overlay p {
  margin-top: 1rem;
  color: #4f46e5;
  font-weight: 500;
}

/* ── HOME TAB ── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  border: 1px solid #e2e8f0;
  transition: all 0.2s;
}

.stat-card:hover {
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  transform: translateY(-2px);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent);
  color: white;
  font-size: 1.3rem;
  flex-shrink: 0;
}

.stat-info h3 {
  font-size: 1.6rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  line-height: 1.2;
}

.stat-info p {
  margin: 0;
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
}

.stat-change {
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  margin-top: 0.2rem;
}

.stat-sub {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 0.3rem;
}

.stat-change.positive { color: #10b981; }
.stat-change.negative { color: #ef4444; }

/* Home Overview Grid */
.home-overview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.overview-card {
  background: white;
  border-radius: 16px;
  padding: 1.35rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.overview-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.overview-card-header h3 {
  font-size: 0.98rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.overview-card-header h3 i {
  color: #4f46e5;
}

.overview-card-header p {
  font-size: 0.75rem;
  color: #64748b;
  margin: 0.2rem 0 0;
}

.overview-link,
.overview-link-btn {
  font-size: 0.75rem;
  font-weight: 600;
  color: #4f46e5;
  text-decoration: none;
  background: #eef2ff;
  border: none;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.overview-link:hover,
.overview-link-btn:hover {
  background: #e0e7ff;
}

.overview-metrics-list {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.overview-metric-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  background: #f8fafc;
}

.overview-metric-row.highlight {
  background: #eef2ff;
}

.metric-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.metric-dot.income { background: #10b981; }
.metric-dot.expense { background: #ef4444; }
.metric-dot.salary { background: #f59e0b; }
.metric-dot.profit { background: #4f46e5; }

.overview-metric-label {
  flex: 1;
  font-size: 0.8rem;
  color: #475569;
  font-weight: 500;
}

.overview-metric-val {
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
}

.overview-metric-val.income { color: #059669; }
.overview-metric-val.expense { color: #dc2626; }

.fee-status-bars {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.fee-status-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #475569;
  margin-bottom: 0.35rem;
}

.fee-status-label strong {
  color: #0f172a;
}

.fee-progress-track {
  height: 8px;
  background: #f1f5f9;
  border-radius: 999px;
  overflow: hidden;
}

.fee-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.5s ease;
}

.fee-progress-fill.paid { background: #10b981; }
.fee-progress-fill.partial { background: #f59e0b; }
.fee-progress-fill.pending { background: #ef4444; }

.home-tx-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.home-tx-row {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.5rem 0.7rem;
  background: #f8fafc;
  border-radius: 10px;
}

.home-tx-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.home-tx-info {
  flex: 1;
  min-width: 0;
}

.home-tx-name {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.home-tx-date {
  font-size: 0.7rem;
  color: #94a3b8;
}

.home-tx-amount {
  font-size: 0.82rem;
  font-weight: 700;
}

.home-tx-amount.income { color: #059669; }
.home-tx-amount.expense { color: #dc2626; }

/* Quick Navigation */
.quick-actions-section {
  margin-top: 2rem;
}

.section-header {
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.section-subtitle {
  color: #94a3b8;
  font-size: 0.85rem;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.quick-card {
  background: white;
  border-radius: 16px;
  padding: 1.2rem 0.8rem;
  text-align: center;
  text-decoration: none;
  color: #1f3a57;
  font-weight: 500;
  font-size: 0.85rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  transition: all 0.2s ease;
  cursor: pointer;
}

.quick-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  border-color: #4f46e5;
}

.quick-card.active {
  border-color: #4f46e5;
  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.15);
  background: #f8faff;
}

.quick-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  margin: 0 auto 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.3rem;
  transition: transform 0.2s;
}

.quick-card.active .quick-icon {
  transform: scale(1.05);
}

.quick-card span {
  display: block;
  font-size: 0.82rem;
  font-weight: 600;
  color: #0f172a;
}

/* ── DATA TAB ── */
.data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.data-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  transition: all 0.2s;
}

.data-card:hover {
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.data-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.2rem;
}

.data-card-header h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.badge {
  padding: 0.2rem 0.8rem;
  border-radius: 20px;
  font-size: 0.65rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge.premium {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

/* Financial Metrics */
.financial-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.metric-item {
  padding: 1rem;
  background: #f8fafc;
  border-radius: 12px;
  text-align: center;
}

.metric-label {
  display: block;
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.metric-value {
  display: block;
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0.3rem 0;
}

.metric-sub {
  display: block;
  font-size: 0.72rem;
  font-weight: 500;
  color: #64748b;
  margin-top: 0.25rem;
}

.metric-sub.positive { color: #059669; font-weight: 600; }
.metric-sub.negative { color: #dc2626; font-weight: 600; }

.card-sub {
  font-size: 0.72rem;
  color: #94a3b8;
  margin: 0.15rem 0 0;
}

/* Interactive 12-Month Revenue Overview */
.revenue-mode-pills {
  display: inline-flex;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 999px;
  gap: 3px;
}

.mode-pill {
  border: none;
  background: transparent;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
}

.mode-pill.active {
  background: #4f46e5;
  color: #ffffff;
}

.revenue-overview-chart-wrap {
  position: relative;
  height: 225px;
  width: 100%;
}

.revenue-footer-strip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.85rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f5f9;
  font-size: 0.76rem;
  color: #64748b;
}

.revenue-footer-strip strong {
  color: #0f172a;
}

/* Expense List */
.expense-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.expense-item {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.expense-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-width: 140px;
}

.expense-name {
  font-size: 0.85rem;
  font-weight: 500;
  color: #0f172a;
}

.expense-amount {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}

.expense-track {
  flex: 1;
  height: 6px;
  background: #f1f5f9;
  border-radius: 3px;
  overflow: hidden;
}

.expense-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.6s ease;
}

.expense-percent {
  font-size: 0.7rem;
  font-weight: 600;
  color: #94a3b8;
  width: 45px;
  text-align: right;
}

/* Transaction List */
.transaction-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.6rem 0.8rem;
  background: #f8fafc;
  border-radius: 10px;
  transition: background 0.2s;
}

.transaction-item:hover {
  background: #f1f5f9;
}

.transaction-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.9rem;
}

.transaction-info {
  flex: 1;
}

.transaction-name {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  color: #0f172a;
}

.transaction-date {
  font-size: 0.7rem;
  color: #94a3b8;
}

.transaction-status {
  padding: 0.2rem 0.6rem;
  border-radius: 12px;
  font-size: 0.6rem;
  font-weight: 600;
  text-transform: uppercase;
}

.transaction-status.income {
  background: #d1fae5;
  color: #065f46;
}

.transaction-status.expense {
  background: #fee2e2;
  color: #991b1b;
}

.card-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-size-control {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 500;
  color: #64748b;
}

.page-size-select {
  padding: 3px 8px;
  border-radius: 16px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  outline: none;
}

.page-size-select:hover,
.page-size-select:focus {
  border-color: #4f46e5;
}

.transaction-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
}

.transaction-amount {
  font-size: 0.8rem;
  font-weight: 600;
}

.transaction-amount.income {
  color: #065f46;
}

.transaction-amount.expense {
  color: #991b1b;
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  margin-top: 12px;
  border-top: 1px solid #f1f5f9;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination-info {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #ffffff;
  color: #1e293b;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background: #eef2ff;
  border-color: #4f46e5;
  color: #4f46e5;
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
}

.empty-state {
  text-align: center;
  padding: 20px;
  color: #94a3b8;
  font-style: italic;
}

/* Grade Strength & Operations Cards */
.grade-strength-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.grade-strength-row {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.grade-strength-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
}

.grade-label {
  font-weight: 600;
  color: #0f172a;
}

.grade-counts {
  color: #64748b;
}

.grade-bar-track {
  height: 7px;
  background: #f1f5f9;
  border-radius: 999px;
  overflow: hidden;
}

.grade-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4f46e5, #0ea5e9);
  border-radius: 999px;
  transition: width 0.5s ease;
}

.ops-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ops-block {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.85rem 1rem;
}

.ops-block-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.55rem;
}

.ops-block-head i {
  color: #4f46e5;
  margin-right: 5px;
}

.ops-pill {
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
}

.ops-pill.ok { background: #dcfce7; color: #15803d; }
.ops-pill.warn { background: #fef3c7; color: #b45309; }

.ops-sub-link {
  font-size: 0.75rem;
  color: #4f46e5;
  font-weight: 600;
  text-decoration: none;
}

.pending-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pending-tag {
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.2rem 0.55rem;
  border-radius: 8px;
}

.ops-muted {
  font-size: 0.78rem;
  color: #64748b;
  margin: 0;
}

.ops-mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
}

.ops-mini-item {
  background: #ffffff;
  border-radius: 8px;
  padding: 0.5rem 0.65rem;
  text-align: center;
  border: 1px solid #e2e8f0;
}

.ops-mini-item span {
  display: block;
  font-size: 0.68rem;
  color: #64748b;
}

.ops-mini-item strong {
  font-size: 0.92rem;
  color: #0f172a;
}

/* ── ANALYTICS TAB ── */
.analytics-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.2rem;
  margin-bottom: 1.5rem;
}

.analytics-kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.15rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.95rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.kpi-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.kpi-icon.indigo { background: linear-gradient(135deg, #4f46e5, #6366f1); }
.kpi-icon.emerald { background: linear-gradient(135deg, #10b981, #059669); }
.kpi-icon.amber { background: linear-gradient(135deg, #f59e0b, #d97706); }
.kpi-icon.sky { background: linear-gradient(135deg, #0ea5e9, #0284c7); }

.kpi-label {
  display: block;
  font-size: 0.74rem;
  font-weight: 600;
  color: #64748b;
}

.kpi-val {
  display: block;
  font-size: 1.45rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.kpi-sub {
  display: block;
  font-size: 0.72rem;
  color: #64748b;
  margin-top: 2px;
}

.analytics-table-card {
  margin-top: 1.5rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.analytics-table-scroll {
  overflow-x: auto;
}

.analytics-table {
  width: 100%;
  border-collapse: collapse;
}

.analytics-table th,
.analytics-table td {
  padding: 0.8rem 1rem;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.85rem;
}

.analytics-table th {
  background: #f8fafc;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-pill {
  display: inline-block;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
}

.status-pill.strong { background: #dcfce7; color: #15803d; }
.status-pill.moderate { background: #fef3c7; color: #b45309; }
.status-pill.focus { background: #fee2e2; color: #b91c1c; }
.status-pill.neutral { background: #f1f5f9; color: #64748b; }

.analytics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.analytics-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  transition: all 0.3s ease;
}

.analytics-card:hover {
  box-shadow: 0 8px 30px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}

.analytics-card.premium-card {
  border-top: 3px solid #f59e0b;
  position: relative;
  overflow: hidden;
}

.analytics-card.premium-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.03), transparent 70%);
  pointer-events: none;
}

.analytics-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.2rem;
}

.analytics-card-header h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.analytics-subtitle {
  font-size: 0.75rem;
  color: #94a3b8;
  margin: 0.2rem 0 0;
}

.analytics-badge {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.8rem;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-radius: 20px;
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.analytics-badge i {
  font-size: 0.7rem;
}

.chart-wrapper {
  position: relative;
  height: 240px;
  width: 100%;
}

.analytics-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.analytics-stat {
  text-align: center;
}

.analytics-stat .stat-label {
  display: block;
  font-size: 0.65rem;
  color: #94a3b8;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.analytics-stat .stat-number {
  display: block;
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin-top: 0.2rem;
}

.analytics-stat .stat-number.positive {
  color: #10b981;
}

.analytics-stat .stat-number.negative {
  color: #ef4444;
}

/* ── Responsive ── */
@media (max-width: 1024px) {
  .home-overview-grid {
    grid-template-columns: 1fr;
  }
  .analytics-kpi-grid {
    grid-template-columns: 1fr 1fr;
  }
  .data-grid {
    grid-template-columns: 1fr;
  }
  .analytics-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .top-header {
    padding: 0.6rem 1rem;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .header-left {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .date-time {
    font-size: 0.7rem;
  }
  .search-wrapper input {
    width: 100px;
  }
  .main-content {
    padding: 1rem;
  }
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
  .quick-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
  .welcome-section h1 {
    font-size: 1.4rem;
  }
  .tab-btn {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }
  .tab-btn i {
    font-size: 0.8rem;
  }
  .financial-metrics {
    grid-template-columns: 1fr;
  }
  .analytics-stats {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}

@media (max-width: 480px) {
  .analytics-kpi-grid {
    grid-template-columns: 1fr;
  }
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .quick-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .header-right .search-wrapper {
    display: none;
  }
  .logo-text {
    font-size: 1rem;
  }
  .tab-navigation {
    flex-wrap: wrap;
  }
  .tab-btn {
    flex: 1;
    justify-content: center;
    font-size: 0.7rem;
    padding: 0.4rem 0.8rem;
  }
  .data-card {
    padding: 1rem;
  }
  .analytics-card {
    padding: 1rem;
  }
  .chart-wrapper {
    height: 190px;
  }
}
</style>
