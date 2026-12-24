<template>
  <div class="admin-container">
    <div class="header">
      <div class="title-section">
        <div class="icon-wrapper"><i class="fas fa-id-card"></i></div>
        <h1 class="title">Driver Details Management</h1>
      </div>
      <div class="header-actions">
        <button class="btn-primary" @click="openAddModal"><i class="fas fa-plus-circle"></i> Add Driver</button>
      </div>
    </div>

    <div class="cards-grid">
      <div class="stat-card"><div class="card-icon"><i class="fas fa-users"></i></div><div class="card-content"><span class="stat-label">Total Drivers</span><span class="stat-number">{{ drivers.length }}</span></div></div>
      <div class="stat-card"><div class="card-icon"><i class="fas fa-truck"></i></div><div class="card-content"><span class="stat-label">Assigned to Bus</span><span class="stat-number">{{ assignedCount }}</span></div></div>
      <div class="stat-card"><div class="card-icon"><i class="fas fa-id-card"></i></div><div class="card-content"><span class="stat-label">License Valid</span><span class="stat-number">{{ validLicenseCount }}</span></div></div>
      <div class="stat-card"><div class="card-icon"><i class="fas fa-phone-alt"></i></div><div class="card-content"><span class="stat-label">Contact Available</span><span class="stat-number">{{ drivers.filter(d=>d.phone).length }}</span></div></div>
    </div>

    <div class="filters-bar">
      <div class="search-wrapper"><i class="fas fa-search"></i><input v-model="searchQuery" placeholder="Search by name, license, phone..." class="search-input" @input="currentPage=1" /></div>
      <select v-model="filterAssigned" class="filter-select" @change="currentPage=1"><option value="all">All Drivers</option><option value="assigned">Assigned to Bus</option><option value="unassigned">Unassigned</option></select>
      <button @click="resetFilters" class="btn-clear"><i class="fas fa-eraser"></i> Reset</button>
    </div>

    <div class="table-container">
      <div class="table-header"><h2><i class="fas fa-list-ul"></i> Driver Directory</h2><span class="table-count">{{ filteredDrivers.length }} drivers</span></div>
      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr><th>Name</th><th>License Number</th><th>Phone</th><th>Address</th><th>Assigned Bus</th><th>Login</th><th>Status</th><th class="actions-col">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="driver in paginatedDrivers" :key="driver.id">
              <td>{{ driver.name }}</td>
              <td>{{ driver.licenseNumber }}</td>
              <td>{{ driver.phone }}</td>
              <td>{{ driver.address || '—' }}</td>
              <td>{{ driver.assignedBus || '—' }}</td>
              <td><span :class="['status-badge', driver.hasPassword ? 'status-paid' : 'status-warn']">{{ driver.hasPassword ? 'Set' : 'Not Set' }}</span></td>
              <td><span :class="['status-badge', driver.status === 'Active' ? 'status-paid' : 'status-pending']">{{ driver.status }}</span></td>
              <td class="actions-cell">
                <button @click="openEditModal(driver)" class="btn-icon edit" title="Edit Driver"><i class="fas fa-pencil-alt"></i></button>
                <button @click="deleteDriver(driver.id)" class="btn-icon delete" title="Delete Driver"><i class="fas fa-trash-alt"></i></button>
              </td>
            </tr>
            <tr v-if="filteredDrivers.length===0"><td colspan="8" class="empty-state">No drivers found</td></tr>
          </tbody>
        </table>
      </div>
      <div class="pagination-controls" v-if="totalPages > 1">
        <button @click="prevPage" :disabled="currentPage===1" class="page-btn">Previous</button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button @click="nextPage" :disabled="currentPage===totalPages" class="page-btn">Next</button>
      </div>
    </div>

    <!-- Add/Edit Driver Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header"><h2>{{ isEditing ? 'Edit Driver' : 'Add Driver' }}</h2><button class="modal-close" @click="closeModal">&times;</button></div>
        <div class="modal-body">
          <div class="form-group"><label>Full Name *</label><input v-model="form.name" /></div>
          <div class="form-group"><label>License Number *</label><input v-model="form.licenseNumber" placeholder="e.g., TN-1234567890" /></div>
          <div class="form-group"><label>Phone Number *</label><input v-model="form.phone" placeholder="10-digit mobile" /></div>
          <div class="form-group">
            <label>Login Password {{ isEditing ? '(optional)' : '*' }}</label>
            <div class="password-input-wrap">
              <input
                v-model="form.password"
                :type="showDriverPassword ? 'text' : 'password'"
                :placeholder="isEditing ? 'Leave blank to keep current password' : 'Minimum 4 characters'"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="toggle-pw-btn"
                @click="showDriverPassword = !showDriverPassword"
                tabindex="-1"
              >
                <i :class="showDriverPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>
          <div class="form-group"><label>Address</label><textarea v-model="form.address" rows="2"></textarea></div>
          <div class="form-group"><label>Assigned Bus (Bus Number)</label><input v-model="form.assignedBus" placeholder="Optional" /></div>
          <div class="form-group"><label>Status</label><select v-model="form.status"><option>Active</option><option>Inactive</option></select></div>
          <div class="form-group"><label>Emergency Contact</label><input v-model="form.emergencyContact" placeholder="Optional" /></div>
          <div class="form-group"><label>License Expiry Date</label><input type="date" v-model="form.licenseExpiry" /></div>
        </div>
        <div class="modal-footer"><button @click="closeModal" class="btn-cancel">Cancel</button><button @click="saveDriver" class="btn-primary">Save</button></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, } from 'vue'
import BASE_API from '@/config/api'
const drivers = ref([])
async function loadDrivers() {

  const response = await fetch(
  `${BASE_API}/transport/get_drivers.php`
)

  const result = await response.json()

  console.log('API RESULT', result)

  drivers.value = result.data || []
}


const assignedCount = computed(() => drivers.value.filter(d => d.assignedBus && d.assignedBus.trim() !== '').length)
const validLicenseCount = computed(() => drivers.value.filter(d => d.licenseNumber && d.licenseNumber.length > 5).length)

const searchQuery = ref('')
const filterAssigned = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)

const filteredDrivers = computed(() => {
  let result = drivers.value
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(d => d.name.toLowerCase().includes(q) || d.licenseNumber.toLowerCase().includes(q) || d.phone.includes(q))
  }
  if (filterAssigned.value === 'assigned') result = result.filter(d => d.assignedBus && d.assignedBus.trim() !== '')
  if (filterAssigned.value === 'unassigned') result = result.filter(d => !d.assignedBus || d.assignedBus.trim() === '')
  return result
})

const totalPages = computed(() => Math.ceil(filteredDrivers.value.length / itemsPerPage.value))
const paginatedDrivers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  return filteredDrivers.value.slice(start, start + itemsPerPage.value)
})

function prevPage() { if (currentPage.value > 1) currentPage.value-- }
function nextPage() { if (currentPage.value < totalPages.value) currentPage.value++ }
function resetFilters() {
  searchQuery.value = ''
  filterAssigned.value = 'all'
  currentPage.value = 1
}

const showModal = ref(false)
const isEditing = ref(false)
const showDriverPassword = ref(false)
const form = ref({ id: null, name: '', licenseNumber: '', phone: '', password: '', address: '', assignedBus: '', status: 'Active', emergencyContact: '', licenseExpiry: '' })

function openAddModal() {
  isEditing.value = false
  showDriverPassword.value = false
  form.value = { id: null, name: '', licenseNumber: '', phone: '', password: '', address: '', assignedBus: '', status: 'Active', emergencyContact: '', licenseExpiry: '' }
  showModal.value = true
}
function openEditModal(driver) {
  isEditing.value = true
  showDriverPassword.value = false
  form.value = { ...driver, password: '' }
  showModal.value = true
}
function closeModal() { showModal.value = false }
async function saveDriver() {

  if (
    !form.value.name ||
    !form.value.licenseNumber ||
    !form.value.phone
  ) {
    alert('Name, License Number and Phone are required')
    return
  }

  const trimmedPassword = String(form.value.password || '').trim()
  if (!isEditing.value && trimmedPassword.length < 4) {
    alert('Driver login password is required (minimum 4 characters)')
    return
  }
  if (isEditing.value && trimmedPassword !== '' && trimmedPassword.length < 4) {
    alert('Password must be at least 4 characters')
    return
  }

  const api = isEditing.value
  ? 'update_driver.php'
  : 'add_driver.php'

  try {
    const response = await fetch(
      `${BASE_API}/transport/${api}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form.value)
      }
    )

    const result = await response.json()

    if (result.success) {
      await loadDrivers()
      closeModal()
      alert('Saved Successfully')
    } else {
      alert(result.message || 'Save Failed')
    }
  } catch (error) {
    console.error(error)
    alert('API Error')
  }
}
async function deleteDriver(id) {

  if (!confirm('Delete this driver permanently?')) {
    return
  }

  try {
    const response = await fetch(
      `${BASE_API}/transport/delete_driver.php`,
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
      await loadDrivers()
      alert('Driver Deleted Successfully')
    } else {
      alert(result.message || 'Delete Failed')
    }
  } catch (error) {
    console.error(error)
    alert('Delete API Error')
  }
}


onMounted(() => loadDrivers())
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
@import '@/assets/common-styles.css';
.status-paid { background: #dcfce7; color: #15803d; }
.status-pending { background: #fee2e2; color: #b91c1c; }
.status-warn { background: #fef3c7; color: #b45309; }
.password-input-wrap { position: relative; display: flex; align-items: center; }
.password-input-wrap input { width: 100%; padding-right: 40px; }
.toggle-pw-btn { position: absolute; right: 10px; background: none; border: none; color: #64748b; cursor: pointer; padding: 4px; }
.actions-cell { white-space: nowrap; }
.btn-icon { background: none; border: none; font-size: 1.1rem; cursor: pointer; padding: 6px; border-radius: 30px; transition: 0.2s; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; }
.btn-icon.edit { color: #f59e0b; }
.btn-icon.edit:hover { background: #fef3c7; transform: scale(1.1); }
.btn-icon.delete { color: #ef4444; }
.btn-icon.delete:hover { background: #fee2e2; transform: scale(1.1); }
.actions-col,td { text-align: center; }
.modern-table th, .modern-table td { vertical-align: middle; padding: 12px 10px; align-items: center!important; }
.actions-cell{
  justify-content: center;
}
</style>

