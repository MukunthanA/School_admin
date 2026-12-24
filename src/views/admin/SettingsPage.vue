<template>
  <div class="settings-page">
    <!-- Hero Header -->
    <div class="hero-section">
      <div class="hero-content">
        <div class="hero-icon">
          <i class="fas fa-sliders-h"></i>
        </div>
        <div class="hero-text">
          <h1>System Settings</h1>
          <p>Configure school, academic & fee preferences</p>
        </div>
        <div class="header-actions">
          <div class="last-saved" v-if="lastSaved">
            <i class="fas fa-clock"></i>
            Last saved: {{ formatDateTime(lastSaved) }}
          </div>
          <button class="save-all-btn" @click="saveAllSettings">
            <i class="fas fa-save"></i> Save All Changes
          </button>
        </div>
      </div>
    </div>

    <!-- Settings Container -->
    <div class="settings-container">
      <!-- Sidebar -->
      <div class="settings-sidebar">
        <div class="sidebar-header">
          <i class="fas fa-cog"></i>
          <span>Configuration</span>
        </div>
        <div class="sidebar-menu">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="['menu-item', { active: activeTab === tab.key }]"
            @click="activeTab = tab.key"
          >
            <i :class="tab.icon"></i>
            <span>{{ tab.label }}</span>
            <div class="status-dot" v-if="hasChanges(tab.key)"></div>
          </button>
        </div>
      </div>

      <!-- Content Area -->
      <div class="settings-content">
        <!-- SCHOOL INFORMATION TAB -->
        <div v-if="activeTab === 'school'" class="tab-panel">
          <div class="panel-header">
            <h2><i class="fas fa-school"></i> School Information</h2>
            <p>Update your institution's basic details</p>
          </div>

          <div class="form-grid">
            <div class="form-group">
    <label>
        <i class="fas fa-building"></i>
        School Name *
    </label>

    <input
        v-model="settings.schoolName"
        type="text"
        placeholder="Enter school name"
        @input="markDirty('school')"
    />
</div>

<div class="form-group">
    <label>
        <i class="fas fa-barcode"></i>
        School Code
    </label>

    <input
        v-model="settings.schoolCode"
        type="text"
        placeholder="e.g., SCH001"
        @input="markDirty('school')"
    />
</div>

<!-- NEW -->
<div class="form-group">
    <label>
        <i class="fas fa-key"></i>
        Student ID Key *
    </label>

    <input
        v-model="settings.schoolKey"
        type="text"
        maxlength="20"
        placeholder="e.g., KM"
        @input="settings.schoolKey = settings.schoolKey.toUpperCase(); markDirty('school')"
    />

    <small class="field-hint">
        Used to generate student IDs like KM1, KM2, KM3...
    </small>
</div>

            <div class="form-group">
              <label><i class="fas fa-envelope"></i> Email Address</label>
              <input
                v-model="settings.email"
                type="email"
                placeholder="admin@school.edu"
                @input="markDirty('school')"
              />
            </div>

            <div class="form-group">
              <label><i class="fas fa-phone-alt"></i> Phone Number</label>
              <input
                v-model="settings.phone"
                type="tel"
                placeholder="+91 XXXXXXXXXX"
                @input="markDirty('school')"
              />
            </div>
            <!-- School Location -->
            <div class="form-group">

              <label>
                <i class="fas fa-map-marker-alt"></i>
                School Location
              </label>

              <button
                type="button"
                @click="openLocationPicker"
                class="select-location-btn"
              >
                <i class="fas fa-map-marked-alt"></i>
                Select School Location
              </button>

              <div
                v-if="settings.schoolLatitude &&
                      settings.schoolLongitude"
                class="selected-location-card"
              >
                <p>
                  <strong>Latitude:</strong>
                  {{ settings.schoolLatitude }}
                </p>

                <p>
                  <strong>Longitude:</strong>
                  {{ settings.schoolLongitude }}
                </p>

                <button
                  type="button"
                  @click="openLocationPicker"
                >
                  Change Location
                </button>
              </div>

            </div>



            <div class="form-group">
              <label><i class="fas fa-globe"></i> Website</label>
              <input
                v-model="settings.website"
                type="url"
                placeholder="https://www.school.edu"
                @input="markDirty('school')"
              />
            </div>

            <div class="form-group">
              <label><i class="fas fa-calendar-alt"></i> Established Year</label>
              <input
                v-model="settings.establishedYear"
                type="number"
                min="1900"
                :max="new Date().getFullYear()"
                @input="markDirty('school')"
              />
            </div>
          </div>

          <!-- Parent QR Admission Form Control -->
          <div class="qr-admission-card">
            <div class="qr-admission-header">
              <div class="qr-admission-title">
                <div class="qr-admission-icon">
                  <i class="fas fa-qrcode"></i>
                </div>
                <div>
                  <h3>
                    Parent QR Admission Form
                    <span
                      class="qr-status-pill"
                      :class="settings.qrAdmissionEnabled ? 'open' : 'closed'"
                    >
                      {{ settings.qrAdmissionEnabled ? 'OPEN' : 'CLOSED' }}
                    </span>
                  </h3>
                  <p>
                    Allow parents to scan this QR code and submit basic student details directly to the Follow-up page.
                  </p>
                </div>
              </div>

              <label class="qr-toggle-switch" :title="settings.qrAdmissionEnabled ? 'Close QR Form' : 'Open QR Form'">
                <input
                  type="checkbox"
                  v-model="settings.qrAdmissionEnabled"
                  :disabled="qrToggleSaving"
                  @change="toggleQrAdmission"
                />
                <span class="qr-toggle-slider"></span>
              </label>
            </div>

            <div class="qr-admission-body">
              <div class="qr-preview-box">
                <img
                  v-if="qrAdmissionDataUrl"
                  :src="qrAdmissionDataUrl"
                  alt="Parent Admission QR Code"
                  class="qr-preview-img"
                />
                <div v-else class="qr-preview-placeholder">
                  <i class="fas fa-qrcode"></i>
                  <span>Generating QR...</span>
                </div>
              </div>

              <div class="qr-share-details">
                <label class="qr-url-label">Parent Admission Form URL</label>
                <div class="qr-url-row">
                  <input
                    type="text"
                    class="qr-url-input"
                    :value="parentAdmissionUrl"
                    readonly
                    aria-label="Parent Admission Form URL"
                    @focus="$event.target.select()"
                  />
                  <button
                    type="button"
                    class="qr-action-btn primary"
                    :class="{ copied: qrUrlCopied }"
                    @click="copyParentAdmissionUrl"
                  >
                    <i :class="qrUrlCopied ? 'fas fa-check' : 'fas fa-copy'"></i>
                    <span>{{ qrUrlCopied ? 'Copied!' : 'Copy Link' }}</span>
                  </button>
                </div>

                <div class="qr-button-group">
                  <button
                    type="button"
                    class="qr-action-btn"
                    @click="downloadParentAdmissionQr"
                    :disabled="!qrAdmissionDataUrl"
                  >
                    <i class="fas fa-download"></i>
                    <span>Download QR</span>
                  </button>
                  <button
                    type="button"
                    class="qr-action-btn"
                    @click="printParentAdmissionQr"
                    :disabled="!qrAdmissionDataUrl"
                  >
                    <i class="fas fa-print"></i>
                    <span>Print QR Poster</span>
                  </button>
                  <a
                    :href="parentAdmissionUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="qr-action-btn"
                  >
                    <i class="fas fa-external-link-alt"></i>
                    <span>Open Form</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ACADEMIC SETTINGS TAB -->
        <!-- ACADEMIC SETTINGS TAB -->
        <div v-if="activeTab === 'academic'" class="tab-panel academic-panel">

          <div class="panel-header academic-header">
            <div>
              <h2>
                <i class="fas fa-graduation-cap"></i>
                Academic Settings
              </h2>
              <p>Manage academic years, grading, and examination rules</p>
            </div>

            <button class="add-academic-btn" @click="openAcademicYearModal">
              <i class="fas fa-plus"></i>
              Add Academic Year
            </button>
          </div>

          <!-- CURRENT ACADEMIC YEAR + OTHER SETTINGS -->
          <div class="form-grid">

            <div class="form-group">
              <label>
                <i class="fas fa-calendar-week"></i>
                Current Academic Year
              </label>

              <select
                v-model="settings.academicYear"
                @change="markDirty('academic')"
              >
                <option value="">Select Academic Year</option>

                <option
                  v-for="year in academicYears"
                  :key="year.id"
                  :value="year.academic_year"
                >
                  {{ year.academic_year }}
                  <span v-if="Number(year.is_active) === 1">
                    (Active)
                  </span>
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>
                <i class="fas fa-chart-line"></i>
                Passing Percentage
              </label>

              <div class="input-with-unit">
                <input
                  v-model.number="settings.passMark"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  @input="markDirty('academic')"
                />
                <span class="unit">%</span>
              </div>
            </div>

            <div class="form-group">
              <label>
                <i class="fas fa-calendar-check"></i>
                Attendance Required (%)
              </label>

              <div class="input-with-unit">
                <input
                  v-model.number="settings.attendanceRequired"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  @input="markDirty('academic')"
                />
                <span class="unit">%</span>
              </div>
            </div>

            <div class="form-group">
              <label>
                <i class="fas fa-star"></i>
                Maximum Grade Points (GPA)
              </label>

              <div class="input-with-unit">
                <input
                  v-model.number="settings.maxGPA"
                  type="number"
                  min="4"
                  max="10"
                  step="0.1"
                  @input="markDirty('academic')"
                />
                <span class="unit">GPA</span>
              </div>
            </div>

          </div>

          <!-- ACADEMIC YEARS LIST -->
          <div class="academic-years-section">

            <div class="academic-years-title">
              <div>
                <h3>
                  <i class="fas fa-calendar-alt"></i>
                  Academic Years
                </h3>

                <p>
                  Manage all academic years available in the school
                </p>
              </div>

              <span class="year-count">
                {{ academicYears.length }}
                {{ academicYears.length === 1 ? 'Year' : 'Years' }}
              </span>
            </div>

            <!-- Loading -->
            <div
              v-if="academicYearsLoading"
              class="academic-loading"
            >
              <i class="fas fa-spinner fa-spin"></i>
              Loading academic years...
            </div>

            <!-- Empty -->
            <div
              v-else-if="academicYears.length === 0"
              class="academic-empty"
            >
              <div class="empty-icon">
                <i class="fas fa-calendar-times"></i>
              </div>

              <h4>No Academic Years Found</h4>

              <p>Add your first academic year to get started.</p>

              <button
                class="empty-add-btn"
                @click="openAcademicYearModal"
              >
                <i class="fas fa-plus"></i>
                Add Academic Year
              </button>
            </div>

            <!-- List -->
            <div
              v-else
              class="academic-years-list"
            >

              <div
                v-for="year in academicYears"
                :key="year.id"
                class="academic-year-card"
              >

                <div class="academic-year-left">

                  <div class="year-icon">
                    <i class="fas fa-calendar"></i>
                  </div>

                  <div class="year-details">

                    <div class="year-name">
                      {{ year.academic_year }}

                      <span
                        v-if="Number(year.is_active) === 1"
                        class="active-badge"
                      >
                        <i class="fas fa-check-circle"></i>
                        Active
                      </span>
                    </div>

                    <div class="year-created">
                      <i class="fas fa-clock"></i>
                      Created:
                      {{ formatAcademicDate(year.created_at) }}
                    </div>

                  </div>

                </div>

                <div class="academic-year-actions">

                  <button
                    v-if="Number(year.is_active) !== 1"
                    class="set-active-btn"
                    @click="setAcademicYearActive(year)"
                  >
                    <i class="fas fa-check"></i>
                    Set Active
                  </button>

                  <button
                    class="delete-year-btn"
                    @click="deleteAcademicYear(year)"
                    :disabled="Number(year.is_active) === 1"
                    :title="
                      Number(year.is_active) === 1
                        ? 'Active academic year cannot be deleted'
                        : 'Delete academic year'
                    "
                  >
                    <i class="fas fa-trash"></i>
                    Delete
                  </button>

                </div>

              </div>

            </div>

          </div>

        </div>

        <!-- FEE SETTINGS TAB -->
        <div v-if="activeTab === 'fees'" class="tab-panel fee-structure-panel">
          <div class="panel-header academic-header">
            <div>
              <h2><i class="fas fa-money-bill-wave"></i> Fee Structure Management</h2>
              <p>Configure grade-wise term, annual, and book fee structures</p>
            </div>

            <div class="fee-header-controls">
              <select
                v-model="feeAcademicYear"
                class="fee-year-select"
                @change="loadFeeStructures"
              >
                <option
                  v-for="year in academicYears"
                  :key="year.id"
                  :value="year.id"
                >
                  {{ year.academic_year }}
                </option>
              </select>

              <button
                type="button"
                class="fee-save-all-btn"
                :disabled="feeSaving || feeStructuresLoading"
                @click="saveAllFees"
              >
                <i :class="['fas', feeSaving ? 'fa-spinner fa-spin' : 'fa-save']"></i>
                {{ feeSaving ? 'Saving...' : 'Save All' }}
              </button>
            </div>
          </div>

          <div v-if="feeStructuresLoading" class="academic-loading">
            <i class="fas fa-spinner fa-spin"></i>
            Loading fee structures...
          </div>

          <div v-else-if="feeStructures.length === 0" class="academic-empty">
            <div class="empty-icon">
              <i class="fas fa-file-invoice-dollar"></i>
            </div>
            <h4>No Fee Structures Found</h4>
            <p>Select an academic year with configured grades to manage fees.</p>
          </div>

          <div v-else class="fee-table-wrap">
            <table class="fee-structure-table">
              <thead>
                <tr>
                  <th>Grade</th>
                  <th>Include Book Fee</th>
                  <th>Term 1</th>
                  <th>Term 2</th>
                  <th>Term 3</th>
                  <th>Annual Fee</th>
                  <th>Book Fee</th>
                  <th>Total Fee</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="fee in feeStructures" :key="fee.grade_id || fee.id">
                  <td class="fee-grade-cell">{{ fee.grade_name }}</td>
                  <td>
                    <label class="book-fee-toggle">
                      <input
                        type="checkbox"
                        v-model="fee.include_book_fee"
                        true-value="1"
                        false-value="0"
                      />
                      <span class="slider"></span>
                    </label>
                  </td>
                  <td>
                    <input
                      class="manage-fees"
                      type="number"
                      min="0"
                      v-model.number="fee.term1_fee"
                      @input="updateAnnualFee(fee)"
                    />
                  </td>
                  <td>
                    <input
                      class="manage-fees"
                      type="number"
                      min="0"
                      v-model.number="fee.term2_fee"
                      @input="updateAnnualFee(fee)"
                    />
                  </td>
                  <td>
                    <input
                      class="manage-fees"
                      type="number"
                      min="0"
                      v-model.number="fee.term3_fee"
                      @input="updateAnnualFee(fee)"
                    />
                  </td>
                  <td>
                    <input
                      class="manage-fees"
                      type="number"
                      min="0"
                      v-model.number="fee.annual_fee"
                      @input="splitAnnualFee(fee)"
                    />
                  </td>
                  <td>
                    <input
                      v-if="fee.include_book_fee == 0"
                      class="manage-fees"
                      type="number"
                      min="0"
                      v-model.number="fee.book_fee"
                      @input="updateAnnualFee(fee)"
                    />
                    <span v-else class="book-fee-included-dash">-</span>
                  </td>
                  <td class="fee-total-cell">
                    ₹{{ calculateTotalFee(fee) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Action Buttons -->
        <div v-if="activeTab !== 'fees'" class="panel-actions">
          <button class="btn-cancel" @click="discardChanges">
            <i class="fas fa-undo-alt"></i> Discard Changes
          </button>
          <button class="btn-save" @click="saveAllSettings" :disabled="!hasAnyChanges">
            <i class="fas fa-save"></i> Save Changes
            <span v-if="hasAnyChanges" class="changes-badge">{{ totalChanges }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div v-if="toast.show" class="toast-notification" :class="toast.type">
      <i :class="toast.icon"></i>
      <span>{{ toast.message }}</span>
    </div>
  </div>

  <!-- Academic Year Modal -->
<div
  v-if="showAcademicYearModal"
  class="academic-modal-overlay"
  @click.self="closeAcademicYearModal"
>
  <div class="academic-modal">

    <div class="academic-modal-header">

      <div class="academic-modal-title">

        <div class="modal-icon">
          <i class="fas fa-calendar-plus"></i>
        </div>

        <div>
          <h3>Add Academic Year</h3>
          <p>Create a new academic year</p>
        </div>

      </div>

      <button
        type="button"
        class="modal-close-btn"
        @click="closeAcademicYearModal"
      >
        <i class="fas fa-times"></i>
      </button>

    </div>

    <div class="academic-modal-body">

      <div class="modal-form-group">

        <label>
          <i class="fas fa-calendar-alt"></i>
          Academic Year <span>*</span>
        </label>

        <input
          v-model="academicYearForm.academic_year"
          type="text"
          maxlength="9"
          placeholder="e.g. 2027-2028"
          @input="formatAcademicYear"
        />

        <small>
          Enter academic year in YYYY-YYYY format
        </small>

      </div>

      <div class="modal-active-option">

        <div class="modal-active-info">

          <div class="modal-active-icon">
            <i class="fas fa-check-circle"></i>
          </div>

          <div>
            <strong>Set as Active Academic Year</strong>
            <p>
              This will make this the current academic year.
            </p>
          </div>

        </div>

        <label class="modal-switch">

          <input
            type="checkbox"
            v-model="academicYearForm.is_active"
          />

          <span class="modal-slider"></span>

        </label>

      </div>

    </div>

    <div class="academic-modal-footer">

      <button
        type="button"
        class="modal-cancel-btn"
        @click="closeAcademicYearModal"
        :disabled="academicYearSaving"
      >
        Cancel
      </button>

      <button
        type="button"
        class="modal-save-btn"
        @click="addAcademicYear"
        :disabled="academicYearSaving"
      >

        <i
          v-if="academicYearSaving"
          class="fas fa-spinner fa-spin"
        ></i>

        <i
          v-else
          class="fas fa-plus"
        ></i>

        {{ academicYearSaving ? 'Saving...' : 'Add Academic Year' }}

      </button>

    </div>

  </div>
</div>
<!-- School Location Modal -->
<div
  v-if="showLocationPicker"
  class="school-location-modal"
  @click.self="showLocationPicker = false"
>
  <div class="school-location-modal-content">

    <!-- Header -->
    <div class="school-location-modal-header">

      <div class="school-location-title">
        <div class="school-location-icon">
          <i class="fas fa-map-marked-alt"></i>
        </div>

        <div>
          <h2>Select School Location</h2>
          <p>Choose your school's location on the map</p>
        </div>
      </div>

      <button
        type="button"
        class="school-location-close"
        @click="showLocationPicker = false"
      >
        <i class="fas fa-times"></i>
      </button>

    </div>

    <!-- Search -->
    <div class="school-location-search">

      <input
        type="text"
        v-model="locationSearchQuery"
        @keyup.enter="searchSchoolLocation"
        placeholder="Search school name, address, or landmark..."
      />

      <button
        type="button"
        @click="searchSchoolLocation"
        :disabled="locationSearching"
      >
        <i
          :class="locationSearching
            ? 'fas fa-spinner fa-spin'
            : 'fas fa-search'"
        ></i>

        {{ locationSearching ? 'Searching...' : 'Search' }}
      </button>

    </div>

    <!-- Search Results -->
    <ul
      v-if="locationSearchResults.length > 0"
      class="school-location-results"
    >
      <li
        v-for="(item, idx) in locationSearchResults"
        :key="idx"
        @click="selectLocationSearchResult(item)"
      >
        <i class="fas fa-map-marker-alt"></i>
        {{ item.display_name }}
      </li>
    </ul>

    <!-- Instructions -->
    <p class="school-location-hint">
      <i class="fas fa-lightbulb"></i>
      Search an address or click anywhere on the map to pin your school.
    </p>

    <!-- Leaflet Map -->
    <div id="school-map"></div>

    <!-- Selected Coordinates -->
    <div class="school-location-coordinates">

      <div>
        <span
          v-if="selectedLatitude && selectedLongitude"
          class="coordinates-selected"
        >
          <i class="fas fa-map-pin"></i>

          <strong>
            Lat: {{ selectedLatitude }},
            Lng: {{ selectedLongitude }}
          </strong>
        </span>

        <span v-else class="coordinates-empty">
          No location selected yet
        </span>
      </div>

    </div>

    <!-- Footer -->
    <div class="school-location-footer">

      <button
        type="button"
        class="school-location-cancel"
        @click="showLocationPicker = false"
      >
        Cancel
      </button>

      <button
        type="button"
        class="school-location-confirm"
        @click="confirmLocation"
        :disabled="!selectedLatitude || !selectedLongitude"
      >
        <i class="fas fa-check"></i>
        Confirm Location
      </button>

    </div>

  </div>
</div>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  watch,
  nextTick,
  onBeforeUnmount
} from 'vue'
import axios from 'axios'
import { useRoute, useRouter } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// API Base URL
import BASE_API from '@/config/api'
import { resolveAppUrl, copyToClipboard } from '@/utils/clipboard'
import { generateQrDataUrl } from '@/utils/qrcode'
// =====================================================
// SCHOOL LOCATION PICKER IMPLEMENTATION
// =====================================================

const showLocationPicker = ref(false)
const selectedLatitude = ref('')
const selectedLongitude = ref('')
const locationSearchQuery = ref('')
const locationSearching = ref(false)
const locationSearchResults = ref([])

let schoolMap = null
let schoolMarker = null

const openLocationPicker = async () => {
  showLocationPicker.value = true
  locationSearchQuery.value = ''
  locationSearchResults.value = []

  selectedLatitude.value = settings.value.schoolLatitude || '11.0168'
  selectedLongitude.value = settings.value.schoolLongitude || '76.9558'

  await nextTick()

  setTimeout(() => {
    initSchoolMap()
  }, 200)
}

const initSchoolMap = () => {
  const mapElement = document.getElementById('school-map')
  if (!mapElement) return

  if (schoolMap) {
    schoolMap.remove()
    schoolMap = null
    schoolMarker = null
  }

  const initialLat = parseFloat(selectedLatitude.value) || 11.0168
  const initialLng = parseFloat(selectedLongitude.value) || 76.9558

  schoolMap = L.map('school-map').setView([initialLat, initialLng], 14)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(schoolMap)

  schoolMarker = L.marker([initialLat, initialLng]).addTo(schoolMap)

  setTimeout(() => {
    if (schoolMap) {
      schoolMap.invalidateSize(true)
    }
  }, 300)

  schoolMap.on('click', (e) => {
    const lat = e.latlng.lat.toFixed(7)
    const lng = e.latlng.lng.toFixed(7)

    selectedLatitude.value = lat
    selectedLongitude.value = lng

    if (schoolMarker) {
      schoolMarker.setLatLng(e.latlng)
    } else {
      schoolMarker = L.marker(e.latlng).addTo(schoolMap)
    }
  })
}


async function searchSchoolLocation() {
  const query = locationSearchQuery.value.trim();

  if (!query) {
    alert("Please enter a school name or address.");
    return;
  }

  if (!schoolMap) {
    alert("Map is not initialized. Please try again.");
    return;
  }

  locationSearching.value = true;

  try {
    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?format=jsonv2` +
      `&q=${encodeURIComponent(query)}` +
      `&limit=5` +
      `&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Location search failed");
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      alert(
        "Location not found. Try the full school address with city."
      );
      return;
    }

    // Use the first matching location
    const location = results[0];

    const lat = parseFloat(location.lat);
    const lng = parseFloat(location.lon);

    // Move Leaflet map to searched location
    schoolMap.setView([lat, lng], 17);

    // Remove old marker
    if (schoolMarker) {
      schoolMap.removeLayer(schoolMarker);
    }

    // Add new marker
    schoolMarker = L.marker([lat, lng])
      .addTo(schoolMap)
      .bindPopup(
        `<b>${location.display_name}</b>`
      )
      .openPopup();

    // Update Vue refs
    selectedLatitude.value = lat.toFixed(7);
    selectedLongitude.value = lng.toFixed(7);

    // Store search results if your UI uses them
    locationSearchResults.value = results;

  } catch (error) {
    console.error("Search error:", error);

    alert("Unable to search location. Please try again.");

  } finally {
    locationSearching.value = false;
  }
}

const selectLocationSearchResult = (item) => {
  const lat = parseFloat(item.lat).toFixed(7)
  const lng = parseFloat(item.lon).toFixed(7)

  selectedLatitude.value = lat
  selectedLongitude.value = lng

  if (schoolMarker && schoolMap) {
    schoolMarker.setLatLng([lat, lng])
    schoolMap.setView([lat, lng], 16, { animate: true })
  } else if (schoolMap) {
    schoolMarker = L.marker([lat, lng]).addTo(schoolMap)
    schoolMap.setView([lat, lng], 16, { animate: true })
  }

  locationSearchResults.value = []
}

const confirmLocation = () => {
  if (!selectedLatitude.value || !selectedLongitude.value) {
    showToast('Please select a location on the map', 'warning')
    return
  }

  settings.value.schoolLatitude = selectedLatitude.value
  settings.value.schoolLongitude = selectedLongitude.value

  markDirty('school')

  showLocationPicker.value = false

  showToast(`School location selected: ${selectedLatitude.value}, ${selectedLongitude.value}`, 'success')
}
const API_BASE = `${BASE_API}/settings`
// Tabs Configuration
const tabs = [
  { key: 'school', label: 'School Info', icon: 'fas fa-school' },
  { key: 'academic', label: 'Academic', icon: 'fas fa-graduation-cap' },
  { key: 'fees', label: 'Fee Management', icon: 'fas fa-money-bill-wave' }
]

const route = useRoute()
const router = useRouter()

// Active Tab
const initialTab = ['school', 'academic', 'fees'].includes(String(route.query.tab || ''))
  ? String(route.query.tab)
  : 'school'
const activeTab = ref(initialTab)
// =====================================================
// ACADEMIC YEAR MANAGEMENT
// =====================================================

const academicYears = ref([])

const academicYearsLoading = ref(false)

const academicYearSaving = ref(false)

const showAcademicYearModal = ref(false)

const academicYearForm = ref({
  academic_year: '',
  is_active: false
})

// =====================================================
// LOAD ACADEMIC YEARS
// =====================================================

const loadAcademicYears = async () => {

  academicYearsLoading.value = true

  try {

    const response = await axios.get(
      `${API_BASE}/academic_years/list.php`
    )

    if (response.data.success) {

      academicYears.value = response.data.academic_years || []

      // Automatically select active academic year
      const activeYear = academicYears.value.find(
        year => Number(year.is_active) === 1
      )

      if (activeYear) {
        settings.value.academicYear = activeYear.academic_year
        feeAcademicYear.value = activeYear.id
      } else if (academicYears.value.length > 0) {
        feeAcademicYear.value = academicYears.value[0].id
      }

    } else {

      academicYears.value = []

      showToast(
        response.data.message || 'Failed to load academic years',
        'error'
      )
    }

  } catch (error) {

    console.error(
      'Error loading academic years:',
      error
    )

    showToast(
      'Unable to load academic years',
      'error'
    )

  } finally {

    academicYearsLoading.value = false

  }
}
// =====================================================
// OPEN ADD ACADEMIC YEAR MODAL
// =====================================================

const openAcademicYearModal = () => {
  const hasActiveYear = academicYears.value.some(
    year => Number(year.is_active) === 1
  )

  academicYearForm.value = {
    academic_year: '',
    is_active: !hasActiveYear
  }

  showAcademicYearModal.value = true
}

const redirectToClassManagementIfEmpty = async () => {
  try {
    const [sectionsRes, gradesRes] = await Promise.all([
      axios.get(`${BASE_API}/sections/list.php`),
      axios.get(`${BASE_API}/grades/list.php`)
    ])

    const sections = Array.isArray(sectionsRes.data?.data)
      ? sectionsRes.data.data
      : (Array.isArray(sectionsRes.data) ? sectionsRes.data : [])
    const grades = Array.isArray(gradesRes.data?.data)
      ? gradesRes.data.data
      : (Array.isArray(gradesRes.data) ? gradesRes.data : [])

    if (sections.length === 0 || grades.length === 0) {
      router.push('/class-management')
    }
  } catch (err) {
    console.error('Error checking class setup status:', err)
  }
}


// =====================================================
// CLOSE MODAL
// =====================================================

const closeAcademicYearModal = () => {

  if (academicYearSaving.value) {
    return
  }

  showAcademicYearModal.value = false

}


// =====================================================
// FORMAT ACADEMIC YEAR
// =====================================================

const formatAcademicYear = () => {

  let value = academicYearForm.value.academic_year

  // Remove anything except numbers and -
  value = value.replace(/[^\d-]/g, '')

  // Maximum 9 characters
  value = value.substring(0, 9)

  academicYearForm.value.academic_year = value

}


// =====================================================
// ADD ACADEMIC YEAR
// =====================================================

const addAcademicYear = async () => {

  const academicYear =
    academicYearForm.value.academic_year.trim()

  // Validation
  if (!academicYear) {

    showToast(
      'Please enter an academic year',
      'error'
    )

    return
  }

  // Validate YYYY-YYYY
  const yearPattern = /^\d{4}-\d{4}$/

  if (!yearPattern.test(academicYear)) {

    showToast(
      'Academic year must be in YYYY-YYYY format',
      'error'
    )

    return
  }

  const years = academicYear.split('-')

  const startYear = Number(years[0])
  const endYear = Number(years[1])

  if (endYear !== startYear + 1) {

    showToast(
      'Academic year must contain consecutive years, e.g. 2027-2028',
      'error'
    )

    return
  }

  // Prevent duplicate in frontend
  const exists = academicYears.value.some(
    year => year.academic_year === academicYear
  )

  if (exists) {

    showToast(
      'This academic year already exists',
      'error'
    )

    return
  }

  academicYearSaving.value = true

  try {

    const response = await axios.post(
      `${API_BASE}/academic_years/add.php`,
      {
        academic_year: academicYear,
        is_active: academicYearForm.value.is_active ? 1 : 0
      }
    )

    if (response.data.success) {

      const wasActivated = Boolean(academicYearForm.value.is_active)

      showAcademicYearModal.value = false

      academicYearForm.value = {
        academic_year: '',
        is_active: false
      }

      await loadAcademicYears()

      window.dispatchEvent(new CustomEvent('academic-year-updated'))

      showToast(
        'Academic year added successfully',
        'success'
      )

      if (wasActivated || academicYears.value.some(y => Number(y.is_active) === 1)) {
        await redirectToClassManagementIfEmpty()
      }

    } else {

      showToast(
        response.data.message || 'Failed to add academic year',
        'error'
      )

    }

  } catch (error) {

    console.error(
      'Error adding academic year:',
      error
    )

    showToast(
      error.response?.data?.message ||
      'Failed to add academic year',
      'error'
    )

  } finally {

    academicYearSaving.value = false

  }
}
// =====================================================
// SET ACADEMIC YEAR ACTIVE
// =====================================================

const setAcademicYearActive = async (year) => {

  if (!year?.id) {
    return
  }

  const confirmed = confirm(
    `Set ${year.academic_year} as the active academic year?`
  )

  if (!confirmed) {
    return
  }

  try {

    const response = await axios.post(
      `${API_BASE}/academic_years/set_active.php`,
      {
        id: year.id
      }
    )

    if (response.data.success) {

      await loadAcademicYears()

      window.dispatchEvent(new CustomEvent('academic-year-updated'))

      settings.value.academicYear =
        year.academic_year

      markDirty('academic')

      showToast(
        `${year.academic_year} is now active`,
        'success'
      )

      await redirectToClassManagementIfEmpty()

    } else {

      showToast(
        response.data.message ||
        'Failed to set academic year active',
        'error'
      )

    }

  } catch (error) {

    console.error(
      'Error setting active academic year:',
      error
    )

    showToast(
      'Failed to update active academic year',
      'error'
    )

  }
}
// =====================================================
// DELETE ACADEMIC YEAR
// =====================================================

const deleteAcademicYear = async (year) => {

  if (!year?.id) {
    return
  }

  // Never delete active year
  if (Number(year.is_active) === 1) {

    showToast(
      'The active academic year cannot be deleted',
      'error'
    )

    return
  }

  const confirmed = confirm(
    `Are you sure you want to delete ${year.academic_year}?`
  )

  if (!confirmed) {
    return
  }

  try {

    const response = await axios.post(
      `${API_BASE}/academic_years/delete.php`,
      {
        id: year.id
      }
    )

    if (response.data.success) {

      await loadAcademicYears()

      showToast(
        'Academic year deleted successfully',
        'success'
      )

    } else {

      showToast(
        response.data.message ||
        'Failed to delete academic year',
        'error'
      )

    }

  } catch (error) {

    console.error(
      'Error deleting academic year:',
      error
    )

    showToast(
      error.response?.data?.message ||
      'Failed to delete academic year',
      'error'
    )

  }
}
// =====================================================
// FORMAT ACADEMIC YEAR DATE
// =====================================================

const formatAcademicDate = (date) => {

  if (!date) {
    return '-'
  }

  const d = new Date(date)

  if (Number.isNaN(d.getTime())) {
    return '-'
  }

  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
// Dirty tracking per section
const dirtySections = ref({
  school: false,
  academic: false,
  fees: false
})

// Last saved timestamp
const lastSaved = ref(null)

// Toast notification
const toast = ref({
  show: false,
  type: 'success',
  message: '',
  icon: 'fas fa-check-circle'
})

// Academic Years List


// Grading Scale Configuration
const gradingScale = ref([
  { letter: 'A+', min: 90, max: 100 },
  { letter: 'A', min: 80, max: 89 },
  { letter: 'B+', min: 70, max: 79 },
  { letter: 'B', min: 60, max: 69 },
  { letter: 'C', min: 50, max: 59 },
  { letter: 'D', min: 35, max: 49 },
  { letter: 'F', min: 0, max: 34 }
])

// Settings Data
const settings = ref({
  // School Information
  schoolName: '',
  schoolCode: '',
  schoolKey: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  establishedYear: 2000,
  schoolLatitude: '',
  schoolLongitude: '',

  // Academic Settings
  academicYear: '',
  passMark: 35,
  attendanceRequired: 75,
  maxGPA: 10,

  // Fee Settings
  lateFee: 50,
  receiptPrefix: 'REC',
  lateFeeGraceDays: 15,
  lateFeeInterest: 0,
  enableOnlinePayments: true,

  // Notification Settings
  sms: true,
  emailNotify: true,
  pushNotify: false,
  weeklySummary: true,

  // Security Settings
  sessionTimeout: 30,
  maxAttempts: 5,
  passwordExpiry: 90,
  passwordHistory: 5,
  twoFactorAuth: false,
  autoBackup: true,
  qrAdmissionEnabled: false
})

// Computed Properties
const hasAnyChanges = computed(() => {
  return Object.values(dirtySections.value).some(v => v === true)
})

const totalChanges = computed(() => {
  return Object.values(dirtySections.value).filter(v => v === true).length
})

const hasChanges = (section) => {
  return dirtySections.value[section]
}

// Mark section as dirty
const markDirty = (section) => {
  dirtySections.value[section] = true
}

// Show Toast
const showToast = (message, type = 'success') => {
  toast.value = {
    show: true,
    type: type,
    message: message,
    icon: type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle'
  }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// Format Date Time
const formatDateTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Load Settings from API
const loadSettings = async () => {
  try {
    const response = await axios.get(`${API_BASE}/get.php`)

    if (response.data.success && response.data.settings) {
      const s = response.data.settings

      // School
      settings.value.schoolName = s.school_name || ''
      settings.value.schoolCode = s.school_code || ''
      settings.value.schoolKey = s.school_key || ''
      settings.value.email = s.email || ''
      settings.value.phone = s.phone || ''
      settings.value.address = s.address || ''
      // Load School Location
      settings.value.schoolLatitude =
        s.school_latitude ?? ''

      settings.value.schoolLongitude =
        s.school_longitude ?? ''
      settings.value.website = s.website || ''
      settings.value.establishedYear = s.established_year || 2000

      // Academic
      settings.value.academicYear = s.academic_year || ''
      settings.value.passMark = Number(s.pass_mark || 35)
      settings.value.attendanceRequired = Number(s.attendance_required || 75)
      settings.value.maxGPA = Number(s.max_gpa || 10)

      // Fees
      settings.value.lateFee = Number(s.late_fee || 0)
      settings.value.receiptPrefix = s.receipt_prefix || 'REC'
      settings.value.lateFeeGraceDays = Number(s.late_fee_grace_days || 0)
      settings.value.lateFeeInterest = Number(s.late_fee_interest || 0)

      settings.value.enableOnlinePayments =
        Number(s.enable_online_payments) === 1

      // Notifications
      settings.value.sms =
        Number(s.sms_notify) === 1

      settings.value.emailNotify =
        Number(s.email_notify) === 1

      settings.value.pushNotify =
        Number(s.push_notify) === 1

      settings.value.weeklySummary =
        Number(s.weekly_summary) === 1

      // Security
      settings.value.sessionTimeout =
        Number(s.session_timeout || 30)

      settings.value.maxAttempts =
        Number(s.max_attempts || 5)

      settings.value.passwordExpiry =
        Number(s.password_expiry || 90)

      settings.value.passwordHistory =
        Number(s.password_history || 5)

      settings.value.twoFactorAuth =
        Number(s.two_factor_auth) === 1

      settings.value.autoBackup =
        Number(s.auto_backup) === 1

      settings.value.qrAdmissionEnabled =
        Number(s.qr_admission_enabled) === 1

      // Grading Scale
      if (s.gradingScale) {
        gradingScale.value = s.gradingScale
      }

      lastSaved.value = s.updated_at

      console.log('Loaded Settings:', s)

      showToast('Settings loaded successfully')
    }
  } catch (error) {
    console.error('Error loading settings:', error)
  }
}



// Save All Settings
const saveAllSettings = async () => {
  if (activeTab.value === 'school' || dirtySections.value.school) {
    if (!String(settings.value.schoolName || '').trim()) {
      showToast('Please enter School Name', 'error')
      activeTab.value = 'school'
      return
    }
    if (!String(settings.value.schoolKey || '').trim()) {
      showToast('Please enter Student ID Key', 'error')
      activeTab.value = 'school'
      return
    }
  }

  try {
    const payload = {
      ...settings.value,
      gradingScale: gradingScale.value,
      lastSaved: new Date().toISOString()
    }

    const response = await axios.post(`${API_BASE}/save.php`, payload)

    if (response.data.success) {
      // Reset dirty flags
      dirtySections.value = {
        school: false,
        academic: false,
        fees: false
      }

      lastSaved.value = new Date().toISOString()

      // Save to localStorage as backup
      localStorage.setItem('school_settings', JSON.stringify(payload))

      const hasActiveYear = academicYears.value.some(
        year => Number(year.is_active) === 1
      )

      if (!hasActiveYear) {
        activeTab.value = 'academic'
        showToast('School details saved! Now add and activate your Academic Year.', 'success')
      } else {
        showToast('All settings saved successfully!')
      }
    } else {
      showToast(response.data.message || 'Failed to save settings', 'error')
    }
  } catch (error) {
    console.error('Error saving settings:', error)
    showToast(error.response?.data?.message || 'Failed to save settings', 'error')
  }
}

// Discard Changes
const discardChanges = async () => {
  if (confirm('Discard all unsaved changes?')) {
    await loadSettings()
    showToast('Changes discarded', 'info')
  }
}

// =====================================================
// FEE STRUCTURE MANAGEMENT
// =====================================================
const feeAcademicYear = ref('')
const feeStructures = ref([])
const feeStructuresLoading = ref(false)
const feeSaving = ref(false)

const calculateTotalFee = (fee) => {
  if (fee.include_book_fee == 1) {
    return Number(fee.annual_fee || 0)
  }

  return (
    Number(fee.annual_fee || 0) +
    Number(fee.book_fee || 0)
  )
}

const updateAnnualFee = (fee) => {
  fee.annual_fee =
    Number(fee.term1_fee || 0) +
    Number(fee.term2_fee || 0) +
    Number(fee.term3_fee || 0)

  if (fee.include_book_fee == 1) {
    fee.annual_fee += Number(fee.book_fee || 0)
    fee.book_fee = 0
  }
}

const splitAnnualFee = (fee) => {
  const annual = Number(fee.annual_fee || 0)
  fee.term1_fee = Math.round(annual / 3)
  fee.term2_fee = Math.round(annual / 3)
  fee.term3_fee = annual - fee.term1_fee - fee.term2_fee
}

const loadFeeStructures = async () => {
  if (!feeAcademicYear.value) {
    feeStructures.value = []
    return
  }

  feeStructuresLoading.value = true
  try {
    const { data } = await axios.get(
      `${BASE_API}/fees/get_fee_structure.php`,
      {
        params: {
          academic_year: feeAcademicYear.value
        }
      }
    )

    feeStructures.value = (data.data || []).map(fee => ({
      id: fee.id,
      grade_id: fee.grade_id,
      grade_name: fee.grade_name,
      grade_value: fee.grade_value,
      annual_fee: Number(fee.annual_fee || 0),
      term1_fee: Number(fee.term1_fee || 0),
      term2_fee: Number(fee.term2_fee || 0),
      term3_fee: Number(fee.term3_fee || 0),
      book_fee: Number(fee.book_fee || 0),
      include_book_fee: Number(fee.include_book_fee || 0),
      academic_year: fee.academic_year
    }))
  } catch (err) {
    console.error('Error loading fee structures:', err)
    showToast('Failed to load fee structures', 'error')
  } finally {
    feeStructuresLoading.value = false
  }
}

const saveAllFees = async () => {
  if (feeSaving.value) return
  feeSaving.value = true

  try {
    for (const fee of feeStructures.value) {
      const res = await axios.post(
        `${BASE_API}/fees/save_fee_structure.php`,
        {
          grade_id: fee.grade_id,
          academic_year: feeAcademicYear.value,
          term1_fee: fee.term1_fee,
          term2_fee: fee.term2_fee,
          term3_fee: fee.term3_fee,
          book_fee: fee.include_book_fee ? 0 : fee.book_fee,
          include_book_fee: fee.include_book_fee ? 1 : 0,
          annual_fee: fee.annual_fee
        }
      )

      if (!res.data?.success) {
        showToast(res.data?.message || 'Failed to save fee structures', 'error')
        return
      }
    }

    showToast('Fee structures saved successfully!', 'success')
    await loadFeeStructures()
  } catch (err) {
    console.error('Error saving fee structures:', err)
    showToast('Failed to save fee structures', 'error')
  } finally {
    feeSaving.value = false
  }
}

// Auto-save on tab change
watch(activeTab, (tab) => {
  if (tab === 'fees' && feeAcademicYear.value && feeStructures.value.length === 0) {
    loadFeeStructures()
  }
})

watch(
  () => route.query.tab,
  (tab) => {
    if (['school', 'academic', 'fees'].includes(String(tab || ''))) {
      activeTab.value = String(tab)
    }
  }
)

const parentAdmissionUrl = computed(() => resolveAppUrl(router, '/parent-admission'))
const qrAdmissionDataUrl = ref('')
const qrToggleSaving = ref(false)
const qrUrlCopied = ref(false)
let qrCopyTimer = null

const generateParentAdmissionQr = async () => {
  try {
    qrAdmissionDataUrl.value = await generateQrDataUrl(parentAdmissionUrl.value, 200)
  } catch (err) {
    console.error('Failed to generate parent admission QR:', err)
  }
}

const toggleQrAdmission = async () => {
  qrToggleSaving.value = true
  try {
    const res = await axios.post(`${API_BASE}/toggle_qr_admission.php`, {
      enabled: settings.value.qrAdmissionEnabled ? 1 : 0
    })
    if (res.data?.success) {
      settings.value.qrAdmissionEnabled = Boolean(res.data.enabled)
      showToast(res.data.message || 'QR admission form status updated', 'success')
    } else {
      settings.value.qrAdmissionEnabled = !settings.value.qrAdmissionEnabled
      showToast(res.data?.message || 'Failed to update QR form status', 'error')
    }
  } catch (err) {
    console.error('QR toggle error:', err)
    settings.value.qrAdmissionEnabled = !settings.value.qrAdmissionEnabled
    showToast('Error updating QR admission form status', 'error')
  } finally {
    qrToggleSaving.value = false
  }
}

const copyParentAdmissionUrl = async () => {
  const ok = await copyToClipboard(parentAdmissionUrl.value)
  if (!ok) {
    showToast('Unable to copy link', 'error')
    return
  }
  qrUrlCopied.value = true
  if (qrCopyTimer) clearTimeout(qrCopyTimer)
  qrCopyTimer = setTimeout(() => {
    qrUrlCopied.value = false
  }, 2000)
}

const downloadParentAdmissionQr = () => {
  if (!qrAdmissionDataUrl.value) return
  const link = document.createElement('a')
  link.href = qrAdmissionDataUrl.value
  link.download = 'Parent_Admission_QR.png'
  link.click()
}

const printParentAdmissionQr = () => {
  if (!qrAdmissionDataUrl.value) return
  const win = window.open('', '_blank')
  if (!win) {
    alert('Please allow pop-ups to print the QR poster.')
    return
  }
  const school = settings.value.schoolName || 'School Admission'
  win.document.write(`
    <html>
      <head><title>${school} - Admission QR</title></head>
      <body style="font-family:sans-serif;text-align:center;padding:40px;">
        <h1 style="margin-bottom:8px;">${school}</h1>
        <p style="color:#475569;margin-bottom:24px;">Scan this QR code to fill student admission details</p>
        <img src="${qrAdmissionDataUrl.value}" style="width:260px;height:260px;border:1px solid #e2e8f0;padding:12px;border-radius:16px;" />
        <p style="margin-top:16px;font-size:13px;color:#334155;">${parentAdmissionUrl.value}</p>
        <script>window.onload = function () { window.print(); };<\/script>
      </body>
    </html>
  `)
  win.document.close()
}

// Load settings on mount
onMounted(async () => {
  loadSettings()
  generateParentAdmissionQr()
  await loadAcademicYears()
  await loadFeeStructures()

  const addYearParam = String(route.query.addYear || '').trim()
  if (/^\d{4}-\d{4}$/.test(addYearParam)) {
    const alreadyExists = academicYears.value.some(
      y => String(y.academic_year || '').trim().replace(/\s+/g, '') === addYearParam
    )
    if (!alreadyExists) {
      activeTab.value = 'academic'
      academicYearForm.value = {
        academic_year: addYearParam,
        is_active: false
      }
      showAcademicYearModal.value = true
    }
  }
})
onBeforeUnmount(() => {
  if (qrCopyTimer) clearTimeout(qrCopyTimer)

  if (schoolMap) {
    schoolMap.remove()
    schoolMap = null
    schoolMarker = null
  }

})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.settings-page {
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%);
  min-height: 100vh;
  padding: 20px 28px;
}

/* Hero Section */
.hero-section {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 24px;
  padding: 24px 32px;
  margin-bottom: 28px;
  color: white;
}

.hero-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}

.hero-icon {
  width: 58px;
  height: 58px;
  background: rgba(59, 130, 246, 0.2);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
  color: #60a5fa;
}

.hero-text h1 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 5px;
}

.hero-text p {
  font-size: 0.8rem;
  color: #94a3b8;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.last-saved {
  font-size: 0.7rem;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.1);
  padding: 6px 12px;
  border-radius: 20px;
}

.save-all-btn {
  background: linear-gradient(105deg, #3b82f6, #2563eb);
  border: none;
  padding: 10px 20px;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  font-size: 0.8rem;
}

.save-all-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
}

.save-all-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* Settings Container */
.settings-container {
  display: flex;
  gap: 24px;
}

/* Sidebar */
.settings-sidebar {
  width: 280px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  height: fit-content;
  position: sticky;
  top: 20px;
}

.sidebar-header {
  padding: 20px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
}

.sidebar-menu {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  color: #475569;
  transition: all 0.2s;
  position: relative;
}

.menu-item i {
  width: 20px;
  font-size: 1rem;
}

.menu-item:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.menu-item.active {
  background: #eef2ff;
  color: #3b82f6;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #f59e0b;
  border-radius: 50%;
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
}

/* Content Area */
.settings-content {
  flex: 1;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.tab-panel {
  padding: 28px;
}

.panel-header {
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 2px solid #eef2ff;
}

.panel-header h2 {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 6px;
}

.panel-header h2 i {
  color: #3b82f6;
  margin-right: 10px;
}

.panel-header p {
  font-size: 0.8rem;
  color: #64748b;
}

/* Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full-width {
  grid-column: span 2;
}

.form-group label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 6px;
}

.form-group label i {
  color: #3b82f6;
  width: 16px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.8rem;
  font-family: inherit;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-with-unit {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-unit input {
  flex: 1;
  padding-right: 40px;
}

.input-with-unit .unit {
  position: absolute;
  right: 12px;
  color: #64748b;
  font-size: 0.75rem;
}

/* Grading Scale */
.grading-scale {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #f8fafc;
  padding: 16px;
  border-radius: 12px;
}

.grade-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.grade-letter {
  width: 40px;
  font-weight: 700;
  color: #1e293b;
}

.grade-row input {
  width: 70px;
  padding: 6px 10px;
  text-align: center;
}

/* Settings Group */
.settings-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Toggle Row */
.toggle-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: 16px;
  transition: all 0.2s;
}

.toggle-row:hover {
  background: #f1f5f9;
}

.toggle-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.toggle-info i {
  font-size: 1.2rem;
  color: #3b82f6;
  width: 32px;
}

.toggle-info strong {
  display: block;
  font-size: 0.85rem;
  margin-bottom: 2px;
}

.toggle-info p {
  font-size: 0.7rem;
  color: #64748b;
}

/* Switch Toggle */
.switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 26px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #cbd5e1;
  transition: 0.3s;
}

.slider.round {
  border-radius: 34px;
}

.slider.round:before {
  border-radius: 50%;
}

.slider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
}

input:checked + .slider {
  background-color: #3b82f6;
}

input:checked + .slider:before {
  transform: translateX(26px);
}

/* Panel Actions */
.panel-actions {
  padding: 20px 28px;
  background: #f8fafc;
  border-top: 1px solid #eef2ff;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-cancel {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  padding: 10px 20px;
  border-radius: 40px;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.8rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-save {
  background: linear-gradient(105deg, #3b82f6, #2563eb);
  border: none;
  padding: 10px 24px;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  transition: all 0.2s;
  position: relative;
}

.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
}

.btn-save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.changes-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 0.7rem;
}

/* Toast Notification */
.toast-notification {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: white;
  padding: 12px 20px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 1100;
  animation: slideIn 0.3s ease;
}

.toast-notification.success {
  border-left: 4px solid #10b981;
}

.toast-notification.success i {
  color: #10b981;
}

.toast-notification.error {
  border-left: 4px solid #ef4444;
}

.toast-notification.error i {
  color: #ef4444;
}

.toast-notification.warning {
  border-left: 4px solid #f59e0b;
}

.toast-notification.warning i {
  color: #f59e0b;
}

.toast-notification.info {
  border-left: 4px solid #3b82f6;
}

.toast-notification.info i {
  color: #3b82f6;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .settings-page {
    padding: 14px 18px;
  }

  .settings-container {
    flex-direction: column;
  }

  .settings-sidebar {
    width: 100%;
    position: static;
  }

  .sidebar-menu {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }

  .menu-item {
    flex: 1;
    justify-content: center;
  }

  .hero-content {
    flex-direction: column;
    text-align: center;
  }

  .header-actions {
    flex-direction: column;
    width: 100%;
  }

  .save-all-btn {
    width: 100%;
    justify-content: center;
  }

  .panel-actions {
    flex-direction: column;
  }

  .btn-cancel,
  .btn-save {
    width: 100%;
    justify-content: center;
  }
}
/* =====================================================
   ACADEMIC YEAR MANAGEMENT
===================================================== */

.academic-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.add-academic-btn {
  border: none;
  background: linear-gradient(105deg, #3b82f6, #2563eb);
  color: #fff;
  padding: 11px 18px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.add-academic-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.25);
}


/* Academic Years Section */

.academic-years-section {
  margin-top: 32px;
  border-top: 1px solid #eef2ff;
  padding-top: 24px;
}

.academic-years-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 16px;
}

.academic-years-title h3 {
  font-size: 1rem;
  color: #1e293b;
  margin-bottom: 4px;
}

.academic-years-title h3 i {
  color: #3b82f6;
  margin-right: 8px;
}

.academic-years-title p {
  color: #64748b;
  font-size: 0.72rem;
}

.year-count {
  background: #eef2ff;
  color: #3b82f6;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
}


/* Loading */

.academic-loading {
  padding: 40px;
  text-align: center;
  color: #64748b;
  font-size: 0.8rem;
}

.academic-loading i {
  color: #3b82f6;
  margin-right: 8px;
}


/* Empty */

.academic-empty {
  text-align: center;
  padding: 45px 20px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 16px;
}

.empty-icon {
  width: 52px;
  height: 52px;
  margin: 0 auto 12px;
  border-radius: 14px;
  background: #eef2ff;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}

.academic-empty h4 {
  color: #1e293b;
  margin-bottom: 5px;
}

.academic-empty p {
  color: #64748b;
  font-size: 0.75rem;
  margin-bottom: 18px;
}

.empty-add-btn {
  border: none;
  background: #3b82f6;
  color: #fff;
  padding: 9px 16px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 600;
}


/* Academic Year Cards */

.academic-years-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.academic-year-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  transition: all 0.2s ease;
}

.academic-year-card:hover {
  border-color: #bfdbfe;
  background: #f8fbff;
  transform: translateY(-1px);
}

.academic-year-left {
  display: flex;
  align-items: center;
  gap: 13px;
}

.year-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #eef2ff;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.year-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  color: #1e293b;
  font-size: 0.85rem;
}

.active-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #dcfce7;
  color: #15803d;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 0.62rem;
  font-weight: 700;
}

.year-created {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 0.65rem;
}

.year-created i {
  margin-right: 4px;
}

.academic-year-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.set-active-btn,
.delete-year-btn {
  border: none;
  padding: 8px 12px;
  border-radius: 9px;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.set-active-btn {
  background: #eff6ff;
  color: #2563eb;
}

.set-active-btn:hover {
  background: #dbeafe;
}

.delete-year-btn {
  background: #fef2f2;
  color: #dc2626;
}

.delete-year-btn:hover:not(:disabled) {
  background: #fee2e2;
}

.delete-year-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}


/* =====================================================
   ACADEMIC YEAR MODAL
===================================================== */

.academic-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 2000;
}

.academic-modal {
  width: 100%;
  max-width: 500px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 25px 70px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  animation: academicModalIn 0.2s ease;
}

@keyframes academicModalIn {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.academic-modal-header {
  padding: 20px 22px;
  border-bottom: 1px solid #eef2f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.academic-modal-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #eef2ff;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

.academic-modal-title h3 {
  color: #1e293b;
  font-size: 1rem;
  margin-bottom: 3px;
}

.academic-modal-title p {
  color: #64748b;
  font-size: 0.7rem;
}

.modal-close-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 9px;
  background: #f1f5f9;
  color: #64748b;
  cursor: pointer;
}

.modal-close-btn:hover {
  background: #e2e8f0;
  color: #1e293b;
}


/* Modal Body */

.academic-modal-body {
  padding: 24px 22px;
}

.modal-form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.modal-form-group label {
  color: #475569;
  font-size: 0.75rem;
  font-weight: 600;
}

.modal-form-group label i {
  color: #3b82f6;
  margin-right: 6px;
}

.modal-form-group label span {
  color: #ef4444;
}

.modal-form-group input {
  width: 100%;
  padding: 12px 14px;
  border: 1.5px solid #e2e8f0;
  border-radius: 11px;
  font-size: 0.85rem;
  outline: none;
}

.modal-form-group input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.modal-form-group small {
  color: #94a3b8;
  font-size: 0.65rem;
}


/* Active option */

.modal-active-option {
  margin-top: 22px;
  padding: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.modal-active-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-active-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #dcfce7;
  color: #16a34a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-active-info strong {
  display: block;
  color: #1e293b;
  font-size: 0.75rem;
}

.modal-active-info p {
  color: #64748b;
  font-size: 0.65rem;
  margin-top: 2px;
}


/* Modal Switch */

.modal-switch {
  position: relative;
  width: 48px;
  height: 25px;
  flex-shrink: 0;
}

.modal-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.modal-slider {
  position: absolute;
  inset: 0;
  background: #cbd5e1;
  border-radius: 30px;
  cursor: pointer;
  transition: 0.3s;
}

.modal-slider::before {
  content: "";
  position: absolute;
  width: 19px;
  height: 19px;
  left: 3px;
  top: 3px;
  background: #fff;
  border-radius: 50%;
  transition: 0.3s;
}

.modal-switch input:checked + .modal-slider {
  background: #22c55e;
}

.modal-switch input:checked + .modal-slider::before {
  transform: translateX(23px);
}


/* Modal Footer */

.academic-modal-footer {
  padding: 16px 22px;
  background: #f8fafc;
  border-top: 1px solid #eef2f7;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modal-cancel-btn,
.modal-save-btn {
  padding: 10px 17px;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.modal-cancel-btn {
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #475569;
}

.modal-save-btn {
  border: none;
  background: linear-gradient(105deg, #3b82f6, #2563eb);
  color: #fff;
}

.modal-save-btn:disabled,
.modal-cancel-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


/* Responsive */

@media (max-width: 768px) {

  .academic-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .add-academic-btn {
    width: 100%;
    justify-content: center;
  }

  .academic-year-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .academic-year-actions {
    width: 100%;
  }

  .set-active-btn,
  .delete-year-btn {
    flex: 1;
    justify-content: center;
  }

  .academic-years-title {
    align-items: flex-start;
    flex-direction: column;
  }

  .academic-modal {
    max-width: 100%;
  }

}

/* School Location Section */
.school-location-field {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

/* Label */
.school-location-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #334155;
}

.school-location-label i {
    color: #3b82f6;
    font-size: 16px;
}

/* Select Location Button */
.select-location-btn {
    width: 100%;
    min-height: 46px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;

    padding: 12px 18px;

    background: #ffffff;
    border: 1px solid #dbe3ef;
    border-radius: 12px;

    color: #1e3a8a;
    font-size: 14px;
    font-weight: 600;

    cursor: pointer;
    transition: all 0.2s ease;
}

/* Button Icon */
.select-location-btn i {
    color: #3b82f6;
    font-size: 17px;
}

/* Hover */
.select-location-btn:hover {
    background: #eff6ff;
    border-color: #3b82f6;
    color: #2563eb;
}

/* Click */
.select-location-btn:active {
    transform: scale(0.99);
}
/* ============================================
   SCHOOL LOCATION MODAL
============================================ */

.school-location-modal {
    position: fixed;
    inset: 0;

    width: 100%;
    height: 100%;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: 20px;

    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(5px);

    z-index: 99999;

    overflow-y: auto;
}


/* Modal Content */

.school-location-modal-content {
    width: 100%;
    max-width: 950px;

    max-height: 92vh;

    display: flex;
    flex-direction: column;

    background: #ffffff;

    border-radius: 20px;

    box-shadow:
        0 25px 80px rgba(15, 23, 42, 0.25);

    overflow: hidden;

    animation: schoolLocationModalIn 0.25s ease;
}


@keyframes schoolLocationModalIn {

    from {
        opacity: 0;
        transform: translateY(20px) scale(0.98);
    }

    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }

}


/* ============================================
   HEADER
============================================ */

.school-location-modal-header {

    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 16px;

    padding: 16px 24px;
    flex-shrink: 0;

    border-bottom: 1px solid #e2e8f0;

    flex-shrink: 0;
}


.school-location-title {

    display: flex;
    align-items: center;

    gap: 12px;
}


.school-location-icon {

    width: 46px;
    height: 46px;

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: 13px;

    background: #eff6ff;
    color: #2563eb;

    font-size: 20px;
}


.school-location-title h2 {

    margin: 0;

    font-size: 20px;
    font-weight: 700;

    color: #1e293b;
}


.school-location-title p {

    margin: 4px 0 0;

    font-size: 12px;

    color: #64748b;
}


/* Close Button */

.school-location-close {

    width: 36px;
    height: 36px;

    display: flex;
    align-items: center;
    justify-content: center;

    border: none;
    border-radius: 10px;

    background: #f1f5f9;

    color: #64748b;

    font-size: 16px;

    cursor: pointer;

    transition: 0.2s;
}


.school-location-close:hover {

    background: #fee2e2;
    color: #dc2626;

}


/* ============================================
   SEARCH
============================================ */

.school-location-search {

    display: flex;

    gap: 10px;

    padding: 18px 24px 10px;

    flex-shrink: 0;
}


.school-location-search input {

    flex: 1;

    min-width: 0;

    height: 44px;

    padding: 0 14px;

    border: 1px solid #dbe3ef;

    border-radius: 10px;

    outline: none;

    font-family: inherit;
    font-size: 14px;

    color: #1e293b;
}


.school-location-search input:focus {

    border-color: #3b82f6;

    box-shadow:
        0 0 0 3px rgba(59, 130, 246, 0.12);

}


.school-location-search button {

    height: 44px;

    padding: 0 20px;

    display: flex;
    align-items: center;
    justify-content: center;

    gap: 8px;

    border: none;

    border-radius: 10px;

    background: #2563eb;

    color: #ffffff;

    font-size: 14px;
    font-weight: 600;

    cursor: pointer;

    transition: 0.2s;

}


.school-location-search button:hover {

    background: #1d4ed8;

}


.school-location-search button:disabled {

    opacity: 0.6;

    cursor: not-allowed;

}


/* ============================================
   SEARCH RESULTS
============================================ */

.school-location-results {

    list-style: none;

    margin: 0 24px 8px;

    padding: 0;

    max-height: 160px;

    overflow-y: auto;

    border: 1px solid #e2e8f0;

    border-radius: 10px;

    background: #ffffff;

    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);

    position: relative;

    z-index: 10;
}


.school-location-results li {

    padding: 12px 14px;

    display: flex;
    align-items: flex-start;

    gap: 8px;

    border-bottom: 1px solid #f1f5f9;

    font-size: 13px;

    color: #334155;

    cursor: pointer;

    transition: background 0.2s;

}


.school-location-results li:last-child {

    border-bottom: none;

}


.school-location-results li:hover {

    background: #eff6ff;

}


.school-location-results i {

    color: #3b82f6;

    margin-top: 2px;

}


/* ============================================
   HINT
============================================ */

.school-location-hint {

    margin: 0;

    padding: 4px 24px 12px;

    font-size: 13px;

    color: #64748b;
}


.school-location-hint i {

    color: #f59e0b;

    margin-right: 6px;

}


/* ============================================
   LEAFLET MAP
============================================ */

#school-map {

    width: calc(100% - 48px);

    flex: 1 1 300px;
    min-height: 200px;
    max-height: 380px;

    margin: 0 24px 12px;

    border: 1px solid #e2e8f0;

    border-radius: 14px;

    overflow: hidden;

    background: #f1f5f9;
}


#school-map .leaflet-container {

    width: 100%;
    height: 100%;

    border-radius: 14px;

    font-family: inherit;
}


/* ============================================
   COORDINATES
============================================ */

.school-location-coordinates {

    padding: 10px 24px;

    border-top: 1px solid #f1f5f9;

    background: #f8fafc;

    font-size: 13px;
    flex-shrink: 0;
}


.coordinates-selected {

    display: inline-flex;

    align-items: center;

    gap: 8px;

    color: #1d4ed8;

    font-weight: 600;
}


.coordinates-selected i {

    color: #2563eb;

}


.coordinates-empty {

    color: #94a3b8;

}


/* ============================================
   FOOTER
============================================ */

.school-location-footer {

    display: flex;

    align-items: center;
    justify-content: flex-end;

    gap: 12px;

    padding: 12px 24px;

    background: #f8fafc;

    border-top: 1px solid #e2e8f0;
    flex-shrink: 0;

    flex-shrink: 0;
}


.school-location-cancel,
.school-location-confirm {

    height: 42px;

    padding: 0 20px;

    display: inline-flex;

    align-items: center;
    justify-content: center;

    gap: 8px;

    border-radius: 10px;

    font-family: inherit;

    font-size: 13px;

    font-weight: 600;

    cursor: pointer;

    transition: 0.2s;
}


.school-location-cancel {

    background: #ffffff;

    color: #475569;

    border: 1px solid #cbd5e1;
}


.school-location-cancel:hover {

    background: #f1f5f9;

}


.school-location-confirm {

    background: linear-gradient(
        105deg,
        #3b82f6,
        #2563eb
    );

    color: #ffffff;

    border: none;
}


.school-location-confirm:hover {

    background: #1d4ed8;

}


.school-location-confirm:disabled {

    opacity: 0.5;

    cursor: not-allowed;

}


/* ============================================
   MOBILE
============================================ */

@media (max-width: 768px) {

    .school-location-modal {

        padding: 10px;

    }

    .school-location-modal-content {

        max-height: 95vh;

        border-radius: 16px;

    }

    .school-location-modal-header {

        padding: 16px;

    }

    .school-location-title h2 {

        font-size: 17px;

    }

    .school-location-search {

        padding: 14px 16px 8px;

        flex-direction: column;

    }

    .school-location-search button {

        width: 100%;

    }

    .school-location-hint {

        padding: 4px 16px 10px;

    }

    #school-map {

        width: calc(100% - 32px);

        height: 300px;

        margin: 0 16px 12px;

    }

    .school-location-coordinates {

        padding: 12px 16px;

    }

    .school-location-footer {

        padding: 14px 16px;

        flex-direction: column;

    }

    .school-location-cancel,
    .school-location-confirm {

        width: 100%;

    }

}

/* Fee Structure Management Panel */
.fee-header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.fee-year-select {
  padding: 9px 14px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  background: #ffffff;
  color: #1d4ed8;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.fee-year-select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.fee-save-all-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.24);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
}

.fee-save-all-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.32);
}

.fee-save-all-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.fee-table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #ffffff;
}

.fee-structure-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.fee-structure-table th {
  background: #f8fafc;
  color: #475569;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 13px 12px;
  text-align: center;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.fee-structure-table td {
  padding: 12px 10px;
  text-align: center;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.fee-structure-table tbody tr:last-child td {
  border-bottom: none;
}

.fee-structure-table tbody tr:hover {
  background: #f8fafc;
}

.fee-grade-cell {
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
}

.fee-total-cell {
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
}

.book-fee-included-dash {
  display: block;
  width: 100%;
  text-align: center;
  color: #94a3b8;
  font-weight: 600;
}

.manage-fees {
  width: 100%;
  min-width: 90px;
  max-width: 130px;
  padding: 7px 10px;
  border: 1px solid #93c5fd;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #0f172a;
  background: #ffffff;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.manage-fees:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.book-fee-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.book-fee-toggle input {
  display: none;
}

.book-fee-toggle .slider {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 25px;
  background: #d1d5db;
  border-radius: 30px;
  transition: 0.25s;
}

.book-fee-toggle .slider::before {
  content: "";
  position: absolute;
  width: 19px;
  height: 19px;
  left: 3px;
  top: 3px;
  background: #ffffff;
  border-radius: 50%;
  transition: 0.25s;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.book-fee-toggle input:checked + .slider {
  background: #2563eb;
}

.book-fee-toggle input:checked + .slider::before {
  transform: translateX(23px);
}

.qr-admission-card {
  margin-top: 24px;
  padding: 20px;
  border-radius: 18px;
  background: #f8fafc;
  border: 1px solid #dbeafe;
}

.qr-admission-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.qr-admission-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qr-admission-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.qr-admission-title h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qr-admission-title p {
  margin: 4px 0 0;
  font-size: 0.78rem;
  color: #64748b;
}

.qr-status-pill {
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.qr-status-pill.open {
  background: #dcfce7;
  color: #15803d;
}

.qr-status-pill.closed {
  background: #fee2e2;
  color: #b91c1c;
}

.qr-toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
  cursor: pointer;
  flex-shrink: 0;
}

.qr-toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.qr-toggle-slider {
  position: absolute;
  inset: 0;
  background: #cbd5e1;
  border-radius: 999px;
  transition: 0.25s;
}

.qr-toggle-slider::before {
  content: "";
  position: absolute;
  width: 22px;
  height: 22px;
  left: 3px;
  top: 3px;
  background: #ffffff;
  border-radius: 50%;
  transition: 0.25s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.qr-toggle-switch input:checked + .qr-toggle-slider {
  background: #16a34a;
}

.qr-toggle-switch input:checked + .qr-toggle-slider::before {
  transform: translateX(24px);
}

.qr-admission-body {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-top: 16px;
  flex-wrap: wrap;
}

.qr-preview-box {
  width: 140px;
  height: 140px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  flex-shrink: 0;
}

.qr-preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qr-preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  color: #64748b;
}

.qr-share-details {
  flex: 1;
  min-width: 240px;
}

.qr-url-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}

.qr-url-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.qr-url-input {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  font-size: 0.78rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #1e293b;
}

.qr-button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qr-action-btn {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  padding: 8px 13px;
  border-radius: 10px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  white-space: nowrap;
}

.qr-action-btn:hover:not(:disabled) {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
}

.qr-action-btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.qr-action-btn.primary:hover {
  background: #1d4ed8;
  color: #ffffff;
}

.qr-action-btn.primary.copied {
  background: #16a34a;
  border-color: #16a34a;
}

.qr-action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
