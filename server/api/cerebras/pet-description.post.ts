import Cerebras from '@cerebras/cerebras_cloud_sdk'

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig()
    const apiKey = config.cerebrasApiKey

    if (!apiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'CEREBRAS_API_KEY not configured'
      })
    }

    const body = await readBody(event)
    const { name, type, breed, age, gender, size, traits, healthStatus, idealFor } = body

    if (!name || !type) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Name and type are required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    const prompt = `Genera una descripción atractiva y emocional para una mascota en adopción con los siguientes datos:
- Nombre: ${name}
- Tipo: ${type}
- Raza: ${breed || 'No especificada'}
- Edad: ${age || 'No especificada'}
- Género: ${gender || 'No especificado'}
- Tamaño: ${size || 'No especificado'}
- Rasgos: ${traits?.join(', ') || 'No especificados'}
- Estado de salud: ${healthStatus !== undefined ? healthStatus : 'No especificado'}
- Ideal para: ${idealFor?.join(', ') || 'No especificado'}

La descripción debe:
- Ser cálida y emotiva (máximo 150 palabras)
- Destacar la personalidad de la mascota
- Incluir un llamado a la acción para la adopción
- Estar en español
- Ser persuasiva pero honesta`

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 300,
      temperature: 0.7,
      top_p: 0.9,
      stream: false
    })

    const description = completion.choices[0]?.message?.content || ''

    return {
      description
    }
  } catch (error: any) {
    console.error('Cerebras pet description error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate pet description'
    })
  }
})
