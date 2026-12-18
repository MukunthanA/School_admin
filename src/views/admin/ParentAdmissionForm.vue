<template>
  <div class="public-admission-page">
    <div class="admission-shell">
      <header class="school-banner">
        <div class="school-badge">
          <i class="fas fa-school"></i>
        </div>
        <div>
          <h1>{{ schoolInfo.name || 'School Admission Form' }}</h1>
          <p v-if="activeAcademicYear">
            Student Admission Enquiry • Academic Year {{ activeAcademicYear.name }}
          </p>
          <p v-else>Parent Student Registration Form</p>
        </div>
      </header>

      <!-- Loading -->
      <div v-if="loadingConfig" class="state-card">
        <i class="fas fa-spinner fa-spin state-icon loading"></i>
        <h2>Loading Admission Form...</h2>
        <p>Please wait a moment.</p>
      </div>

      <!-- Form Closed by Admin -->
      <div v-else-if="!formEnabled" class="state-card closed-card">
        <div class="state-icon closed">
          <i class="fas fa-lock"></i>
        </div>
        <h2>Admission Form Currently Closed</h2>
        <p>
          The parent QR registration form is currently turned off by the school administration.
          Please contact the school office for assistance.
        </p>
        <div v-if="schoolInfo.phone || schoolInfo.email" class="contact-box">
          <span v-if="schoolInfo.phone">
            <i class="fas fa-phone-alt"></i> {{ schoolInfo.phone }}
          </span>
          <span v-if="schoolInfo.email">
            <i class="fas fa-envelope"></i> {{ schoolInfo.email }}
          </span>
        </div>
      </div>

      <!-- Submitted Confirmation -->
      <div v-else-if="submitted" class="state-card success-card">
        <div class="state-icon success">
          <i class="fas fa-check-circle"></i>
        </div>
        <h2>Details Submitted Successfully!</h2>
        <p>
          Thank you, <strong>{{ lastSubmitted.parent_name }}</strong>.
          The basic details for <strong>{{ lastSubmitted.student_name }}</strong> (Grade {{ lastSubmitted.grade }})
          have been sent to the school follow-up desk.
        </p>
        <button type="button" class="btn-primary-public" @click="resetForAnother">
          <i class="fas fa-user-plus"></i>
          Register Another Child
        </button>
      </div>

      <!-- Registration Form -->
      <form v-else class="admission-form-card" @submit.prevent="submitForm">
        <div class="form-intro">
          <h2><i class="fas fa-user-graduate"></i> Student Basic Details</h2>
          <p>Parents can fill in the basic student details below so the school office can complete admission faster.</p>
        </div>

        <div v-if="errorMessage" class="form-alert error">
          <i class="fas fa-exclamation-circle"></i>
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Student Info -->
        <div class="section-block">
          <h3><i class="fas fa-child"></i> Student Information</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>Student Full Name <span>*</span></label>
              <input v-model="form.student_name" type="text" placeholder="Enter student full name" required />
            </div>

            <div class="form-field">
              <label>Applying For Grade <span>*</span></label>
              <select v-model="form.grade" required>
                <option value="">Select Grade</option>
                <option
                  v-for="g in grades"
                  :key="g.id"
                  :value="String(g.grade_value)"
                >
                  {{ g.grade_name }}
                </option>
              </select>
            </div>

            <div class="form-field">
              <label>Date of Birth</label>
              <input v-model="form.dob" type="date" />
            </div>

            <div class="form-field">
              <label>Gender</label>
              <select v-model="form.gender">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="form-field">
              <label>Blood Group</label>
              <select v-model="form.blood_group">
                <option value="">Select Blood Group</option>
                <option>O+</option>
                <option>O-</option>
                <option>A+</option>
                <option>A-</option>
                <option>B+</option>
                <option>B-</option>
                <option>AB+</option>
                <option>AB-</option>
              </select>
            </div>

            <div class="form-field">
              <label>Aadhar / ID Number</label>
              <input v-model="form.aadhar" type="text" placeholder="12-digit Aadhar (optional)" />
            </div>
          </div>
        </div>

        <!-- Parent & Contact Info -->
        <div class="section-block">
          <h3><i class="fas fa-users"></i> Parent & Contact Details</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>Father / Guardian Name <span>*</span></label>
              <input v-model="form.parent_name" type="text" placeholder="Enter father or guardian name" required />
            </div>

            <div class="form-field">
              <label>Primary / WhatsApp Phone <span>*</span></label>
              <input v-model="form.phone" type="tel" maxlength="15" placeholder="10-digit mobile number" required />
            </div>

            <div class="form-field">
              <label>Mother's Name</label>
              <input v-model="form.mother_name" type="text" placeholder="Enter mother's name" />
            </div>

            <div class="form-field">
              <label>Mother's Phone</label>
              <input v-model="form.mother_phone" type="tel" maxlength="15" placeholder="Optional" />
            </div>

            <div class="form-field">
              <label>Parent Email</label>
              <input v-model="form.email" type="email" placeholder="parent@example.com" />
            </div>

            <div class="form-field">
              <label>Student Phone (Optional)</label>
              <input v-model="form.student_phone" type="tel" maxlength="15" placeholder="Optional" />
            </div>

            <div class="form-field full-width">
              <label>Complete Address</label>
              <textarea v-model="form.address" rows="2" placeholder="Door No, Street, Area, City, Pincode"></textarea>
            </div>
          </div>
        </div>

        <!-- Previous School Info -->
        <div class="section-block">
          <h3><i class="fas fa-building"></i> Previous School Details (If Any)</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>Previous School Name</label>
              <input v-model="form.previous_school" type="text" placeholder="Optional" />
            </div>

            <div class="form-field">
              <label>Last Attended Grade</label>
              <input v-model="form.last_grade" type="text" placeholder="e.g., Grade 1" />
            </div>

            <div class="form-field full-width">
              <label>Remarks / Notes for School</label>
              <textarea v-model="form.notes" rows="2" placeholder="Any transport, health, or admission notes..."></textarea>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary-public" :disabled="submitting">
            <i :class="submitting ? 'fas fa-spinner fa-spin' : 'fas fa-paper-plane'"></i>
            <span>{{ submitting ? 'Submitting...' : 'Submit Student Details' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'

const loadingConfig = ref(true)
const formEnabled = ref(false)
const submitting = ref(false)
const submitted = ref(false)
const errorMessage = ref('')

const schoolInfo = ref({
  name: '',
  code: '',
  phone: '',
  email: ''
})

const activeAcademicYear = ref(null)
const grades = ref([])

const createEmptyForm = () => ({
  student_name: '',
  grade: '',
  dob: '',
  gender: '',
  blood_group: '',
  aadhar: '',
  parent_name: '',
  phone: '',
  mother_name: '',
  mother_phone: '',
  email: '',
  student_phone: '',
  address: '',
  previous_school: '',
  last_grade: '',
  notes: ''
})

const form = ref(createEmptyForm())
const lastSubmitted = ref({ student_name: '', parent_name: '', grade: '' })

async function loadFormConfig() {
  loadingConfig.value = true
  try {
    const res = await axios.get(`${BASE_API}/followups/public_form_config.php`)
    if (res.data?.success) {
      formEnabled.value = Boolean(res.data.enabled)
      schoolInfo.value = res.data.school || schoolInfo.value
      activeAcademicYear.value = res.data.academic_year || null
      grades.value = res.data.grades || []
    } else {
      formEnabled.value = false
    }
  } catch (err) {
    console.error('Failed to load parent admission config:', err)
    formEnabled.value = false
  } finally {
    loadingConfig.value = false
  }
}

async function submitForm() {
  errorMessage.value = ''

  if (!form.value.student_name.trim() || !form.value.parent_name.trim() || !form.value.phone.trim() || !form.value.grade) {
    errorMessage.value = 'Please fill in Student Name, Parent Name, Phone Number, and Grade.'
    return
  }

  submitting.value = true
  try {
    const res = await axios.post(`${BASE_API}/followups/public_submit.php`, form.value)
    if (!res.data?.success) {
      if (res.data?.closed) {
        formEnabled.value = false
        return
      }
      errorMessage.value = res.data?.message || 'Unable to submit details. Please try again.'
      return
    }

    lastSubmitted.value = {
      student_name: form.value.student_name.trim(),
      parent_name: form.value.parent_name.trim(),
      grade: form.value.grade
    }
    submitted.value = true
  } catch (err) {
    console.error('Submission error:', err)
    errorMessage.value = err.response?.data?.message || 'Network error while submitting. Please try again.'
  } finally {
    submitting.value = false
  }
}

function resetForAnother() {
  form.value = createEmptyForm()
  errorMessage.value = ''
  submitted.value = false
}

onMounted(() => {
  loadFormConfig()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  box-sizing: border-box;
}

.public-admission-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 60%, #e0f2fe 100%);
  padding: 24px 16px 40px;
  font-family: 'Inter', system-ui, sans-serif;
  color: #0f172a;
}

.admission-shell {
  max-width: 780px;
  margin: 0 auto;
}

.school-banner {
  background: linear-gradient(135deg, #1d4ed8, #4f46e5);
  color: #ffffff;
  border-radius: 22px;
  padding: 22px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 14px 30px rgba(37, 99, 235, 0.22);
  margin-bottom: 20px;
}

.school-badge {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.school-banner h1 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
}

.school-banner p {
  margin: 4px 0 0;
  font-size: 0.85rem;
  opacity: 0.92;
}

.state-card,
.admission-form-card {
  background: #ffffff;
  border-radius: 22px;
  padding: 28px 24px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
  border: 1px solid #e2e8f0;
}

.state-card {
  text-align: center;
  padding: 44px 24px;
}

.state-icon {
  width: 66px;
  height: 66px;
  margin: 0 auto 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.state-icon.loading {
  background: #eff6ff;
  color: #2563eb;
}

.state-icon.closed {
  background: #fee2e2;
  color: #dc2626;
}

.state-icon.success {
  background: #dcfce7;
  color: #16a34a;
}

.state-card h2 {
  margin: 0 0 8px;
  font-size: 1.25rem;
}

.state-card p {
  margin: 0 auto 18px;
  max-width: 480px;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.55;
}

.contact-box {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 10px 18px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  font-size: 0.82rem;
  color: #334155;
}

.form-intro {
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}

.form-intro h2 {
  margin: 0 0 4px;
  font-size: 1.15rem;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #1e293b;
}

.form-intro h2 i {
  color: #2563eb;
}

.form-intro p {
  margin: 0;
  font-size: 0.82rem;
  color: #64748b;
}

.form-alert.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 0.84rem;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
}

.section-block {
  margin-bottom: 22px;
}

.section-block h3 {
  margin: 0 0 12px;
  font-size: 0.92rem;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 7px;
}

.section-block h3 i {
  color: #4f46e5;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
}

.form-field label span {
  color: #dc2626;
}

.form-field input,
.form-field select,
.form-field textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-size: 0.86rem;
  font-family: inherit;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-field input:focus,
.form-field select:focus,
.form-field textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

.btn-primary-public {
  border: none;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #ffffff;
  padding: 12px 24px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.25);
}

.btn-primary-public:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .school-banner {
    padding: 18px;
  }

  .btn-primary-public {
    width: 100%;
    justify-content: center;
  }
}
</style>
