<template>
  <div class="log-page-container">
    <!-- ==================== HERO HEADER ==================== -->
    <div class="hero-section">
      <div class="hero-content">
        <div class="hero-icon">
          <i class="fas fa-history"></i>
        </div>
        <div class="hero-text">
          <h1>Activity Log</h1>
          <p>Edit &amp; deletion history across the system</p>
        </div>
      </div>
      <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-pen"></i></div>
        <div class="stat-info">
          <span class="stat-label">Total Edits</span>
          <p class="stat-number">{{ logs.edits.length }}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-trash"></i></div>
        <div class="stat-info">
          <span class="stat-label">Total Deletions</span>
          <p class="stat-number">{{ logs.deletes.length }}</p>
        </div>
      </div>

    </div>

    </div>

    <!-- ==================== ACTION BAR ==================== -->
    <div class="action-bar">

    </div>

    <!-- ==================== ERROR BANNER ==================== -->
    <div v-if="errorMessage" class="error-banner">
      <i class="fas fa-triangle-exclamation"></i>
      {{ errorMessage }}
      <button class="retry-btn" @click="fetchLogs">Retry</button>
    </div>

    <!-- ==================== STATS GRID ==================== -->


    <!-- ==================== TABS (view toggle) ==================== -->
    <div class="filters-bar tabs-bar">
      <div class="view-toggle">
        <button
          class="toggle-btn"
          :class="{ active: activeTab === 'edits' }"
          @click="activeTab = 'edits'"
        >
          <i class="fas fa-pencil-alt"></i> Edit Logs
        </button>
        <button
          class="toggle-btn"
          :class="{ active: activeTab === 'deletes' }"
          @click="activeTab = 'deletes'"
        >
          <i class="fas fa-trash-alt"></i> Delete Logs
        </button>
      </div>
      <div class="search-wrapper month-wrapper">
        <i class="fas fa-calendar-month search-icon"></i>
        <input
          type="month"
          v-model="selectedMonth"
          @change="fetchLogs"
          class="search-input"
        />
      </div>
      <i v-if="refreshing" class="fas fa-spinner fa-spin refresh-spinner"></i>
    </div>

    <!-- ==================== TABLE ==================== -->
    <div class="table-container">
      <div class="table-header">
        <h2><i class="fas fa-table-list"></i> {{ activeTab === 'edits' ? 'Edit' : 'Delete' }} Directory</h2>
        <span class="table-count">{{ activeTab === 'edits' ? logs.edits.length : logs.deletes.length }} records</span>
      </div>

      <div class="responsive-table">
        <table class="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Section</th>
              <th>Date &amp; Time</th>
              <th>Data Changes</th>
            </tr>
          </thead>
          <tbody>

            <!-- EDIT ROWS -->
            <template v-if="activeTab === 'edits'">
              <tr v-for="(log, idx) in logs.edits" :key="'edit-' + log.id">
                <td data-label="ID">{{ idx + 1 }}</td>
               <!-- EDIT ROWS -->
<td data-label="User">
  <div class="user-name-cell">
    <div class="avatar-placeholder">{{ (log.edited_by_name ?? 'U').toString().charAt(0) }}</div>
    <span>{{ log.edited_by_name }}</span>
  </div>
</td>
                <td data-label="Section">{{ log.section_name }}</td>
                <td data-label="Date & Time">{{ formatDate(log.edited_at) }}</td>
                <td data-label="Data Changes">
                  <details class="changes-details">
                    <summary class="pill-btn pill-edit">
                      <i class="fas fa-eye"></i> View Changes
                    </summary>
                    <div class="changes-box">
                      <div><span class="old-label">Old:</span> {{ formatChange(log.old_data) }}</div>
                      <div class="mt-1"><span class="new-label">New:</span> {{ formatChange(log.new_data) }}</div>
                    </div>
                  </details>
                </td>
              </tr>
            </template>

            <!-- DELETE ROWS -->
            <template v-if="activeTab === 'deletes'">
              <tr v-for="(log, idx) in logs.deletes" :key="'del-' + log.id">
                <td data-label="ID">{{ idx + 1 }}</td>
                <!-- EDIT ROWS -->
<td data-label="User">
  <div class="user-name-cell">
    <div class="avatar-placeholder">{{ (log.deleted_by_name ?? 'U').toString().charAt(0) }}</div>
    <span>{{ log.deleted_by_name }}</span>
  </div>
</td>
                <td data-label="Section">{{ log.section_name }}</td>
                <td data-label="Date & Time">{{ formatDate(log.deleted_at) }}</td>
                <td data-label="Data Changes">
                  <details class="changes-details">
                    <summary class="pill-btn pill-delete">
                      <i class="fas fa-eye"></i> View Data
                    </summary>
                    <div class="deleted-box">
                      {{ formatChange(log.deleted_data) }}
                    </div>
                  </details>
                </td>
              </tr>
            </template>

            <!-- EMPTY STATE -->
            <tr v-if="(activeTab === 'edits' && logs.edits.length === 0) || (activeTab === 'deletes' && logs.deletes.length === 0)">
              <td colspan="5" class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No {{ activeTab === 'edits' ? 'edit' : 'delete' }} logs found for this month</p>
              </td>
            </tr>

          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';
import BASE_API from '@/config/api.js';

// --- STATE ---
const activeTab = ref('edits');
const selectedMonth = ref('');
const activeYear = ref(4);
const refreshing = ref(false);   // small inline spinner only, never hides the table
const errorMessage = ref('');
const logs = reactive({
  edits: [],
  deletes: []
});

// --- INIT ---
const today = new Date();
selectedMonth.value = today.toISOString().slice(0, 7); // "2026-07"

// --- API CALL ---
const fetchLogs = async () => {
  refreshing.value = true;
  errorMessage.value = '';
  try {
    const apiUrl = `${BASE_API}/activity/log.php`;

    const response = await axios.get(apiUrl, {
      params: { month: selectedMonth.value }
    });

    if (response.data && response.data.status === 'success') {
      activeYear.value = response.data.active_academic_year;
      logs.edits = response.data.data?.edits ?? [];
      logs.deletes = response.data.data?.deletes ?? [];
    } else {
      errorMessage.value = response.data?.message || 'Server responded without success status.';
    }
  } catch (error) {
    // Log the FULL error, not just a generic string — this is what you want
    // to check in the console. A CORS failure shows up here as a Network
    // Error with no response object at all (error.response is undefined).
    console.error('Error fetching logs:', error);
    if (error.response) {
      errorMessage.value = `Server error (${error.response.status}): ${error.response.data?.message || 'see console for details'}`;
    } else if (error.request) {
      errorMessage.value = 'No response received from server — likely blocked by CORS or the API is unreachable. Check the browser console for a CORS error.';
    } else {
      errorMessage.value = `Request setup error: ${error.message}`;
    }
  } finally {
    refreshing.value = false;
  }
};

// --- HELPERS ---
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString; // don't blank out unparsable dates
  return date.toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

// old_data / new_data / deleted_data can arrive as JSON strings or as
// already-parsed objects depending on how MySQL/PHP returns them — handle both
// so you never just see "[object Object]" in the UI.
const formatChange = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value; // plain string, not JSON
    }
  }
  return JSON.stringify(value, null, 2);
};

onMounted(() => {
  fetchLogs();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

.log-page-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

/* Hero Section */
.hero-section {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 24px;
  padding: 24px 32px;
  /* margin-bottom: 24px; */
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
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

.active-year-badge {
  background: rgba(59,130,246,0.15);
  color: #93c5fd;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

/* Action Bar */
.action-bar {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}
.search-wrapper {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 34px;
  padding: 0 14px;
  gap: 7px;
  border: 1px solid #e2e8f0;
}
.month-wrapper { min-width: 200px; }
.search-icon { color: #9ca3af; }
.search-input {
  background: transparent;
  border: none;
  padding: 9px 0;
  width: 100%;
  outline: none;
  font-size: 0.8rem;
  font-family: inherit;
}
.refresh-spinner { color: #3b82f6; font-size: 1rem; }

/* Error Banner */
.error-banner {
  background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
  padding: 12px 18px; border-radius: 16px; margin-bottom: 20px;
  display: flex; align-items: center; gap: 10px; font-size: 0.8rem;
}
.retry-btn {
  margin-left: auto; background: #dc2626; color: white; border: none;
  padding: 6px 14px; border-radius: 20px; cursor: pointer; font-size: 0.72rem; font-weight: 600;
}

/* Stats Grid */
.stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
@media (max-width: 700px) { .stats-grid { grid-template-columns: 1fr; } }
.stat-card { background: white; border-radius: 18px; padding: 14px 18px; display: flex; align-items: center; gap: 14px; border: 1px solid #e2e8f0; }
.stat-icon { font-size: 1.3rem; background: #eef2ff; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 20px; color: #3b82f6; }
.stat-info { display: flex; flex-direction: column; }
.stat-label { font-size: 0.65rem; color: #64748b; }
.stat-number { font-size: 1.4rem; font-weight: 700; color: #0f172a; line-height: 1.2; }

/* Tabs (view toggle) */
.tabs-bar { background: white; padding: 8px 12px; border-radius: 44px; margin-bottom: 24px; display: flex;justify-content: space-between; }
.view-toggle { display: flex; gap: 7px; }
.toggle-btn {
  background: transparent; border: none; padding: 8px 20px; border-radius: 34px;
  font-size: 0.8rem; font-weight: 600; cursor: pointer; display: inline-flex;
  align-items: center; gap: 6px; color: #64748b; transition: 0.15s;
}
.toggle-btn.active { background: #3b82f6; color: white; }
.toggle-btn:hover:not(.active) { color: #1e293b; }

/* Table Container */
.table-container { background: white; border-radius: 22px; border: 1px solid #e2e8f0; overflow: hidden; }
.table-header { padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eef2ff; }
.table-header h2 { font-size: 1rem; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; }
.table-count { font-size: 0.7rem; color: #64748b; background: #f1f5f9; padding: 4px 12px; border-radius: 18px; }
.responsive-table { overflow-x: auto; }
.modern-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
.modern-table th { background: #f9fafb; text-align: left; padding: 12px 20px; font-weight: 600; color: #64748b; border-bottom: 1px solid #eef2ff; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.4px; }
.modern-table td { padding: 12px 20px; border-bottom: 1px solid #f3f4f6; color: #334155; }
.modern-table tr:hover { background-color: #f9fafb; }

.user-name-cell { display: flex; align-items: center; gap: 10px; }
.avatar-placeholder { width: 32px; height: 32px; background: #eef2ff; color: #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; }

/* Pill buttons for View Changes / View Data */
.changes-details { cursor: pointer; }
.pill-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 14px; border-radius: 20px; font-size: 0.72rem; font-weight: 600;
  cursor: pointer; list-style: none;
}
.pill-btn::-webkit-details-marker { display: none; }
.pill-edit { background: #dbeafe; color: #1e40af; }
.pill-delete { background: #fee2e2; color: #b91c1c; }

.changes-box, .deleted-box { margin-top: 8px; padding: 12px; border-radius: 12px; font-family: monospace; font-size: 0.72rem; max-height: 160px; overflow: auto; white-space: pre-wrap; }
.changes-box { background-color: #f9fafb; color: #374151; border: 1px solid #e5e7eb; }
.deleted-box { background-color: #fef2f2; color: #374151; border: 1px solid #fecaca; }
.old-label { font-weight: bold; color: #ef4444; }
.new-label { font-weight: bold; color: #22c55e; }
.mt-1 { margin-top: 4px; }

.empty-state { text-align: center; padding: 45px 20px; color: #94a3b8; }
.empty-state i { font-size: 2.1rem; margin-bottom: 10px; display: block; color: #d1d5db;width: 100%; }
.empty-state p { font-size: 0.8rem; }

/* Responsive */
@media (max-width: 768px) {
  .log-page-container { padding: 14px 18px; }
  .hero-section { padding: 16px 24px; }
  .hero-content { flex-direction: column; text-align: center; }
  .action-bar { flex-direction: column; align-items: stretch; }
  .month-wrapper { width: 100%; }
}
</style>
