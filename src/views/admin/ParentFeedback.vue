<template>
  <div class="admin-container">
    <div class="header">
      <div class="title-row">
        <div class="icon-wrapper"><i class="fas fa-comment-dots"></i></div>
        <h1 class="title">Parent Feedback</h1>
      </div>
      <div class="header-actions">
        <button class="btn-primary" @click="loadFeedbacks" :disabled="loading">
          <i :class="loading ? 'fas fa-spinner fa-spin' : 'fas fa-sync-alt'"></i>
          Refresh
        </button>
      </div>
    </div>

    <div class="cards-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-comments"></i></div>
        <div class="stat-info">
          <h3>Total Feedback</h3>
          <p class="stat-number">{{ summary.total }}</p>
        </div>
      </div>
    </div>

    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Search student, parent, or message..."
          @input="applyFilterDebounced"
        />
      </div>

      <select v-model="selectedYear" class="filter-select" @change="loadFeedbacks">
        <option value="all">All Academic Years</option>
        <option v-for="yr in academicYears" :key="yr.id" :value="String(yr.id)">
          {{ yr.academic_year }}
        </option>
      </select>

      <select v-model="selectedGrade" class="filter-select" @change="loadFeedbacks">
        <option value="all">All Grades</option>
        <option v-for="g in gradesList" :key="g.id" :value="String(g.grade_value)">
          {{ g.grade_name }}
        </option>
      </select>

      <select v-model="selectedSection" class="filter-select" @change="loadFeedbacks">
        <option value="all">All Sections</option>
        <option v-for="s in sectionsList" :key="s.id" :value="s.section_value">
          Section {{ s.section_value }}
        </option>
      </select>
    </div>

    <div class="feedback-card">
      <div v-if="loading" class="empty-state">
        <i class="fas fa-spinner fa-spin"></i> Loading parent feedback...
      </div>
      <div v-else-if="feedbacks.length === 0" class="empty-state">
        <i class="fas fa-comment-slash"></i>
        <p>No parent feedback found matching your filters.</p>
      </div>

      <div v-else class="feedback-list">
        <article
          v-for="item in feedbacks"
          :key="item.id || `${item.student_id}-${item.created_at}`"
          class="feedback-item"
        >
          <div class="item-top">
            <div>
              <strong class="student-name">{{ item.student_name }}</strong>
              <span class="meta-pill">Grade {{ item.grade }} - {{ item.section }}</span>
              <span v-if="item.roll_no" class="meta-pill">Roll {{ item.roll_no }}</span>
              <span v-if="item.academic_year" class="meta-pill blue">{{ item.academic_year }}</span>
              <div class="parent-info">
                Parent: {{ item.parent_name }}
                <span v-if="item.parent_phone"> · {{ item.parent_phone }}</span>
              </div>
            </div>
            <span class="item-date">{{ formatDate(item.created_at) }}</span>
          </div>

          <p class="item-message">{{ item.message }}</p>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'

const feedbacks = ref([])
const summary = ref({ total: 0 })
const loading = ref(true)

const academicYears = ref([])
const gradesList = ref([])
const sectionsList = ref([])

const selectedYear = ref('all')
const selectedGrade = ref('all')
const selectedSection = ref('all')
const searchQuery = ref('')
let searchTimer = null

function formatDate(raw) {
  if (!raw) return ''
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return String(raw)
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function applyFilterDebounced() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    loadFeedbacks()
  }, 300)
}

async function loadFilters() {
  const [yrRes, gRes, sRes] = await Promise.allSettled([
    axios.get(`${BASE_API}/academic_years/list.php`),
    axios.get(`${BASE_API}/grades/list.php`),
    axios.get(`${BASE_API}/sections/list.php`)
  ])

  if (yrRes.status === 'fulfilled') {
    academicYears.value = yrRes.value.data?.data || []
  }
  if (gRes.status === 'fulfilled') {
    gradesList.value = gRes.value.data?.data || []
  }
  if (sRes.status === 'fulfilled') {
    sectionsList.value = Array.isArray(sRes.value.data) ? sRes.value.data : (sRes.value.data?.data || [])
  }
}

async function loadFeedbacks() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (selectedYear.value !== 'all') params.set('academic_year', selectedYear.value)
    if (selectedGrade.value !== 'all') params.set('grade', selectedGrade.value)
    if (selectedSection.value !== 'all') params.set('section', selectedSection.value)
    if (searchQuery.value.trim()) params.set('search', searchQuery.value.trim())

    const res = await axios.get(`${BASE_API}/students/get_feedbacks.php?${params.toString()}`)
    if (res.data?.success) {
      feedbacks.value = Array.isArray(res.data.feedbacks) ? res.data.feedbacks : []
      summary.value = res.data.summary || { total: feedbacks.value.length }
    } else {
      feedbacks.value = []
      summary.value = { total: 0 }
    }
  } catch (err) {
    console.error('Error loading parent feedbacks:', err)
    feedbacks.value = []
    summary.value = { total: 0 }
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadFilters()
  await loadFeedbacks()
})
</script>

<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
.filters-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.search-wrapper {
  flex: 1 1 260px;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
}

.search-input {
  width: 100%;
  padding: 9px 12px 9px 36px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.85rem;
}

.filter-select {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.85rem;
}

.feedback-card {
  background: #ffffff;
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
}

.empty-state {
  text-align: center;
  padding: 40px 16px;
  color: #64748b;
}

.empty-state i {
  font-size: 32px;
  color: #cbd5e1;
  display: block;
  margin-bottom: 10px;
}

.feedback-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feedback-item {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px 16px;
  background: #f8fafc;
}

.item-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 8px;
}

.student-name {
  font-size: 0.96rem;
  color: #0f172a;
}

.meta-pill {
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #334155;
  font-size: 0.7rem;
  font-weight: 600;
}

.meta-pill.blue {
  background: #dbeafe;
  color: #1d4ed8;
}

.parent-info {
  margin-top: 3px;
  font-size: 0.76rem;
  color: #64748b;
}

.item-date {
  font-size: 0.74rem;
  color: #64748b;
}

.item-message {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
  color: #334155;
  white-space: pre-wrap;
}
</style>
