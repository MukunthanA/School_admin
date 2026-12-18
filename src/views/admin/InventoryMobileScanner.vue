<template>
  <div class="mobile-scanner-page">

    <!-- Header -->
    <header class="scanner-header">

      <button
        type="button"
        class="back-button"
        @click="goBack"
      >
        <i class="fas fa-arrow-left"></i>
      </button>

      <div class="header-title">

        <div class="header-icon">
          <i class="fas fa-qrcode"></i>
        </div>

        <div>
          <h1>Inventory Scanner</h1>
          <p>Scan product QR code</p>
        </div>

      </div>

    </header>
    <!-- Scanner -->
    <div class="scanner-container">

      <div class="scanner-title">

        <div>

          <h2>
            Scan Product
          </h2>

          <p>
            Point your camera at the inventory QR code
          </p>

        </div>

        <span class="ready-badge">
          <span></span>
          Ready
        </span>

      </div>


      <!-- Camera -->
      <div
        id="qr-reader"
        class="qr-reader"
      ></div>


      <!-- Camera start -->
      <button
        v-if="!cameraStarted"
        type="button"
        class="start-camera-button"
        @click="startScanner"
      >

        <i class="fas fa-camera"></i>

        Start Camera

      </button>


      <!-- Stop -->
      <button
        v-if="cameraStarted"
        type="button"
        class="stop-camera-button"
        @click="stopScanner"
      >

        <i class="fas fa-stop"></i>

        Stop Scanner

      </button>


      <!-- Message -->
      <div
        v-if="message"
        class="scanner-message"
        :class="messageType"
      >

        <i
          :class="
            messageType === 'success'
              ? 'fas fa-check-circle'
              : 'fas fa-exclamation-circle'
          "
        ></i>

        <span>
          {{ message }}
        </span>

      </div>

    </div>


    <!-- Last Scanned Product -->
    <div
      v-if="lastProduct"
      class="product-card"
    >

      <div class="success-icon">
        <i class="fas fa-check"></i>
      </div>

      <div class="product-content">

        <span class="product-label">
          LAST SCANNED
        </span>

        <h3>
          {{ lastProduct.item_name }}
        </h3>

        <div class="product-info">

          <span>
            <i class="fas fa-qrcode"></i>
            {{ lastProduct.copy_id }}
          </span>

          <span>
            <i class="fas fa-tag"></i>
            {{ lastProduct.category }}
          </span>

        </div>

        <strong class="product-price">
          ₹{{ formatPrice(lastProduct.unit_price) }}
        </strong>

      </div>

    </div>


    <!-- Scanned Count -->
    <div class="scan-count-card">

      <div class="count-icon">
        <i class="fas fa-shopping-basket"></i>
      </div>

      <div>

        <span>
          Products Scanned
        </span>

        <strong>
          {{ scannedProducts.length }}
        </strong>

      </div>

    </div>


    <!-- Scanned Product List -->
    <div
      v-if="scannedProducts.length"
      class="scanned-list"
    >

      <div class="list-header">

        <h3>
          Scanned Products
        </h3>

        <span>
          {{ scannedProducts.length }}
        </span>

      </div>


      <div
        v-for="product in scannedProducts"
        :key="product.copy_id"
        class="scanned-product"
      >

        <div class="product-small-icon">

          <i class="fas fa-box"></i>

        </div>

        <div class="small-product-details">

          <strong>
            {{ product.item_name }}
          </strong>

          <span>
            {{ product.copy_id }}
          </span>

        </div>

        <strong class="small-price">

          ₹{{ formatPrice(product.unit_price) }}

        </strong>

      </div>

    </div>


    <!-- Done -->
    <button
      type="button"
      class="done-button"
      @click="finishScanning"
    >

      <i class="fas fa-check"></i>

      Done Scanning

    </button>

  </div>
</template>


<script setup>

import {
  ref,
  onMounted,
  onBeforeUnmount
} from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { Html5Qrcode } from 'html5-qrcode'

import BASE_API from '@/config/api'


/* ============================================================
   ROUTER
============================================================ */

const route = useRoute()
const router = useRouter()




/* ============================================================
   SCANNER
============================================================ */

const scanner = ref(null)

const cameraStarted = ref(false)

const scanning = ref(false)


/* ============================================================
   MESSAGES
============================================================ */

const message = ref('')

const messageType = ref('success')


/* ============================================================
   PRODUCTS
============================================================ */

const scannedProducts = ref([])

const lastProduct = ref(null)


/* ============================================================
   START CAMERA
============================================================ */

async function startScanner() {

  if (cameraStarted.value) {
    return
  }

  try {

    message.value = ''

    scanner.value =
      new Html5Qrcode('qr-reader')


    await scanner.value.start(

      {
        facingMode: 'environment'
      },

      {
        fps: 10,

        qrbox: function (
          viewfinderWidth,
          viewfinderHeight
        ) {

          const size =
            Math.min(
              viewfinderWidth,
              viewfinderHeight
            ) * 0.70

          return {
            width: size,
            height: size
          }

        },

        aspectRatio: 1

      },

      async decodedText => {

        await handleQrCode(
          decodedText
        )

      },

      errorMessage => {

        /*
         * html5-qrcode continuously reports
         * "QR code not found" while scanning.
         *
         * We don't show those messages to the user.
         */

      }

    )

    cameraStarted.value = true

    scanning.value = true

    showMessage(
      'Camera ready. Scan a product QR code.',
      'success'
    )

  } catch (error) {

    console.error(
      'Camera start error:',
      error
    )

    cameraStarted.value = false

    scanning.value = false

    showMessage(
      getCameraErrorMessage(error),
      'error'
    )

  }

}


/* ============================================================
   QR CODE
============================================================ */

let processingScan = false

async function handleQrCode(decodedText) {

  if (processingScan) {
    return
  }

  processingScan = true

  try {

    const copyId =
      String(decodedText || '')
        .trim()


    if (!copyId) {
      return
    }


    console.log(
      'QR scanned:',
      copyId
    )


    /* --------------------------------------------------------
       Check duplicate locally
    -------------------------------------------------------- */

    const alreadyScanned =
      scannedProducts.value.some(
        product =>
          String(product.copy_id)
            .trim() === copyId
      )


    if (alreadyScanned) {

      showMessage(
        'This product is already scanned.',
        'error'
      )

      return
    }


    /* --------------------------------------------------------
       Call API
    -------------------------------------------------------- */

    const response = await fetch(

      `${BASE_API}/inventory/billing/scan.php`,

      {

        method: 'POST',

        headers: {
          'Content-Type':
            'application/json'
        },

        body: JSON.stringify({

          copy_id: copyId

        })

      }

    )


    if (!response.ok) {

      throw new Error(
        `HTTP ${response.status}`
      )

    }


    const data =
      await response.json()


    console.log(
      'Scan API response:',
      data
    )


    /* --------------------------------------------------------
       API ERROR
    -------------------------------------------------------- */

    if (!data.success) {

      showMessage(
        data.message ||
        'Product not found.',
        'error'
      )

      return
    }


    /* --------------------------------------------------------
       PRODUCT
    -------------------------------------------------------- */

    const product =
      data.product


    /* --------------------------------------------------------
       Add product
    -------------------------------------------------------- */

    scannedProducts.value.push(
      product
    )


    lastProduct.value =
      product


    showMessage(

      `${product.item_name} added`,

      'success'

    )


    /*
     * Small delay before allowing another scan.
     *
     * This prevents the same QR code from being
     * detected several times by the camera.
     */

    await new Promise(
      resolve =>
        setTimeout(
          resolve,
          1200
        )
    )


  } catch (error) {

    console.error(
      'QR scan error:',
      error
    )

    showMessage(
      'Unable to scan this product.',
      'error'
    )

  } finally {

    processingScan = false

  }

}


/* ============================================================
   STOP CAMERA
============================================================ */

async function stopScanner() {

  if (!scanner.value) {
    return
  }

  try {

    await scanner.value.stop()

    await scanner.value.clear()

  } catch (error) {

    console.warn(
      'Scanner stop error:',
      error
    )

  }

  scanner.value = null

  cameraStarted.value = false

  scanning.value = false

}


/* ============================================================
   MESSAGE
============================================================ */

function showMessage(
  text,
  type = 'success'
) {

  message.value = text

  messageType.value = type


  setTimeout(() => {

    if (message.value === text) {

      message.value = ''

    }

  }, 3000)

}


/* ============================================================
   CAMERA ERROR
============================================================ */

function getCameraErrorMessage(error) {

  const errorText =
    String(
      error?.message ||
      error ||
      ''
    ).toLowerCase()


  if (
    errorText.includes(
      'permission'
    )
  ) {

    return 'Camera permission was denied. Please allow camera access in your browser.'

  }


  if (
    errorText.includes(
      'notallowed'
    )
  ) {

    return 'Camera access is blocked. Please allow camera permission.'

  }


  if (
    errorText.includes(
      'notfound'
    )
  ) {

    return 'No camera was found on this device.'

  }


  return 'Unable to start the camera. Please check camera permission.'

}


/* ============================================================
   FORMAT PRICE
============================================================ */

function formatPrice(value) {

  return Number(
    value || 0
  ).toLocaleString(
    'en-IN',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  )

}


/* ============================================================
   FINISH
============================================================ */

async function finishScanning() {

  await stopScanner()


  /*
   * Return scanned products to the billing page.
   *
   * For now we store them temporarily in sessionStorage.
   *
   * Later we can replace this with the billing API.
   */

  sessionStorage.setItem(

    'inventory_scanned_products',

    JSON.stringify(
      scannedProducts.value
    )

  )


  router.back()

}


/* ============================================================
   BACK
============================================================ */

async function goBack() {

  await stopScanner()

  router.back()

}


/* ============================================================
   MOUNT
============================================================ */

onMounted(() => {

  /*
   * We intentionally DO NOT automatically open
   * the camera.
   *
   * The user presses "Start Camera".
   */

})


/* ============================================================
   UNMOUNT
============================================================ */

onBeforeUnmount(async () => {

  await stopScanner()

})

</script>


<style scoped>

* {
  box-sizing: border-box;
}


/* ============================================================
   PAGE
============================================================ */

.mobile-scanner-page {

  min-height: 100vh;

  background: #f5f6fa;

  padding: 14px;

  max-width: 600px;

  margin: 0 auto;

  color: #1f2937;

}


/* ============================================================
   HEADER
============================================================ */

.scanner-header {

  display: flex;

  align-items: center;

  gap: 12px;

  margin-bottom: 14px;

}

.back-button {

  width: 40px;

  height: 40px;

  border: 1px solid #e1e4ea;

  border-radius: 10px;

  background: white;

  color: #374151;

  font-size: 15px;

}

.header-title {

  display: flex;

  align-items: center;

  gap: 10px;

}

.header-icon {

  width: 42px;

  height: 42px;

  border-radius: 11px;

  display: flex;

  align-items: center;

  justify-content: center;

  background: #eef2ff;

  color: #4f46e5;

  font-size: 19px;

}

.header-title h1 {

  margin: 0;

  font-size: 18px;

}

.header-title p {

  margin: 3px 0 0;

  color: #8a93a2;

  font-size: 11px;

}


/* ============================================================
   STUDENT
============================================================ */

.student-card {

  display: flex;

  align-items: center;

  gap: 11px;

  padding: 12px;

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 12px;

  margin-bottom: 14px;

}

.student-avatar {

  width: 42px;

  height: 42px;

  border-radius: 50%;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

  font-weight: 700;

}

.student-details {

  display: flex;

  flex-direction: column;

  gap: 3px;

}

.student-details strong {

  font-size: 14px;

}

.student-details span {

  color: #8a93a2;

  font-size: 11px;

}


/* ============================================================
   SCANNER CARD
============================================================ */

.scanner-container {

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 15px;

  padding: 14px;

  margin-bottom: 14px;

}

.scanner-title {

  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 12px;

}

.scanner-title h2 {

  margin: 0;

  font-size: 16px;

}

.scanner-title p {

  margin: 4px 0 0;

  color: #8a93a2;

  font-size: 11px;

}

.ready-badge {

  display: flex;

  align-items: center;

  gap: 5px;

  color: #059669;

  font-size: 10px;

  font-weight: 700;

}

.ready-badge span {

  width: 7px;

  height: 7px;

  border-radius: 50%;

  background: #10b981;

}


/* ============================================================
   CAMERA
============================================================ */

.qr-reader {

  width: 100%;

  overflow: hidden;

  border-radius: 12px;

  background: #111827;

  min-height: 260px;

}

.qr-reader :deep(video) {

  width: 100% !important;

  height: auto !important;

  border-radius: 12px;

}

.qr-reader :deep(#qr-reader__dashboard) {

  display: none !important;

}

.qr-reader :deep(#qr-reader__scan_region) {

  min-height: 250px;

  display: flex;

  align-items: center;

  justify-content: center;

}

.qr-reader :deep(img) {

  display: none !important;

}


/* ============================================================
   BUTTONS
============================================================ */

.start-camera-button {

  width: 100%;

  height: 48px;

  margin-top: 12px;

  border: none;

  border-radius: 10px;

  background: #4f46e5;

  color: white;

  font-size: 14px;

  font-weight: 700;

}

.start-camera-button i {

  margin-right: 7px;

}

.stop-camera-button {

  width: 100%;

  height: 44px;

  margin-top: 10px;

  border: 1px solid #fecaca;

  border-radius: 10px;

  background: #fef2f2;

  color: #dc2626;

  font-weight: 600;

}


/* ============================================================
   MESSAGE
============================================================ */

.scanner-message {

  display: flex;

  align-items: center;

  gap: 8px;

  padding: 10px 12px;

  margin-top: 12px;

  border-radius: 9px;

  font-size: 12px;

  font-weight: 600;

}

.scanner-message.success {

  background: #ecfdf5;

  border: 1px solid #a7f3d0;

  color: #047857;

}

.scanner-message.error {

  background: #fef2f2;

  border: 1px solid #fecaca;

  color: #b91c1c;

}


/* ============================================================
   PRODUCT
============================================================ */

.product-card {

  display: flex;

  gap: 12px;

  background: white;

  border: 1px solid #a7f3d0;

  border-radius: 12px;

  padding: 13px;

  margin-bottom: 14px;

}

.success-icon {

  width: 38px;

  height: 38px;

  flex-shrink: 0;

  border-radius: 50%;

  background: #d1fae5;

  color: #059669;

  display: flex;

  align-items: center;

  justify-content: center;

}

.product-content {

  flex: 1;

}

.product-label {

  color: #059669;

  font-size: 9px;

  font-weight: 800;

}

.product-content h3 {

  margin: 3px 0 5px;

  font-size: 15px;

}

.product-info {

  display: flex;

  flex-wrap: wrap;

  gap: 10px;

}

.product-info span {

  color: #7b8494;

  font-size: 10px;

}

.product-info i {

  margin-right: 3px;

}

.product-price {

  display: block;

  margin-top: 7px;

  color: #4f46e5;

  font-size: 15px;

}


/* ============================================================
   COUNT
============================================================ */

.scan-count-card {

  display: flex;

  align-items: center;

  gap: 12px;

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 12px;

  padding: 13px;

  margin-bottom: 14px;

}

.count-icon {

  width: 40px;

  height: 40px;

  border-radius: 9px;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

}

.scan-count-card div:last-child {

  display: flex;

  flex-direction: column;

  gap: 2px;

}

.scan-count-card span {

  color: #8a93a2;

  font-size: 10px;

}

.scan-count-card strong {

  font-size: 18px;

}


/* ============================================================
   LIST
============================================================ */

.scanned-list {

  background: white;

  border: 1px solid #e5e7eb;

  border-radius: 12px;

  overflow: hidden;

  margin-bottom: 14px;

}

.list-header {

  display: flex;

  justify-content: space-between;

  align-items: center;

  padding: 13px;

  border-bottom: 1px solid #eef0f4;

}

.list-header h3 {

  margin: 0;

  font-size: 14px;

}

.list-header span {

  width: 25px;

  height: 25px;

  border-radius: 50%;

  background: #eef2ff;

  color: #4f46e5;

  display: flex;

  align-items: center;

  justify-content: center;

  font-size: 10px;

  font-weight: 700;

}

.scanned-product {

  display: flex;

  align-items: center;

  gap: 10px;

  padding: 11px 13px;

  border-bottom: 1px solid #f1f2f4;

}

.scanned-product:last-child {

  border-bottom: none;

}

.product-small-icon {

  width: 34px;

  height: 34px;

  border-radius: 8px;

  background: #f3f4f6;

  color: #6b7280;

  display: flex;

  align-items: center;

  justify-content: center;

}

.small-product-details {

  flex: 1;

  min-width: 0;

}

.small-product-details strong {

  display: block;

  font-size: 12px;

  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;

}

.small-product-details span {

  display: block;

  margin-top: 2px;

  color: #9ca3af;

  font-size: 9px;

}

.small-price {

  color: #374151;

  font-size: 12px;

}


/* ============================================================
   DONE
============================================================ */

.done-button {

  width: 100%;

  height: 48px;

  border: none;

  border-radius: 10px;

  background: #111827;

  color: white;

  font-size: 14px;

  font-weight: 700;

  margin-bottom: 15px;

}

.done-button i {

  margin-right: 6px;

}


/* ============================================================
   SMALL MOBILE
============================================================ */

@media (max-width: 380px) {

  .mobile-scanner-page {

    padding: 10px;

  }

  .qr-reader {

    min-height: 230px;

  }

  .scanner-container {

    padding: 10px;

  }

}

</style>
