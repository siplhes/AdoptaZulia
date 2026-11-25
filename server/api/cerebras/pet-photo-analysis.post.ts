import Cerebras from '@cerebras/cerebras_cloud_sdk'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { description, petData } = body

    if (!description) {
      throw createError({
        statusCode: 400,
        message: 'Se requiere una descripción de la mascota'
      })
    }

    const config = useRuntimeConfig()
    
    if (!config.cerebrasApiKey) {
      throw createError({
        statusCode: 500,
        message: 'API key de Cerebras no configurada'
      })
    }

    const cerebras = new Cerebras({
      apiKey: config.cerebrasApiKey
    })

    // Construir el prompt simplificado
    let prompt = `Genera una descripción atractiva para adopción basada en esta información de mascota:\n\n`
    prompt += `Descripción: ${description}\n`
    
    if (petData) {
      prompt += `Tipo: ${petData.type || 'No especificado'}\n`
      prompt += `Raza: ${petData.breed || 'No especificado'}\n`
      prompt += `Edad: ${petData.age || 'No especificado'}\n`
      prompt += `Género: ${petData.gender || 'No especificado'}\n`
      prompt += `Tamaño: ${petData.size || 'No especificado'}\n`
    }
    
    prompt += `\nGenera SOLO la descripción para adopción (máximo 150 palabras), sin formato JSON, solo el texto.`

    // Llamada a Cerebras con modelo de texto
    const completion = await cerebras.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'llama3.1-8b',
      max_completion_tokens: 500,
      temperature: 0.7,
      top_p: 0.9
    })

    const generatedDescription = completion.choices[0]?.message?.content || description

    return {
      success: true,
      analysis: {
        description: generatedDescription.trim()
      }
    }
  } catch (error: any) {
    console.error('Error en análisis de foto de mascota:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Error al generar la descripción'
    })
  }
})
