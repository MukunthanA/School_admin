<template>
  <!-- Modal Mode -->
  <div v-if="mode === 'modal' && show && isIncomplete" class="setup-modal-overlay" @click.self="emit('close')">
    <div class="setup-modal-card" role="dialog" aria-modal="true" :aria-label="resolvedTitle">
      <div class="setup-modal-header">
        <div class="setup-icon-badge" :class="accentClass">
          <i class="fas fa-layer-group"></i>
        </div>
        <div class="setup-header-text">
          <h2>{{ resolvedTitle }}</h2>
          <p v-if="academicYearName" class="setup-year-pill">
            <i class="fas fa-calendar-alt"></i>
            Active Year: <strong>{{ academicYearName }}</strong>
          </p>
        </div>
        <button v-if="showCancel" type="button" class="setup-close-btn" @click="emit('close')" aria-label="Close">
          &times;
        </button>
      </div>

      <div class="setup-modal-body">
        <p class="setup-message">{{ resolvedMessage }}</p>

        <ol class="setup-steps">
          <li :class="{ done: hasActiveYear, current: !hasActiveYear }">
            <span class="step-badge">
              <i v-if="hasActiveYear" class="fas fa-check"></i>
              <span v-else>1</span>
            </span>
            <div class="step-copy">
              <strong>Set Active Academic Year</strong>
              <small>{{ hasActiveYear ? (academicYearName || 'Active year configured') : 'Add and activate an academic year in Settings.' }}</small>
            </div>
            <span class="step-status" :class="hasActiveYear ? 'ok' : 'pending'">
              {{ hasActiveYear ? 'Done' : 'Required' }}
            </span>
          </li>

          <li :class="{ done: hasSections, current: hasActiveYear && !hasSections }">
            <span class="step-badge">
              <i v-if="hasSections" class="fas fa-check"></i>
              <span v-else>2</span>
            </span>
            <div class="step-copy">
              <strong>Add Sections First</strong>
              <small>{{ hasSections ? 'Sections are ready.' : 'Create sections (e.g., A, B, C) before adding grades.' }}</small>
            </div>
            <span class="step-status" :class="hasSections ? 'ok' : 'pending'">
              {{ hasSections ? 'Done' : 'Required' }}
            </span>
          </li>

          <li v-if="requireGrades" :class="{ done: hasGrades, current: hasActiveYear && hasSections && !hasGrades }">
            <span class="step-badge">
              <i v-if="hasGrades" class="fas fa-check"></i>
              <span v-else>3</span>
            </span>
            <div class="step-copy">
              <strong>Add Grades for the Academic Year</strong>
              <small>{{ hasGrades ? 'Grades are configured.' : 'Add grades (e.g., Grade 1, 2) and assign sections to them.' }}</small>
            </div>
            <span class="step-status" :class="hasGrades ? 'ok' : 'pending'">
              {{ hasGrades ? 'Done' : 'Required' }}
            </span>
          </li>
        </ol>
      </div>

      <div class="setup-modal-footer">
        <button v-if="showCancel" type="button" class="setup-btn-cancel" @click="emit('close')">
          Cancel
        </button>
        <button type="button" class="setup-btn-primary" @click="handlePrimaryAction">
          <i :class="primaryActionIcon"></i>
          <span>{{ resolvedActionLabel }}</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Inline Banner Mode -->
  <div v-else-if="mode === 'banner' && isIncomplete" class="setup-banner">
    <div class="setup-banner-left">
      <div class="setup-banner-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <div>
        <strong>{{ resolvedTitle }}</strong>
        <p>{{ bannerSummary }}</p>
      </div>
    </div>
    <button type="button" class="setup-banner-btn" @click="handlePrimaryAction">
      <i :class="primaryActionIcon"></i>
      <span>{{ resolvedActionLabel }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  mode: {
    type: String,
    default: 'modal' // 'modal' | 'banner'
  },
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  academicYearName: {
    type: String,
    default: ''
  },
  hasActiveYear: {
    type: Boolean,
    default: true
  },
  hasSections: {
    type: Boolean,
    default: false
  },
  hasGrades: {
    type: Boolean,
    default: false
  },
  requireGrades: {
    type: Boolean,
    default: true
  },
  actionLabel: {
    type: String,
    default: ''
  },
  customAction: {
    type: Boolean,
    default: false
  },
  showCancel: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['close', 'action'])
const router = useRouter()

const isIncomplete = computed(() => {
  if (!props.hasActiveYear) return true
  if (!props.hasSections) return true
  if (props.requireGrades && !props.hasGrades) return true
  return false
})

watch([() => props.show, isIncomplete], ([isShown, incomplete]) => {
  if (props.mode === 'modal' && isShown && !incomplete) {
    emit('close')
  }
})

const nextMissingStep = computed(() => {
  if (!props.hasActiveYear) return 'year'
  if (!props.hasSections) return 'section'
  if (props.requireGrades && !props.hasGrades) return 'grade'
  return 'done'
})

const accentClass = computed(() => {
  if (nextMissingStep.value === 'year') return 'amber'
  if (nextMissingStep.value === 'section') return 'emerald'
  return 'blue'
})

const resolvedTitle = computed(() => {
  if (props.title) return props.title
  if (nextMissingStep.value === 'year') return 'Active Academic Year Required'
  if (nextMissingStep.value === 'section') return 'Add Section First'
  return 'Add Grade & Section First'
})

const resolvedMessage = computed(() => {
  if (props.message) return props.message
  if (nextMissingStep.value === 'year') {
    return 'Please add and activate an academic year in Settings before continuing.'
  }
  if (nextMissingStep.value === 'section') {
    return 'Grades require sections to be assigned. Please add at least one section (e.g., A, B, C) first, then add your grades.'
  }
  return 'No grades are configured for the active academic year yet. Please complete the steps below in order.'
})

const bannerSummary = computed(() => {
  if (nextMissingStep.value === 'year') {
    return 'No active academic year found. Set an active academic year in Settings first.'
  }
  if (nextMissingStep.value === 'section') {
    return 'No sections found. Add sections first (e.g., A, B, C), then add grades in Class Management.'
  }
  const yr = props.academicYearName ? ` for ${props.academicYearName}` : ''
  return `No grades added${yr}. Add sections first, then add grades in Class Management.`
})

const resolvedActionLabel = computed(() => {
  if (props.actionLabel) return props.actionLabel
  if (nextMissingStep.value === 'year') return 'Go to Settings'
  if (nextMissingStep.value === 'section') return 'Add Section'
  return 'Go to Class Management'
})

const primaryActionIcon = computed(() => {
  if (nextMissingStep.value === 'year') return 'fas fa-cog'
  if (nextMissingStep.value === 'section') return 'fas fa-plus-circle'
  return 'fas fa-chalkboard-teacher'
})

function handlePrimaryAction() {
  if (props.customAction) {
    emit('action', nextMissingStep.value)
    return
  }
  emit('close')
  if (nextMissingStep.value === 'year') {
    router.push('/Settings')
  } else {
    router.push('/class-management')
  }
}
</script>

<style scoped>
.setup-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
}

.setup-modal-card {
  width: 100%;
  max-width: 480px;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  animation: setupPopIn 0.18s ease-out;
}

@keyframes setupPopIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.setup-modal-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px 22px 14px;
  border-bottom: 1px solid #f1f5f9;
}

.setup-icon-badge {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #ffffff;
  flex-shrink: 0;
}

.setup-icon-badge.amber {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.setup-icon-badge.emerald {
  background: linear-gradient(135deg, #10b981, #059669);
}

.setup-icon-badge.blue {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.setup-header-text {
  flex: 1;
  min-width: 0;
}

.setup-header-text h2 {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 700;
  color: #0f172a;
}

.setup-year-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 6px 0 0;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 0.74rem;
}

.setup-close-btn {
  border: none;
  background: #f1f5f9;
  color: #475569;
  width: 30px;
  height: 30px;
  border-radius: 999px;
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
}

.setup-close-btn:hover {
  background: #e2e8f0;
  color: #0f172a;
}

.setup-modal-body {
  padding: 16px 22px 18px;
}

.setup-message {
  margin: 0 0 14px;
  font-size: 0.86rem;
  line-height: 1.5;
  color: #475569;
}

.setup-steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.setup-steps li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}

.setup-steps li.done {
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.setup-steps li.current {
  background: #fffbeb;
  border-color: #fcd34d;
}

.step-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #cbd5e1;
  color: #1e293b;
  font-size: 0.78rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.setup-steps li.done .step-badge {
  background: #16a34a;
  color: #ffffff;
}

.setup-steps li.current .step-badge {
  background: #d97706;
  color: #ffffff;
}

.step-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-copy strong {
  font-size: 0.84rem;
  color: #0f172a;
}

.step-copy small {
  font-size: 0.75rem;
  color: #64748b;
}

.step-status {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.step-status.ok {
  background: #dcfce7;
  color: #15803d;
}

.step-status.pending {
  background: #fef3c7;
  color: #b45309;
}

.setup-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 22px 18px;
  border-top: 1px solid #f1f5f9;
  background: #f8fafc;
}

.setup-btn-cancel {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  padding: 9px 16px;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.setup-btn-cancel:hover {
  background: #f1f5f9;
}

.setup-btn-primary {
  border: none;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  padding: 9px 16px;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.25);
}

.setup-btn-primary:hover {
  filter: brightness(1.05);
}

/* Inline Banner */
.setup-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 14px;
  border: 1px solid #fcd34d;
  background: #fffbeb;
  color: #78350f;
}

.setup-banner-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.setup-banner-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f59e0b;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.setup-banner-left strong {
  display: block;
  font-size: 0.86rem;
  color: #78350f;
}

.setup-banner-left p {
  margin: 2px 0 0;
  font-size: 0.78rem;
  color: #92400e;
}

.setup-banner-btn {
  border: none;
  background: #d97706;
  color: #ffffff;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.setup-banner-btn:hover {
  background: #b45309;
}
</style>
