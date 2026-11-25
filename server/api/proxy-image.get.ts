import { createError, defineEventHandler, getQuery, sendWebResponse, setResponseHeader } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    // Obtener la URL de la imagen desde los parámetros de consulta
    const query = getQuery(event)
    const imageUrl = query.url as string

    if (!imageUrl) {
      throw createError({
        statusCode: 400,
        statusMessage: 'URL de imagen requerida',
      })
    }

    // Validar que la URL es válida
    let parsedUrl: URL
    try {
      parsedUrl = new URL(imageUrl)
    } catch (err) {
      throw createError({ statusCode: 400, statusMessage: 'URL inválida' })
    }

    // Lista de dominios permitidos (coincidencia por sufijo para subdominios)
    const allowedDomains = [
      'nsfwclothesmaracaibo.s3.us-east-2.amazonaws.com',
      's3.us-east-2.amazonaws.com',
      'amazonaws.com',
      'blob.vercel-storage.com',
      'cloudfront.net',
      'fbcdn.net',
      'akamaihd.net',
      'cloudinary.com',
      'imgur.com',
      'unsplash.com',
      'pexels.com',
      'pixabay.com',
      'googleusercontent.com',
    ]

    const hostname = parsedUrl.hostname.toLowerCase()

    // Verificar que el hostname coincide exactamente o termina con uno de los dominios permitidos
    const isAllowed = allowedDomains.some(
      (domain) => hostname === domain || hostname.endsWith('.' + domain)
    )

    if (!isAllowed) {
      console.warn('Intento de acceder a una imagen desde un dominio no permitido:', imageUrl)
      throw createError({
        statusCode: 403,
        statusMessage: 'Solo se permiten URLs de dominios confiables',
      })
    }

    // Obtener la imagen usando el fetch global disponible en Node/Nuxt
    const response = await fetch(imageUrl)

    if (!response || !response.ok) {
      const status = response?.status || 502
      const statusText = response?.statusText || 'Error fetching image'
      console.error(`Error fetching image. Status: ${status} ${statusText}`, imageUrl)
      throw createError({
        statusCode: status,
        statusMessage: `Error al obtener la imagen (${status})`,
      })
    }

    // Stream the image straight through instead of buffering it in the function
    const contentType = response.headers.get('content-type') || 'image/jpeg'
    const headers = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    })
    const etag = response.headers.get('etag')
    if (etag) headers.set('ETag', etag)

    if (response.body) {
      return sendWebResponse(event, new Response(response.body, { status: 200, headers }))
    }

    // Fallback for responses without a readable stream
    const buffer = Buffer.from(await response.arrayBuffer())
    for (const [key, value] of headers.entries()) {
      setResponseHeader(event, key, value)
    }
    return buffer
  } catch (error: any) {
    console.error('Error al obtener la imagen:', error)
    if (error && error.statusCode) throw error
    throw createError({ statusCode: 500, statusMessage: 'Error al obtener la imagen' })
  }
})
