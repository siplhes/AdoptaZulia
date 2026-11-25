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
    const { story, summaryType } = body

    if (!story) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Story is required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    let prompt = ''

    if (summaryType === 'short') {
      prompt = `Genera un resumen breve de la siguiente historia de adopción:

${story}

El resumen debe:
- Tener máximo 100 palabras
- Capturar la esencia emocional de la historia
- Destacar el impacto positivo de la adopción
- Estar en español
- Ser inspirador y conmovedor`
    } else if (summaryType === 'medium') {
      prompt = `Genera un resumen detallado de la siguiente historia de adopción:

${story}

El resumen debe:
- Tener entre 150-250 palabras
- Incluir detalles clave de la historia
- Destacar el antes y después
- Mostrar el vínculo entre la mascota y el adoptante
- Estar en español
- Ser emotivo y narrativo`
    } else if (summaryType === 'social') {
      prompt = `Genera un resumen optimizado para redes sociales de la siguiente historia de adopción:

${story}

El resumen debe:
- Tener máximo 150 caracteres
- Ser impactante y emotivo
- Incluir emojis apropiados
- Tener un llamado a la acción
- Estar en español
- Ser compartible y viral`
    } else if (summaryType === 'statistics') {
      prompt = `Analiza la siguiente historia de adopción y extrae información estadística relevante:

${story}

Responde en formato JSON con esta estructura:
{
  "petType": "tipo de mascota",
  "adoptionDuration": "duración aproximada del proceso",
  "keyThemes": ["tema 1", "tema 2"],
  "emotionalTone": "tono emocional",
  "successFactors": ["factor 1", "factor 2"],
  "challengesOvercome": ["desafío 1", "desafío 2"],
  "impactScore": número del 1 al 100
}`
    }

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: summaryType === 'statistics' ? 400 : 300,
      temperature: 0.5,
      top_p: 0.9,
      stream: false
    })

    const content = (completion.choices as any)[0]?.message?.content || ''

    if (summaryType === 'statistics') {
      try {
        const parsed = JSON.parse(content)
        return parsed
      } catch {
        return {
          petType: 'unknown',
          adoptionDuration: 'unknown',
          keyThemes: [],
          emotionalTone: 'unknown',
          successFactors: [],
          challengesOvercome: [],
          impactScore: 50
        }
      }
    }

    return {
      summary: content,
      summaryType
    }
  } catch (error: any) {
    console.error('Cerebras story summary error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate story summary'
    })
  }
})
