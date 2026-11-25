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
    const { adoptionRequest, petInfo } = body

    if (!adoptionRequest) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Adoption request is required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    const prompt = `Analiza la siguiente solicitud de adopción y proporciona una evaluación de riesgo y recomendaciones:

Información del solicitante:
- Nombre: ${adoptionRequest.name || 'No especificado'}
- Email: ${adoptionRequest.email || 'No especificado'}
- Teléfono: ${adoptionRequest.phone || 'No especificado'}
- Tipo de vivienda: ${adoptionRequest.housingType || 'No especificado'}
- ¿Tiene patio/jardín?: ${adoptionRequest.hasYard ? 'Sí' : 'No'}
- ¿Tiene otras mascotas?: ${adoptionRequest.hasOtherPets ? 'Sí' : 'No'}
- ¿Tiene niños?: ${adoptionRequest.hasChildren ? 'Sí' : 'No'}
- Experiencia con mascotas: ${adoptionRequest.experience || 'No especificado'}
- Tiempo disponible: ${adoptionRequest.timeAvailable || 'No especificado'}
- Motivo de adopción: ${adoptionRequest.reason || 'No especificado'}
- Referencias: ${adoptionRequest.references || 'No especificado'}

Información de la mascota:
- Nombre: ${petInfo?.name || 'No especificado'}
- Tipo: ${petInfo?.type || 'No especificado'}
- Raza: ${petInfo?.breed || 'No especificado'}
- Edad: ${petInfo?.age || 'No especificado'}
- Temperamento: ${petInfo?.traits?.join(', ') || 'No especificado'}
- Requisitos especiales: ${petInfo?.adoptionRequirements || 'No especificado'}

Responde en formato JSON con esta estructura:
{
  "riskLevel": "bajo" | "medio" | "alto",
  "riskFactors": ["factor 1", "factor 2"],
  "positiveFactors": ["factor positivo 1", "factor positivo 2"],
  "recommendations": ["recomendación 1", "recomendación 2"],
  "additionalQuestions": ["pregunta 1", "pregunta 2"],
  "approvalScore": número del 1 al 100,
  "summary": "resumen breve del análisis (máximo 80 palabras)"
}`

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 500,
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
        riskLevel: 'medio',
        riskFactors: [],
        positiveFactors: [],
        recommendations: [],
        additionalQuestions: [],
        approvalScore: 50,
        summary: 'No se pudo completar el análisis automático. Se requiere revisión manual.'
      }
    }
  } catch (error: any) {
    console.error('Cerebras adoption analysis error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to analyze adoption request'
    })
  }
})
