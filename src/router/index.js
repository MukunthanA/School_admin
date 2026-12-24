import { createRouter, createWebHistory } from 'vue-router'

import MainLayout from '../layouts/MainLayout.vue'
import AdminLogin from '../views/admin/AdminLogin.vue'

import Dashboard from '../views/admin/DashboardPage.vue'
import Students from '../views/admin/studentsPage.vue'
import Teachers from '../views/admin/TeachersPage.vue'
import Attendance from '../views/admin/AttendancePage.vue'

// Timetable Pages
import StudentTimetable from '../views/admin/student-timetable.vue'
import TeacherTimetable from '../views/admin/teacher-timetable.vue'

// Announcements
import Announcements from '../views/admin/AnnouncementPage.vue'

// Academic Reports
import AcademicReports from '../views/admin/AcademicReports.vue'
import ExamResult from '../views/admin/ExamResult.vue'

// Fees Structure
import FeesStructure from '../views/admin/feesStructure.vue'

// Transport Pages
import BusDetails from '../views/admin/BusDetails.vue'
import DriverDetails from '../views/admin/DriverDetails.vue'
import ExamTimetable from '../views/admin/ExamTimetable.vue'

// Future Pages
import UniformInventory from '../views/admin/UniformInventory.vue'
import ClassManagement from '../views/admin/ClassManagement.vue'
import SettingsPage from '../views/admin/SettingsPage.vue'

import AccountsPage from '../views/admin/AccountsPage.vue'
import FollowUpage from '../views/admin/FollowUpage.vue'
import LateComers from '../views/admin/LateComers.vue'
import TeacherAttendance from '../views/admin/TeacherAttendance.vue'
import StudentFeeSummary from '../views/admin/StudentFeeSummary.vue'
import RolesPermissions from '../views/admin/RolesPermissions.vue'
import LeaveApproval from '../views/admin/LeaveApproval.vue'
import AttendanceHistory from '../views/admin/AttendanceHistory.vue'
import SectionAttendanceDetails from '../views/admin/SectionAttendanceDetails.vue'
import ActivityLog from '../views/admin/ActivityLog.vue'
import AccountGraphics from '../views/admin/AccountGraphics.vue'
import StudentPromotion from '../views/admin/StudentPromotion.vue'
import StudentdetailPage from '../views/admin/StudentdetailPage.vue'
import InventoryBilling from '../views/admin/InventoryBilling.vue'
import InventoryMobileScanner from '../views/admin/InventoryMobileScanner.vue'
import BusRepresentativeLogin from '../views/admin/BusRepresentativeLogin.vue'
import DriverQrScanner from '../views/admin/DriverQrScanner.vue'
import BusRepresentativeAttendance from '../views/admin/BusRepresentativeAttendance.vue'
import StudentBusTracking from '../views/admin/StudentBusTracking.vue'
import ParentAdmissionForm from '../views/admin/ParentAdmissionForm.vue'
import ParentFeedback from '../views/admin/ParentFeedback.vue'
const routes = [

  // Login

  {
    path: '/login',
    name: 'Login',
    component: AdminLogin
  },

  {
    path: '/bus-login',
    name: 'BusRepresentativeLogin',
    component: BusRepresentativeLogin
  },

  {
    path: '/bus-qr-scanner',
    name: 'DriverQrScanner',
    component: DriverQrScanner,
    meta: {
      requiresDriverAuth: true
    }
  },

  {
    path: '/bus-attendance',
    name: 'BusRepresentativeAttendance',
    component: BusRepresentativeAttendance,
    meta: {
      requiresBusAuth: true
    }
  },

  {
    path: '/bus-tracking',
    name: 'StudentBusTracking',
    component: StudentBusTracking
  },

{
  path: '/inventory-mobile-scanner',
  name: 'InventoryMobileScanner',
  component: InventoryMobileScanner
},
  {
    path: '/parent-admission',
    name: 'ParentAdmissionForm',
    component: ParentAdmissionForm
  },
  // Main Layout

  {
    path: '/',
    component: MainLayout,

    meta: {
      requiresAuth: true
    },


    children: [

      {
        path: '',
        name: 'Dashboard',
        component: Dashboard,

        meta: {
          permission: true,
          group: 'Main',
          icon: 'fas fa-th-large'
        }
      },

      {
        path: 'AccountsPage',
        name: 'Accounting',
        component: AccountsPage,

        meta: {
          permission: true,
          group: 'Main',
          icon: 'bi bi-cash-stack'
        }
      },

      // ===========================
      // PEOPLE
      // ===========================

      {
        path: 'students',
        name: 'Students',
        component: Students,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-user-graduate'
        }
      },
      {
        path: 'StudentdetailPage/:id',
        name: 'StudentdetailPage',
        component: StudentdetailPage,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-user-graduate'
        }
      },
      {
        path: 'StudentPromotion',
        name: 'StudentPromotion',
        component: StudentPromotion,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-user-graduate'
        }
      },

      {
        path: 'teachers',
        name: 'Teachers',
        component: Teachers,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-chalkboard-user'
        }
      },

      {
        path: 'TeacherAttendance',
        name: 'Teacher Attendance',
        component: TeacherAttendance,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-calendar-check'
        }
      },

      {
        path: 'attendance',
        name: 'Attendance',
        component: Attendance,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-calendar-check'
        }
      },
      {
        path: "/AttendanceHistory/calendar-details",
        name: 'AttendanceHistory',
        component: AttendanceHistory,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-calendar-check'
        }
      },
       {
    path: '/attendance/section-details',
    name: 'SectionAttendanceDetails',
    component: SectionAttendanceDetails
  },

      {
        path: 'class-management',
        name: 'Class Management',
        component: ClassManagement,

        meta: {
          permission: true,
          group: 'People',
          icon: 'fas fa-school'
        }
      },

      {
        path: 'exam-result',
        name: 'Exam Result',
        component: ExamResult,

        meta: {
          permission: true,
          group: 'People',
          icon: 'bi bi-card-checklist'
        }
      },

      {
        path: 'ExamTimetable',
        name: 'Exam Timetable',
        component: ExamTimetable,

        meta: {
          permission: true,
          group: 'People',
          icon: 'bi bi-columns-gap'
        }
      },      // ===========================
      // ACADEMICS
      // ===========================

      {
        path: 'student-timetable',
        name: 'Student Timetable',
        component: StudentTimetable,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'fas fa-clock'
        }
      },

      {
        path: 'teacher-timetable',
        name: 'Teacher Timetable',
        component: TeacherTimetable,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'fas fa-calendar-alt'
        }
      },


      {
        path: 'AccountGraphics',
        name: 'AccountGraphics',
        component: AccountGraphics,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'fas fa-calendar-alt'
        }
      },

      {
        path: 'academic-reports',
        name: 'Academic Reports',
        component: AcademicReports,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'fas fa-chart-bar'
        }
      },

      {
        path: 'fees-structure',
        name: 'Fees Structure',
        component: FeesStructure,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'fas fa-coins'
        }
      },

      {
        path: 'student-status',
        name: 'Fees Status',
        component: StudentFeeSummary,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'bi bi-hourglass-split'
        }
      },

      {
        path: 'LateComers',
        name: 'Late Comers',
        component: LateComers,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'bi bi-stopwatch'
        }
      }
      ,

      {
        path: 'ActivityLog',
        name: 'ActivityLog',
        component: ActivityLog,

        meta: {
          permission: true,
          group: 'Academics',
          icon: 'bi bi-stopwatch'
        }
      },

      // ===========================
      // TRANSPORT
      // ===========================

      {
        path: 'bus-details',
        name: 'Bus Details',
        component: BusDetails,

        meta: {
          permission: true,
          group: 'Transport',
          icon: 'fas fa-bus'
        }
      },

      {
        path: 'driver-details',
        name: 'Driver Details',
        component: DriverDetails,

        meta: {
          permission: true,
          group: 'Transport',
          icon: 'fas fa-id-card'
        }
      },

      // ===========================
      // COMMUNICATION
      // ===========================

      {
        path: 'announcements',
        name: 'Announcements',
        component: Announcements,

        meta: {
          permission: true,
          group: 'Communication',
          icon: 'fas fa-bullhorn'
        }
      },

      {
        path: 'FollowUpage',
        name: 'Follow Up',
        component: FollowUpage,

        meta: {
          permission: true,
          group: 'Communication',
          icon: 'bi bi-person-fill-exclamation'
        }
      },

      {
        path: 'parent-feedback',
        name: 'Parent Feedback',
        component: ParentFeedback,

        meta: {
          permission: true,
          group: 'Communication',
          icon: 'fas fa-comment-dots'
        }
      },

      // ===========================
      // RESOURCES
      // ===========================

      {
        path: 'uniform-inventory',
        name: 'Inventory',
        component: UniformInventory,

        meta: {
          permission: true,
          group: 'Resources',
          icon: 'fas fa-tshirt'
        }
      },
      {
        path: 'inventory-billing',
        name: 'Inventory-billing',
        component: InventoryBilling,

        meta: {
          permission: true,
          group: 'Resources',
          icon: 'fas fa-tshirt'
        }
      },


      // ===========================
      // SYSTEM
      // ===========================

      {
        path: 'Settings',
        name: 'Settings',
        component: SettingsPage,

        meta: {
          permission: true,
          group: 'System',
          icon: 'fas fa-sliders-h'
        }
      },

      {
        path: 'RolesPermissions',
        name: 'RolesPermissions',
        component: RolesPermissions,

        meta: {
          permission: true,
          group: 'System',
          icon: 'bi bi-unlock'
        }
      },
      {
        path: 'LeaveApproval',
        name: 'LeaveApproval',
        component: LeaveApproval,

        meta: {
          permission: true,
          group: 'System',
          icon: 'bi bi-unlock'
        }
      }

    ]
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/*
|--------------------------------------------------------------------------
| Route Guard
|--------------------------------------------------------------------------
*/

router.beforeEach((to, from, next) => {

  const isLoggedIn =
    localStorage.getItem("adminLoggedIn") === "true" &&
    Boolean(localStorage.getItem("admin_token"))
  let hasValidDriverSession = false
  if (localStorage.getItem("driverLoggedIn") === "true") {
    try {
      const driverSession = JSON.parse(localStorage.getItem("driverSession") || "null")
      hasValidDriverSession = Boolean(driverSession && driverSession.id)
    } catch {
      hasValidDriverSession = false
    }
  }

  let hasValidBusSession = false
  if (localStorage.getItem("busRepLoggedIn") === "true") {
    try {
      const busSession = JSON.parse(localStorage.getItem("busRepSession") || "null")
      hasValidBusSession = Boolean(busSession && busSession.id)
    } catch {
      hasValidBusSession = false
    }
  }

  if (
    to.meta.requiresAuth &&
    !isLoggedIn
  ) {

    next("/login")

  } else if (
    to.path === "/bus-login" &&
    hasValidDriverSession
  ) {

    // Stay logged in until the driver clicks Logout on the QR scanner or attendance page
    next(hasValidBusSession ? "/bus-attendance" : "/bus-qr-scanner")

  } else if (
    to.meta.requiresDriverAuth &&
    !hasValidDriverSession
  ) {

    localStorage.removeItem("driverLoggedIn")
    localStorage.removeItem("driverSession")
    localStorage.removeItem("driver_token")
    next("/bus-login")

  } else if (
    to.meta.requiresBusAuth &&
    !hasValidBusSession
  ) {

    localStorage.removeItem("busRepLoggedIn")
    localStorage.removeItem("busRepSession")
    localStorage.removeItem("bus_token")
    next(hasValidDriverSession ? "/bus-qr-scanner" : "/bus-login")

  } else {

    next()

  }

})

export default router
