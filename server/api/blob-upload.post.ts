import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'

/**
 * Exchanges a client upload token so the browser can send the file straight
 * to Vercel Blob (no serverless body limit, no double transfer).
 *
 * Requires BLOB_READ_WRITE_TOKEN; client uploads are not supported with OIDC.
 */
const ALLOWED_FOLDERS = new Set([
  'pets',
  'users',
  'stories',
  'lost-pets',
  'noticias',
  'eventos',
  'uploads',
])

const ALLOWED_CONTENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const body = await readBody<HandleUploadBody>(event)

  if (!body || typeof body.type !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid upload request' })
  }

  const config = useRuntimeConfig(event)
  const token = config.blobReadWriteToken ? String(config.blobReadWriteToken) : undefined

  try {
    return await handleUpload({
      token,
      // handleUpload only reads the request URL (and headers for callbacks).
      // We already consumed the body above, so build a bodyless Request.
      request: new Request(getRequestURL(event), { method: 'POST' }),
      body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const normalized = pathname.replace(/^\/+/, '')

        if (normalized.includes('..') || normalized.includes('\\')) {
          throw new Error('Invalid upload path')
        }

        const folder = normalized.split('/')[0] ?? ''
        if (!ALLOWED_FOLDERS.has(folder)) {
          throw new Error('Invalid upload folder')
        }

        if (clientPayload) {
          let claimedFolder: unknown
          try {
            claimedFolder = JSON.parse(clientPayload)?.folder
          } catch {
            claimedFolder = undefined
          }
          if (typeof claimedFolder === 'string' && claimedFolder.split('/')[0] !== folder) {
            throw new Error('Upload folder mismatch')
          }
        }

        return {
          allowedContentTypes: ALLOWED_CONTENT_TYPES,
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: false,
          cacheControlMaxAge: 31536000,
        }
      },
    })
  } catch (error) {
    throw createError({
      statusCode: 400,
      statusMessage: error instanceof Error ? error.message : 'Upload token generation failed',
    })
  }
})
