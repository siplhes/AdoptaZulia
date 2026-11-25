import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BlobService } from '../../services/BlobService'
import { put, del } from '@vercel/blob'

vi.mock('@vercel/blob', () => ({
  put: vi.fn(async (pathname: string) => ({
    url: `https://teststore.public.blob.vercel-storage.com/${pathname}`,
    pathname,
    contentType: 'image/png',
  })),
  del: vi.fn(async () => undefined),
}))

describe('BlobService', () => {
  const mockConfig = { token: 'vercel_blob_rw_teststore_abc123' }
  let blobService: BlobService

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
    vi.stubEnv('BLOB_STORE_ID', '')
    vi.stubEnv('VERCEL_OIDC_TOKEN', '')
    blobService = new BlobService(mockConfig)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe('constructor', () => {
    it('throws when no credentials are available', () => {
      expect(() => new BlobService()).toThrow(/Missing Vercel Blob credentials/)
    })

    it('accepts OIDC credentials from the environment', () => {
      vi.stubEnv('BLOB_STORE_ID', 'store_abc123')
      vi.stubEnv('VERCEL_OIDC_TOKEN', 'oidc-token')

      expect(() => new BlobService()).not.toThrow()
    })
  })

  describe('uploadFile', () => {
    it('uploads with public access and returns the blob URL', async () => {
      const file = { type: 'image/png' }

      const result = await blobService.uploadFile(file, 'pets', 'test.png')

      expect(put).toHaveBeenCalledTimes(1)
      expect(vi.mocked(put).mock.calls[0]![0]).toMatch(/^pets\/\d+_test\.png$/)
      expect(vi.mocked(put).mock.calls[0]![2]).toMatchObject({
        access: 'public',
        contentType: 'image/png',
        addRandomSuffix: false,
        token: mockConfig.token,
      })
      expect(result).toContain('.public.blob.vercel-storage.com/pets/')
      expect(result).toContain('test.png')
    })

    it('uses the multipart buffer and its MIME type', async () => {
      const body = Buffer.from('data')

      await blobService.uploadFile(
        { data: body, type: 'image/webp', filename: 'photo.webp' },
        'stories',
        'photo.webp'
      )

      expect(vi.mocked(put).mock.calls[0]![1]).toBe(body)
      expect(vi.mocked(put).mock.calls[0]![2]).toMatchObject({ contentType: 'image/webp' })
    })

    it('infers the content type from the filename extension', async () => {
      await blobService.uploadFile(
        { data: Buffer.from('x'), filename: 'Photo.WEBP' },
        'pets',
        'photo.webp'
      )

      expect(vi.mocked(put).mock.calls[0]![2]).toMatchObject({ contentType: 'image/webp' })
    })

    it('sanitizes path traversal attempts', async () => {
      const result = await blobService.uploadFile({ type: 'image/png' }, '../restricted', 'hack.png')

      const pathname = vi.mocked(put).mock.calls[0]![0] as string
      expect(pathname.startsWith('restricted/')).toBe(true)
      expect(pathname).not.toContain('..')
      expect(result).not.toContain('..')
    })

    it('throws when no file is provided', async () => {
      await expect(blobService.uploadFile(null, 'pets', 'test.png')).rejects.toThrow(
        'No file provided for upload'
      )
    })
  })

  describe('deleteFile', () => {
    it('deletes a Vercel Blob URL', async () => {
      const fileUrl = 'https://teststore.public.blob.vercel-storage.com/pets/test.png'

      await blobService.deleteFile(fileUrl)

      expect(del).toHaveBeenCalledWith(fileUrl, expect.objectContaining({ token: mockConfig.token }))
    })

    it('ignores legacy S3 URLs instead of throwing', async () => {
      await blobService.deleteFile('https://bucket.s3.us-east-1.amazonaws.com/pets/test.png')

      expect(del).not.toHaveBeenCalled()
    })

    it('ignores invalid URLs instead of throwing', async () => {
      await expect(blobService.deleteFile('invalid-url')).resolves.toBeUndefined()
      expect(del).not.toHaveBeenCalled()
    })

    it('throws when no URL is provided', async () => {
      await expect(blobService.deleteFile('')).rejects.toThrow('No file URL provided for deletion')
    })
  })

  describe('isBlobUrl', () => {
    it('recognizes public and private blob URLs', () => {
      expect(BlobService.isBlobUrl('https://store.public.blob.vercel-storage.com/a.png')).toBe(true)
      expect(BlobService.isBlobUrl('https://store.private.blob.vercel-storage.com/a.png')).toBe(true)
      expect(BlobService.isBlobUrl('https://example.com/a.png')).toBe(false)
      expect(BlobService.isBlobUrl('').valueOf()).toBe(false)
    })
  })
})
