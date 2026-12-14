// Kompres foto di browser sebelum diunggah. Menggambar ulang ke canvas juga
// membuang metadata EXIF (lokasi GPS kamera, dll.).

async function keJpeg(bitmap, maks, kualitas) {
  const skala = Math.min(1, maks / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * skala))
  canvas.height = Math.max(1, Math.round(bitmap.height * skala))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', kualitas).split(',')[1]
}

export const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp']

// Hasil: { mime, full, thumb } dalam base64 tanpa awalan data:
export async function siapkanFoto(file) {
  if (!TIPE_FOTO.includes(file.type)) throw new Error('Hanya foto JPEG, PNG, atau WebP.')
  const bitmap = await createImageBitmap(file)
  try {
    return {
      mime: 'image/jpeg',
      full: await keJpeg(bitmap, 1600, 0.8),
      thumb: await keJpeg(bitmap, 400, 0.7),
    }
  } finally {
    bitmap.close?.()
  }
}
