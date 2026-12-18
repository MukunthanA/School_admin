let qrScriptPromise = null

function loadQrLibrary() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('QR generation requires a browser environment'))
  }
  if (window.QRCode) {
    return Promise.resolve(window.QRCode)
  }
  if (qrScriptPromise) {
    return qrScriptPromise
  }

  qrScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js'
    script.onload = () => resolve(window.QRCode)
    script.onerror = () => {
      qrScriptPromise = null
      reject(new Error('Failed to load QR code library'))
    }
    document.head.appendChild(script)
  })

  return qrScriptPromise
}

/**
 * Generate a PNG data URL QR code for the given text.
 */
export async function generateQrDataUrl(text, size = 220) {
  const QRCodeLib = await loadQrLibrary()
  const tempDiv = document.createElement('div')
  new QRCodeLib(tempDiv, {
    text,
    width: size,
    height: size,
    colorDark: '#0f172a',
    colorLight: '#ffffff'
  })

  await new Promise(resolve => setTimeout(resolve, 40))

  const img = tempDiv.querySelector('img')
  if (img?.src) {
    return img.src
  }

  const canvas = tempDiv.querySelector('canvas')
  if (canvas) {
    return canvas.toDataURL('image/png')
  }

  return ''
}
