<template>
  <div class="announcement-container">
    <!-- Hero Header -->
    <div class="hero-section">
      <div class="hero-content">
        <div class="hero-icon">
          <i class="fas fa-bullhorn"></i>
        </div>
        <div class="hero-text">
          <h1>Announcements</h1>
          <p>General & Teacher notices from A to Z</p>
        </div>
      </div>
    </div>

    <!-- Action Bar -->
    <div class="action-bar">
      <button class="btn-primary" @click="openAddModal">
        <i class="fas fa-plus-circle"></i> Post
      </button>
      <div class="view-toggle">
        <button class="toggle-btn" :class="{ active: activeView === 'general' }" @click="activeView = 'general'">
          <i class="fas fa-globe"></i> General
        </button>
        <button class="toggle-btn" :class="{ active: activeView === 'teacher' }" @click="activeView = 'teacher'">
          <i class="fas fa-chalkboard-user"></i> Teacher
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-bullhorn"></i></div>
        <div class="stat-info">
          <span class="stat-label">Total</span>
          <p class="stat-number">{{ filteredAnnouncements.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-flag-checkered"></i></div>
        <div class="stat-info">
          <span class="stat-label">High Priority</span>
          <p class="stat-number">{{ highPriorityCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-calendar-week"></i></div>
        <div class="stat-info">
          <span class="stat-label">This Week</span>
          <p class="stat-number">{{ thisWeekCount }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-eye"></i></div>
        <div class="stat-info">
          <span class="stat-label">Active</span>
          <p class="stat-number">{{ activeNoticesCount }}</p>
        </div>
      </div>
    </div>

    <!-- Search & Filters -->
    <div class="filters-bar">
      <div class="search-wrapper">
        <i class="fas fa-search search-icon"></i>
        <input v-model="searchQuery" type="text" placeholder="Search..." class="search-input" />
      </div>
      <select v-model="filterCategory" class="filter-select">
        <option value="all">All Categories</option>
        <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
      </select>
      <select v-model="filterPriority" class="filter-select">
        <option value="all">All Priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
      <select v-model="sortBy" class="filter-select">
        <option value="dateDesc">Newest</option>
        <option value="titleAsc">A → Z</option>
        <option value="priority">Priority</option>
      </select>
      <button @click="clearFilters" class="btn-clear">
        <i class="fas fa-eraser"></i> Clear
      </button>
    </div>

    <!-- A to Z Quick Jump -->
    <div class="alphabet-jump">
      <span class="jump-label">Jump:</span>
      <div class="alphabet-buttons">
        <button v-for="letter in alphabet" :key="letter" class="alphabet-btn" :class="{ active: activeLetter === letter }" @click="scrollToLetter(letter)">{{ letter }}</button>
      </div>
    </div>

    <!-- Timeline Feed -->
    <div class="timeline-container">
      <div v-if="groupedAnnouncements.length === 0" class="empty-state">
        <i class="fas fa-inbox"></i>
        <h3>No Announcements</h3>
        <p>Adjust search or create new</p>
      </div>

      <div v-for="group in groupedAnnouncements" :key="group.letter" class="timeline-letter-group">
        <div class="timeline-letter-header" :id="`letter-${group.letter}`">
          <div class="letter-circle">{{ group.letter }}</div>
          <div class="letter-line"></div>
          <span class="letter-count">{{ group.items.length }}</span>
        </div>

        <div class="timeline-feed">
          <div v-for="(announcement) in group.items" :key="announcement.id" class="timeline-item" :class="[`priority-${announcement.priority.toLowerCase()}`, announcement.isActive ? '' : 'inactive']">
            <div class="timeline-badge" :class="`badge-${announcement.priority.toLowerCase()}`">
              <i class="fas" :class="announcement.priority === 'High' ? 'fa-bolt' : announcement.priority === 'Medium' ? 'fa-chart-line' : 'fa-clock'"></i>
            </div>

            <div class="timeline-content">
              <div class="announcement-header">
                <div class="announcement-title">
                  <h3>{{ announcement.title }}</h3>
                  <div class="title-badges">
                    <span class="priority-badge" :class="`priority-${announcement.priority.toLowerCase()}`"><i class="fas fa-flag"></i> {{ announcement.priority }}</span>
                    <span class="target-badge" :class="announcement.target === 'Teacher' ? 'teacher' : 'general'"><i class="fas" :class="announcement.target === 'Teacher' ? 'fa-chalkboard-user' : 'fa-globe'"></i> {{ announcement.target === 'Teacher' ? 'Teacher' : 'General' }}</span>
                    <span v-if="!announcement.isActive" class="status-badge inactive"><i class="fas fa-clock"></i> Expired</span>
                  </div>
                </div>
                <div class="announcement-actions">
                  <button @click="openEditModal(announcement)" class="action-icon edit"><i class="fas fa-edit"></i></button>
                  <button @click="deleteAnnouncement(announcement.id)" class="action-icon delete"><i class="fas fa-trash-alt"></i></button>
                </div>
              </div>

              <div class="announcement-meta">
                <div class="meta-item"><i class="fas fa-tag"></i><span>{{ announcement.category }}</span></div>
                <div class="meta-item"><i class="fas fa-calendar-alt"></i><span>{{ formatDate(announcement.date) }}</span></div>
                <div class="meta-item"><i class="fas fa-user"></i><span>{{ announcement.author }}</span></div>
                <div class="meta-item"><i class="fas fa-eye"></i><span>{{ announcement.views }} views</span></div>
                <div v-if="announcement.expiryDate" class="meta-item"><i class="fas fa-hourglass-end"></i><span>Exp: {{ formatDate(announcement.expiryDate) }}</span></div>
              </div>

              <div class="announcement-content"><p>{{ announcement.content }}</p></div>

              <div v-if="announcement.attachments && announcement.attachments.length" class="announcement-attachments">
                <i class="fas fa-paperclip"></i><span class="attachments-label">Files:</span>
                <div class="attachment-list">
                  <span v-for="(att, idx) in announcement.attachments" :key="idx" class="attachment-tag"><i class="fas fa-file"></i> {{ att }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content wide-modal">
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit' : 'New' }} Announcement</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group full-width"><label>Title *</label><input v-model="announcementForm.title" placeholder="Title" /></div>
          <div class="form-row">
            <div class="form-group">
  <label>Target Type</label>

  <select v-model="announcementForm.target_type">
    <option value="all">All School</option>
    <option value="teacher">Teachers Only</option>
    <option value="grade">Grade</option>

    <option value="bus">Bus</option>
  </select>
</div>
<div class="form-group">
  <label>Priority</label>
  <select v-model="announcementForm.priority">
    <option value="High">High</option>
    <option value="Medium">Medium</option>
    <option value="Low">Low</option>
  </select>
</div>

<div
  v-if="announcementForm.target_type === 'grade'"
  class="form-group full-width"
>
  <label>Select Grades & Sections</label>

  <div class="grade-selection-container">

    <div
      v-for="grade in grades"
      :key="grade.id"
      class="grade-card"
      :class="{
        active: announcementForm.grade_ids.includes(grade.id)
      }"
    >
      <!-- Grade Checkbox -->
      <label class="grade-header">
        <input
          type="checkbox"
          :value="grade.id"
          v-model="announcementForm.grade_ids"
        />

        <span>{{ grade.grade_name }}</span>
      </label>

      <!-- Sections of Selected Grade -->
      <div
        v-if="
          announcementForm.grade_ids.includes(
            grade.id
          )
        "
        class="sections-container"
      >
        <label
  v-for="section in getSectionsForGrade(grade)"
  :key="`${grade.id}-${section.id}`"
  class="section-chip"
>
  <input
    type="checkbox"
    :checked="isSectionSelected(grade.id, section.id)"
    @change="toggleSection(grade.id, section.id)"
  />

  <span>{{ section.section_name }}</span>
</label>
      </div>

    </div>

  </div>
</div>

<div
  v-if="announcementForm.target_type === 'bus'"
  class="form-group full-width"
>
  <label>Select Buses</label>

  <div class="bus-selection-container">

    <div
      v-for="bus in buses"
      :key="bus.id"
      class="bus-card"
      :class="{
        active: announcementForm.bus_ids.includes(bus.id)
      }"
    >
      <label class="bus-header">
        <input
          type="checkbox"
          :value="bus.id"
          v-model="announcementForm.bus_ids"
        />

        <div class="bus-info">
          <span class="bus-number">
            {{ bus.bus_number }}
          </span>

          <small class="bus-route">
            {{ bus.route_name }}
          </small>
        </div>
      </label>
    </div>

  </div>
</div>
            <div class="form-group"><label>Category</label><select v-model="announcementForm.category"><option
  v-for="cat in categories"
  :key="cat"
  :value="cat"
>
  {{ cat }}
</option></select></div>
<div class="form-group"><label>Date</label><input v-model="announcementForm.date" type="date" /></div>
          </div>

          <div class="form-group full-width"><label>Content *</label><textarea v-model="announcementForm.content" rows="4" placeholder="Content..."></textarea></div>
          <!-- <div class="form-group full-width"><label>Attachments (comma)</label><input v-model="attachmentsString" placeholder="file1.pdf, file2.docx" /></div> -->
        </div>
        <div class="modal-footer">
          <button @click="closeModal" class="btn-cancel">Cancel</button>
          <button @click="saveAnnouncement" class="btn-primary">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BASE_API from '@/config/api'
const announcements = ref([])

const categories = ['Academics', 'Events', 'Holidays', 'Exams', 'Sports', 'Library', 'Finance', 'General']
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// State
const activeView = ref('general')
const searchQuery = ref('')
const filterCategory = ref('all')
const filterPriority = ref('all')
const sortBy = ref('dateDesc')
const activeLetter = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const announcementForm = ref({
  title: '',
  content: '',
  category: 'General',
  priority: 'Medium',

  target_type: 'all',

  grade_ids: [],
  section_ids: [],
  bus_ids: [],

  date: new Date().toISOString().split('T')[0],
  expiryDate: '',
  author: 'Admin',
  isActive: true,
  attachments: []
})
const attachmentsString = ref('')
const grades = ref([])
const sections = ref([])
const buses = ref([])


const fetchGrades = async () => {
  try {

    const res = await fetch(
  `${BASE_API}/announcements/getGrades.php`
)

    const result = await res.json()

    grades.value = result.data || []

    console.log("GRADES", grades.value)

  } catch (err) {
    console.error(err)
  }
}

const fetchSections = async () => {
  try {
    const res = await fetch(
  `${BASE_API}/announcements/getSections.php`
)

    sections.value = await res.json()

  } catch (err) {
    console.error(err)
  }
}

const fetchBuses = async () => {
  try {
    const res = await fetch(
  `${BASE_API}/announcements/getBuses.php`
)

    buses.value = await res.json()

  } catch (err) {
    console.error(err)
  }
}

// Computed
const highPriorityCount = computed(() => filteredAnnouncements.value.filter(a => a.priority === 'High').length)
const thisWeekCount = computed(() => { const today = new Date(); const start = new Date(today.setDate(today.getDate() - today.getDay())); return filteredAnnouncements.value.filter(a => new Date(a.date) >= start).length })
const activeNoticesCount = computed(() => filteredAnnouncements.value.filter(a => a.isActive).length)
const viewFilteredAnnouncements = computed(() => announcements.value.filter(a => activeView.value === 'general' ? a.target === 'General' : a.target === 'Teacher'))
const filteredBySearchAndFilters = computed(() => {
  let result = viewFilteredAnnouncements.value
  if (searchQuery.value.trim()) { const q = searchQuery.value.toLowerCase(); result = result.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)) }
  if (filterCategory.value !== 'all') result = result.filter(a => a.category === filterCategory.value)
  if (filterPriority.value !== 'all') result = result.filter(a => a.priority === filterPriority.value)
  return result
})
const sortedAnnouncements = computed(() => {
  const result = [...filteredBySearchAndFilters.value]
  if (sortBy.value === 'dateDesc') result.sort((a,b) => new Date(b.date) - new Date(a.date))
  else if (sortBy.value === 'titleAsc') result.sort((a,b) => a.title.localeCompare(b.title))
  else if (sortBy.value === 'priority') { const order = { High: 3, Medium: 2, Low: 1 }; result.sort((a,b) => order[b.priority] - order[a.priority]) }
  return result
})
const filteredAnnouncements = computed(() => sortedAnnouncements.value)
const groupedAnnouncements = computed(() => {
  const groups = {}
  filteredAnnouncements.value.forEach(a => { const letter = a.title.charAt(0).toUpperCase(); if (/[A-Z]/.test(letter)) { if (!groups[letter]) groups[letter] = []; groups[letter].push(a) } else { if (!groups['#']) groups['#'] = []; groups['#'].push(a) } })
  const sortedGroups = []; for (const letter of alphabet) { if (groups[letter]) sortedGroups.push({ letter, items: groups[letter] }) }
  if (groups['#']) sortedGroups.push({ letter: '#', items: groups['#'] })
  return sortedGroups
})
const isSectionSelected = (gradeId, sectionId) => {
  return announcementForm.value.section_ids.some(
    item =>
      String(item.grade_id) === String(gradeId) &&
      String(item.section_id) === String(sectionId)
  )
}

const toggleSection = (gradeId, sectionId) => {

  const index =
    announcementForm.value.section_ids.findIndex(
      item =>
        item.grade_id === gradeId &&
        item.section_id === sectionId
    )

  if (index > -1) {

    announcementForm.value.section_ids.splice(index, 1)

  } else {

    announcementForm.value.section_ids.push({
      grade_id: gradeId,
      section_id: sectionId
    })

  }
}
// Methods
const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'
const scrollToLetter = (letter) => { activeLetter.value = letter; const el = document.getElementById(`letter-${letter}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => { activeLetter.value = '' }, 1000) }
const clearFilters = () => { searchQuery.value = ''; filterCategory.value = 'all'; filterPriority.value = 'all'; sortBy.value = 'dateDesc' }
const openAddModal = () => {

  isEditing.value = false

  announcementForm.value = {
    title: '',
    content: '',
    category: 'General',
    priority: 'Medium',

    target_type: 'all',

    grade_ids: [],
    section_ids: [],
    bus_ids: [],

    date: new Date().toISOString().split('T')[0],
    expiryDate: '',
    author: 'Admin',
    isActive: true,
    attachments: []
  }

  attachmentsString.value = ''

  showModal.value = true
}

const fetchAnnouncements = async () => {
  try {

    const response = await fetch(
  `${BASE_API}/announcements/getAnnouncements.php`
)

    const data = await response.json()

    console.log("API DATA", data)

    announcements.value = data.map(item => ({
  id: item.id,
  title: item.title,
  content: item.content,

  priority: item.priority || "Medium",

  target_type: item.target_type || "all",

  grade_ids: Array.isArray(item.grade_ids)
  ? item.grade_ids.map(id => String(id))
  : [],

section_ids: Array.isArray(item.section_ids)
  ? item.section_ids.map(sec => ({
      grade_id: String(sec.grade_id),
      section_id: String(sec.section_id)
    }))
  : [],

bus_ids: Array.isArray(item.bus_ids)
  ? item.bus_ids.map(id => String(id))
  : [],

  target:
    item.target_type === "teacher"
      ? "Teacher"
      : "General",

  category: item.category || "General",

  date: item.announcement_date || "",

  author: "Admin",

  views: 0,

  isActive: Number(item.is_active) === 1,

  expiryDate: item.expiry_date,

  attachments: item.attachments || []
}))

    console.log("MAPPED", announcements.value)

  } catch (error) {
    console.error(error)
  }
}
const openEditModal = (a) => {
  isEditing.value = true
  editingId.value = a.id

  announcementForm.value = {
    title: a.title || '',
    content: a.content || '',
    category: a.category || 'General',
    priority: a.priority || 'Medium',

    target_type: a.target_type || 'all',

    grade_ids: a.grade_ids || [],
    section_ids: a.section_ids || [],
    bus_ids: a.bus_ids || [],

    date: a.date || '',
    expiryDate: a.expiryDate || '',
    author: a.author || 'Admin',
    isActive: a.isActive ?? true,

    attachments: a.attachments || []
  }

  attachmentsString.value =
    a.attachments?.join(', ') || ''

  showModal.value = true

  console.log("EDIT DATA", announcementForm.value)
}
const saveAnnouncement = async () => {

  if (!String(announcementForm.value.title || '').trim()) {
    alert('Please enter a title')
    return
  }

  if (!String(announcementForm.value.content || '').trim()) {
    alert('Please enter content')
    return
  }

  try {

    const url = isEditing.value
  ? `${BASE_API}/announcements/updateAnnouncement.php`
  : `${BASE_API}/announcements/addAnnouncement.php`

    const payload = {
      ...announcementForm.value
    }

    if (isEditing.value) {
      payload.id = editingId.value
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    })

    const result = await response.json()

    if (result.success) {

      alert(
        isEditing.value
          ? "Announcement Updated"
          : "Announcement Added"
      )

      closeModal()

      fetchAnnouncements()
    } else {
      alert(result.message || 'Failed to save announcement')
    }

  } catch (error) {

    console.error(error)
    alert('Failed to save announcement')

  }
}
const deleteAnnouncement = async (id) => {

  if (!confirm("Delete this announcement?")) {
    return
  }

  try {

    const response = await fetch(
  `${BASE_API}/announcements/deleteAnnouncement.php`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      id
    })
  }
)

    const result = await response.json()

    if (result.success) {

      alert("Deleted Successfully")

      fetchAnnouncements()

    } else {

      alert(result.message)

    }

  } catch (error) {

    console.error(error)

    alert("Delete Failed")

  }
}
const closeModal = () => { showModal.value = false }
const getSectionsForGrade = (grade) => {

  if (!grade) return []

  let sectionIds = []

  try {

    let sectionData = grade.section_ids

    if (typeof sectionData === 'string') {
      sectionData = JSON.parse(sectionData)
    }

    if (Array.isArray(sectionData)) {

      sectionIds = sectionData.map(item => {

        if (item && typeof item === 'object') {
          return String(item.section_id)
        }

        return String(item)
      })

    }

  } catch (err) {

    console.error(
      'Section parse error',
      err
    )

  }

  return sections.value.filter(section =>
    sectionIds.includes(
      String(section.id)
    )
  )
}
// const filteredSections = computed(() => {

//   let selectedSectionIds = []

//   grades.value.forEach(grade => {

//     if (
//       announcementForm.value.grade_ids.includes(
//         Number(grade.id)
//       )
//     ) {

//       const ids = grade.section_ids
//         .split(',')
//         .map(id => Number(id))

//       selectedSectionIds.push(...ids)
//     }

//   })

//   return sections.value.filter(section =>
//     selectedSectionIds.includes(
//       Number(section.id)
//     )
//   )

// })

onMounted(() => {
  fetchAnnouncements()
  fetchGrades()
  fetchSections()
  fetchBuses()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

.announcement-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

/* Hero Section - Increased */
.hero-section {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 24px;
  padding: 24px 32px;
  margin-bottom: 24px;
  color: white;
}
.hero-content { display: flex; align-items: center; gap: 18px; }
.hero-icon {
  width: 58px; height: 58px;
  background: rgba(59,130,246,0.2);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
  color: #60a5fa;
}
.hero-text h1 { font-size: 1.5rem; font-weight: 700; margin-bottom: 5px; }
.hero-text p { font-size: 0.8rem; color: #94a3b8; }

/* Action Bar - Increased */
.action-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; margin-bottom: 24px; }
.btn-primary { background: #3b82f6; border: none; padding: 8px 18px; border-radius: 28px; color: white; font-weight: 500; font-size: 0.8rem; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; }
.btn-primary:hover { background: #2563eb; }
.view-toggle { display: flex; gap: 7px; background: white; padding: 4px; border-radius: 44px; }
.toggle-btn { background: transparent; border: none; padding: 7px 18px; border-radius: 34px; font-size: 0.8rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; color: #64748b; }
.toggle-btn.active { background: #3b82f6; color: white; }

/* Stats Grid - Increased */
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
@media (max-width: 700px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
.stat-card { background: white; border-radius: 18px; padding: 12px 16px; display: flex; align-items: center; gap: 14px; border: 1px solid #e2e8f0; }
.stat-icon { font-size: 1.3rem; background: #eef2ff; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 20px; color: #3b82f6; }
.stat-info { display: flex; flex-direction: column; }
.stat-label { font-size: 0.65rem; color: #64748b; }
.stat-number { font-size: 1.4rem; font-weight: 700; color: #0f172a; line-height: 1.2; }

/* Filters Bar - Increased */
.filters-bar { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; background: white; padding: 12px 18px; border-radius: 22px; align-items: center; }
.search-wrapper { flex: 2; min-width: 180px; display: flex; align-items: center; background: #f1f5f9; border-radius: 34px; padding: 0 14px; gap: 7px; }
.search-input { background: transparent; border: none; padding: 9px 0; width: 100%; outline: none; font-size: 0.8rem; }
.filter-select { padding: 7px 14px; border-radius: 22px; border: 1px solid #e2e8f0; background: white; font-size: 0.75rem; cursor: pointer; }
.btn-clear { background: #eef2ff; border: 1px solid #cbd5e1; padding: 6px 16px; border-radius: 28px; font-size: 0.75rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }

/* Alphabet Jump - Increased */
.alphabet-jump { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 24px; background: white; padding: 10px 18px; border-radius: 44px; }
.jump-label { font-weight: 600; color: #475569; font-size: 0.8rem; }
.alphabet-buttons { display: flex; flex-wrap: wrap; gap: 4px; }
.alphabet-btn { width: 32px; height: 32px; border-radius: 50%; border: none; background: #f1f5f9; cursor: pointer; font-weight: 600; font-size: 0.8rem; transition: 0.1s; }
.alphabet-btn:hover { background: #3b82f6; color: white; }
.alphabet-btn.active { background: #3b82f6; color: white; }

/* Timeline - Increased */
.timeline-container { width: 100%; margin-top: 14px; }
.empty-state { text-align: center; padding: 45px; background: white; border-radius: 22px; }
.empty-state i { font-size: 2.3rem; color: #94a3b8; margin-bottom: 12px; }
.empty-state h3 { font-size: 1rem; margin-bottom: 6px; }
.empty-state p { font-size: 0.8rem; }
.timeline-letter-group { margin-bottom: 32px; }
.timeline-letter-header { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
.letter-circle { width: 46px; height: 46px; background: #3b82f6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; font-weight: 700; }
.letter-line { flex: 1; height: 1px; background: linear-gradient(90deg, #3b82f6, #e2e8f0); }
.letter-count { font-size: 0.7rem; color: #64748b; background: white; padding: 3px 12px; border-radius: 18px; }
.timeline-feed { display: flex; flex-direction: column; gap: 16px; }
.timeline-item { display: flex; gap: 16px; background: white; border-radius: 18px; box-shadow: 0 2px 6px rgba(0,0,0,0.04); transition: 0.2s; }
.timeline-item:hover { transform: translateX(3px); }
.timeline-item.priority-high { border-left: 3px solid #ef4444; }
.timeline-item.priority-medium { border-left: 3px solid #f59e0b; }
.timeline-item.priority-low { border-left: 3px solid #10b981; }
.timeline-item.inactive { opacity: 0.6; background: #f8fafc; }
.timeline-badge { width: 42px; min-width: 42px; margin: 16px 0 16px 16px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1rem; color: white; }
.timeline-badge.badge-high { background: #ef4444; }
.timeline-badge.badge-medium { background: #f59e0b; }
.timeline-badge.badge-low { background: #10b981; }
.timeline-content { flex: 1; padding: 16px 16px 16px 0; }

/* Announcement Card - Increased */
.announcement-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
.announcement-title h3 { font-size: 0.95rem; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
.title-badges { display: flex; flex-wrap: wrap; gap: 6px; }
.priority-badge { font-size: 0.65rem; padding: 3px 8px; border-radius: 18px; display: inline-flex; align-items: center; gap: 4px; }
.priority-badge.priority-high { background: #fee2e2; color: #b91c1c; }
.priority-badge.priority-medium { background: #fef3c7; color: #b45309; }
.priority-badge.priority-low { background: #d1fae5; color: #065f46; }
.target-badge { font-size: 0.65rem; padding: 3px 8px; border-radius: 18px; display: inline-flex; align-items: center; gap: 4px; }
.target-badge.general { background: #dbeafe; color: #1e40af; }
.target-badge.teacher { background: #fce7f3; color: #be185d; }
.status-badge.inactive { font-size: 0.65rem; padding: 3px 8px; border-radius: 18px; background: #f1f5f9; color: #64748b; }
.announcement-actions { display: flex; gap: 6px; }
.action-icon { background: none; border: none; cursor: pointer; font-size: 0.8rem; padding: 5px; border-radius: 22px; }
.action-icon.edit { color: #3b82f6; }
.action-icon.delete { color: #ef4444; }

.announcement-meta { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eef2ff; }
.meta-item { font-size: 0.7rem; color: #64748b; display: inline-flex; align-items: center; gap: 5px; }
.announcement-content p { font-size: 0.8rem; line-height: 1.5; color: #334155; }
.announcement-attachments { margin-top: 10px; padding-top: 10px; border-top: 1px solid #eef2ff; display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.attachments-label { font-size: 0.7rem; font-weight: 500; color: #475569; }
.attachment-list { display: flex; flex-wrap: wrap; gap: 6px; }
.attachment-tag { background: #f1f5f9; padding: 3px 9px; border-radius: 18px; font-size: 0.65rem; color: #1e293b; display: inline-flex; align-items: center; gap: 4px; }

/* Modal - Increased */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: white; width: 90%; max-width: 600px; border-radius: 22px; max-height: 85vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid #eef2ff; }
.modal-header h2 { font-size: 1rem; font-weight: 600; }
.modal-close { font-size: 22px; background: none; border: none; cursor: pointer; color: #64748b; }
.modal-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.modal-footer { padding: 14px 18px; border-top: 1px solid #eef2ff; display: flex; justify-content: flex-end; gap: 10px; }
.btn-cancel { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 6px 16px; border-radius: 22px; cursor: pointer; font-size: 0.75rem; font-weight: 500; }

/* Form - Increased */
.form-row { display: flex; gap: 14px; flex-wrap: wrap; }
.form-group { flex: 1; display: flex; flex-direction: column; gap: 5px; }
.form-group.full-width { flex: 1 1 100%; }
.form-group label { font-weight: 600; font-size: 0.7rem; color: #1e293b; }
.form-group input, .form-group select, .form-group textarea { padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 16px; font-family: inherit; font-size: 0.75rem; }
.form-group textarea { resize: vertical; }

/* Responsive */
@media (max-width: 768px) {
  .announcement-container { padding: 14px 18px; }
  .hero-section { padding: 16px 24px; }
  .hero-content { flex-direction: column; text-align: center; }
  .timeline-item { flex-direction: column; }
  .timeline-badge { margin: 16px 0 0 16px; }
  .timeline-content { padding: 0 16px 16px 16px; }
  .alphabet-btn { width: 28px; height: 28px; font-size: 0.7rem; }
  .filters-bar { flex-direction: column; }
  .search-wrapper, .filter-select, .btn-clear { width: 100%; }
  .stats-grid { gap: 12px; }
}
/* Grade Selection Container */
.grade-selection-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 0.5rem;
}

/* Grade Card */
.grade-card {
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
}



.grade-card.active {
  border-color: #6366f1;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.15);
}

/* Grade Header */
.grade-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  cursor: pointer;
  position: relative;
  font-weight: 600;
  font-size: 1rem;
  color: #1e293b;
  transition: all 0.2s ease;
}

.grade-header:hover {
  background: rgba(99, 102, 241, 0.05);
}

/* Hide default checkbox */
.grade-header input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

/* Custom checkbox for grade */
.grade-header span {
  position: relative;
  padding-left: 32px;
  cursor: pointer;
  user-select: none;
}

.grade-header span::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  border: 2px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  transition: all 0.2s ease;
}

.grade-header span::after {
  content: '✓';
  position: absolute;
  left: 5px;
  top: 50%;
  transform: translateY(-50%) scale(0);
  color: white;
  font-size: 12px;
  font-weight: bold;
  transition: transform 0.2s ease;
}

/* Checked state */
.grade-header input[type="checkbox"]:checked + span::before {
  background: #6366f1;
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2);
}

.grade-header input[type="checkbox"]:checked + span::after {
  transform: translateY(-50%) scale(1);
}

/* Sections Container */
.sections-container {
  padding: 0.75rem 1.25rem 1rem 3rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  background: rgba(99, 102, 241, 0.02);
  border-top: 1px dashed #e2e8f0;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Section Chips */
.section-chip {
  position: relative;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f1f5f9;
  border: 1.5px solid #e2e8f0;
  border-radius: 40px;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}



/* Hide default checkbox in section */
.section-chip input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

/* Custom checkbox for sections */
.section-chip span {
  position: relative;
  padding-left: 24px;
  cursor: pointer;
  user-select: none;
}

.section-chip span::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  border: 2px solid #94a3b8;
  border-radius: 4px;
  background: white;
  transition: all 0.2s ease;
}

.section-chip span::after {
  content: '✓';
  position: absolute;
  left: 3px;
  top: 50%;
  transform: translateY(-50%) scale(0);
  color: white;
  font-size: 10px;
  font-weight: bold;
  transition: transform 0.2s ease;
}

/* Checked section chip */
.section-chip:has(input[type="checkbox"]:checked) {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border-color: #6366f1;
  color: white;
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);
}

.section-chip:has(input[type="checkbox"]:checked) span::before {
  background: white;
  border-color: white;
}

.section-chip:has(input[type="checkbox"]:checked) span::after {
  transform: translateY(-50%) scale(1);
  color: #6366f1;
}



.section-chip:has(input[type="checkbox"]:checked) {
  animation: chipPop 0.2s ease-out;
}

/* Form Group Styling */
.form-group.full-width {
  width: 100%;
  margin-bottom: 1.5rem;
}

.form-group.full-width > label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Empty state or loading states */
.grade-selection-container:empty::after {
  content: 'No grades available';
  display: block;
  text-align: center;
  padding: 2rem;
  color: #94a3b8;
  font-size: 0.875rem;
}

/* Scroll animation for sections when many */
.sections-container {
  max-height: 200px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.sections-container::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.sections-container::-webkit-scrollbar-track {
  background: #e2e8f0;
  border-radius: 10px;
}

.sections-container::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 10px;
}

.sections-container::-webkit-scrollbar-thumb:hover {
  background: #6366f1;
}

/* Responsive Design */
@media (max-width: 768px) {
  .grade-card {
    border-radius: 12px;
  }

  .grade-header {
    padding: 0.875rem 1rem;
  }

  .sections-container {
    padding: 0.75rem 1rem 0.875rem 2.5rem;
  }

  .section-chip {
    padding: 0.375rem 0.75rem;
    font-size: 0.8125rem;
  }

  .section-chip span {
    padding-left: 20px;
  }
}

/* Focus states for accessibility */
.grade-header input[type="checkbox"]:focus + span::before,
.section-chip input[type="checkbox"]:focus + span::before {
  outline: 2px solid #6366f1;
  outline-offset: 2px;
}
.bus-selection-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  padding: 1rem;
}

.bus-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.bus-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.1);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.bus-card:hover::before {
  opacity: 1;
}

.bus-card.active {
  background: linear-gradient(135deg, #599253 0%, #296b26 100%);
  box-shadow: 0 10px 30px rgba(119, 245, 87, 0.3);
  transform: translateY(-2px);
}

.bus-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  cursor: pointer;
  position: relative;
}

/* Hide default checkbox */
.bus-header input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

/* Custom checkbox design */
.bus-header input[type="checkbox"] + .bus-info {
  position: relative;
  padding-left: 40px;
}

.bus-header input[type="checkbox"] + .bus-info::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border: 2px solid white;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
}

.bus-header input[type="checkbox"] + .bus-info::after {
  content: '✓';
  position: absolute;
  left: 6px;
  top: 50%;
  transform: translateY(-50%) scale(0);
  color: white;
  font-size: 16px;
  font-weight: bold;
  transition: transform 0.2s ease;
  cursor: pointer;
}

/* Checked state */
.bus-header input[type="checkbox"]:checked + .bus-info::before {
  background: #4CAF50;
  border-color: #4CAF50;
  box-shadow: 0 0 10px rgba(76, 175, 80, 0.5);
}

.bus-header input[type="checkbox"]:checked + .bus-info::after {
  transform: translateY(-50%) scale(1);
}

/* Hover effect for checkbox */
.bus-header:hover input[type="checkbox"] + .bus-info::before {
  transform: translateY(-50%) scale(1.05);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.6);
}

/* Pulse animation when checked */
@keyframes checkPulse {
  0% {
    transform: translateY(-50%) scale(1);
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
  }
  50% {
    transform: translateY(-50%) scale(1.1);
    box-shadow: 0 0 0 8px rgba(76, 175, 80, 0);
  }
  100% {
    transform: translateY(-50%) scale(1);
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0);
  }
}

.bus-header input[type="checkbox"]:checked + .bus-info::before {
  animation: checkPulse 0.4s ease-out;
}

.bus-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
}

.bus-number {
  font-size: 0.85rem;
  font-weight: 600;
  color: white;
  letter-spacing: 0.5px;
}

.bus-route {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

/* Ripple effect on click */
.bus-card {
  position: relative;
  overflow: hidden;
}

.bus-card .ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0);
  animation: ripple 0.6s linear;
  pointer-events: none;
}

@keyframes ripple {
  to {
    transform: scale(4);
    opacity: 0;
  }
}

/* Responsive design */
@media (max-width: 768px) {
  .bus-selection-container {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .bus-header {
    padding: 1rem;
  }

  .bus-number {
    font-size: 1rem;
  }

  .bus-route {
    font-size: 0.75rem;
  }
}
</style>
