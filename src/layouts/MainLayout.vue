<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'
import Sidebar from '../components/Sidebar.vue'

const route = useRoute()
const router = useRouter()

const setupRefreshKey = ref(0)
const nextAcademicYearLabel = ref('')
const yearEndAlertDismissed = ref(false)
let hasCheckedInitialSetup = false

const showYearEndAlert = computed(() => {
  if (!nextAcademicYearLabel.value || yearEndAlertDismissed.value) {
    return false
  }
  return (route.path || '').toLowerCase() !== '/settings'
})

const normalizeYearLabel = (val) => String(val || '').trim().replace(/\s+/g, '')

const computeNextAcademicYear = (activeYearStr) => {
  const match = String(activeYearStr || '').trim().match(/^(\d{4})\s*-\s*(\d{4})$/)
  if (match) {
    const start = Number(match[1])
    const end = Number(match[2])
    return {
      label: `${start + 1}-${end + 1}`,
      endYear: end
    }
  }
  const nowYear = new Date().getFullYear()
  return {
    label: `${nowYear + 1}-${nowYear + 2}`,
    endYear: nowYear + 1
  }
}

const evaluateYearEndAlert = (yearsList) => {
  const activeYear = yearsList.find(y => Number(y.is_active) === 1)
  if (!activeYear) {
    nextAcademicYearLabel.value = ''
    return
  }

  const nextYear = computeNextAcademicYear(activeYear.academic_year)
  const alreadyExists = yearsList.some(
    y => normalizeYearLabel(y.academic_year) === normalizeYearLabel(nextYear.label)
  )

  if (alreadyExists) {
    nextAcademicYearLabel.value = ''
    return
  }

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() // 0 = Jan, 11 = Dec
  const isYearEnd =
    currentMonth === 11 ||
    currentYear > nextYear.endYear ||
    (currentYear === nextYear.endYear && currentMonth >= 2 && currentMonth <= 5)

  if (!isYearEnd) {
    nextAcademicYearLabel.value = ''
    return
  }

  nextAcademicYearLabel.value = nextYear.label
  yearEndAlertDismissed.value =
    sessionStorage.getItem(`yearEndAlertDismissed:${nextYear.label}`) === '1'
}

const dismissYearEndAlert = () => {
  if (nextAcademicYearLabel.value) {
    sessionStorage.setItem(`yearEndAlertDismissed:${nextAcademicYearLabel.value}`, '1')
  }
  yearEndAlertDismissed.value = true
}

const goToAddAcademicYear = () => {
  router.push({
    path: '/Settings',
    query: {
      tab: 'academic',
      addYear: nextAcademicYearLabel.value
    }
  })
}

const extractYearsList = (payload) => {
  if (Array.isArray(payload?.academic_years)) return payload.academic_years
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload)) return payload
  return []
}

const isAdminUser = () => {
  try {
    const rawUser = localStorage.getItem('adminUser')
    const user = rawUser ? JSON.parse(rawUser) : null
    return !user || !user.login_type || user.login_type === 'admin'
  } catch {
    return true
  }
}

const refreshYearEndAlert = async () => {
  if (!isAdminUser()) return
  try {
    const yearsRes = await axios.get(`${BASE_API}/academic_years/list.php`)
    evaluateYearEndAlert(extractYearsList(yearsRes.data))
  } catch (err) {
    console.error('Failed to check academic year status:', err)
  }
}

const checkInitialSetup = async () => {
  if (hasCheckedInitialSetup) return
  hasCheckedInitialSetup = true

  try {
    if (!isAdminUser()) {
      return
    }

    const currentPath = (route.path || '').toLowerCase()
    if (currentPath === '/settings' || currentPath === '/class-management') {
      await refreshYearEndAlert()
      return
    }

    const [settingsRes, yearsRes] = await Promise.all([
      axios.get(`${BASE_API}/settings/get.php`),
      axios.get(`${BASE_API}/academic_years/list.php`)
    ])

    const s = settingsRes.data?.settings || {}
    const hasSchoolDetails = Boolean(String(s.school_name || '').trim()) && Boolean(String(s.school_key || '').trim())

    const yearsList = extractYearsList(yearsRes.data)
    const hasActiveYear = yearsList.some(y => Number(y.is_active) === 1)

    evaluateYearEndAlert(yearsList)

    if (!hasSchoolDetails || !hasActiveYear) {
      router.replace({
        path: '/Settings',
        query: {
          tab: !hasSchoolDetails ? 'school' : 'academic',
          onboarding: '1'
        }
      })
    }
  } catch (err) {
    console.error('Failed to verify initial setup:', err)
  }
}

const onExternalAcademicYearUpdate = () => {
  setupRefreshKey.value += 1
  refreshYearEndAlert()
}

onMounted(() => {
  checkInitialSetup()
  window.addEventListener('academic-year-updated', onExternalAcademicYearUpdate)
})

onBeforeUnmount(() => {
  window.removeEventListener('academic-year-updated', onExternalAcademicYearUpdate)
})
</script>

<template>

<div class="layout">

  <!-- FIXED SIDEBAR -->

  <aside class="sidebar-area">
    <Sidebar />
  </aside>

  <!-- SCROLLABLE CONTENT -->

  <main class="content-area">
    <div v-if="showYearEndAlert" class="year-end-alert" role="alert">
      <div class="year-end-alert-content">
        <i class="fas fa-calendar-plus year-end-alert-icon"></i>
        <span>
          Year-end reminder: Add the next academic year
          <strong>{{ nextAcademicYearLabel }}</strong>.
        </span>
      </div>
      <div class="year-end-alert-actions">
        <button
          type="button"
          class="year-end-add-btn"
          @click="goToAddAcademicYear"
        >
          Add {{ nextAcademicYearLabel }}
        </button>
        <button
          type="button"
          class="year-end-close-btn"
          aria-label="Dismiss reminder"
          @click="dismissYearEndAlert"
        >
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>

    <router-view :key="setupRefreshKey" />
  </main>

</div>

</template>

<style scoped>

.layout{
  /* display:flex; */
  min-height:100vh;
}

.sidebar-area{
  /* width:270px; */
  height:100vh;
  position:fixed;
  left:0;
  top:0;
  background:#111827;
  z-index:1000;
}

.content-area{
  margin-left:17%;


  min-height:100vh;

  overflow-x:hidden;
  overflow-y:visible;

  background:#f4f7fb;
}

.year-end-alert{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:9px 20px;
  background:#fffbeb;
  border-bottom:1px solid #fde68a;
  color:#92400e;
  font-size:13px;
  line-height:1.4;
}

.year-end-alert-content{
  display:flex;
  align-items:center;
  gap:9px;
}

.year-end-alert-icon{
  color:#d97706;
  font-size:14px;
  flex-shrink:0;
}

.year-end-alert-actions{
  display:flex;
  align-items:center;
  gap:8px;
  flex-shrink:0;
}

.year-end-add-btn{
  border:none;
  border-radius:6px;
  background:#d97706;
  color:#ffffff;
  font-size:12px;
  font-weight:600;
  padding:5px 11px;
  cursor:pointer;
  transition:background 0.15s ease;
}

.year-end-add-btn:hover{
  background:#b45309;
}

.year-end-close-btn{
  border:none;
  background:transparent;
  color:#92400e;
  width:24px;
  height:24px;
  border-radius:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  opacity:0.75;
}

.year-end-close-btn:hover{
  background:#fef3c7;
  opacity:1;
}

@media (max-width: 768px){
  .year-end-alert{
    flex-wrap:wrap;
    padding:9px 14px;
  }
}

</style>
