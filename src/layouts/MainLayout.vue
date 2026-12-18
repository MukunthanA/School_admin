<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'
import Sidebar from '../components/Sidebar.vue'

const route = useRoute()

const checkingAcademicYear = ref(true)
const showSetupModal = ref(false)
const existingYears = ref([])
const setupError = ref('')
const saving = ref(false)
const setupRefreshKey = ref(0)

const currentYear = new Date().getFullYear()
const defaultYearString = `${currentYear}-${currentYear + 1}`
const academicYearInput = ref(defaultYearString)

const hasInactiveYearsOnly = computed(
  () => existingYears.value.length > 0 && !existingYears.value.some(y => Number(y.is_active) === 1)
)

const checkAcademicYearSetup = async () => {
  try {
    checkingAcademicYear.value = true
    const res = await axios.get(`${BASE_API}/academic_years/list.php`)
    const list = Array.isArray(res.data?.data)
      ? res.data.data
      : (Array.isArray(res.data) ? res.data : [])

    existingYears.value = list
    const hasActive = list.some(y => Number(y.is_active) === 1)
    showSetupModal.value = !hasActive
  } catch (err) {
    console.error('Failed to verify academic years:', err)
  } finally {
    checkingAcademicYear.value = false
  }
}

const createAndActivateYear = async () => {
  setupError.value = ''
  const value = String(academicYearInput.value || '').trim()

  if (!/^\d{4}-\d{4}$/.test(value)) {
    setupError.value = 'Please enter the academic year in YYYY-YYYY format (e.g. 2026-2027).'
    return
  }

  const [startStr, endStr] = value.split('-')
  const startYear = Number(startStr)
  const endYear = Number(endStr)
  if (endYear !== startYear + 1) {
    setupError.value = 'Academic year must use consecutive years (e.g. 2026-2027).'
    return
  }

  try {
    saving.value = true
    const res = await axios.post(`${BASE_API}/settings/academic_years/add.php`, {
      academic_year: value,
      is_active: 1
    })

    if (!res.data?.success) {
      setupError.value = res.data?.message || 'Failed to save academic year.'
      return
    }

    await checkAcademicYearSetup()
    if (!showSetupModal.value) {
      setupRefreshKey.value += 1
      window.dispatchEvent(new CustomEvent('academic-year-updated'))
    }
  } catch (err) {
    console.error('Error creating initial academic year:', err)
    setupError.value = err.response?.data?.message || 'Server error while saving academic year.'
  } finally {
    saving.value = false
  }
}

const activateExistingYear = async (year) => {
  if (!year?.id || saving.value) return
  setupError.value = ''

  try {
    saving.value = true
    const res = await axios.post(`${BASE_API}/settings/academic_years/set_active.php`, {
      id: year.id
    })

    if (!res.data?.success) {
      setupError.value = res.data?.message || 'Failed to activate academic year.'
      return
    }

    await checkAcademicYearSetup()
    if (!showSetupModal.value) {
      setupRefreshKey.value += 1
      window.dispatchEvent(new CustomEvent('academic-year-updated'))
    }
  } catch (err) {
    console.error('Error activating academic year:', err)
    setupError.value = err.response?.data?.message || 'Failed to activate academic year.'
  } finally {
    saving.value = false
  }
}

const onExternalAcademicYearUpdate = () => {
  checkAcademicYearSetup()
}

watch(
  () => route.fullPath,
  () => {
    if (showSetupModal.value) {
      checkAcademicYearSetup()
    }
  }
)

onMounted(() => {
  checkAcademicYearSetup()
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
    <router-view :key="setupRefreshKey" />
  </main>

  <!-- MANDATORY INITIAL ACADEMIC YEAR POPUP -->
  <div v-if="!checkingAcademicYear && showSetupModal" class="setup-overlay">
    <div class="setup-modal" role="dialog" aria-modal="true" aria-labelledby="ay-setup-title">
      <div class="setup-header">
        <div class="setup-icon">
          <i class="fas fa-calendar-plus"></i>
        </div>
        <div>
          <h2 id="ay-setup-title">Add Academic Year First</h2>
          <p class="setup-subtitle">
            {{
              hasInactiveYearsOnly
                ? 'No active academic year is selected. Activate an existing year or add a new one to continue.'
                : 'Your database does not have an academic year yet. Please add your first academic year before adding classes, students, fees, or attendance.'
            }}
          </p>
        </div>
      </div>

      <div v-if="hasInactiveYearsOnly" class="existing-years-box">
        <div class="existing-label">Existing Academic Years</div>
        <div class="existing-list">
          <div v-for="y in existingYears" :key="y.id" class="existing-row">
            <span class="existing-name">{{ y.academic_year }}</span>
            <button
              type="button"
              class="btn-activate"
              :disabled="saving"
              @click="activateExistingYear(y)"
            >
              {{ saving ? 'Please wait...' : 'Set Active' }}
            </button>
          </div>
        </div>
        <div class="divider-label">or create a new academic year</div>
      </div>

      <form class="setup-form" @submit.prevent="createAndActivateYear">
        <label class="form-label" for="initial-academic-year">
          Academic Year (YYYY-YYYY) *
        </label>
        <input
          id="initial-academic-year"
          v-model="academicYearInput"
          type="text"
          class="form-input"
          placeholder="e.g., 2026-2027"
          maxlength="9"
          :disabled="saving"
          autofocus
        />
        <small class="form-hint">
          Example: <strong>{{ defaultYearString }}</strong> — this will automatically be set as the active academic year.
        </small>

        <div v-if="setupError" class="setup-error">
          <i class="fas fa-exclamation-circle"></i>
          <span>{{ setupError }}</span>
        </div>

        <div class="setup-actions">
          <button type="submit" class="btn-primary-setup" :disabled="saving">
            <i class="fas fa-check-circle"></i>
            {{ saving ? 'Saving...' : 'Save & Activate Academic Year' }}
          </button>
        </div>
      </form>
    </div>
  </div>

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

.setup-overlay{
  position:fixed;
  inset:0;
  background:rgba(15, 23, 42, 0.72);
  backdrop-filter:blur(4px);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
  z-index:99999;
}

.setup-modal{
  width:100%;
  max-width:480px;
  background:#ffffff;
  border-radius:18px;
  padding:24px;
  box-shadow:0 24px 60px rgba(15, 23, 42, 0.3);
  border:1px solid #e2e8f0;
}

.setup-header{
  display:flex;
  align-items:flex-start;
  gap:14px;
  margin-bottom:18px;
}

.setup-icon{
  width:46px;
  height:46px;
  border-radius:12px;
  background:linear-gradient(135deg, #2563eb, #4f46e5);
  color:#ffffff;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:20px;
  flex-shrink:0;
}

.setup-header h2{
  margin:0 0 6px;
  font-size:1.15rem;
  font-weight:700;
  color:#0f172a;
}

.setup-subtitle{
  margin:0;
  font-size:0.84rem;
  line-height:1.45;
  color:#475569;
}

.existing-years-box{
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-radius:12px;
  padding:12px;
  margin-bottom:16px;
}

.existing-label{
  font-size:0.78rem;
  font-weight:700;
  color:#334155;
  margin-bottom:8px;
}

.existing-list{
  display:flex;
  flex-direction:column;
  gap:8px;
}

.existing-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  background:#ffffff;
  border:1px solid #e2e8f0;
  border-radius:8px;
  padding:8px 12px;
}

.existing-name{
  font-weight:600;
  color:#0f172a;
  font-size:0.88rem;
}

.btn-activate{
  background:#16a34a;
  color:#ffffff;
  border:none;
  border-radius:8px;
  padding:6px 12px;
  font-size:0.78rem;
  font-weight:600;
  cursor:pointer;
}

.btn-activate:disabled{
  opacity:0.6;
  cursor:not-allowed;
}

.divider-label{
  text-align:center;
  font-size:0.75rem;
  color:#64748b;
  margin-top:10px;
}

.setup-form{
  display:flex;
  flex-direction:column;
  gap:8px;
}

.form-label{
  font-size:0.84rem;
  font-weight:600;
  color:#1e293b;
}

.form-input{
  width:100%;
  box-sizing:border-box;
  padding:10px 12px;
  border:1.5px solid #cbd5e1;
  border-radius:10px;
  font-size:0.95rem;
  color:#0f172a;
  outline:none;
}

.form-input:focus{
  border-color:#2563eb;
}

.form-hint{
  font-size:0.76rem;
  color:#64748b;
}

.setup-error{
  margin-top:4px;
  padding:9px 12px;
  border-radius:8px;
  background:#fef2f2;
  border:1px solid #fecaca;
  color:#b91c1c;
  font-size:0.8rem;
  display:flex;
  align-items:center;
  gap:8px;
}

.setup-actions{
  margin-top:10px;
  display:flex;
  justify-content:flex-end;
}

.btn-primary-setup{
  width:100%;
  padding:11px 16px;
  border:none;
  border-radius:10px;
  background:linear-gradient(135deg, #2563eb, #4f46e5);
  color:#ffffff;
  font-size:0.9rem;
  font-weight:600;
  cursor:pointer;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
}

.btn-primary-setup:disabled{
  opacity:0.65;
  cursor:not-allowed;
}

</style>
