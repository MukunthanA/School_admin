<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'
import Sidebar from '../components/Sidebar.vue'

const route = useRoute()
const router = useRouter()

const setupRefreshKey = ref(0)
let hasCheckedInitialSetup = false

const checkInitialSetup = async () => {
  if (hasCheckedInitialSetup) return
  hasCheckedInitialSetup = true

  try {
    const rawUser = localStorage.getItem('adminUser')
    const user = rawUser ? JSON.parse(rawUser) : null
    if (user && user.login_type && user.login_type !== 'admin') {
      return
    }

    const currentPath = (route.path || '').toLowerCase()
    if (currentPath === '/settings' || currentPath === '/class-management') {
      return
    }

    const [settingsRes, yearsRes] = await Promise.all([
      axios.get(`${BASE_API}/settings/get.php`),
      axios.get(`${BASE_API}/academic_years/list.php`)
    ])

    const s = settingsRes.data?.settings || {}
    const hasSchoolDetails = Boolean(String(s.school_name || '').trim()) && Boolean(String(s.school_key || '').trim())

    const yearsList = Array.isArray(yearsRes.data?.data)
      ? yearsRes.data.data
      : (Array.isArray(yearsRes.data) ? yearsRes.data : [])
    const hasActiveYear = yearsList.some(y => Number(y.is_active) === 1)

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

</style>
