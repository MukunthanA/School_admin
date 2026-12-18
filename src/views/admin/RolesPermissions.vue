<template>
  <div class="roles-page">

    <!-- Header -->
    <div class="page-header">
      <div>
        <h2>Roles & Permissions</h2>
        <p>Manage user roles, module permissions, and user accounts</p>
      </div>

      <div class="header-actions">
        <button class="add-btn" @click="openUserModal">
          <i class="fas fa-user-plus"></i>
          Add User
        </button>
        <button class="add-btn" @click="showRoleModal = true">
          <i class="fas fa-plus"></i>
          Add Role
        </button>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="tab-navigation">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'roles' }"
        @click="activeTab = 'roles'"
      >
        <i class="fas fa-user-tag"></i> Roles & Permissions
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'users' }"
        @click="activeTab = 'users'"
      >
        <i class="fas fa-users"></i> User Management
      </button>
    </div>

    <!-- ROLES & PERMISSIONS TAB -->
    <div v-if="activeTab === 'roles'" class="main-container">

      <!-- LEFT - Roles List -->
      <div class="roles-card">

        <div class="search-box">
          <i class="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search Role..."
            v-model="searchRole"
          >
        </div>

        <div
          v-for="role in filteredRoles"
          :key="role.id"
          class="role-item"
          :class="{ active: selectedRole?.id === role.id }"
          @click="selectRole(role)"
        >
          <div class="role-info">
            <h4>{{ role.name }}</h4>
            <small>{{ getUsersForRole(role.id).length }} Users</small>
          </div>

          <button class="delete-btn" @click.stop="deleteRole(role.id)">
            <i class="fas fa-trash"></i>
          </button>
        </div>

        <div v-if="filteredRoles.length === 0" class="empty-state">
          <i class="fas fa-users-slash"></i>
          <p>No roles found</p>
        </div>

      </div>

      <!-- RIGHT - Permissions -->
      <div class="permission-card">

        <div class="permission-header">
          <h3>{{ selectedRole?.name || 'Select a Role' }}</h3>

          <button class="save-btn" @click="savePermissions">
            <i class="fas fa-save"></i>
            Save Permissions
          </button>
        </div>

        <div class="table-wrapper" v-if="selectedRole">

          <table>

            <thead>
              <tr>
                <th>Module</th>
                <th>View</th>
                <th>Add</th>
                <th>Edit</th>
                <th>Delete</th>
                <th>Export</th>
              </tr>
            </thead>

            <tbody>

              <tr v-for="(module, index) in modules" :key="index">
                <td>{{ module.name }}</td>

                <td>
                  <input
                    type="checkbox"
                    v-model="module.view"
                    @change="onPermissionChange"
                  >
                </td>

                <td>
                  <input
                    type="checkbox"
                    v-model="module.add"
                    @change="onPermissionChange"
                  >
                </td>

                <td>
                  <input
                    type="checkbox"
                    v-model="module.edit"
                    @change="onPermissionChange"
                  >
                </td>

                <td>
                  <input
                    type="checkbox"
                    v-model="module.delete"
                    @change="onPermissionChange"
                  >
                </td>

                <td>
                  <input
                    type="checkbox"
                    v-model="module.export"
                    @change="onPermissionChange"
                  >
                </td>

              </tr>

            </tbody>

          </table>

        </div>

        <div v-else class="empty-permission-state">
          <i class="fas fa-lock"></i>
          <p>Select a role from the left to manage permissions</p>
        </div>

      </div>

    </div>

    <!-- USERS MANAGEMENT TAB -->
    <div v-if="activeTab === 'users'" class="users-tab">

      <div class="users-header">
        <h3><i class="fas fa-users"></i> User Management</h3>
        <div class="users-stats">
          <span>Total Users: <strong>{{ users.length }}</strong></span>
        </div>
      </div>

      <div class="users-table-wrapper">
        <table class="users-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(user, index) in users" :key="user.id">
              <td>{{ index + 1 }}</td>
              <td>
                <div class="user-avatar">
                  <i class="fas fa-user-circle"></i>
                  <span>{{ user.name }}</span>
                </div>
              </td>
              <td>{{ user.email }}</td>
              <td>
                <span class="role-badge" :style="{ background: getRoleColor(user.role_id) }">
                  {{ getRoleName(user.role_id) }}
                </span>
              </td>
              <td>
                <span :class="user.is_active ? 'status-active' : 'status-inactive'">
                  <i :class="user.is_active ? 'fas fa-circle' : 'fas fa-circle'"></i>
                  {{ user.is_active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>{{ user.last_login || 'Never' }}</td>
              <td>
                <div class="action-buttons">
                  <button @click="editUser(user)" class="action-btn edit-btn" title="Edit User">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button @click="resetPassword(user)" class="action-btn reset-btn" title="Reset Password">
                    <i class="fas fa-key"></i>
                  </button>
                  <button @click="toggleUserStatus(user)" class="action-btn status-btn" :title="user.is_active ? 'Deactivate' : 'Activate'">
                    <i :class="user.is_active ? 'fas fa-pause' : 'fas fa-play'"></i>
                  </button>
                  <button @click="deleteUser(user.id)" class="action-btn delete-btn" title="Delete User">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Role Modal -->
    <div v-if="showRoleModal" class="modal-overlay" @click.self="showRoleModal = false">
      <div class="modal-content">

        <div class="modal-header">
          <h3><i class="fas fa-user-plus"></i> Create Role</h3>
          <button class="modal-close" @click="showRoleModal = false">&times;</button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label>Role Name *</label>
            <input
              placeholder="Enter role name"
              v-model="newRole.name"
              @keyup.enter="createRole"
            >
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea
              placeholder="Enter description (optional)"
              rows="3"
              v-model="newRole.description"
            ></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button class="cancel-btn" @click="showRoleModal = false">
            Cancel
          </button>
          <button class="create-btn" @click="createRole">
            <i class="fas fa-check"></i>
            Create Role
          </button>
        </div>

      </div>
    </div>

    <!-- Add/Edit User Modal -->
    <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
      <div class="modal-content user-modal">

        <div class="modal-header">
          <h3><i class="fas fa-user"></i> {{ editingUser ? 'Edit User' : 'Add New User' }}</h3>
          <button class="modal-close" @click="closeUserModal">&times;</button>
        </div>

        <div class="modal-body">

          <div class="form-group">
            <label>Full Name *</label>
            <input
              placeholder="Enter full name"
              v-model="userForm.name"
            >
          </div>

          <div class="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              placeholder="Enter email address"
              v-model="userForm.email"
            >
          </div>

          <div class="form-group" v-if="!editingUser">
            <label>Password *</label>
            <input
              type="password"
              placeholder="Create password (min 6 characters)"
              v-model="userForm.password"
            >
          </div>

          <div class="form-group">
            <label>Assign Role *</label>
            <select v-model="userForm.role_id">
              <option value="">Select a role</option>
              <option v-for="role in roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>

          <div class="form-group" v-if="editingUser">
            <label>Status</label>
            <select v-model="userForm.is_active">
              <option :value="1">Active</option>
              <option :value="0">Inactive</option>
            </select>
          </div>
        </div>

        <div class="modal-footer">
          <button class="cancel-btn" @click="closeUserModal">
            Cancel
          </button>
          <button class="create-btn" @click="saveUser">
            <i class="fas fa-check"></i>
            {{ editingUser ? 'Update User' : 'Create User' }}
          </button>
        </div>

      </div>
    </div>

    <!-- Reset Password Modal -->
    <div v-if="showResetPasswordModal" class="modal-overlay" @click.self="showResetPasswordModal = false">
      <div class="modal-content">

        <div class="modal-header">
          <h3><i class="fas fa-key"></i> Reset Password</h3>
          <button class="modal-close" @click="showResetPasswordModal = false">&times;</button>
        </div>

        <div class="modal-body">
          <p>Reset password for: <strong>{{ resetPasswordUser?.name }}</strong></p>
          <div class="form-group">
            <label>New Password *</label>
            <input
              type="password"
              placeholder="Enter new password (min 6 characters)"
              v-model="resetPasswordForm.password"
            >
          </div>
          <div class="form-group">
            <label>Confirm Password *</label>
            <input
              type="password"
              placeholder="Confirm new password"
              v-model="resetPasswordForm.confirm_password"
            >
          </div>
        </div>

        <div class="modal-footer">
          <button class="cancel-btn" @click="showResetPasswordModal = false">
            Cancel
          </button>
          <button class="create-btn" @click="confirmResetPassword">
            <i class="fas fa-check"></i>
            Reset Password
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import axios from 'axios';
import BASE_API from "@/config/api";
import router from "@/router";
// ==================== API CONFIG ====================


// ==================== STATE ====================
const searchRole = ref("");
const showRoleModal = ref(false);
const showUserModal = ref(false);
const showResetPasswordModal = ref(false);
const selectedRole = ref(null);

const activeTab = ref('users'); // Start with users tab
const editingUser = ref(null);
const resetPasswordUser = ref(null);

// ==================== ROLES DATA ====================
const roles = ref([]);

// ==================== USERS DATA ====================
const users = ref([]);

// ==================== MODULES LIST ====================
const modules = ref([])

const loadModules = () => {

    modules.value = router
        .getRoutes()
        .filter(route => route.meta.permission)
        .map((route, index) => ({
            id: index + 1,
            name: route.name,
            route: route.path,
            group: route.meta.group,
            icon: route.meta.icon,
            view: false,
            add: false,
            edit: false,
            delete: false,
            export: false
        }))

}

// ==================== FORM DATA ====================
const newRole = ref({
  name: "",
  description: ""
});

const userForm = ref({
    name: "",
    email: "",
    password: "",
    role_id: null,
    is_active: 1
});

const resetPasswordForm = ref({
  password: "",
  confirm_password: ""
});

// ==================== COMPUTED ====================
const filteredRoles = computed(() => {
  return roles.value.filter(r =>
    r.name.toLowerCase().includes(searchRole.value.toLowerCase())
  );
});

// ==================== METHODS ====================

// ===== USER MANAGEMENT METHODS =====
const getUsersForRole = (roleId) => {
  return users.value.filter(u => u.role_id == roleId);
};

const getRoleName = (roleId) => {
  const role = roles.value.find(r => r.id === roleId);
  return role ? role.name : 'Unassigned';
};

const getRoleColor = (roleId) => {
  const colors = {
    1: '#3b82f6',
    2: '#8b5cf6',
    3: '#10b981',
    4: '#f59e0b',
    5: '#ef4444',
    6: '#06b6d4'
  };
  return colors[roleId] || '#6b7280';
};

const loadUsers = async () => {
  try {
    const res = await axios.get(`${BASE_API}/users/list.php`);
    if (res.data.success) {
      users.value = res.data.data;
    }
  } catch (error) {
    console.error('Error loading users:', error);
    alert('Failed to load users');
  }
};

const loadRoles = async () => {
  try {
    const res = await axios.get(`${BASE_API}/roles/list.php`);
    if (res.data.success) {
      roles.value = res.data.data;
      if (roles.value.length > 0 && !selectedRole.value) {
        selectedRole.value = roles.value[0];
        loadPermissionsForRole(selectedRole.value.id);
      }
    }
  } catch (error) {
    console.error('Error loading roles:', error);
    // Fallback to default roles if API fails
    roles.value = [
      { id: 1, name: "Super Admin" },
      { id: 2, name: "Principal" },
      { id: 3, name: "Teacher" },
      { id: 4, name: "Fee Manager" },
      { id: 5, name: "Inventory Manager" },
      { id: 6, name: "Transport Manager" }
    ];
  }
};

const loadPermissionsForRole = async (roleId) => {
  try {

    const res = await axios.get(`${BASE_API}/roles/permissions.php`, {
      params: {
        role_id: roleId
      }
    });

    // First reset all permissions
    modules.value.forEach(module => {
      module.view = false;
      module.add = false;
      module.edit = false;
      module.delete = false;
      module.export = false;
    });

    if (res.data.success && Array.isArray(res.data.data)) {

      modules.value.forEach(module => {

        const dbModule = res.data.data.find(
          item =>
            (item.module_name && module.name && item.module_name.trim().toLowerCase() === module.name.trim().toLowerCase()) ||
            String(item.id) === String(module.id)
        );

        if (dbModule) {

          module.view = Number(dbModule.view_permission) === 1;
          module.add = Number(dbModule.add_permission) === 1;
          module.edit = Number(dbModule.edit_permission) === 1;
          module.delete = Number(dbModule.delete_permission) === 1;
          module.export = Number(dbModule.export_permission) === 1;

        }

      });

    } else {

      setDefaultPermissions(roleId);

    }

  } catch (error) {

    console.error("Error loading permissions:", error);

    setDefaultPermissions(roleId);

  }
};

const setDefaultPermissions = (roleId) => {
  const role = roles.value.find(r => r.id === roleId);
  if (!role) return;

  modules.value.forEach(mod => {
    mod.view = false;
    mod.add = false;
    mod.edit = false;
    mod.delete = false;
    mod.export = false;
  });

  if (role.name === "Super Admin") {
    modules.value.forEach(mod => {
      mod.view = true;
      mod.add = true;
      mod.edit = true;
      mod.delete = true;
      mod.export = true;
    });
  } else if (role.name === "Principal") {
    modules.value.forEach(mod => {
      if (mod.name === "Settings" || mod.name === "Roles & Permissions") {
        mod.view = true;
      } else {
        mod.view = true;
        mod.add = true;
        mod.edit = true;
        mod.delete = true;
        mod.export = true;
      }
    });
  } else if (role.name === "Teacher") {
    const teacherModules = [
      "Dashboard", "Student Management", "Student Attendance",
      "Exam Result", "Student Timetable", "Late Comers", "Announcements"
    ];
    modules.value.forEach(mod => {
      if (teacherModules.includes(mod.name)) {
        mod.view = true;
        mod.add = true;
        mod.edit = true;
        mod.delete = false;
        mod.export = true;
      }
    });
  } else if (role.name === "Fee Manager") {
    const feeModules = [
      "Dashboard", "Fee Structure", "Fee Status", "Accounting", "Student Management"
    ];
    modules.value.forEach(mod => {
      if (feeModules.includes(mod.name)) {
        mod.view = true;
        mod.add = true;
        mod.edit = true;
        mod.delete = true;
        mod.export = true;
      }
    });
  } else if (role.name === "Inventory Manager") {
    const inventoryModules = [
      "Dashboard", "Inventory", "Student Management"
    ];
    modules.value.forEach(mod => {
      if (inventoryModules.includes(mod.name)) {
        mod.view = true;
        mod.add = true;
        mod.edit = true;
        mod.delete = true;
        mod.export = true;
      }
    });
  } else if (role.name === "Transport Manager") {
    const transportModules = [
      "Dashboard", "Bus Details", "Driver Details", "Student Management", "Late Comers"
    ];
    modules.value.forEach(mod => {
      if (transportModules.includes(mod.name)) {
        mod.view = true;
        mod.add = true;
        mod.edit = true;
        mod.delete = true;
        mod.export = true;
      }
    });
  }
};

const selectRole = (role) => {
  selectedRole.value = role;
  loadPermissionsForRole(role.id);
};

const openUserModal = () => {
  editingUser.value = null;

  userForm.value = {
    name: "",
    email: "",
    password: "",
    role_id: null,
    is_active: 1
};

  showUserModal.value = true;
};

const editUser = (user) => {
    editingUser.value = user;

    userForm.value = {
        name: user.name,
        email: user.email,
        password: "",
        role_id: user.role_id,
        teacher_id: user.teacher_id,
        is_active: user.is_active
    };

    showUserModal.value = true;
};

const closeUserModal = () => {
  showUserModal.value = false;
  editingUser.value = null;
  userForm.value = {
    name: "",
    email: "",
    password: "",
    role_id: null,
    is_active: 1
  };
};

const saveUser = async () => {
  try {
    if (editingUser.value) {
      // Update user
      const payload = {
        id: editingUser.value.id,
        name: userForm.value.name,
        email: userForm.value.email,
        role_id: userForm.value.role_id,
        is_active: userForm.value.is_active
      };
      const res = await axios.post(`${BASE_API}/users/update.php`, payload);
      alert(res.data.message);
      if (res.data.success) {
        closeUserModal();
        loadUsers();
        // Update users count in roles
        await loadRoles();
      }
    } else {
      // Create user
      const payload = {
    name: userForm.value.name,
    email: userForm.value.email,
    password: userForm.value.password,
    role_id: userForm.value.role_id
}
      const res = await axios.post(`${BASE_API}/users/create.php`, payload);
      alert(res.data.message);
      if (res.data.success) {
        closeUserModal();
        loadUsers();
        // Update users count in roles
        await loadRoles();
      }
    }
  } catch (error) {
    console.error('Error saving user:', error);
    alert('Failed to save user');
  }
};

const deleteUser = async (id) => {
  if (!confirm("Delete this user?")) return;

  try {
    const res = await axios.post(`${BASE_API}/users/delete.php`, { id: id });
    alert(res.data.message);
    if (res.data.success) {
      loadUsers();
      await loadRoles();
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    alert('Failed to delete user');
  }
};

const toggleUserStatus = async (user) => {
  try {
    const res = await axios.post(`${BASE_API}/users/change_status.php`, { id: user.id });
    alert(res.data.message);
    if (res.data.success) {
      loadUsers();
    }
  } catch (error) {
    console.error('Error toggling user status:', error);
    alert('Failed to update user status');
  }
};

const resetPassword = (user) => {
  resetPasswordUser.value = user;
  resetPasswordForm.value = {
    password: "",
    confirm_password: ""
  };
  showResetPasswordModal.value = true;
};

const confirmResetPassword = async () => {
  if (resetPasswordForm.value.password !== resetPasswordForm.value.confirm_password) {
    alert("Passwords do not match");
    return;
  }

  try {
    const res = await axios.post(`${BASE_API}/users/reset_password.php`, {
      id: resetPasswordUser.value.id,
      password: resetPasswordForm.value.password,
      confirm_password: resetPasswordForm.value.confirm_password
    });
    alert(res.data.message);
    if (res.data.success) {
      showResetPasswordModal.value = false;
    }
  } catch (error) {
    console.error('Error resetting password:', error);
    alert('Failed to reset password');
  }
};

// ===== ROLE MANAGEMENT METHODS =====
const createRole = async () => {
  if (!newRole.value.name.trim()) {
    alert("Role name is required");
    return;
  }

  try {
    const res = await axios.post(`${BASE_API}/roles/create.php`, {
      name: newRole.value.name,
      description: newRole.value.description
    });
    alert(res.data.message);
    if (res.data.success) {
      showRoleModal.value = false;
      newRole.value = { name: "", description: "" };
      await loadRoles();
    }
  } catch (error) {
    console.error('Error creating role:', error);
    alert('Failed to create role');
  }
};

const deleteRole = async (id) => {
  if (!confirm("Delete this role?")) return;

  try {
    const res = await axios.post(`${BASE_API}/roles/delete.php`, { id: id });
    alert(res.data.message);
    if (res.data.success) {
      selectedRole.value = null;
      await loadRoles();
    }
  } catch (error) {
    console.error('Error deleting role:', error);
    alert('Failed to delete role');
  }
};

const savePermissions = async () => {
  if (!selectedRole.value) {
    alert("Please select a role first");
    return;
  }

  try {
    const payload = {
      role_id: selectedRole.value.id,
      permissions: modules.value.map(m => ({
        module_id: m.id,
        module_name: m.name,  
        view: m.view ? 1 : 0,
        add: m.add ? 1 : 0,
        edit: m.edit ? 1 : 0,
        delete: m.delete ? 1 : 0,
        export: m.export ? 1 : 0
      }))
    };

    const res = await axios.post(`${BASE_API}/roles/save_permissions.php`, payload);
    alert(res.data.message);
  } catch (error) {
    console.error('Error saving permissions:', error);
    alert('Failed to save permissions');
  }
};

const onPermissionChange = () => {
  // Track changes if needed
};

// ==================== LIFECYCLE ====================
onMounted(async () => {

  loadModules()
  await loadRoles();
  await loadUsers();


  // Auto-select first role
  if (roles.value.length > 0 && !selectedRole.value) {
    selectedRole.value = roles.value[0];
    loadPermissionsForRole(selectedRole.value.id);
  }
});
</script>

<style scoped>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.roles-page {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  padding: 24px 28px;
  background: #f8fafc;
  min-height: 100vh;
}

/* ===== Header ===== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-header h2 {
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.page-header p {
  color: #64748b;
  font-size: 0.85rem;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.add-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 30px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.add-btn:hover {
  background: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
}

/* ===== Tab Navigation ===== */
.tab-navigation {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  background: white;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid #eef2ff;
  width: fit-content;
}

.tab-btn {
  padding: 10px 24px;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.85rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.tab-btn.active {
  background: #3b82f6;
  color: white;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

/* ===== Main Container ===== */
.main-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 24px;
}

@media (max-width: 900px) {
  .main-container {
    grid-template-columns: 1fr;
  }
}

/* ===== Roles Card (Left) ===== */
.roles-card {
  background: white;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #eef2ff;
  max-height: 600px;
  overflow-y: auto;
}

.roles-card::-webkit-scrollbar {
  width: 4px;
}

.roles-card::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.roles-card::-webkit-scrollbar-track {
  background: transparent;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f1f5f9;
  border-radius: 30px;
  padding: 8px 14px;
  margin-bottom: 16px;
  gap: 10px;
}

.search-box i {
  color: #94a3b8;
  font-size: 0.9rem;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  flex: 1;
  font-size: 0.85rem;
  color: #1e293b;
}

.search-box input::placeholder {
  color: #94a3b8;
}

.role-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
  margin-bottom: 4px;
}

.role-item:hover {
  background: #f1f5f9;
}

.role-item.active {
  background: #eef2ff;
  border-left: 3px solid #3b82f6;
}

.role-info h4 {
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
}

.role-info small {
  font-size: 0.7rem;
  color: #94a3b8;
}

.delete-btn {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  transition: all 0.2s;
  font-size: 0.85rem;
}

.delete-btn:hover {
  color: #ef4444;
  background: #fee2e2;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #94a3b8;
}

.empty-state i {
  font-size: 2rem;
  margin-bottom: 8px;
  display: block;
}

/* ===== Permission Card (Right) ===== */
.permission-card {
  background: white;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #eef2ff;
}

.permission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.permission-header h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.save-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 7px 18px;
  border-radius: 30px;
  font-weight: 600;
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.save-btn:hover {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.3);
}

/* ===== Table ===== */
.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

thead th {
  background: #f8fafc;
  padding: 12px 10px;
  text-align: left;
  font-weight: 600;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

tbody td {
  padding: 10px 10px;
  border-bottom: 1px solid #f1f5f9;
  color: #1e293b;
}

tbody tr:hover {
  background: #fafbfc;
}

tbody td:first-child {
  font-weight: 500;
}

input[type="checkbox"] {
  width: 17px;
  height: 17px;
  accent-color: #3b82f6;
  cursor: pointer;
}

.empty-permission-state {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
}

.empty-permission-state i {
  font-size: 3rem;
  margin-bottom: 16px;
  display: block;
  color: #cbd5e1;
}

/* ===== Users Tab ===== */
.users-tab {
  background: white;
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #eef2ff;
}

.users-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.users-header h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
}

.users-header h3 i {
  color: #3b82f6;
  margin-right: 8px;
}

.users-stats {
  color: #64748b;
  font-size: 0.9rem;
}

.users-stats strong {
  color: #0f172a;
}

.users-table-wrapper {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.users-table thead th {
  background: #f8fafc;
  padding: 12px 14px;
  text-align: left;
  font-weight: 600;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.users-table tbody td {
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  color: #1e293b;
  vertical-align: middle;
}

.users-table tbody tr:hover {
  background: #fafbfc;
}

.user-avatar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar i {
  font-size: 1.5rem;
  color: #3b82f6;
}

.user-avatar span {
  font-weight: 500;
}

.role-badge {
  padding: 4px 12px;
  border-radius: 20px;
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  display: inline-block;
}

.status-active {
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-active i {
  font-size: 0.5rem;
  color: #10b981;
}

.status-inactive {
  color: #ef4444;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-inactive i {
  font-size: 0.5rem;
  color: #ef4444;
}

.action-buttons {
  display: flex;
  gap: 6px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.action-btn:hover {
  transform: scale(1.05);
}

.edit-btn {
  background: #e0f2fe;
  color: #3b82f6;
}

.edit-btn:hover {
  background: #bae6fd;
}

.reset-btn {
  background: #fef3c7;
  color: #f59e0b;
}

.reset-btn:hover {
  background: #fde68a;
}

.status-btn {
  background: #d1fae5;
  color: #10b981;
}

.status-btn:hover {
  background: #a7f3d0;
}

.delete-btn {
  background: #fee2e2;
  color: #ef4444;
}

.delete-btn:hover {
  background: #fecaca;
}

/* ===== User Modal ===== */
.user-modal {
  max-width: 500px !important;
}

.user-modal select {
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.85rem;
  font-family: inherit;
  transition: 0.2s;
  background: white;
  width: 100%;
}

.user-modal select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* ===== Modal ===== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 440px;
  animation: fadeSlide 0.25s ease;
}

@keyframes fadeSlide {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  border-bottom: 1px solid #eef2ff;
}

.modal-header h3 {
  font-size: 1.05rem;
  font-weight: 600;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-header h3 i {
  color: #3b82f6;
}

.modal-close {
  font-size: 24px;
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  transition: 0.2s;
}

.modal-close:hover {
  color: #1e293b;
}

.modal-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-body p {
  color: #64748b;
  font-size: 0.9rem;
}

.modal-body p strong {
  color: #0f172a;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-weight: 600;
  font-size: 0.8rem;
  color: #1e293b;
}

.form-group input,
.form-group textarea,
.form-group select {
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.85rem;
  font-family: inherit;
  transition: 0.2s;
  width: 100%;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px 20px;
  border-top: 1px solid #eef2ff;
}

.cancel-btn {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 8px 20px;
  border-radius: 30px;
  font-weight: 500;
  cursor: pointer;
  transition: 0.2s;
  color: #1e293b;
}

.cancel-btn:hover {
  background: #e2e8f0;
}

.create-btn {
  background: #3b82f6;
  border: none;
  padding: 8px 20px;
  border-radius: 30px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  color: white;
  display: flex;
  align-items: center;
  gap: 6px;
}

.create-btn:hover {
  background: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .roles-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: column;
  }

  .add-btn {
    justify-content: center;
  }

  .permission-header {
    flex-direction: column;
    align-items: stretch;
  }

  .save-btn {
    justify-content: center;
  }

  table {
    font-size: 0.75rem;
  }

  thead th,
  tbody td {
    padding: 8px 6px;
  }

  .modal-content {
    margin: 0 16px;
  }

  .users-header {
    flex-direction: column;
    align-items: stretch;
  }

  .action-buttons {
    flex-wrap: wrap;
  }

  .tab-navigation {
    width: 100%;
    flex-wrap: wrap;
  }

  .tab-btn {
    flex: 1;
    justify-content: center;
    font-size: 0.75rem;
    padding: 8px 12px;
  }
}

@media (max-width: 480px) {
  .roles-page {
    padding: 12px;
  }

  .users-table {
    font-size: 0.7rem;
  }

  .users-table thead th,
  .users-table tbody td {
    padding: 8px 6px;
  }

  .role-badge {
    font-size: 0.65rem;
    padding: 2px 8px;
  }

  .action-btn {
    width: 28px;
    height: 28px;
    font-size: 0.7rem;
  }
}
</style>
