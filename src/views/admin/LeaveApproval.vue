<template>
  <div class="leave-container">

    <!-- Hero Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-file-signature"></i>
    </div>

    <h1 class="title">
      Leave Approvals
    </h1>


  </div>


  <div class="header-actions">

  </div>

</div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card grey" :class="{ active: activeTab === 'all' }" @click="setTab('all')">
        <div class="stat-icon"><i class="fas fa-layer-group"></i></div>
        <div class="stat-value">{{ totalCount }}</div>
        <div class="stat-label">All Requests</div>
      </div>
      <div class="stat-card amber" :class="{ active: activeTab === 'Pending' }" @click="setTab('Pending')">
        <div class="stat-icon"><i class="fas fa-hourglass-half"></i></div>
        <div class="stat-value">{{ counts.Pending }}</div>
        <div class="stat-label">Pending</div>
      </div>
      <div class="stat-card green" :class="{ active: activeTab === 'Approved' }" @click="setTab('Approved')">
        <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
        <div class="stat-value">{{ counts.Approved }}</div>
        <div class="stat-label">Approved</div>
      </div>
      <div class="stat-card red" :class="{ active: activeTab === 'Rejected' }" @click="setTab('Rejected')">
        <div class="stat-icon"><i class="fas fa-times-circle"></i></div>
        <div class="stat-value">{{ counts.Rejected }}</div>
        <div class="stat-label">Rejected</div>
      </div>
      <div class="stat-card grey" :class="{ active: activeTab === 'Cancelled' }" @click="setTab('Cancelled')">
        <div class="stat-icon"><i class="fas fa-ban"></i></div>
        <div class="stat-value">{{ counts.Cancelled }}</div>
        <div class="stat-label">Cancelled</div>
      </div>
    </div>

    <!-- Search -->
    <div class="search-row">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input type="text" v-model="searchTerm" placeholder="Search by teacher name..." />
      </div>
    </div>

    <!-- Leave List Card -->
    <div class="content-card">
      <div class="card-header">
        <i class="fas fa-list"></i>
        <h3>{{ tabLabel }} Leave Requests</h3>
      </div>

      <div v-if="loading" class="empty-state">
        <i class="fas fa-hourglass-half"></i>
        <p>Loading leave requests...</p>
      </div>

      <div v-else-if="filteredLeaves.length === 0" class="empty-state">
        <i class="fas fa-inbox"></i>
        <p>No {{ activeTab === 'all' ? '' : activeTab }} leave requests found</p>
      </div>

      <div v-else class="table-responsive">
        <table class="premium-table">
          <thead>
            <tr>
              <th>Teacher</th>
              <th>Leave Type</th>
              <th>From</th>
              <th>To</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Applied On</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="leave in filteredLeaves" :key="leave.id">
              <td class="teacher-cell">
                <div class="avatar">{{ initials(leave.teacher_name) }}</div>
                <span>{{ leave.teacher_name || 'Unknown' }}</span>
              </td>
              <td>{{ leave.leave_type }}</td>
              <td>{{ formatDate(leave.from_date) }}</td>
              <td>{{ formatDate(leave.to_date) }}</td>
              <td>{{ leave.total_days }}</td>
              <td class="reason-cell" :title="leave.reason">{{ leave.reason || '-' }}</td>
              <td>{{ formatDateTime(leave.applied_on) }}</td>
              <td>
                <span class="badge" :class="leave.status.toLowerCase()">{{ leave.status }}</span>
                <div v-if="leave.status === 'Rejected' && leave.rejection_reason" class="remarks-note">
                  {{ leave.rejection_reason }}
                </div>
              </td>
              <td>
                <div v-if="leave.status === 'Pending'" class="row-actions">
                  <button class="icon-btn approve" :disabled="busyId === leave.id" @click="approveLeave(leave)">
                    <i class="fas fa-check"></i> Approve
                  </button>
                  <button class="icon-btn reject" :disabled="busyId === leave.id" @click="openRejectModal(leave)">
                    <i class="fas fa-times"></i> Reject
                  </button>
                </div>
                <span v-else-if="leave.reviewed_on" class="reviewed-note">
                  Reviewed {{ formatDateTime(leave.reviewed_on) }}
                </span>
                <span v-else class="reviewed-note">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Reject Modal -->
    <div v-if="showRejectModal" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header-row">
          <h3>Reject Leave Request</h3>
          <button type="button" class="modal-close" @click="closeRejectModal" aria-label="Close">&times;</button>
        </div>
        <p class="modal-subtitle">
          {{ rejectTarget?.teacher_name }} — {{ rejectTarget?.leave_type }}
          ({{ formatDate(rejectTarget?.from_date) }} to {{ formatDate(rejectTarget?.to_date) }})
        </p>

        <label>Reason for rejection</label>
        <textarea
          v-model="rejectRemarks"
          rows="4"
          placeholder="e.g. Please provide a medical certificate"
        ></textarea>

        <div class="modal-actions">
          <button class="save-btn reject-confirm" @click="confirmReject">Reject Leave</button>
          <button class="cancel-btn" @click="closeRejectModal">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import BASE_API from "@/config/api";

const leaves = ref([]);
const counts = ref({ Pending: 0, Approved: 0, Rejected: 0, Cancelled: 0 });
const loading = ref(false);
const activeTab = ref("Pending");
const searchTerm = ref("");
const busyId = ref(null);

const totalCount = computed(() =>
  counts.value.Pending + counts.value.Approved + counts.value.Rejected + counts.value.Cancelled
);

const tabLabel = computed(() => {
  if (activeTab.value === "all") return "All";
  return activeTab.value;
});

const filteredLeaves = computed(() => {
  if (!searchTerm.value.trim()) return leaves.value;
  const term = searchTerm.value.toLowerCase();
  return leaves.value.filter((l) => (l.teacher_name || "").toLowerCase().includes(term));
});

const initials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d)) return value;
  return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value.replace(" ", "T"));
  if (isNaN(d)) return value;
  return d.toLocaleString("en-US", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

// --- Load leave requests ---
const loadLeaves = async () => {
  loading.value = true;
  try {
    const res = await axios.post(`${BASE_API}/leaves/teacher_leave_list.php`, {
      status: activeTab.value
    });

    if (res.data.success) {
      leaves.value = res.data.leaves;
      counts.value = res.data.counts;
    } else {
      alert(res.data.message || "Could not load leave requests");
    }
  } catch (err) {
    console.error(err);
    alert("Could not load leave requests. Please try again.");
  } finally {
    loading.value = false;
  }
};

const setTab = (tab) => {
  activeTab.value = tab;
  loadLeaves();
};

// --- Approve ---
const approveLeave = async (leave) => {
  if (!confirm(`Approve leave for ${leave.teacher_name}?`)) return;

  busyId.value = leave.id;
  try {
    const res = await axios.post(`${BASE_API}/leaves/teacher_leave_review.php`, {
      leave_id: leave.id,
      action: "approve"
    });

    if (res.data.success) {
      await loadLeaves();
    } else {
      alert(res.data.message || "Could not approve leave");
    }
  } catch (err) {
    console.error(err);
    alert("Could not approve leave. Please try again.");
  } finally {
    busyId.value = null;
  }
};

// --- Reject ---
const showRejectModal = ref(false);
const rejectTarget = ref(null);
const rejectRemarks = ref("");

const openRejectModal = (leave) => {
  rejectTarget.value = leave;
  rejectRemarks.value = "";
  showRejectModal.value = true;
};

const closeRejectModal = () => {
  showRejectModal.value = false;
  rejectTarget.value = null;
};

const confirmReject = async () => {
  if (!rejectTarget.value) return;

  busyId.value = rejectTarget.value.id;
  try {
    const res = await axios.post(`${BASE_API}/leaves/teacher_leave_review.php`, {
      leave_id: rejectTarget.value.id,
      action: "reject",
      rejection_reason: rejectRemarks.value
    });

    if (res.data.success) {
      closeRejectModal();
      await loadLeaves();
    } else {
      alert(res.data.message || "Could not reject leave");
    }
  } catch (err) {
    console.error(err);
    alert("Could not reject leave. Please try again.");
  } finally {
    busyId.value = null;
  }
};

onMounted(() => {
  loadLeaves();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

.leave-container {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
  width: 100%;
}

/* Hero */
.hero-section {
  border-radius: 24px;
  padding: 24px 32px;
  margin-bottom: 20px;
  color: #1e293b;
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

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 18px;
  padding: 18px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
}

.stat-card.grey { background: #eef1f0; }
.stat-card.amber { background: #fff7e6; }
.stat-card.green { background: #e8f8ee; }
.stat-card.red { background: #fdecec; }

.stat-card.active {
  border-color: #3b82f6;
  box-shadow: 0 6px 16px rgba(59,130,246,0.15);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  background: #ffffffb3;
  /* margin-bottom: 10px; */
}

.stat-card.grey .stat-icon { color: #4b5563; }
.stat-card.amber .stat-icon { color: #d97706; }
.stat-card.green .stat-icon { color: #22c55e; }
.stat-card.red .stat-icon { color: #ef4444; }

.stat-value {
  font-size: 1.8rem;
  font-weight: 800;
  color: #1a1a2e;
}

.stat-label {
  font-size: 13px;
  color: #6b7a8f;
  font-weight: 600;
  margin-top: 2px;
}

/* Search */
.search-row {
  margin-bottom: 18px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border-radius: 12px;
  padding: 10px 14px;
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.05);
  max-width: 340px;
}

.search-box i { color: #8b9bb5; }

.search-box input {
  border: none;
  outline: none;
  flex: 1;
  font-size: 14px;
  color: #1a1a2e;
}

/* Content Card */
.content-card {
  background: white;
  border-radius: 22px;
  padding: 22px;
  border: 1px solid #eef2ff;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef2ff;
}
.card-header i { font-size: 1.3rem; color: #3b82f6; }
.card-header h3 { font-size: 1rem; font-weight: 600; color: #1e293b; }

/* Table */
.table-responsive { overflow-x: auto; }
.premium-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
  min-width: 900px;
}
.premium-table th, .premium-table td {
  padding: 12px 14px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: top;
}
.premium-table th {
  background: #f8fafc;
  font-weight: 600;
  font-size: 0.72rem;
  text-transform: uppercase;
  color: #64748b;
}

.teacher-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #dbeafe;
  color: #1e40af;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.reason-cell {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.badge.pending {
  background: #fff7e6;
  color: #d97706;
}

.badge.approved {
  background: #e8f8ee;
  color: #16a34a;
}

.badge.rejected {
  background: #fdecec;
  color: #dc2626;
}

.badge.cancelled {
  background: #f1f1f1;
  color: #6b7a8f;
}

.remarks-note {
  font-size: 11px;
  color: #8b93a7;
  margin-top: 4px;
  max-width: 160px;
}

.reviewed-note {
  font-size: 11px;
  color: #8b93a7;
  white-space: nowrap;
}

.row-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.icon-btn {
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.icon-btn.approve {
  background: #e8f8ee;
  color: #16a34a;
}

.icon-btn.approve:hover {
  background: #22c55e;
  color: white;
}

.icon-btn.reject {
  background: #fdecec;
  color: #dc2626;
}

.icon-btn.reject:hover {
  background: #ef4444;
  color: white;
}

.icon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #8b9bb5;
}

.empty-state i {
  font-size: 34px;
  display: block;
  margin-bottom: 10px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 20px;
  padding: 24px;
  width: 100%;
  max-width: 440px;
}

.modal-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.modal-header-row h3 {
  margin-bottom: 0;
}

.modal-container h3 {
  font-size: 1.1rem;
  margin-bottom: 6px;
}

.modal-subtitle {
  font-size: 0.8rem;
  color: #64748b;
  margin-bottom: 16px;
}

.modal-container label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.modal-container textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  font-family: inherit;
  font-size: 0.85rem;
  resize: vertical;
}

.modal-container textarea:focus {
  outline: none;
  border-color: #3b82f6;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}

.save-btn, .cancel-btn {
  padding: 9px 20px;
  border-radius: 24px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
}

.save-btn.reject-confirm {
  background: #ef4444;
  color: white;
}

.save-btn.reject-confirm:hover {
  background: #dc2626;
}

.cancel-btn {
  background: #f1f5f9;
  color: #1e293b;
}

/* Responsive */
@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 768px) {
  .leave-container { padding: 14px 18px; }
  .hero-section { padding: 16px 24px; }
  .hero-content { flex-direction: column; text-align: center; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>
