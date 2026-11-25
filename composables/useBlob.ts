import { upload as uploadToBlob } from '@vercel/blob/client'
import { useImageOptimizer } from '~/composables/useImageOptimizer'

// ─── Types ────────────────────────────────────────────────────────────────────

interface UploadOptions {
  /** Whether to run the image optimizer before uploading. Default: true */
  optimize?: boolean
  /** Convert to WebP before uploading. Default: true (requires optimize: true) */
  convertToWebP?: boolean
  /** Max size in MB after optimization. Default: 1 */
  maxSizeMB?: number
  /** Max width or height in pixels. Default: 1920 */
  maxWidthOrHeight?: number
  /** WebP quality 0–1. Default: 0.82 */
  quality?: number
}

interface PreparedUpload {
  file: File
  fileName: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Replace or append the WebP extension on a filename */
function toWebPName(name: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot !== -1 ? name.slice(0, dot) : name
  return `${base}.webp`
}

/** Strip characters that could break the Blob pathname */
function sanitizeSegment(value: string): string {
  const cleaned = value
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 120)
  return cleaned || 'file'
}

function buildPathname(folder: string, fileName: string): string {
  const cleanFolder = folder
    .split('/')
    .filter(Boolean)
    .map(sanitizeSegment)
    .join('/')
  return `${cleanFolder}/${Date.now()}_${sanitizeSegment(fileName)}`
}

// ─── Composable ───────────────────────────────────────────────────────────────

export const useBlob = () => {
  const { optimizeImage } = useImageOptimizer()

  /** Optimize (WebP by default) and normalize the upload name. */
  const prepareFile = async (
    file: File,
    fileName: string,
    options?: UploadOptions
  ): Promise<PreparedUpload> => {
    const shouldOptimize = options?.optimize !== false
    const shouldWebP = options?.convertToWebP !== false
    let uploadName = sanitizeSegment(fileName)

    if (!shouldOptimize || !file.type.startsWith('image/')) {
      return { file, fileName: uploadName }
    }

    const result = await optimizeImage(file, {
      maxSizeMB: options?.maxSizeMB ?? 1,
      maxWidthOrHeight: options?.maxWidthOrHeight ?? 1920,
      quality: options?.quality ?? 0.82,
      useWebWorker: true,
      fileType: shouldWebP ? ('image/webp' as const) : undefined,
    })

    if (shouldWebP) {
      uploadName = toWebPName(uploadName)
    }

    return { file: result.file, fileName: uploadName }
  }

  /** Browser → Vercel Blob direct upload (no serverless hop, native progress). */
  const uploadDirect = async (
    file: File,
    folder: string,
    fileName: string,
    onProgress: ((p: number) => void) | null
  ): Promise<string> => {
    const blob = await uploadToBlob(buildPathname(folder, fileName), file, {
      access: 'public',
      handleUploadUrl: '/api/blob-upload',
      clientPayload: JSON.stringify({ folder }),
      onUploadProgress: onProgress
        ? ({ percentage }) => {
            try { onProgress(Math.round(percentage)) } catch { /* ignore */ }
          }
        : undefined,
    })

    return blob.url
  }

  /** Fallback: multipart upload through our own API route. */
  const uploadViaServer = (
    file: File,
    folder: string,
    fileName: string,
    onProgress: ((p: number) => void) | null
  ): Promise<string> => {
    if (!onProgress) {
      const formData = new FormData()
      formData.append('file', file, fileName)
      formData.append('folder', folder)
      formData.append('fileName', fileName)

      return fetch('/api/upload', { method: 'POST', body: formData }).then(async (response) => {
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || 'Error al subir el archivo')
        }
        return (await response.json()).fileUrl as string
      })
    }

    return new Promise((resolve, reject) => {
      try {
        const formData = new FormData()
        formData.append('file', file, fileName)
        formData.append('folder', folder)
        formData.append('fileName', fileName)

        const xhr = new XMLHttpRequest()
        xhr.open('POST', '/api/upload')

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            const percent = Math.round((ev.loaded / ev.total) * 100)
            try { onProgress(percent) } catch { /* ignore */ }
          }
        }

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const resp = JSON.parse(xhr.responseText)
              resolve(resp.fileUrl)
            } catch {
              reject(new Error('Respuesta inválida del servidor de carga'))
            }
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`))
          }
        }

        xhr.onerror = () => reject(new Error('Error de red durante la subida'))
        xhr.send(formData)
      } catch (err) {
        reject(err)
      }
    })
  }

  const uploadPrepared = async (
    prepared: PreparedUpload,
    folder: string,
    onProgress: ((p: number) => void) | null
  ): Promise<string> => {
    try {
      return await uploadDirect(prepared.file, folder, prepared.fileName, onProgress)
    } catch (error) {
      // Dev without BLOB_READ_WRITE_TOKEN, or the token route unavailable:
      // fall back to the server route (works with OIDC too).
      console.warn('[Blob] Direct upload failed, falling back to /api/upload:', error)
      onProgress?.(0)
      return uploadViaServer(prepared.file, folder, prepared.fileName, onProgress)
    }
  }

  /**
   * Optimize (and convert to WebP by default) an image File and upload it to
   * Vercel Blob. Returns the public Blob URL.
   */
  const uploadFile = async (
    file: File,
    folder: string,
    fileName: string,
    options?: UploadOptions
  ): Promise<string> => {
    try {
      const prepared = await prepareFile(file, fileName, options)
      return await uploadPrepared(prepared, folder, null)
    } catch (error) {
      console.error('[Blob] Error al subir archivo:', error)
      throw error
    }
  }

  /**
   * Same as uploadFile but reports transfer progress (0–100) via onProgress.
   * Optimization happens before the transfer starts.
   */
  const uploadFileWithProgress = async (
    file: File,
    folder: string,
    fileName: string,
    onProgress: ((p: number) => void) | null,
    options?: UploadOptions
  ): Promise<string> => {
    try {
      const prepared = await prepareFile(file, fileName, options)
      return await uploadPrepared(prepared, folder, onProgress)
    } catch (error) {
      console.error('[Blob] Error al subir archivo:', error)
      throw error
    }
  }

  /**
   * Delete a file from Vercel Blob by its public URL.
   */
  const deleteFile = async (fileUrl: string): Promise<void> => {
    try {
      const response = await fetch('/api/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Error al eliminar el archivo')
      }
    } catch (error) {
      console.error('[Blob] Error al eliminar archivo:', error)
      throw error
    }
  }

  return {
    uploadFile,
    uploadFileWithProgress,
    deleteFile,
  }
}
