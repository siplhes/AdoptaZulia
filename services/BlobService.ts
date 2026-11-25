import { put, del } from '@vercel/blob'

export interface BlobServiceConfig {
  /** Vercel Blob read-write token. Falls back to BLOB_READ_WRITE_TOKEN / OIDC. */
  token?: string
  /** Blob store id, needed alongside OIDC credentials. */
  storeId?: string
  /** Blob access level. Defaults to 'public'. */
  access?: 'public' | 'private'
}

const BLOB_HOST_PATTERN = /^[a-z0-9-]+\.(?:public|private)\.blob\.vercel-storage\.com$/i

export class BlobService {
  private token?: string
  private storeId?: string
  private access: 'public' | 'private'

  constructor(config: BlobServiceConfig = {}) {
    const token = config.token || process.env.BLOB_READ_WRITE_TOKEN || undefined
    const storeId = config.storeId || process.env.BLOB_STORE_ID || undefined
    const hasOidc = Boolean(storeId && process.env.VERCEL_OIDC_TOKEN)

    if (!token && !hasOidc) {
      throw new Error(
        'Missing Vercel Blob credentials: set BLOB_READ_WRITE_TOKEN or connect the Blob store with OIDC'
      )
    }

    this.token = token
    this.storeId = storeId
    this.access = config.access ?? 'public'
  }

  async uploadFile(file: any, folder: string, fileName: string): Promise<string> {
    if (!file) {
      throw new Error('No file provided for upload')
    }

    // Sanitize folder and filename to prevent path traversal attacks
    folder = this.sanitizePath(folder)
    fileName = this.sanitizeFileName(fileName)

    const timestamp = Date.now()
    const pathname = `${folder}/${timestamp}_${fileName}`

    try {
      const { body, contentType } = this.resolveBody(file, fileName)

      const blob = await put(pathname, body, {
        access: this.access,
        contentType,
        addRandomSuffix: false,
        allowOverwrite: false,
        cacheControlMaxAge: 60 * 60 * 24 * 365,
        token: this.token,
        storeId: this.storeId,
      })

      return blob.url
    } catch (error) {
      console.error('❌ Error al subir archivo a Vercel Blob:', error)
      throw error
    }
  }

  async deleteFile(fileUrl: string): Promise<void> {
    if (!fileUrl) {
      throw new Error('No file URL provided for deletion')
    }

    // Legacy S3 (or external) URLs cannot be removed from the Blob store.
    if (!BlobService.isBlobUrl(fileUrl)) {
      console.warn('[Blob] Se omite la eliminación de una URL que no pertenece a Vercel Blob:', fileUrl)
      return
    }

    if (new URL(fileUrl).pathname.includes('..')) {
      throw new Error('Invalid file path')
    }

    try {
      await del(fileUrl, { token: this.token, storeId: this.storeId })
    } catch (error) {
      console.error('Error al eliminar archivo de Vercel Blob:', error)
      throw error
    }
  }

  static isBlobUrl(fileUrl: string): boolean {
    try {
      return BLOB_HOST_PATTERN.test(new URL(fileUrl).hostname)
    } catch {
      return false
    }
  }

  private resolveBody(file: any, fileName: string): { body: any; contentType: string } {
    // Multipart form data (from readMultipartFormData): file.data is a Buffer
    if (file.data) {
      return {
        body: file.data,
        contentType: file.type || this.contentTypeFromName(file.filename || fileName),
      }
    }

    // Direct file/blob (client-side File object)
    return {
      body: file,
      contentType: file.type || this.contentTypeFromName(fileName),
    }
  }

  private contentTypeFromName(fileName: string): string {
    const ext = fileName.toLowerCase().split('.').pop() || ''
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      avif: 'image/avif',
      svg: 'image/svg+xml',
      pdf: 'application/pdf',
      mp4: 'video/mp4',
      webm: 'video/webm',
    }
    return mimeTypes[ext] || 'application/octet-stream'
  }

  /**
   * Sanitize a path to prevent directory traversal attacks
   */
  private sanitizePath(path: string): string {
    path = path.split('../').join('').split('..\\').join('')
    path = path.split('\\').join('/')
    while (path.startsWith('/')) path = path.slice(1)
    while (path.includes('//')) path = path.replace('//', '/')
    return path
  }

  /**
   * Sanitize a filename to ensure it's safe
   */
  private sanitizeFileName(fileName: string): string {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
  }
}
