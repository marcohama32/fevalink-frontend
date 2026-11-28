/**
 * Compresses and resizes an image File to a lightweight base64 JPEG/WebP data URL.
 */
export function compressImageFile(file, maxWidth = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Erro ao ler ficheiro de imagem.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Ficheiro de imagem inválido.'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Processes up to maxFiles image files into compressed data URLs.
 */
export async function compressImageFiles(fileList, maxFiles = 6) {
  const files = Array.from(fileList || []).slice(0, maxFiles)
  return Promise.all(files.map((f) => compressImageFile(f)))
}
