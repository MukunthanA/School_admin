<template>
  <div class="admin-attendance-page">

    <!-- Header -->
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="bi bi-person-video3"></i>
    </div>

    <h1 class="title">
      Teacher Attendance
    </h1>

    <span class="active-year-badge">
      <i class="bi bi-calendar3"></i>
      {{ academicYear }}
    </span>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      :disabled="markingAll"
      @click="handleMarkAll('present')"
    >
      <i class="bi bi-check-circle"></i>

      {{ markingAll
          ? "Marking..."
          : "Mark Today's Attendance"
      }}
    </button>


    <button
      class="btn-primary"
      @click="exportReport"
    >
      <i class="bi bi-download"></i>
      Export Report
    </button>

  </div>

</div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card grey">
        <div class="stat-icon"><i class="bi bi-people"></i></div>
        <div class="stat-value"> <div class="stat-label">Total Teachers</div>{{ summary.totalTeachers }}</div>

      </div>
      <div class="stat-card green">
        <div class="stat-icon"><i class="bi bi-check-circle"></i></div>
        <div class="stat-value"> <div class="stat-label">Present Today</div>{{ summary.presentToday }}</div>

      </div>
      <div class="stat-card red">
        <div class="stat-icon"><i class="bi bi-x-circle"></i></div>
        <div class="stat-value"><div class="stat-label">Absent Today</div>{{ summary.absentToday }}</div>

      </div>
      <div class="stat-card amber">
        <div class="stat-icon"><i class="bi bi-clock-history"></i></div>
        <div class="stat-value"> <div class="stat-label">Half Day</div>{{ summary.halfDay }}</div>

      </div>
    </div>

    <!-- Teacher list -->
    <div class="list-card">
      <div class="list-header">
        <h2>Teachers</h2>
        <div class="list-controls">
          <label class="time-field">
            <span>Default Check In</span>
            <input type="time" v-model="bulkCheckIn" class="time-input" />
          </label>
          <label class="time-field">
            <span>Default Check Out</span>
            <input type="time" v-model="bulkCheckOut" class="time-input" />
          </label>
          <input type="date" v-model="selectedDate" class="date-input" @change="loadAttendance" />
        </div>
      </div>

      <div v-if="loading" class="empty-state">
        <i class="bi bi-hourglass-split"></i>
        <p>Loading attendance...</p>
      </div>

      <div v-else-if="teachers.length === 0" class="empty-state">
        <i class="bi bi-inbox"></i>
        <p>No teachers found</p>
      </div>

      <template v-else>
        <div class="table-head">
          <span>Teacher</span>
          <span>Department</span>
          <span>Check In</span>
          <span>Check Out</span>
          <span>Day Type</span>
          <span>Status</span>
          <span>Actions</span>
        </div>

        <div class="list-body">
          <div v-for="teacher in teachers" :key="teacher.id" class="list-row">
            <span class="col-name">
              <strong>{{ teacher.teacherName }}</strong>
              <small>{{ teacher.employeeId }}</small>
            </span>
            <span>{{ teacher.department || "-" }}</span>
            <span>
              <input
                type="time"
                v-model="teacher.checkInInput"
                class="time-input"
                aria-label="Check In Time"
              />
            </span>
            <span>
              <input
                type="time"
                v-model="teacher.checkOutInput"
                class="time-input"
                aria-label="Check Out Time"
              />
            </span>
            <span>
              <span v-if="teacher.dayType" class="badge day-type" :class="teacher.dayType">
                {{ dayTypeLabel(teacher.dayType) }}
              </span>
              <span v-else>-</span>
            </span>
            <span>
              <span class="badge" :class="statusClass(teacher.status)">
                {{ teacher.status }}
              </span>
            </span>
            <span class="col-actions">
              <button class="btn-sm present" :disabled="rowBusy === teacher.id" @click="markOne(teacher, 'present')">Present</button>
              <button class="btn-sm half" :disabled="rowBusy === teacher.id" @click="markOne(teacher, 'half_day')">Half</button>
              <button class="btn-sm absent" :disabled="rowBusy === teacher.id" @click="markOne(teacher, 'absent')">Absent</button>
            </span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<script setup>
import { ref, onMounted } from "vue";
import BASE_API from "@/config/api";
// Adjust this to wherever your admin API base URL lives (env var, config file, etc.)


const academicYear = "2026-2027";

const loading = ref(false);
const markingAll = ref(false);
const rowBusy = ref(null);

const selectedDate = ref(new Date().toISOString().slice(0, 10));
const bulkCheckIn = ref("");
const bulkCheckOut = ref("");

const teachers = ref([]);
const summary = ref({
  totalTeachers: 0,
  presentToday: 0,
  absentToday: 0,
  halfDay: 0
});

// Convert API time strings (e.g. "09:15 AM" or "09:15:00") to "HH:mm" for <input type="time">,
// treating empty or placeholder midnight ("12:00 AM" / "00:00:00") values as blank.
const parseTimeForInput = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "-" || trimmed === "00:00" || trimmed === "00:00:00" || trimmed === "0000-00-00 00:00:00") {
    return "";
  }

  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hours = Number(ampmMatch[1]);
    const minutes = ampmMatch[2];
    const period = ampmMatch[3].toUpperCase();

    if (period === "AM" && hours === 12 && minutes === "00") {
      return "";
    }
    if (period === "AM" && hours === 12) hours = 0;
    if (period === "PM" && hours !== 12) hours += 12;

    return `${String(hours).padStart(2, "0")}:${minutes}`;
  }

  const time24Match = trimmed.match(/(?:^|\s)(\d{2}):(\d{2})(?::\d{2})?$/);
  if (time24Match) {
    const hhmm = `${time24Match[1]}:${time24Match[2]}`;
    return hhmm === "00:00" ? "" : hhmm;
  }

  return "";
};

const dayTypeLabel = (dayType) => {
  if (dayType === "full") return "Full Day";
  if (dayType === "half") return "Half Day";
  if (dayType === "absent") return "Absent";
  return "";
};

const statusClass = (status) => {
  if (status === "Present") return "completed";
  if (status === "Checked In") return "checked_in";
  if (status === "Absent") return "absent";
  return "not_marked";
};

// --- Load list + summary ---
const loadAttendance = async () => {
  loading.value = true;
  try {
    const res = await fetch(`${BASE_API}/teacher_attendance/list.php?date=${selectedDate.value}`);
    const result = await res.json();

    if (result.success) {
      // list.php returns { summary: {...}, teachers: [...] } directly — no extra .data wrapper
      summary.value = result.summary;
      teachers.value = (result.teachers || []).map((teacher) => ({
        ...teacher,
        checkInInput: parseTimeForInput(teacher.checkIn),
        checkOutInput: parseTimeForInput(teacher.checkOut)
      }));
    } else {
      alert(result.message || "Could not load attendance");
    }
  } catch (error) {
    console.error(error);
    alert("Could not load attendance. Please try again.");
  } finally {
    loading.value = false;
  }
};

// Format "HH:mm" from <input type="time"> as "HH:mm:00" (or null if empty)
const formatTimeForApi = (hhmm) => {
  if (!hhmm || typeof hhmm !== "string") return null;
  const trimmed = hhmm.trim();
  if (!trimmed) return null;
  return /^\d{2}:\d{2}$/.test(trimmed) ? `${trimmed}:00` : trimmed;
};

// --- Mark a single teacher ---
const markOne = async (teacher, status) => {
  rowBusy.value = teacher.id;
  const isAbsent = status === "absent";
  const checkInTime = isAbsent ? null : formatTimeForApi(teacher.checkInInput || bulkCheckIn.value);
  const checkOutTime = isAbsent ? null : formatTimeForApi(teacher.checkOutInput || bulkCheckOut.value);

  try {
    const res = await fetch(`${BASE_API}/teacher_attendance/mark.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teacher_id: teacher.id,
        date: selectedDate.value,
        status,
        check_in_time: checkInTime,
        check_out_time: checkOutTime
      })
    });
    const result = await res.json();

    if (!result.success) {
      alert(result.message || "Could not mark attendance");
    }

    await loadAttendance();
  } catch (error) {
    console.error(error);
    alert("Could not mark attendance. Please try again.");
  } finally {
    rowBusy.value = null;
  }
};

// --- Mark all teachers at once ---
const handleMarkAll = async (status) => {
  markingAll.value = true;
  try {
    const res = await fetch(`${BASE_API}/teacher_attendance/mark_all.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: selectedDate.value,
        status,
        check_in_time: formatTimeForApi(bulkCheckIn.value),
        check_out_time: formatTimeForApi(bulkCheckOut.value)
      })
    });
    const result = await res.json();

    if (!result.success) {
      alert(result.message || "Could not mark attendance for all teachers");
    }

    await loadAttendance();
  } catch (error) {
    console.error(error);
    alert("Could not mark attendance. Please try again.");
  } finally {
    markingAll.value = false;
  }
};

const exportReport = () => {
  window.open(`${BASE_API}/teacher_attendance/export.php?date=${selectedDate.value}`, "_blank");
};

onMounted(() => {
  loadAttendance();
});
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  /* font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; */
}

.admin-attendance-page {
  background: #f5f7fc;
  min-height: 100vh;
  padding: 20px;
}


.btn-primary { background: #2860d9; color: #fff; }
.btn-success { background: #16a34a; color: #fff; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 16px;
  padding: 16px;
  display: flex;
  justify-content: space-evenly;
}

.stat-card.grey { background: #eef1f0; }
.stat-card.green { background: #e8f8ee; }
.stat-card.amber { background: #fff7e6; }
.stat-card.red { background: #fdecec; }

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #ffffffb3;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}
.stat-icon i{ font-size: 22px;}

.stat-value {
  font-size: 1.8rem;
  font-weight: 800;
  color: #1a1a2e;
}

.stat-label {
  font-size: 13px;
  color: #6b7a8f;
  font-weight: 600;
}

.list-card {
  background: #fff;
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  overflow-x: auto;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.list-header h2 {
  font-size: 16px;
  font-weight: 800;
  color: #1a1a2e;
}

.list-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.time-field {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #6b7a8f;
}

.date-input,
.time-input {
  border: 1px solid #e5e9f2;
  border-radius: 10px;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 600;
  color: #1a1a2e;
  background: #fff;
}

.list-row .time-input {
  padding: 5px 8px;
  font-size: 12px;
  border-radius: 8px;
  max-width: 124px;
}

.table-head, .list-row {
  display: grid;
  grid-template-columns: 1.5fr 0.9fr 1.15fr 1.15fr 0.9fr 0.9fr 1.5fr;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  min-width: 860px;
}

.table-head {
  background: #f7f5fc;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
  color: #8b93a7;
  text-transform: uppercase;
}

.list-row {
  border-bottom: 1px solid #f0f2f7;
  font-size: 13px;
  color: #1a1a2e;
  font-weight: 600;
}

.col-name {
  display: flex;
  flex-direction: column;
}

.col-name small {
  color: #8b93a7;
  font-weight: 600;
  font-size: 11px;
}

.col-actions {
  display: flex;
  gap: 6px;
}

.btn-sm {
  border: none;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  color: #fff;
}

.btn-sm.present { background: #22c55e; }
.btn-sm.half { background: #d97706; }
.btn-sm.absent { background: #ef4444; }
.btn-sm:disabled { opacity: 0.6; cursor: not-allowed; }

.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.badge.completed { background: #e8f8ee; color: #16a34a; }
.badge.checked_in { background: #fff7e6; color: #d97706; }
.badge.not_marked { background: #f1f1f1; color: #6b7a8f; }
.badge.absent { background: #fdecec; color: #dc2626; }

.badge.day-type.full { background: #e8f8ee; color: #16a34a; }
.badge.day-type.half { background: #fff7e6; color: #d97706; }
.badge.day-type.absent { background: #fdecec; color: #dc2626; }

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
</style>
