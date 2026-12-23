<template>
  <div class="form-group bus-stage-selector">
    <label>{{ label }}</label>

    <div class="stage-select-row">
      <select
        :value="modelValue"
        :disabled="!bus"
        @change="onSelectChange"
      >
        <option value="">{{ bus ? placeholder : 'Select a bus first' }}</option>
        <option
          v-for="stage in parsedStages"
          :key="stage.stageName"
          :value="stage.stageName"
        >
          {{ stage.stageName }}
        </option>
      </select>

      <button
        type="button"
        class="btn-add-stage-inline"
        :disabled="!bus"
        :title="bus ? 'Create new stage for this bus' : 'Select a bus first'"
        @click="toggleCreator"
      >
        <i :class="showCreator ? 'fas fa-times' : 'fas fa-plus'"></i>
        <span>{{ showCreator ? 'Close' : 'New Stage' }}</span>
      </button>
    </div>

    <div v-if="showCreator" class="inline-stage-creator">
      <div class="inline-stage-inputs">
        <input
          v-model="newStageName"
          type="text"
          placeholder="Stage name *"
          :disabled="saving"
          @keydown.enter.prevent="createStage"
        />
        <input
          v-model.number="newStageFee"
          type="number"
          min="0"
          placeholder="Fee (₹)"
          :disabled="saving"
          @keydown.enter.prevent="createStage"
        />
        <button
          type="button"
          class="btn-save-stage-inline"
          :disabled="saving"
          @click="createStage"
        >
          <i :class="saving ? 'fas fa-spinner fa-spin' : 'fas fa-check'"></i>
          <span>{{ saving ? 'Saving...' : 'Add' }}</span>
        </button>
      </div>
      <p v-if="errorMsg" class="inline-stage-error">{{ errorMsg }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  bus: {
    type: Object,
    default: null
  },
  label: {
    type: String,
    default: 'Select Stage'
  },
  placeholder: {
    type: String,
    default: 'Select Stage'
  }
})

const emit = defineEmits(['update:modelValue', 'stage-created'])

const showCreator = ref(false)
const newStageName = ref('')
const newStageFee = ref(0)
const saving = ref(false)
const errorMsg = ref('')

const parsedStages = computed(() => {
  if (!props.bus?.stages) return []
  try {
    const raw =
      typeof props.bus.stages === 'string'
        ? JSON.parse(props.bus.stages)
        : props.bus.stages
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
})

watch(
  () => props.bus?.id,
  () => {
    showCreator.value = false
    newStageName.value = ''
    newStageFee.value = 0
    errorMsg.value = ''
  }
)

function onSelectChange(event) {
  emit('update:modelValue', event.target.value)
}

function toggleCreator() {
  if (!props.bus) return
  showCreator.value = !showCreator.value
  errorMsg.value = ''
  if (showCreator.value) {
    newStageName.value = ''
    newStageFee.value = 0
  }
}

async function createStage() {
  errorMsg.value = ''
  if (!props.bus) {
    errorMsg.value = 'Please select a bus first.'
    return
  }

  const trimmedName = newStageName.value.trim()
  if (!trimmedName) {
    errorMsg.value = 'Stage name is required.'
    return
  }

  const fee = Number(newStageFee.value || 0)
  if (Number.isNaN(fee) || fee < 0) {
    errorMsg.value = 'Fee must be 0 or greater.'
    return
  }

  const existing = parsedStages.value.find(
    s => String(s.stageName || '').trim().toLowerCase() === trimmedName.toLowerCase()
  )
  if (existing) {
    emit('update:modelValue', existing.stageName)
    showCreator.value = false
    newStageName.value = ''
    newStageFee.value = 0
    return
  }

  const updatedStages = [
    ...parsedStages.value.map(s => {
      const entry = {
        stageName: s.stageName,
        fee: Number(s.fee || 0)
      }
      if (s.latitude !== undefined && s.latitude !== null && s.latitude !== '') {
        entry.latitude = Number(s.latitude)
      }
      if (s.longitude !== undefined && s.longitude !== null && s.longitude !== '') {
        entry.longitude = Number(s.longitude)
      }
      return entry
    }),
    {
      stageName: trimmedName,
      fee
    }
  ]

  saving.value = true
  try {
    const res = await axios.post(`${BASE_API}/transport/update_bus.php`, {
      id: props.bus.id,
      busNumber: props.bus.busNumber || props.bus.bus_number || '',
      routeName: props.bus.routeName || props.bus.route_name || '',
      driverName: props.bus.driverName || props.bus.driver_name || '',
      capacity: Number(props.bus.capacity || 0),
      status: props.bus.status || 'Operational',
      contactNumber: props.bus.contactNumber || props.bus.contact_number || '',
      password: '',
      hasPassword: Boolean(props.bus.hasPassword),
      remarks: props.bus.remarks || '',
      stages: updatedStages
    })

    if (!res.data?.success) {
      errorMsg.value = res.data?.message || 'Failed to save stage.'
      return
    }

    emit('stage-created', {
      busId: props.bus.id,
      stages: updatedStages,
      stageName: trimmedName
    })
    emit('update:modelValue', trimmedName)

    showCreator.value = false
    newStageName.value = ''
    newStageFee.value = 0
  } catch (err) {
    console.error('Failed to create bus stage:', err)
    errorMsg.value =
      err.response?.data?.message || 'Error saving new stage to bus.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.stage-select-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stage-select-row select {
  flex: 1;
  min-width: 0;
  padding: 7px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  font-size: 0.75rem;
  font-family: inherit;
  background: #ffffff;
}

.btn-add-stage-inline {
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #2563eb;
  padding: 7px 11px;
  border-radius: 14px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.btn-add-stage-inline:hover:not(:disabled) {
  background: #dbeafe;
  border-color: #93c5fd;
}

.btn-add-stage-inline:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.inline-stage-creator {
  margin-top: 6px;
  padding: 10px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.inline-stage-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.inline-stage-inputs input[type='text'] {
  flex: 2;
  min-width: 130px;
}

.inline-stage-inputs input[type='number'] {
  flex: 1;
  min-width: 85px;
}

.inline-stage-inputs input {
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.75rem;
  font-family: inherit;
  background: #ffffff;
}

.btn-save-stage-inline {
  border: none;
  background: #2563eb;
  color: #ffffff;
  padding: 7px 12px;
  border-radius: 10px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.btn-save-stage-inline:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-save-stage-inline:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.inline-stage-error {
  margin: 6px 0 0;
  font-size: 0.7rem;
  color: #dc2626;
  font-weight: 500;
}
</style>
