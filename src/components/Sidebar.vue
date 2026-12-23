<template>
  <aside class="sidebar">
    <!-- Logo Area -->
    <div class="logo-area">
      <div class="logo-icon">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7L12 12L22 7L12 2Z"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"/>
          <path d="M2 17L12 22L22 17"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"/>
          <path d="M2 12L12 17L22 12"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="logo-text">
        <h2>{{ schoolName || 'KalviMaan' }}</h2>
        <p>Management Portal</p>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="nav-links">

      <!-- ================= MAIN ================= -->
      <div
        class="nav-section"
        v-if="
          canView('Dashboard') ||
          canView('Accounting')
        "
      >
        <p class="section-label">Main</p>

        <router-link
          v-if="canView('Dashboard')"
          to="/"
          class="nav-item"
          active-class="active"
          exact-active-class="active"
        >
          <i class="fas fa-th-large"></i>
          <span>Dashboard</span>
        </router-link>

        <div
  v-if="canView('Accounting')"
  class="nav-item-wrapper"
>
  <router-link
    to="/AccountsPage"
    class="nav-item"
    active-class="active"
  >
    <i class="bi bi-cash-stack"></i>
    <span>Accounting</span>
  </router-link>

  <button
    class="nav-plus-btn"
    @click="toggleAccountingDropdown"
  >
    <i
      class="fas fa-plus"
      :class="{ rotated: showAccountingDropdown }"
    ></i>
  </button>

  <div
    class="dropdown-menu"
    v-show="showAccountingDropdown"
    @mouseleave="closeAccountingDropdown"
  >
    <router-link
    to="/AccountGraphics"
    class="dropdown-item"
    @click="closeAccountingDropdown"
>

      <i class="bi bi-bar-chart-line"></i>
      <span>Graphical Report</span>
    </router-link>
  </div>
</div>
      </div>

      <!-- ================= PEOPLE ================= -->

      <div
        class="nav-section"
        v-if="
          canView('Students') ||
          canView('Teachers') ||
          canView('Teacher Attendance') ||
          canView('Attendance') ||
          canView('Class Management') ||
          canView('Exam Result') ||
          canView('Exam Time Table')
        "
      >
        <p class="section-label">People</p>

        <router-link
          v-if="canView('Students')"
          to="/students"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-user-graduate"></i>
          <span>Students</span>
        </router-link>

        <!-- Teachers -->
        <div
          v-if="
            canView('Teachers') ||
            canView('Teacher Attendance')
          "
          class="nav-item-wrapper"
        >
          <router-link
            v-if="canView('Teachers')"
            to="/teachers"
            class="nav-item"
            active-class="active"
          >
            <i class="fas fa-chalkboard-user"></i>
            <span>Teachers</span>
          </router-link>

          <button
            v-if="canView('Teacher Attendance')"
            class="nav-plus-btn"
            @click="toggleDropdown"
          >
            <i
              class="fas fa-plus"
              :class="{ rotated: showDropdown }"
            ></i>
          </button>

          <div
            class="dropdown-menu"
            v-show="showDropdown"
            @mouseleave="closeDropdown"
          >
            <router-link
              v-if="canView('Teacher Attendance')"
              to="/TeacherAttendance"
              class="dropdown-item"
              @click="closeDropdown"
            >
              <i class="fas fa-calendar-check"></i>
              <span>Teacher Attendance</span>
            </router-link>
          </div>
        </div>

        <router-link
          v-if="canView('Attendance')"
          to="/attendance"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-calendar-check"></i>
          <span>Attendance</span>
        </router-link>

        <router-link
          v-if="canView('Class Management')"
          to="/class-management"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-school"></i>
          <span>Class Management</span>
        </router-link>

        <router-link
          v-if="canView('Exam Result')"
          to="/exam-result"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-card-checklist"></i>
          <span>Exam Result</span>
        </router-link>

        <router-link
          v-if="canView('Exam Time Table')"
          to="/Examtimetable"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-columns-gap"></i>
          <span>Exam Time Table</span>
        </router-link>
      </div>

      <!-- ================= ACADEMICS ================= -->

      <div
        class="nav-section"
        v-if="
          canView('Student Timetable') ||
          canView('Teacher Timetable') ||
          canView('Academic Reports') ||
          canView('Fees Structure') ||
          canView('Fees Status') ||
          canView('Late Comers')
        "
      >
        <p class="section-label">Academics</p>

        <router-link
          v-if="canView('Student Timetable')"
          to="/student-timetable"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-clock"></i>
          <span>Student Timetable</span>
        </router-link>

        <router-link
          v-if="canView('Teacher Timetable')"
          to="/teacher-timetable"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-calendar-alt"></i>
          <span>Teacher Timetable</span>
        </router-link>

        <router-link
          v-if="canView('ActivityLog')"
          to="/ActivityLog"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-grid-1x2"></i>
          <span>Activity Log</span>
        </router-link>

        <router-link
          v-if="canView('Academic Reports')"
          to="/academic-reports"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-chart-bar"></i>
          <span>Academic Reports</span>
        </router-link>

        <router-link
          v-if="canView('Fees Structure')"
          to="/fees-structure"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-coins"></i>
          <span>Add Fees Payments</span>
        </router-link>

        <router-link
          v-if="canView('Fees Status')"
          to="/student-status"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-hourglass-split"></i>
          <span>Fees Status</span>
        </router-link>

        <router-link
          v-if="canView('Late Comers')"
          to="/Latecomers"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-stopwatch"></i>
          <span>Late Comers</span>
        </router-link>
      </div>
            <!-- ================= TRANSPORT ================= -->

      <div
        class="nav-section"
        v-if="
          canView('Bus Details') ||
          canView('Driver Details')
        "
      >
        <p class="section-label">Transport</p>

        <router-link
          v-if="canView('Bus Details')"
          to="/bus-details"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-bus"></i>
          <span>Bus Details</span>
        </router-link>

        <router-link
          v-if="canView('Driver Details')"
          to="/driver-details"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-id-card"></i>
          <span>Driver Details</span>
        </router-link>
      </div>

      <!-- ================= COMMUNICATION ================= -->

      <div
        class="nav-section"
        v-if="
          canView('Announcements') ||
          canView('FollowUp') ||
          canView('Students')
        "
      >
        <p class="section-label">Communications</p>

        <router-link
          v-if="canView('Announcements')"
          to="/announcements"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-bullhorn"></i>
          <span>Announcements</span>
        </router-link>

        <router-link
          v-if="canView('FollowUp')"
          to="/FollowUpage"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-person-fill-exclamation"></i>
          <span>FollowUp</span>
        </router-link>

        <router-link
          v-if="canView('Announcements') || canView('FollowUp') || canView('Students')"
          to="/parent-feedback"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-comment-dots"></i>
          <span>Parent Feedback</span>
        </router-link>
      </div>

      <!-- ================= RESOURCES ================= -->

      <div
        class="nav-section"
        v-if="canView('Inventory')"
      >
        <p class="section-label">Resources</p>

        <router-link
          v-if="canView('Inventory')"
          to="/uniform-inventory"
          class="nav-item"
          active-class="active"
        >
          <i class="fas fa-tshirt"></i>
          <span>Inventory</span>
        </router-link>
        <router-link
          v-if="canView('Inventory')"
          to="/inventory-billing"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-receipt"></i>
          <span>Inventory-billing</span>
        </router-link>
        <router-link
          v-if="canView('Inventory')"
          to="/LeaveApproval"
          class="nav-item"
          active-class="active"
        >
          <i class="bi bi-envelope-paper"></i>
          <span>Leave Approval</span>
        </router-link>
      </div>

      <!-- ================= SYSTEM ================= -->

      <!-- ================= SYSTEM ================= -->
<div
  class="nav-section"
  v-if="
      canView('Settings') ||
      canView('RolesPermissions')
  "
>

    <p class="section-label">System</p>
    <router-link
        v-if="canView('Settings')"
        to="/StudentPromotion"
        class="nav-item"
        active-class="active"
    >
        <i class="bi bi-bar-chart"></i>
        <span>Student Promotion</span>
    </router-link>

    <router-link
        v-if="canView('Settings')"
        to="/settings"
        class="nav-item"
        active-class="active"
    >
        <i class="fas fa-sliders-h"></i>
        <span>Settings</span>
    </router-link>

    <router-link
        v-if="canView('RolesPermissions')"
        to="/RolesPermissions"
        class="nav-item"
        active-class="active"
    >
        <i class="bi bi-unlock fs-1"></i>
        <span>Roles Permissions</span>
    </router-link>

</div>

<!-- ================= LOGOUT ================= -->
<div class="nav-section">

    <button
        class="nav-item logout-btn"
        @click="logout"
    >
        <i class="fas fa-sign-out-alt"></i>
        <span>Logout</span>
    </button>

</div>

    </nav>

    <!-- ================= USER FOOTER ================= -->

    <div class="user-footer">
      <div class="avatar">
        <img
          src="https://ui-avatars.com/api/?background=4f46e5&color=fff&name=Admin"
          alt="Admin"
        >
      </div>

      <div class="user-info">
        <p class="name">
          {{ currentUser?.name || currentUser?.username || 'Admin User' }}
        </p>

        <p class="role">
          {{ currentUser?.role_name || 'Administrator' }}
        </p>
      </div>
    </div>

  </aside>
</template>


<script setup>
import '@/assets/sidebar.css'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import BASE_API from '@/config/api'

const router = useRouter()

const showDropdown = ref(false)
const showAccountingDropdown = ref(false)
const schoolName = ref('KalviMaan')

const permissions = ref({})
const currentUser = ref(null)

/*
|--------------------------------------------------------------------------
| Permission Checker
|--------------------------------------------------------------------------
*/
const canView = (module) => {

    // Super Admin
    if (
        currentUser.value &&
        currentUser.value.login_type === "admin"
    ) {
        return true
    }

    return permissions.value[module] == 1
}

/*
|--------------------------------------------------------------------------
| Load Logged-in User
|--------------------------------------------------------------------------
*/
const loadCurrentUser = () => {
  const user = localStorage.getItem('adminUser')

  if (user) {
    currentUser.value = JSON.parse(user)
  }
}

/*
|--------------------------------------------------------------------------
| Load Sidebar Permissions
|--------------------------------------------------------------------------
*/
const loadPermissions = async () => {

    try {

        if (!currentUser.value) return

        // Super Admin gets all permissions automatically
        if (currentUser.value.login_type === "admin") {

            permissions.value = {}

            return

        }

        const response = await axios.get(
            `${BASE_API}/auth/sidebar_permissions.php`,
            {
                params: {
                    role_id: currentUser.value.role_id
                }
            }
        )

        if (response.data.success) {

            permissions.value = response.data.permissions

        }

    } catch (error) {

        console.error(error)

    }

}
/*
|--------------------------------------------------------------------------
| Accounting Dropdown
|--------------------------------------------------------------------------
*/
const toggleAccountingDropdown = () => {
  showAccountingDropdown.value = !showAccountingDropdown.value
}

const closeAccountingDropdown = () => {
  showAccountingDropdown.value = false
}
/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/
const logout = () => {

  localStorage.removeItem('adminLoggedIn')
  localStorage.removeItem('adminUser')
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_id')
  localStorage.removeItem('admin_type')

  router.push('/login')
}

/*
|--------------------------------------------------------------------------
| Teacher Dropdown
|--------------------------------------------------------------------------
*/
const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const closeDropdown = () => {
  showDropdown.value = false
}

/*
|--------------------------------------------------------------------------
| School Settings
|--------------------------------------------------------------------------
*/
const fetchSchoolName = async () => {

  try {

    const response = await axios.get(
      `${BASE_API}/settings/get.php`
    )

    if (
      response.data.success &&
      response.data.settings
    ) {

      const name = response.data.settings.school_name

      if (name && name.trim() != "") {
        schoolName.value = name
      }

    }

  } catch (error) {

    console.error(
      "Error Fetching School Name :",
      error
    )

  }

}

/*
|--------------------------------------------------------------------------
| Mounted
|--------------------------------------------------------------------------
*/
onMounted(async () => {

  loadCurrentUser()

  await fetchSchoolName()

  await loadPermissions()

})
</script>


