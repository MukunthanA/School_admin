<template>
  <div class="admin-container">
    <div class="header">

  <div class="title-row">

    <div class="icon-wrapper">
      <i class="fas fa-boxes"></i>
    </div>

    <h1 class="title">
      Inventory Management
    </h1>

  </div>


  <div class="header-actions">

    <button
      class="btn-primary"
      @click="showItemTypeModal = true"
    >
      <i class="fas fa-cog"></i>
      Manage Inventory
    </button>

  </div>

</div>

    <!-- Summary Cards -->
    <div class="cards-grid">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-cubes"></i></div><div class="stat-info"><h3>Total Copies</h3><p class="stat-number">{{ totalCopies }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-hand-holding-heart"></i></div><div class="stat-info"><h3>Available Copies</h3><p class="stat-number">{{ availableCopies }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-hand-holding-usd"></i></div><div class="stat-info"><h3>Currently Issued</h3><p class="stat-number">{{ issuedCopies }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-rupee-sign"></i></div><div class="stat-info"><h3>Total Stock Value</h3><p class="stat-number">₹{{ totalStockValue.toLocaleString() }}</p></div></div>
    </div>

    <!-- Category Tabs -->
    <div class="tabs-container" >
      <button v-for="tab in tabs" :key="tab.key" class="tab-btn" :class="{ active: activeCategory === tab.key }" @click="activeCategory = tab.key; resetPagination()">
        <i :class="tab.icon"></i> {{ tab.label }}
      </button>


    </div>

    <!-- ==================== BOOKS SECTION ==================== -->
    <div v-if="activeCategory === 'books'">
      <!-- Stock In Form for Books -->
      <div class="stock-in-form">
        <h3><i class="fas fa-plus-circle"></i> Stock In – Add Books</h3>
        <div class="form-grid">
          <div class="form-group"><label>Book Name *</label><input v-model="booksBatch.itemName" placeholder="e.g., Mathematics" /></div>
          <div class="form-group">
            <label>Grade *</label>

            <select v-model="booksBatch.grade">

              <option
                v-for="grade in gradesList"
                :key="grade.id"
                :value="grade.name"
              >
                {{ grade.name }}
              </option>

            </select>
          </div>
          <div class="form-group"><label>Quantity *</label><input type="number" v-model.number="booksBatch.quantity" min="1" @wheel.prevent /></div>
          <div class="form-group"><label>Total Price (₹) *</label><input type="number" v-model.number="booksBatch.totalPrice" min="0" @wheel.prevent /></div>
          <div class="form-group"><label>Unit Price (auto)</label><input :value="booksUnitPrice.toFixed(2)" readonly disabled /></div>
          <div class="form-group"><label>ID Prefix (optional)</label><input v-model="booksBatch.idPrefix" placeholder="e.g., MATH6" /><small class="field-hint">IDs: PREFIX_001, ...</small></div>
          <div class="form-group"><label>Remarks</label><textarea v-model="booksBatch.remarks" rows="2"></textarea></div>
          <div class="form-group actions"><button @click="saveCopies('books')" class="btn-primary"><i class="fas fa-save"></i> Save & Generate QR Codes</button></div>
        </div>
      </div>

      <!-- Books Stock In Table -->
      <div class="table-container">
        <div class="table-header"><h2><i class="fas fa-arrow-down"></i> Books – Available Copies</h2><span class="table-count">{{ booksAvailable.length }} copies</span><button @click="printAllQrLabels('books')" class="btn-secondary">Print All QR Labels</button></div>
        <div class="responsive-table"><table class="modern-table"><thead>
<tr>
  <th>Book Name</th>
  <th>Grade</th>
  <th>Copies</th>
  <th>Price</th>
  <th>ID Range</th>
  <th>Actions</th>
</tr>
</thead><tbody>
          <tr
  v-for="book in groupedBooks"
  :key="book.itemName + book.grade"
  class="clickable-row"
  @click="openBookDetails(book)"
>
  <td>{{ book.itemName }}</td>
  <td>{{ book.grade }}</td>
  <td>{{ book.count }}</td>
  <td>₹{{ book.unitPrice }}</td>
  <td>{{ book.startId }} → {{ book.endId }}</td>

  <td class="actions-cell">
    <button
      @click.stop="printBookGroup(book)"
      class="btn-icon print"
    >
      <i class="fas fa-print"></i>
    </button>

    <button
      @click.stop="deleteBookGroup(book)"
      class="btn-icon delete"
    >
      <i class="fas fa-trash"></i>
    </button>
  </td>
</tr>
          <tr v-if="booksAvailable.length === 0"><td colspan="7" class="empty-state">No books available. Add using the form above.</td></tr>
        </tbody></table></div>
        <div class="pagination-controls" v-if="booksPages > 1"><button @click="booksPage--" :disabled="booksPage===1" class="page-btn">Prev</button><span>Page {{ booksPage }} of {{ booksPages }}</span><button @click="booksPage++" :disabled="booksPage===booksPages" class="page-btn">Next</button></div>
      </div>
    </div>

    <!-- ==================== UNIFORMS SECTION ==================== -->
    <div v-if="activeCategory === 'uniforms'">
      <div class="stock-in-form">
        <h3><i class="fas fa-plus-circle"></i> Stock In – Add Uniforms</h3>
        <div class="form-grid">
          <div class="form-group"><label>Uniform Item *</label>
            <select v-model="uniformsBatch.itemName">
  <option
    v-for="item in uniformItemsList"
    :key="item.id"
    :value="item.item_name"
  >
    {{ item.item_name }}
    ({{ item.gender }} - {{ item.grade_range }})
  </option>
</select>
          </div>
          <div class="form-group"><label>Fabric length (m) *</label><input type="number" step="0.1" v-model.number="uniformsBatch.fabricLength" placeholder="e.g., 2.5" /></div>
          <div class="form-group"><label>Quantity *</label><input type="number" v-model.number="uniformsBatch.quantity" min="1" @wheel.prevent /></div>
          <div class="form-group"><label>Total Price (₹) *</label><input type="number" v-model.number="uniformsBatch.totalPrice" min="0" @wheel.prevent /></div>
          <div class="form-group"><label>Unit Price (auto)</label><input :value="uniformsUnitPrice.toFixed(2)" readonly disabled /></div>
          <div class="form-group"><label>ID Prefix (optional)</label><input v-model="uniformsBatch.idPrefix" placeholder="e.g., UNI-6-M" /><small class="field-hint">IDs: PREFIX_001, ...</small></div>
          <div class="form-group"><label>Remarks</label><textarea v-model="uniformsBatch.remarks" rows="2"></textarea></div>
          <div class="form-group actions"><button @click="saveCopies('uniforms')" class="btn-primary"><i class="fas fa-save"></i> Save & Generate QR Codes</button></div>
        </div>
      </div>

      <div class="table-container">
        <div class="table-header"><h2><i class="fas fa-arrow-down"></i> Uniforms – Available Copies</h2><span class="table-count">{{ uniformsAvailable.length }} copies</span><button @click="printAllQrLabels('uniforms')" class="btn-secondary">Print All QR Labels</button></div>
        <div class="responsive-table"><table class="modern-table"><thead><tr><th>QR</th><th>Copy ID</th><th>Item</th><th>Gender</th><th>Grade Range</th><th>Fabric (m)</th><th>Unit Price</th><th>Added On</th><th>Actions</th></tr></thead><tbody>
          <tr
  v-for="item in groupedUniforms"
  :key="item.startId"
  class="clickable-row"
  @click="openUniformDetails(item)"
>
  <td>{{ item.itemName }}</td>

  <td>{{ item.gender }}</td>

  <td>{{ item.gradeRange }}</td>

  <td>{{ item.count }}</td>

  <td>₹{{ item.unitPrice }}</td>

  <td>
    {{ item.startId }}
    →
    {{ item.endId }}
  </td>

  <td class="actions-cell">
    <button
      @click="printQrLabels(item.copies)"
      class="btn-icon print"
    >
      <i class="fas fa-print"></i>
    </button>

    <button
      @click="deleteUniformGroup(item)"
      class="btn-icon delete"
    >
      <i class="fas fa-trash"></i>
    </button>
  </td>
</tr>
          <tr v-if="uniformsAvailable.length === 0"><td colspan="9" class="empty-state">No uniforms available. Add using the form above.</td></tr>
        </tbody></table></div>
        <div class="pagination-controls" v-if="uniformsPages > 1"><button @click="uniformsPage--" :disabled="uniformsPage===1" class="page-btn">Prev</button><span>Page {{ uniformsPage }} of {{ uniformsPages }}</span><button @click="uniformsPage++" :disabled="uniformsPage===uniformsPages" class="page-btn">Next</button></div>
      </div>
    </div>

    <!-- ==================== ACCESSORIES SECTION ==================== -->
    <div v-if="activeCategory === 'accessories'">
      <div class="stock-in-form">
        <h3><i class="fas fa-plus-circle"></i> Stock In – Add Accessories</h3>
        <div class="form-grid">
          <div class="form-group"><label>Type *</label><select v-model="accessoriesBatch.itemName">
  <option
    v-for="item in accessoryTypes"
    :key="item.id"
    :value="item.item_name"
  >
    {{ item.item_name }}
  </option>
</select></div>
          <div class="form-group"><label>Size</label><select v-model="accessoriesBatch.size"><option>One Size</option><option>Small</option><option>Medium</option><option>Large</option><option>X-Large</option></select></div>
          <div class="form-group"><label>Quantity *</label><input type="number" v-model.number="accessoriesBatch.quantity" min="1" @wheel.prevent /></div>
          <div class="form-group"><label>Total Price (₹) *</label><input type="number" v-model.number="accessoriesBatch.totalPrice" min="0" @wheel.prevent /></div>
          <div class="form-group"><label>Unit Price (auto)</label><input :value="accessoriesUnitPrice.toFixed(2)" readonly disabled /></div>
          <div class="form-group"><label>ID Prefix (optional)</label><input v-model="accessoriesBatch.idPrefix" placeholder="e.g., TIE" /><small class="field-hint">IDs: PREFIX_001, ...</small></div>
          <div class="form-group"><label>Remarks</label><textarea v-model="accessoriesBatch.remarks" rows="2"></textarea></div>
          <div class="form-group actions"><button @click="saveCopies('accessories')" class="btn-primary"><i class="fas fa-save"></i> Save & Generate QR Codes</button></div>
        </div>
      </div>

      <div class="table-container">
        <div class="table-header"><h2><i class="fas fa-arrow-down"></i> Accessories – Available Copies</h2><span class="table-count">{{ accessoriesAvailable.length }} copies</span><button @click="printAllQrLabels('accessories')" class="btn-secondary">Print All QR Labels</button></div>
        <div class="responsive-table"><table class="modern-table"><thead>
<tr>
  <th>Type</th>
  <th>Size</th>
  <th>Copies</th>
  <th>Price</th>
  <th>ID Range</th>
  <th>Actions</th>
</tr>
</thead>

<tbody>

<tr
  v-for="item in groupedAccessories"
  :key="item.startId"
  class="clickable-row"
  @click="openAccessoryDetails(item)"
>
  <td>{{ item.itemName }}</td>

  <td>{{ item.size }}</td>

  <td>{{ item.count }}</td>

  <td>₹{{ item.unitPrice }}</td>

  <td>
    {{ item.startId }}
    →
    {{ item.endId }}
  </td>

  <td class="actions-cell">
    <button
      @click="printQrLabels(item.copies)"
      class="btn-icon print"
    >
      <i class="fas fa-print"></i>
    </button>

    <button
      @click="deleteAccessoryGroup(item)"
      class="btn-icon delete"
    >
      <i class="fas fa-trash"></i>
    </button>
  </td>
</tr>
        </tbody></table></div>
        <div class="pagination-controls" v-if="accessoriesPages > 1"><button @click="accessoriesPage--" :disabled="accessoriesPage===1" class="page-btn">Prev</button><span>Page {{ accessoriesPage }} of {{ accessoriesPages }}</span><button @click="accessoriesPage++" :disabled="accessoriesPage===accessoriesPages" class="page-btn">Next</button></div>
      </div>
    </div>

    <!-- STOCK OUT (issued items from all categories combined) -->
    <div class="table-container" style="margin-top: 24px;">
      <div class="table-header"><h2><i class="fas fa-arrow-up"></i> Stock Out – Issued Items</h2><span class="table-count">{{ allIssued.length }} issued</span></div>
      <div class="responsive-table"><table class="modern-table"><thead><tr><th>Copy ID</th><th>Category</th><th>Item</th><th>Student Name</th><th>Unit Price</th><th>Issued On</th><th>Return Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        <tr v-for="issue in paginatedIssued" :key="issue.id"><td>{{ issue.copyIdDisplay }}</td><td>{{ issue.category }}</td><td>{{ issue.itemName }}</td><td>{{ issue.studentName }}</td><td>₹{{ issue.unitPrice.toLocaleString() }}</td><td>{{ issue.issueDate }} {{ issue.issueTime }}</td><td>{{ issue.returnDate || '—' }}</td><td><span :class="['status-badge', issue.returned ? 'status-ok' : 'status-low']">{{ issue.returned ? 'Returned' : 'Issued' }}</span></td>
        <td class="actions-cell"><button v-if="!issue.returned" @click="returnCopy(issue)" class="btn-icon return"><i class="fas fa-undo-alt"></i></button></td></tr>
        <tr v-if="allIssued.length === 0"><td colspan="9" class="empty-state">No items issued yet. Scan a QR code to issue.</td></tr>
      </tbody></table></div>
      <div class="pagination-controls" v-if="issuedPages > 1"><button @click="issuedPage--" :disabled="issuedPage===1" class="page-btn">Prev</button><span>Page {{ issuedPage }} of {{ issuedPages }}</span><button @click="issuedPage++" :disabled="issuedPage===issuedPages" class="page-btn">Next</button></div>
    </div>

    <!-- QR Full Size Modal (shared) -->
    <div v-if="showFullQrModal" class="modal-overlay" @click.self="closeFullQrModal"><div class="modal-content" style="max-width:400px; text-align:center;"><div class="modal-header"><h2>QR Code</h2><button class="modal-close" @click="closeFullQrModal">&times;</button></div>
      <div class="modal-body"><p><strong>{{ fullQrCopy?.itemName }}</strong> ({{ fullQrCopy?.category }})</p><p><small>Copy ID: {{ fullQrCopy?.copyIdDisplay }}</small></p><div ref="fullQrContainer" style="display:flex;justify-content:center;margin:10px 0;"></div>
      <button @click="printSingleQrFromModal" class="btn-primary"><i class="fas fa-print"></i> Print Label</button><button @click="downloadFullQr" class="btn-secondary">Download PNG</button></div>
      <div class="modal-footer"><button @click="closeFullQrModal" class="btn-secondary">Close</button></div></div></div>
  </div>


  <div
  v-if="showBookModal"
  class="modal-overlay"
  @click.self="showBookModal = false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>{{ selectedBook.itemName }}</h2>
      <button
        class="modal-close"
        @click="showBookModal = false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <p><strong>Book:</strong> {{ selectedBook.itemName }}</p>

      <p><strong>Grade:</strong> {{ selectedBook.grade }}</p>

      <p><strong>Copies:</strong> {{ selectedBook.count }}</p>

      <p><strong>Price:</strong> ₹{{ selectedBook.unitPrice }}</p>

      <p>
        <strong>ID Range:</strong>
        {{ selectedBook.startId }}
        →
        {{ selectedBook.endId }}
      </p>

      <hr>

      <h4>All Book IDs</h4>
<div class="flex" style="display:grid;grid-template-columns: repeat(5,1fr);">
  <div
  v-for="copy in selectedBook.copies"
  :key="copy.id"
  class="book-copy-row"
>
  <div class="qr-thumb">
    <canvas
      :id="`bookQr-${copy.id}`"
      width="80"
      height="80"
    ></canvas>
  </div>

  <span>{{ copy.copyIdDisplay }}</span>
</div>
</div>


    </div>

  </div>
</div>

<div
  v-if="showItemTypeModal"
  class="modal-overlay"
  @click.self="showItemTypeModal = false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>
        <i class="bi bi-gear-fill"></i>
        Manage Uniforms & Accessories
      </h2>

      <button
        class="modal-close"
        @click="showItemTypeModal = false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <!-- Uniform Types -->
      <div class="manage-card">

        <div class="manage-header">
          <h3><i class="bi bi-person" style="font-weight: 800;"></i> Uniform Types</h3>

          <button
            class="btn-manage"
            @click="addUniformType"
          >
            + Add Uniform
          </button>
        </div>

        <div
          v-for="item in uniformItemsList"
          :key="item.id"
          class="manage-row"
        >
          <div>
            <span>{{ item.item_name }} </span><br>

            <small>
               {{ item.gender }}
              -
              {{ item.grade_range }}
            </small>
          </div>

          <div>
            <button
              class="btn-icon"
              @click="editUniform(item)"
            >
              <i class="bi bi-pencil-square"></i>
            </button>

            <button
              class="btn-icon delete"
              @click="deleteUniform(item.id)"
            >
              <i class="bi bi-trash-fill"></i>
            </button>
          </div>
        </div>

      </div>

      <!-- Accessories -->
      <div class="manage-card">

        <div class="manage-header">
          <h3> <i class="bi bi-gear"></i> Accessory Types</h3>

          <button
            class="btn-manage"
            @click="addAccessoryType"
          >
            + Add Accessory
          </button>
        </div>

        <div
          v-for="item in accessoryTypes"
          :key="item.id"
          class="manage-row"
        >
          <span>{{ item.item_name }}</span>

          <div>
            <button
              class="btn-icon"
              @click="editAccessory(item)"
            >
              <i class="bi bi-pencil-square"></i>
            </button>

            <button
              class="btn-icon delete"
              @click="deleteAccessory(item.id)"
            >
              <i class="bi bi-trash-fill"></i>
            </button>
          </div>
        </div>

      </div>

    </div>

  </div>
</div>




<div
  v-if="showTypeFormModal"
  class="modal-overlay"
  @click.self="showTypeFormModal = false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>
        {{ formMode === 'add' ? 'Add' : 'Edit' }}
        {{ formCategory === 'uniform'
          ? 'Uniform'
          : 'Accessory'
        }}
      </h2>

      <button
        class="modal-close"
        @click="showTypeFormModal = false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <div class="form-group">
        <label>Name</label>

        <input
          v-model="typeForm.item_name"
          placeholder="Enter name"
        >
      </div>

      <template v-if="formCategory === 'uniform'">

        <div class="form-group">
          <label>Gender</label>

          <select v-model="typeForm.gender">
            <option>Male</option>
            <option>Female</option>
          </select>
        </div>

        <div class="form-group">
          <label>Grade Range</label>

          <input
            v-model="typeForm.grade_range"
            placeholder="Grade 1-5"
          >
        </div>

      </template>

      <button
        class="btn-primary"
        @click="saveItemType" style="margin:2% 0"
      >
        Save
      </button>

    </div>

  </div>
</div>



<div
  v-if="showDetailsModal"
  class="modal-overlay"
  @click.self="showDetailsModal = false"
>
  <div class="modal-content">

    <div class="modal-header">
      <h2>{{ selectedItem.itemName }}</h2>

      <button
        class="modal-close"
        @click="showDetailsModal = false"
      >
        ×
      </button>
    </div>

    <div class="modal-body">

      <p><strong>Name:</strong> {{ selectedItem.itemName }}</p>

      <p v-if="detailsType==='uniform'">
        <strong>Gender:</strong>
        {{ selectedItem.gender }}
      </p>

      <p v-if="detailsType==='uniform'">
        <strong>Grade Range:</strong>
        {{ selectedItem.gradeRange }}
      </p>

      <p v-if="detailsType==='accessory'">
        <strong>Size:</strong>
        {{ selectedItem.size }}
      </p>

      <p><strong>Copies:</strong> {{ selectedItem.count }}</p>

      <p>
        <strong>ID Range:</strong>
        {{ selectedItem.startId }}
        →
        {{ selectedItem.endId }}
      </p>

      <hr>

      <h4>All IDs</h4>

      <div
  style="
    display:grid;
    grid-template-columns:repeat(5,1fr);
    gap:12px;
  "
>
  <div
    v-for="copy in selectedItem.copies"
    :key="copy.id"
    class="book-copy-row"
  >
    <div class="qr-thumb">
      <canvas
        :id="`detailQr-${copy.id}`"
        width="80"
        height="80"
      ></canvas>
    </div>

    <div>
      {{ copy.copyIdDisplay }}
    </div>
  </div>
</div>

    </div>

  </div>
</div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import axios from 'axios'
import BASE_API from '@/config/api'
const API = `${BASE_API}/inventory`

// -------------------- QR LIBRARY --------------------
let QRCodeLib = null
const qrReady = ref(false)
async function loadQrLibrary() {
  if (window.QRCode) { QRCodeLib = window.QRCode; qrReady.value = true; return }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js'
    script.onload = () => { QRCodeLib = window.QRCode; qrReady.value = true; resolve() }
    script.onerror = reject
    document.head.appendChild(script)
  })
}
async function generateQrDataUrl(text, size = 200) {
  if (!qrReady.value) await loadQrLibrary()
  const tempDiv = document.createElement('div')
  new QRCodeLib(tempDiv, { text, width: size, height: size, colorDark: "#000000", colorLight: "#ffffff" })
  await new Promise(resolve => setTimeout(resolve, 30))
  const img = tempDiv.querySelector('img')
  if (img && img.src) return img.src
  // fallback
  const canvas = document.createElement('canvas')
  canvas.width = size; canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size)
  ctx.fillStyle = '#000'; ctx.font = `${Math.floor(size/8)}px monospace`
  ctx.fillText(text.substring(0,6), size/4, size/2)
  return canvas.toDataURL()
}

// -------------------- Helper: generate sequential IDs --------------------
function generateCopyIds(prefix, quantity, existingIds = []) {
  const ids = []
  const usedNumbers = new Set()
  for (const id of existingIds) {
    if (id.startsWith(prefix + '_')) {
      const num = parseInt(id.split('_').pop(), 10)
      if (!isNaN(num)) usedNumbers.add(num)
    }
  }
  let nextNum = 1
  for (let i = 0; i < quantity; i++) {
    while (usedNumbers.has(nextNum)) nextNum++
    const padded = nextNum.toString().padStart(3, '0')
    ids.push(`${prefix}_${padded}`)
    usedNumbers.add(nextNum)
    nextNum++
  }
  return ids
}
const showItemTypeModal = ref(false)
// -------------------- Academic Year & Grades --------------------

const gradesList = ref([])

const activeAcademicYearId = ref(null)

const activeAcademicYearName = ref('')
async function loadActiveAcademicYear() {

  try {

    const response = await axios.get(
      `${BASE_API}/academic_years/list.php`
    )

    const years = response.data?.data || []

    const activeYear = years.find(
      year => Number(year.is_active) === 1
    )

    if (!activeYear) {

      console.error(
        'No active academic year found'
      )

      activeAcademicYearId.value = null
      activeAcademicYearName.value = ''

      return

    }

    activeAcademicYearId.value =
      activeYear.id

    activeAcademicYearName.value =
      activeYear.academic_year || ''

    console.log(
      'Active Academic Year:',
      activeAcademicYearName.value
    )

  } catch (error) {

    console.error(
      'Failed to load active academic year:',
      error
    )

    activeAcademicYearId.value = null
    activeAcademicYearName.value = ''

  }

}
async function loadGrades() {

  try {

    if (!activeAcademicYearId.value) {

      gradesList.value = []

      return

    }

    const response = await axios.get(
      `${BASE_API}/grades/list.php`
    )

    const grades =
      response.data?.data ||
      response.data ||
      []

    gradesList.value = grades

      // Only grades belonging to active academic year
      .filter(grade =>
        String(grade.academic_year_id) ===
        String(activeAcademicYearId.value)
      )

      .map(grade => ({

        id: grade.id,

        name:
          grade.grade_name ||
          `Grade ${grade.grade_value}`,

        value:
          Number(grade.grade_value),

        academicYearId:
          grade.academic_year_id

      }))

    console.log(
      'Active Academic Year:',
      activeAcademicYearName.value
    )

    console.log(
      'Grades for active academic year:',
      gradesList.value
    )

    // Select first available grade
    if (gradesList.value.length > 0) {

      booksBatch.value.grade =
        gradesList.value[0].name

    }

  } catch (error) {

    console.error(
      'Failed to load grades:',
      error
    )

    gradesList.value = []

  }

}
// -------------------- Data stores per category --------------------
const books = ref([])          // { id, copyIdDisplay, qrText, itemName, gradeOrType, unitPrice, dateAdded, timeAdded, issued, remarks }
const uniforms = ref([])       // { id, copyIdDisplay, qrText, itemName, gender, gradeRange, fabricLength, unitPrice, dateAdded, timeAdded, issued, remarks }
const accessories = ref([])    // { id, copyIdDisplay, qrText, itemName, size, unitPrice, dateAdded, timeAdded, issued, remarks }
const allTransactions = ref([]) // issued items from all categories

const showTypeFormModal = ref(false)

const formMode = ref('add')
const formCategory = ref('uniform')

const typeForm = ref({
  id: null,
  item_name: '',
  gender: 'Male',
  grade_range: ''
})

function addUniformType() {
  formMode.value = 'add'
  formCategory.value = 'uniform'

  typeForm.value = {
    id: null,
    item_name: '',
    gender: 'Male',
    grade_range: ''
  }

  showTypeFormModal.value = true
}

function addAccessoryType() {
  formMode.value = 'add'
  formCategory.value = 'accessory'

  typeForm.value = {
    id: null,
    item_name: '',
    gender: '',
    grade_range: ''
  }

  showTypeFormModal.value = true
}

function editUniform(item) {
  formMode.value = 'edit'
  formCategory.value = 'uniform'

  typeForm.value = {
    ...item
  }

  showTypeFormModal.value = true
}

function editAccessory(item) {
  formMode.value = 'edit'
  formCategory.value = 'accessory'

  typeForm.value = {
    ...item
  }

  showTypeFormModal.value = true
}

async function deleteUniform(id) {
  if (!confirm('Delete this uniform type?'))
    return

  try {
    const res = await axios.post(
      `${API}/item-types/delete.php`,
      { id }
    )

    if (res.data?.success) {
      await loadUniformTypes()
    } else {
      alert(res.data?.message || 'Delete failed')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Delete failed')
  }
}

async function deleteAccessory(id) {
  if (!confirm('Delete this accessory type?'))
    return

  try {
    const res = await axios.post(
      `${API}/item-types/delete.php`,
      { id }
    )

    if (res.data?.success) {
      await loadAccessoryTypes()
    } else {
      alert(res.data?.message || 'Delete failed')
    }
  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Delete failed')
  }
}

async function saveItemType() {
  if (!String(typeForm.value.item_name || '').trim()) {
    alert('Item name is required')
    return
  }

  try {

    const res = await axios.post(
      `${API}/item-types/save.php`,
      {
        id: typeForm.value.id,
        category: formCategory.value,
        item_name: String(typeForm.value.item_name).trim(),
        gender: typeForm.value.gender,
        grade_range: typeForm.value.grade_range
      }
    )

    if (res.data?.success) {
      showTypeFormModal.value = false

      await loadUniformTypes()
      await loadAccessoryTypes()
    } else {
      alert(res.data?.message || 'Save failed')
    }

  } catch (err) {
    console.error(err)
    alert(err.response?.data?.message || 'Save failed')
  }
}
async function loadData() {
  try {

    const res = await axios.get(`${API}/list.php`)

    const items = (res.data || []).map(item => ({
      id: item.id,

      category: item.category,

      copyIdDisplay: item.copy_id,
      qrText: item.copy_id,

      itemName: item.item_name,

      gradeOrType: item.grade_or_type,

      gender: item.gender,
      gradeRange: item.grade_range,
      fabricLength: item.fabric_length,

      size: item.size,

      unitPrice: Number(item.unit_price),

      remarks: item.remarks,

      issued: Number(item.is_issued) === 1,

      dateAdded: item.created_at?.split(' ')[0] || '',
      timeAdded: item.created_at?.split(' ')[1] || ''
    }))

    // BOOKS
    books.value = items.filter(
      item => item.category === 'books'
    )

    // UNIFORMS
    uniforms.value = items.filter(
      item => item.category === 'uniforms'
    )

    // ACCESSORIES
    accessories.value = items.filter(
      item => item.category === 'accessories'
    )

    console.log('Books:', books.value)
    console.log('Uniforms:', uniforms.value)
    console.log('Accessories:', accessories.value)

    await nextTick()

    renderAllThumbs('books')
    renderAllThumbs('uniforms')
    renderAllThumbs('accessories')

  } catch (err) {

    console.error(err)

    alert('Failed to load inventory')
  }
}


// Default demo data

// Uniform predefined items (for dropdown)
const uniformItemsList = ref([])
const accessoryTypes = ref([])
async function loadUniformTypes() {
  const res = await axios.get(
    `${API}/item-types/list.php?category=uniform`
  )

  uniformItemsList.value = res.data

  if (uniformItemsList.value.length > 0) {
    uniformsBatch.value.itemName =
      uniformItemsList.value[0].item_name
  }
}

async function loadAccessoryTypes() {
  const res = await axios.get(
    `${API}/item-types/list.php?category=accessory`
  )

  accessoryTypes.value = res.data
}

// -------------------- Reactive data for the UI --------------------
const activeCategory = ref('books')
const tabs = [
  { key: 'books', label: 'Books', icon: 'fas fa-book' },
  { key: 'uniforms', label: 'Uniforms', icon: 'fas fa-tshirt' },
  { key: 'accessories', label: 'Accessories', icon: 'fas fa-shoe-prints' }
]

// Books batch
const booksBatch = ref({
  itemName: '',
  grade: '',
  quantity: 1,
  totalPrice: 0,
  idPrefix: '',
  remarks: ''
})
const booksUnitPrice = computed(() => booksBatch.value.quantity ? booksBatch.value.totalPrice / booksBatch.value.quantity : 0)
const booksAvailable = computed(() => books.value.filter(c => !c.issued))
const booksPage = ref(1); const booksPerPage = 10
const booksPages = computed(() => Math.ceil(booksAvailable.value.length / booksPerPage))
const paginatedBooks = computed(() => booksAvailable.value.slice((booksPage.value-1)*booksPerPage, booksPage.value*booksPerPage))
const selectedBook = ref(null)
const showBookModal = ref(false)

async function openBookDetails(book) {
  selectedBook.value = book
  showBookModal.value = true

  await nextTick()

  for (const copy of book.copies) {
    await renderThumb(
      `bookQr-${copy.id}`,
      copy.qrText
    )
  }
}

const selectedItem = ref(null)
const showDetailsModal = ref(false)
const detailsType = ref('')

async function openUniformDetails(item) {
  selectedItem.value = item
  detailsType.value = 'uniform'
  showDetailsModal.value = true

  await nextTick()

  for (const copy of item.copies) {
    await renderThumb(
      `detailQr-${copy.id}`,
      copy.qrText
    )
  }
}

async function openAccessoryDetails(item) {
  selectedItem.value = item
  detailsType.value = 'accessory'
  showDetailsModal.value = true

  await nextTick()

  for (const copy of item.copies) {
    await renderThumb(
      `detailQr-${copy.id}`,
      copy.qrText
    )
  }
}
const groupedBooks = computed(() => {
  const groups = {}

  booksAvailable.value.forEach(book => {
    const key = `${book.itemName}-${book.gradeOrType}`

    if (!groups[key]) {
      groups[key] = {
        itemName: book.itemName,
        grade: book.gradeOrType,
        unitPrice: book.unitPrice,
        copies: []
      }
    }

    groups[key].copies.push(book)
  })

  return Object.values(groups).map(group => ({
    ...group,
    count: group.copies.length,
    startId: group.copies[0]?.copyIdDisplay,
    endId: group.copies[group.copies.length - 1]?.copyIdDisplay
  }))
})
const groupedUniforms = computed(() => {
  const groups = {}

  uniformsAvailable.value.forEach(item => {
    const key = `${item.itemName}_${item.gender}_${item.gradeRange}`

    if (!groups[key]) {
      groups[key] = {
        itemName: item.itemName,
        gender: item.gender,
        gradeRange: item.gradeRange,
        unitPrice: item.unitPrice,
        copies: []
      }
    }

    groups[key].copies.push(item)
  })

  return Object.values(groups).map(group => ({
    ...group,
    count: group.copies.length,
    startId: group.copies[0]?.copyIdDisplay,
    endId: group.copies[group.copies.length - 1]?.copyIdDisplay
  }))
})

const groupedAccessories = computed(() => {
  const groups = {}

  accessoriesAvailable.value.forEach(item => {
    const key = `${item.itemName}_${item.size}`

    if (!groups[key]) {
      groups[key] = {
        itemName: item.itemName,
        size: item.size,
        unitPrice: item.unitPrice,
        copies: []
      }
    }

    groups[key].copies.push(item)
  })

  return Object.values(groups).map(group => ({
    ...group,
    count: group.copies.length,
    startId: group.copies[0]?.copyIdDisplay,
    endId: group.copies[group.copies.length - 1]?.copyIdDisplay
  }))
})
// Uniforms batch
const uniformsBatch = ref({
  itemName: '',
  fabricLength: 2.5,
  quantity: 1,
  totalPrice: 0,
  idPrefix: '',
  remarks: ''
})
const uniformsUnitPrice = computed(() => uniformsBatch.value.quantity ? uniformsBatch.value.totalPrice / uniformsBatch.value.quantity : 0)
const uniformsAvailable = computed(() => uniforms.value.filter(c => !c.issued))
const uniformsPage = ref(1); const uniformsPerPage = 10
const uniformsPages = computed(() => Math.ceil(uniformsAvailable.value.length / uniformsPerPage))
const paginatedUniforms = computed(() => uniformsAvailable.value.slice((uniformsPage.value-1)*uniformsPerPage, uniformsPage.value*uniformsPerPage))

// Accessories batch
const accessoriesBatch = ref({ itemName: 'Tie', size: 'One Size', quantity: 1, totalPrice: 0, idPrefix: '', remarks: '' })
const accessoriesUnitPrice = computed(() => accessoriesBatch.value.quantity ? accessoriesBatch.value.totalPrice / accessoriesBatch.value.quantity : 0)
const accessoriesAvailable = computed(() => accessories.value.filter(c => !c.issued))
const accessoriesPage = ref(1); const accessoriesPerPage = 10
const accessoriesPages = computed(() => Math.ceil(accessoriesAvailable.value.length / accessoriesPerPage))
const paginatedAccessories = computed(() => accessoriesAvailable.value.slice((accessoriesPage.value-1)*accessoriesPerPage, accessoriesPage.value*accessoriesPerPage))

// Stock Out (all issued items)
const allIssued = computed(() => allTransactions.value.filter(t => !t.returned))
const issuedPage = ref(1); const issuedPerPage = 10
const issuedPages = computed(() => Math.ceil(allIssued.value.length / issuedPerPage))
const paginatedIssued = computed(() => allIssued.value.slice((issuedPage.value-1)*issuedPerPage, issuedPage.value*issuedPerPage))

// Summary stats
const totalCopies = computed(() => books.value.length + uniforms.value.length + accessories.value.length)
const availableCopies = computed(() => booksAvailable.value.length + uniformsAvailable.value.length + accessoriesAvailable.value.length)
const issuedCopies = computed(() => allIssued.value.length)
const totalStockValue = computed(() => [...books.value, ...uniforms.value, ...accessories.value].reduce((s, c) => s + (c.unitPrice || 0), 0))

// Reset pagination when category changes
function resetPagination() { booksPage.value = 1; uniformsPage.value = 1; accessoriesPage.value = 1; issuedPage.value = 1 }

// -------------------- Add copies (generic) --------------------
async function saveCopies(category) {

  // ================= BOOKS =================
  if (category === 'books') {

    if (!booksBatch.value.itemName.trim())
      return alert('Book name required')

    const unitPrice = booksUnitPrice.value
    const grade = booksBatch.value.grade

    let prefix = booksBatch.value.idPrefix.trim()

    if (!prefix)
      prefix = `BK-${grade.replace('Grade ', '')}`

    const existingIds = books.value.map(c => c.copyIdDisplay)

    const newIds = generateCopyIds(
      prefix,
      booksBatch.value.quantity,
      existingIds
    )

    const now = new Date()

    const dateAdded = now.toISOString().slice(0, 10)
    const timeAdded = now.toTimeString().slice(0, 8)

    const newCopies = []

    try {
      for (let i = 0; i < booksBatch.value.quantity; i++) {

        const copy = {
          id: Date.now() + i,
          copyIdDisplay: newIds[i],
          qrText: newIds[i],
          category: 'Books',
          itemName: booksBatch.value.itemName,
          gradeOrType: grade,
          unitPrice,
          dateAdded,
          timeAdded,
          issued: false,
          remarks: booksBatch.value.remarks
        }

        const res = await axios.post(
          `${API}/save.php`,
          {
            category: 'books',
            copy_id: newIds[i],
            item_name: booksBatch.value.itemName,
            grade_or_type: grade,
            unit_price: unitPrice,
            remarks: booksBatch.value.remarks
          }
        )

        if (!res.data?.success) {
          alert(res.data?.message || 'Failed to add books')
          await loadData()
          return
        }

        books.value.push(copy)
        newCopies.push(copy)
      }

      booksBatch.value = {
        itemName: '',
        grade: 'Grade 6',
        quantity: 1,
        totalPrice: 0,
        idPrefix: '',
        remarks: ''
      }

      await loadData()

      alert('Books added successfully')
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.message || 'Failed to add books')
    }

    return
  }

  // ================= UNIFORMS =================
  else if (category === 'uniforms') {

    const selectedItem = uniformItemsList.value.find(
      item => item.item_name === uniformsBatch.value.itemName
    )

    if (!selectedItem)
      return alert('Select a uniform item')

    const unitPrice = uniformsUnitPrice.value

    let prefix = uniformsBatch.value.idPrefix.trim()

    if (!prefix)
      prefix = `UNI-${selectedItem.gender === 'Male' ? 'M' : 'F'}`

    const existingIds = uniforms.value.map(
      c => c.copyIdDisplay
    )

    const newIds = generateCopyIds(
      prefix,
      uniformsBatch.value.quantity,
      existingIds
    )

    const now = new Date()

    const dateAdded = now.toISOString().slice(0, 10)
    const timeAdded = now.toTimeString().slice(0, 8)

    const newCopies = []

    try {
      for (let i = 0; i < uniformsBatch.value.quantity; i++) {

        const copy = {
          id: Date.now() + i,
          copyIdDisplay: newIds[i],
          qrText: newIds[i],
          category: 'Uniforms',
          itemName: selectedItem.item_name,
          gender: selectedItem.gender,
          gradeRange: selectedItem.grade_range,
          fabricLength: uniformsBatch.value.fabricLength,
          unitPrice,
          dateAdded,
          timeAdded,
          issued: false,
          remarks: uniformsBatch.value.remarks
        }

        const res = await axios.post(
          `${API}/save.php`,
          {
            category: 'uniforms',
            copy_id: newIds[i],
            item_name: selectedItem.item_name,
            gender: selectedItem.gender,
            grade_range: selectedItem.grade_range,
            fabric_length: uniformsBatch.value.fabricLength,
            unit_price: unitPrice,
            remarks: uniformsBatch.value.remarks
          }
        )

        if (!res.data?.success) {
          alert(res.data?.message || 'Failed to add uniforms')
          await loadData()
          return
        }

        uniforms.value.push(copy)
        newCopies.push(copy)
      }

      uniformsBatch.value = {
        itemName: '',
        fabricLength: 2.5,
        quantity: 1,
        totalPrice: 0,
        idPrefix: '',
        remarks: ''
      }

      await loadData()

      alert('Uniforms added successfully')
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.message || 'Failed to add uniforms')
    }

    return
  }

  // ================= ACCESSORIES =================
  else if (category === 'accessories') {

    if (!accessoriesBatch.value.itemName)
      return alert('Type required')

    const unitPrice = accessoriesUnitPrice.value

    let prefix = accessoriesBatch.value.idPrefix.trim()

    if (!prefix)
      prefix = accessoriesBatch.value.itemName
        .substring(0, 3)
        .toUpperCase()

    const existingIds = accessories.value.map(
      c => c.copyIdDisplay
    )

    const newIds = generateCopyIds(
      prefix,
      accessoriesBatch.value.quantity,
      existingIds
    )

    const now = new Date()

    const dateAdded = now.toISOString().slice(0, 10)
    const timeAdded = now.toTimeString().slice(0, 8)

    const newCopies = []

    try {
      for (let i = 0; i < accessoriesBatch.value.quantity; i++) {

        const copy = {
          id: Date.now() + i,
          copyIdDisplay: newIds[i],
          qrText: newIds[i],
          category: 'Accessories',
          itemName: accessoriesBatch.value.itemName,
          size: accessoriesBatch.value.size,
          unitPrice,
          dateAdded,
          timeAdded,
          issued: false,
          remarks: accessoriesBatch.value.remarks
        }

        const res = await axios.post(
          `${API}/save.php`,
          {
            category: 'accessories',
            copy_id: newIds[i],
            item_name: accessoriesBatch.value.itemName,
            size: accessoriesBatch.value.size,
            unit_price: unitPrice,
            remarks: accessoriesBatch.value.remarks
          }
        )

        if (!res.data?.success) {
          alert(res.data?.message || 'Failed to add accessories')
          await loadData()
          return
        }

        accessories.value.push(copy)
        newCopies.push(copy)
      }

      accessoriesBatch.value = {
        itemName: '',
        size: 'One Size',
        quantity: 1,
        totalPrice: 0,
        idPrefix: '',
        remarks: ''
      }

      await loadData()

      alert('Accessories added successfully')
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.message || 'Failed to add accessories')
    }

    return
  }
}

// -------------------- QR thumbnails for each category --------------------
async function renderThumb(canvasId, qrText) {
  const canvas = document.getElementById(canvasId)
  if (!canvas) return
  const dataUrl = await generateQrDataUrl(qrText, 80)
  const img = new Image()
  img.onload = () => { const ctx = canvas.getContext('2d'); ctx.clearRect(0,0,80,80); ctx.drawImage(img,0,0,80,80) }
  img.src = dataUrl
}
async function renderAllThumbs(category) {
  if (category === 'books') for (let c of paginatedBooks.value) await renderThumb(`qrBooks-${c.id}`, c.qrText)
  else if (category === 'uniforms') for (let c of paginatedUniforms.value) await renderThumb(`qrUniforms-${c.id}`, c.qrText)
  else if (category === 'accessories') for (let c of paginatedAccessories.value) await renderThumb(`qrAccessories-${c.id}`, c.qrText)
}
watch([paginatedBooks, paginatedUniforms, paginatedAccessories], () => {
  nextTick(() => { renderAllThumbs('books'); renderAllThumbs('uniforms'); renderAllThumbs('accessories') })
})

// -------------------- Printing --------------------
async function printBookGroup(book) {
  console.log('Printing group:', book)

  if (!book?.copies?.length) {
    alert('No copies found')
    return
  }

  await printQrLabels(book.copies)
}

async function printQrLabels(copies) {

  const win = window.open('', '_blank')

  if (!win) {
    alert('Please allow pop-ups')
    return
  }

  let html = `
    <html>
    <head>
      <title>QR Labels</title>
      <style>
        body{
          font-family:sans-serif;
          margin:20px;
        }

        .qr-grid{
          display:flex;
          flex-wrap:wrap;
          gap:20px;
        }

        .qr-item{
          text-align:center;
          border:1px solid #ccc;
          padding:10px;
          width:180px;
        }

        .qr-item img{
          width:120px;
          height:120px;
        }

        .copy-id{
          font-weight:bold;
          margin-top:8px;
        }
      </style>
    </head>
    <body>
      <div class="qr-grid">
  `

  for (const copy of copies) {

    const dataUrl = await generateQrDataUrl(
      copy.qrText,
      200
    )

    let details = ''

    if (
      copy.category?.toLowerCase() === 'books'
    ) {
      details = copy.gradeOrType || ''
    }
    else if (
      copy.category?.toLowerCase() === 'uniforms'
    ) {
      details =
        `${copy.gender || ''},
         ${copy.gradeRange || ''},
         ${copy.fabricLength || ''}m`
    }
    else if (
      copy.category?.toLowerCase() === 'accessories'
    ) {
      details = copy.size || ''
    }

    html += `
      <div class="qr-item">
        <img src="${dataUrl}" />

        <div class="copy-id">
          ${copy.copyIdDisplay}
        </div>

        <div>
          ${copy.itemName}
        </div>

        <div>
          ${details}
        </div>
      </div>
    `
  }

  html += `
      </div>

      <script>
        window.onload = function () {
          window.print();
        }
      <\script>

    </body>
    </html>
  `

  win.document.open()
  win.document.write(html)
  win.document.close()
}
async function printSingleQrLabel(copy) {
  const dataUrl = await generateQrDataUrl(copy.qrText, 200)
  const win = window.open('', '_blank')
  if (!win) { alert('Allow pop-ups'); return }
  win.document.write(`<html><body style="text-align:center"><img src="${dataUrl}" style="width:200px"/><div>${copy.copyIdDisplay}</div><div>${copy.itemName}</div><div>₹${copy.unitPrice}</div><script>window.print();<\/script></body></html>`)
  win.document.close()
}
async function printAllQrLabels(category) {
  let copies = []
  if (category === 'books') copies = booksAvailable.value
  else if (category === 'uniforms') copies = uniformsAvailable.value
  else copies = accessoriesAvailable.value
  if (copies.length === 0) { alert('No copies to print'); return }
  await printQrLabels(copies)
}
// For modal printing
const fullQrCopy = ref(null)
const showFullQrModal = ref(false)
const fullQrContainer = ref(null)

function closeFullQrModal() { showFullQrModal.value = false; fullQrCopy.value = null }
function downloadFullQr() {
  const img = fullQrContainer.value?.querySelector('img')
  if (img) { const a = document.createElement('a'); a.download = `QR_${fullQrCopy.value.copyIdDisplay}.png`; a.href = img.src; a.click() }
  else alert('QR not ready')
}
async function printSingleQrFromModal() { if (fullQrCopy.value) await printSingleQrLabel(fullQrCopy.value) }

// -------------------- Issue & Return --------------------
const scanQrText = ref('')
function processScan() {
  if (!scanQrText.value.trim()) return
  const qr = scanQrText.value.trim()
  let copy = books.value.find(c => c.qrText === qr && !c.issued)
  if (!copy) copy = uniforms.value.find(c => c.qrText === qr && !c.issued)
  if (!copy) copy = accessories.value.find(c => c.qrText === qr && !c.issued)
  if (!copy) { alert('No available copy found'); scanQrText.value = ''; return }
  const studentName = prompt('Enter student name:')
  if (!studentName) return
  issueCopy(copy, studentName)
  scanQrText.value = ''
}
function issueCopy(copy, studentName) {
  const now = new Date()
  copy.issued = true
  allTransactions.value.push({
    id: Date.now(),
    copyId: copy.id,
    copyIdDisplay: copy.copyIdDisplay,
    category: copy.category,
    itemName: copy.itemName,
    studentName,
    unitPrice: copy.unitPrice,
    issueDate: now.toISOString().slice(0,10),
    issueTime: now.toTimeString().slice(0,8),
    returned: false,
    returnDate: null
  })
  alert(`Issued ${copy.copyIdDisplay} to ${studentName}`)
  nextTick(() => { renderAllThumbs('books'); renderAllThumbs('uniforms'); renderAllThumbs('accessories') })
}
function manualIssue(copy) { const name = prompt('Student name:'); if (name) issueCopy(copy, name) }
function returnCopy(tx) {
  if (!confirm(`Return ${tx.copyIdDisplay} from ${tx.studentName}?`)) return
  let copy = books.value.find(c => c.id === tx.copyId)
  if (!copy) copy = uniforms.value.find(c => c.id === tx.copyId)
  if (!copy) copy = accessories.value.find(c => c.id === tx.copyId)
  if (copy) copy.issued = false
  const idx = allTransactions.value.findIndex(t => t.id === tx.id)
  if (idx !== -1) { allTransactions.value[idx].returned = true; allTransactions.value[idx].returnDate = new Date().toISOString().slice(0,10) }
  alert('Copy returned')
  nextTick(() => { renderAllThumbs('books'); renderAllThumbs('uniforms'); renderAllThumbs('accessories') })
}
async function deleteBookGroup(book) {

  if (!book?.copies?.length) {
    alert('No copies found')
    return
  }

  if (
    !confirm(
      `Delete ${book.count} copies of ${book.itemName}?`
    )
  ) {
    return
  }

  try {

    // -----------------------------------------
    // Delete every copy from database
    // -----------------------------------------

    for (const copy of book.copies) {

      const response = await axios.post(
        `${API}/delete.php`,
        {
          id: copy.id
        }
      )

      if (!response.data?.success) {

        throw new Error(
          response.data?.message ||
          `Failed to delete ${copy.copyIdDisplay}`
        )

      }

    }


    // -----------------------------------------
    // Reload inventory from database
    // -----------------------------------------

    await loadData()


    // -----------------------------------------
    // Close modal
    // -----------------------------------------

    showBookModal.value = false


    alert(
      `${book.count} copies deleted successfully`
    )

  } catch (error) {

    console.error(
      'Delete book group error:',
      error
    )

    alert(
      error.response?.data?.message ||
      error.message ||
      'Failed to delete books'
    )

  }

}

// -------------------- Init --------------------
onMounted(async () => {

  // -----------------------------------------
  // LOAD ACTIVE ACADEMIC YEAR
  // -----------------------------------------

  await loadActiveAcademicYear()

  // -----------------------------------------
  // LOAD ONLY ACTIVE YEAR GRADES
  // -----------------------------------------

  await loadGrades()

  // -----------------------------------------
  // LOAD INVENTORY DATA
  // -----------------------------------------

  await loadUniformTypes()

  await loadAccessoryTypes()

  await loadData()

  // -----------------------------------------
  // LOAD QR LIBRARY
  // -----------------------------------------

  await loadQrLibrary()

  await nextTick()

  renderAllThumbs('books')
  renderAllThumbs('uniforms')
  renderAllThumbs('accessories')

})
</script>
<style scoped src="@/assets/common-styles.css"></style>
<style scoped src="@/assets/common-head.css"></style>
<style scoped>
/* ========== STYLES (same as previous – responsive) ========== */
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css');
* { margin:0; padding:0; box-sizing:border-box; }
.admin-container { font-family: 'Inter', system-ui, sans-serif; background: linear-gradient(135deg, #f5f7fc 0%, #eef2f9 100%); min-height: 100vh; padding: 20px 28px; width: 100%; }

.btn-secondary { background: #eef2ff; border: 1px solid #cbd5e1; color: #1e293b; }
.btn-secondary:hover { background: #e2e8f0; }
.cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 22px; margin-bottom: 40px; }
.stat-card { background: white; border-radius: 28px; padding: 12px 18px; display: flex; align-items: center; gap: 16px; box-shadow: 0 8px 20px rgba(0,0,0,.05); border: 1px solid rgba(203,213,225,.4); }
.stat-icon { font-size:1.2rem; background:#eef2ff; width:50px; height:50px; display:flex; align-items:center; justify-content:center; border-radius:30px; color:#3b82f6; }
.stat-info h3 { font-size:.8rem; font-weight:600; color:#475569; }
.stat-number { font-size:1.2rem; font-weight:600; color:#0f172a; }
.tabs-container { display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
.tab-btn { background: none; border: none; padding: 8px 16px; font-size: 0.85rem; font-weight: 500; color: #64748b; cursor: pointer; border-radius: 30px; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; }
.tab-btn:hover { background: #eef2ff; color: #1e293b; }
.tab-btn.active { background: #3b82f6; color: white; }
.stock-in-form { background: white; border-radius: 28px; padding: 20px; margin-bottom: 28px; box-shadow: 0 8px 20px rgba(0,0,0,.05); }
.stock-in-form h3 { font-size: 1rem; margin-bottom: 16px; color: #1e293b; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; align-items: end; }
.form-group label { display: block; font-weight: 600; font-size: .7rem; margin-bottom: 6px; }
.form-group input, .form-group select, .form-group textarea { width: 100%; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 14px; font-size: 0.75rem; }
.form-group.actions { display: flex; align-items: flex-end; }
.field-hint { font-size: 0.65rem; color: #6c757d; display: block; margin-top: 4px; }
.scan-section { background: white; border-radius: 28px; padding: 16px 20px; margin-bottom: 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.scan-header { font-weight: 600; font-size: 0.85rem; color: #1e293b; }
.scan-input-group { display: flex; gap: 12px; flex: 1; min-width: 250px; }
.scan-input { flex: 1; padding: 8px 16px; border: 1px solid #cbd5e1; border-radius: 40px; font-size: 0.75rem; }
.table-container { background: white; border-radius: 28px; padding: 20px 0; margin-top: 28px; overflow-x: auto; box-shadow: 0 12px 30px rgba(0,0,0,.05); }
.table-header { display: flex; justify-content: space-between; padding: 0 24px 18px 24px; border-bottom: 1px solid #eef2ff; flex-wrap: wrap; align-items: center; gap: 10px; }
.table-header h2 { font-size:1.1rem; font-weight:600; }
.table-count { background:#eef2ff; padding:5px 12px; border-radius:40px; font-size:.85rem; font-weight:500; }
.modern-table { width:100%; border-collapse:collapse; font-size:.75rem; }
.modern-table th, .modern-table td { padding:14px 12px; text-align:left; border-bottom:1px solid #f1f5f9; white-space:nowrap; }
.modern-table th { background:#f9fafb; font-weight:600; font-size:0.7rem; }
.actions-cell { display:flex; gap:8px; white-space:nowrap; }
.btn-icon { background:none; border:none; font-size:0.9rem; cursor:pointer; padding:6px; border-radius:30px; width:32px; height:32px; display:inline-flex; align-items:center; justify-content:center; }
.btn-icon.print { color:#f97316; }
.btn-icon.delete { color:#ef4444; }
.btn-icon.issue { color:#10b981; }
.btn-icon.return { color:#8b5cf6; }
.btn-icon:hover { background:#eef2ff; transform:scale(1.05); }
.qr-thumb { cursor: pointer; display: inline-block; border: 1px solid #e2e8f0; border-radius: 8px; padding: 2px; background: white; }
.status-badge { padding:4px 10px; border-radius:30px; font-size:0.7rem; font-weight:600; }
.status-ok { background:#dcfce7; color:#15803d; }
.status-low { background:#fef3c7; color:#b45309; }
.empty-state { text-align:center; padding:32px; color:#64748b; }
.pagination-controls { display:flex; justify-content:center; align-items:center; gap:16px; margin-top:20px; padding:12px; }
.page-btn { background:#eef2ff; border:1px solid #cbd5e1; padding:6px 14px; border-radius:30px; cursor:pointer; font-size:0.7rem; }
.page-btn:disabled { opacity:0.5; cursor:not-allowed; }
.modal-overlay { position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:1000; }
.modal-content { background:white; border-radius:28px; width:90%; max-width:550px; max-height:85vh; overflow-y:auto; }
.modal-header { display:flex; justify-content:space-between; padding:18px 20px; border-bottom:1px solid #e2e8f0; }
.modal-close { font-size:24px; background:none; border:none; cursor:pointer; }
.modal-body { padding:20px; }
.modal-footer { padding:16px 20px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:12px; }
@media (max-width:768px) { .admin-container { padding:16px; } .cards-grid { grid-template-columns:repeat(2,1fr); } .form-grid { grid-template-columns:1fr; } }
.book-copy-row{
  width: 80%;
  margin:10% 1%
}
.manage-row{
  display: flex;
  justify-content: space-between;
  padding: 1% 10%;
  /* border-bottom:2px solid #848587ab; */
  margin: 0.5%;
  border-radius: 10px;

}
.manage-header{
  display: flex;
  justify-content: space-between;

}
.modal-content,
.modal-content * {
  font-family: 'Inter', system-ui, sans-serif;
}
.btn-manage{
  padding: 1% 2%;
  border-radius: 10px;
}
.manage-card{
  padding: 2% 0;
}
</style>
