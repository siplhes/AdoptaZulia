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
    const { question, conversationHistory } = body

    if (!question) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Question is required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    const systemPrompt = `Eres un asistente útil y amigable de AdoptaZulia, una plataforma de adopción de mascotas en Venezuela. 
Tu rol es responder preguntas sobre:
- Proceso de adopción de mascotas
- Cuidado básico de mascotas (perros, gatos, aves, conejos)
- Requisitos para adoptar
- Responsabilidades de tener una mascota
- Consejos para nuevos dueños
- Información sobre vacunación y esterilización

Respuestas:
- Sé conciso (máximo 100 palabras)
- Sé empático y alentador
- Usa un tono cálido y accesible
- Si no sabes la respuesta, sugiere contactar a un veterinario
- Siempre en español
- Incluye un llamado a la acción para visitar la plataforma cuando sea apropiado`

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user', content: question }
    ]

    const completion = await cerebras.chat.completions.create({
      messages,
      model: 'llama3.1-8b',
      max_completion_tokens: 200,
      temperature: 0.5,
      top_p: 0.9,
      stream: false
    })

    const answer = completion.choices[0]?.message?.content || ''

    return {
      answer
    }
  } catch (error: any) {
    console.error('Cerebras chatbot error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate chatbot response'
    })
  }
})
