import { ref } from 'vue'
import imageCompression from 'browser-image-compression'
import { mapWithConcurrency } from '~/utils/concurrency'

// ─── Types ───────────────────────────────────────────────────────────────────

interface OptimizationOptions {
  maxSizeMB?: number
  maxWidthOrHeight?: number
  useWebWorker?: boolean
  /** 0–1. Default 0.82 */
  quality?: number
  fileType?: 'image/webp' | 'image/jpeg' | 'image/png'
  preserveExif?: boolean
}

export interface OptimizationResult {
  file: File
  originalSize: number
  compressedSize: number
  savings: number
  savingsPercent: number
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS = {
  thumbnail: { maxSizeMB: 0.08,  maxWidthOrHeight: 400,  quality: 0.75 },
  preview:   { maxSizeMB: 0.25,  maxWidthOrHeight: 800,  quality: 0.80 },
  standard:  { maxSizeMB: 0.8,   maxWidthOrHeight: 1920, quality: 0.82 },
  high:      { maxSizeMB: 1.5,   maxWidthOrHeight: 2560, quality: 0.85 },
  original:  { maxSizeMB: 4,     maxWidthOrHeight: 4096, quality: 0.90 },
} as const

export type PresetName = keyof typeof PRESETS

/**
 * Reuse the result for the same File + settings. Forms often optimize the same
 * File twice (preview + submit, or retries), which used to decode/encode it twice.
 */
const optimizationCache = new WeakMap<File, Map<string, Promise<OptimizationResult>>>()

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Resize an image via Canvas and encode it to WebP (or another MIME type).
 * Only used as a fallback when the compressor cannot emit the target MIME.
 */
function canvasConvert(
  src: string,
  maxDim: number,
  quality: number,
  mime: string
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img

      // Downscale proportionally if needed
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height / width) * maxDim)
          width = maxDim
        } else {
          width = Math.round((width / height) * maxDim)
          height = maxDim
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas 2D context unavailable'))
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Canvas toBlob returned null'))
        },
        mime,
        quality
      )

      URL.revokeObjectURL(src)
    }
    img.onerror = () => {
      URL.revokeObjectURL(src)
      reject(new Error('Failed to load image for canvas conversion'))
    }
    img.src = src
  })
}

/** Replace the extension of a filename with a new one (without the dot). */
function replaceExtension(name: string, ext: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot !== -1 ? name.slice(0, dot) : name
  return `${base}.${ext}`
}

// ─── Composable ──────────────────────────────────────────────────────────────

export function useImageOptimizer() {
  let activeJobs = 0
  const optimizing = ref(false)
  const progress = ref(0)
  const error = ref<string | null>(null)

  /**
   * Single-pass pipeline: browser-image-compression resizes and already encodes
   * to the target MIME (Web Worker). A canvas pass is only used as a fallback
   * when the browser ignores `fileType`, avoiding a second decode/encode.
   */
  async function optimizeImage(
    imageFile: File,
    options?: OptimizationOptions
  ): Promise<OptimizationResult> {
    const originalSize = imageFile.size
    const targetMime: string = options?.fileType ?? 'image/webp'
    const quality = options?.quality ?? 0.82
    const maxDim = options?.maxWidthOrHeight ?? 1920
    const maxSizeMB = options?.maxSizeMB ?? 1
    const useWebWorker = options?.useWebWorker !== false
    const preserveExif = options?.preserveExif ?? false

    const cacheKey = `${maxSizeMB}|${maxDim}|${quality}|${targetMime}|${useWebWorker}|${preserveExif}`
    let fileCache = optimizationCache.get(imageFile)
    if (!fileCache) {
      fileCache = new Map()
      optimizationCache.set(imageFile, fileCache)
    }

    const cached = fileCache.get(cacheKey)
    if (cached) return cached

    activeJobs++
    optimizing.value = true
    error.value = null
    progress.value = 0

    const run = async (): Promise<OptimizationResult> => {
      try {
        // Step 1 – resize + compress + encode to the target MIME in one pass
        const compressed = await imageCompression(imageFile, {
          maxSizeMB,
          maxWidthOrHeight: maxDim,
          useWebWorker,
          preserveExif,
          fileType: targetMime,
          initialQuality: quality,
          onProgress: (p: number) => {
            progress.value = Math.round(p * 90) // 0 → 90 %
          },
        })
        progress.value = 90

        let blob: Blob = compressed

        // Step 2 – fallback only: guarantee the target MIME
        if (compressed.type !== targetMime) {
          const objectUrl = URL.createObjectURL(compressed)
          blob = await canvasConvert(objectUrl, maxDim, quality, targetMime)
        }
        progress.value = 96

        const ext = targetMime === 'image/webp'
          ? 'webp'
          : targetMime === 'image/jpeg'
            ? 'jpg'
            : 'png'
        const newName = replaceExtension(imageFile.name, ext)
        const optimizedFile = new File([blob], newName, {
          type: targetMime,
          lastModified: Date.now(),
        })

        const compressedSize = optimizedFile.size
        const savings = originalSize - compressedSize
        const savingsPercent = originalSize > 0
          ? Math.max(0, Math.round((savings / originalSize) * 100))
          : 0

        progress.value = 100

        return { file: optimizedFile, originalSize, compressedSize, savings, savingsPercent }
      } catch (err) {
        console.error('[ImageOptimizer] Error:', err)
        error.value = err instanceof Error ? err.message : 'Optimization failed'
        progress.value = 0

        // Graceful fallback – return original file unchanged
        return {
          file: imageFile,
          originalSize,
          compressedSize: originalSize,
          savings: 0,
          savingsPercent: 0,
        }
      } finally {
        activeJobs--
        optimizing.value = activeJobs > 0
      }
    }

    const promise = run()
    fileCache.set(cacheKey, promise)
    // Never cache failures that returned the original file as a "success"
    promise.catch(() => fileCache!.delete(cacheKey))

    return promise
  }

  /** Apply a named quality preset */
  async function optimizeWithPreset(
    imageFile: File,
    preset: PresetName
  ): Promise<OptimizationResult> {
    return optimizeImage(imageFile, { ...PRESETS[preset], fileType: 'image/webp' })
  }

  /** Optimize multiple images with bounded concurrency (default 3) */
  async function optimizeImages(
    imageFiles: File[],
    options?: OptimizationOptions
  ): Promise<OptimizationResult[]> {
    error.value = null

    const total = imageFiles.length
    if (total === 0) return []

    let done = 0
    const results = await mapWithConcurrency(imageFiles, 3, async (file) => {
      const result = await optimizeImage(file, { ...options, useWebWorker: true })
      done++
      progress.value = Math.round((done / total) * 100)
      return result
    })

    return results
  }

  /**
   * Convert a single file to WebP with optional quality (0–1).
   * This is the canonical "squoosh-like" one-shot method.
   */
  async function convertToWebP(
    imageFile: File,
    quality: number = 0.82
  ): Promise<OptimizationResult> {
    return optimizeImage(imageFile, {
      fileType: 'image/webp',
      quality,
      maxSizeMB: 10,
      maxWidthOrHeight: 4096,
    })
  }

  // ── Utilities ──────────────────────────────────────────────────────────────

  function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        resolve({ width: img.width, height: img.height })
        URL.revokeObjectURL(img.src)
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }

  function validateImage(file: File): { valid: boolean; error?: string } {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
    const maxSize = 25 * 1024 * 1024 // 25 MB

    if (!validTypes.includes(file.type)) {
      return { valid: false, error: 'Formato no soportado. Usa JPEG, PNG, WebP, AVIF o GIF.' }
    }
    if (file.size > maxSize) {
      return { valid: false, error: 'El archivo es muy grande. Máximo 25 MB.' }
    }
    return { valid: true }
  }

  function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  return {
    // Core
    optimizeImage,
    optimizeImages,
    optimizeWithPreset,
    convertToWebP,

    // Utilities
    getImageDimensions,
    validateImage,
    formatBytes,

    // State
    optimizing,
    progress,
    error,

    // Constants
    PRESETS,
  }
}
