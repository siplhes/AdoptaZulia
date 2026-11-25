import { BlobService } from '~/services/BlobService'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)

    if (!body.fileUrl) {
      throw createError({
        statusCode: 400,
        message: 'No se proporcionó la URL del archivo a eliminar',
      })
    }
    const config = useRuntimeConfig()

    const blobService = new BlobService({
      token: config.blobReadWriteToken ? String(config.blobReadWriteToken) : undefined,
      storeId: config.blobStoreId ? String(config.blobStoreId) : undefined,
    })
    await blobService.deleteFile(body.fileUrl)
    return { success: true }
  } catch (error: any) {
    console.error('Error en el endpoint de eliminación:', error)

    throw createError({
      statusCode: 500,
      message: `Error al eliminar archivo: ${error.message}`,
    })
  }
})
