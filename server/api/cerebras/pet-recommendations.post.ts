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
    const { preferences, availablePets } = body

    if (!preferences) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Preferences are required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    const petsSummary = availablePets?.map((pet: any) => 
      `- ${pet.name} (${pet.type}, ${pet.breed || 'raza mixta'}, ${pet.age}, ${pet.gender}, ${pet.size})`
    ).join('\n') || 'No hay mascotas disponibles'

    const prompt = `Basado en las siguientes preferencias del usuario, recomienda las 3 mejores mascotas de la lista disponible:

Preferencias del usuario:
- Tipo de mascota deseado: ${preferences.type || 'Cualquiera'}
- Tamaño preferido: ${preferences.size || 'Cualquiera'}
- Edad preferida: ${preferences.age || 'Cualquiera'}
- Género preferido: ${preferences.gender || 'Cualquiera'}
- Tipo de vivienda: ${preferences.housing || 'No especificado'}
- Experiencia con mascotas: ${preferences.experience || 'No especificado'}
- Tiempo disponible: ${preferences.timeAvailable || 'No especificado'}
- Tienen niños: ${preferences.hasChildren ? 'Sí' : 'No'}
- Tienen otras mascotas: ${preferences.hasOtherPets ? 'Sí' : 'No'}

Mascotas disponibles:
${petsSummary}

Responde en formato JSON con esta estructura:
{
  "recommendations": [
    {
      "petName": "nombre de la mascota",
      "reason": "razón de la recomendación (máximo 50 palabras)",
      "matchScore": número del 1 al 100
    }
  ],
  "summary": "resumen breve de por qué estas son las mejores opciones (máximo 80 palabras)"
}`

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 400,
      temperature: 0.3,
      top_p: 0.9,
      stream: false
    })

    const content = (completion.choices as any)[0]?.message?.content || '{}'

    try {
      const parsed = JSON.parse(content)
      return parsed
    } catch {
      return {
        recommendations: [],
        summary: 'No se pudieron generar recomendaciones en este momento.'
      }
    }
  } catch (error: any) {
    console.error('Cerebras pet recommendations error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate pet recommendations'
    })
  }
})
