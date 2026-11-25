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
    const { text, targetLanguage, sourceLanguage } = body

    if (!text || !targetLanguage) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Text and targetLanguage are required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    const prompt = `Traduce el siguiente texto al ${targetLanguage}${sourceLanguage ? ` desde ${sourceLanguage}` : ''}. 
Mantén el tono y el estilo original. Si hay términos técnicos específicos de adopción de mascotas, tradúcelos de manera apropiada para el contexto.

Texto a traducir:
${text}

Responde únicamente con el texto traducido, sin explicaciones adicionales.`

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 1000,
      temperature: 0.3,
      top_p: 0.9,
      stream: false
    })

    const translatedText = (completion.choices as any)[0]?.message?.content || text

    return {
      originalText: text,
      translatedText,
      targetLanguage,
      sourceLanguage: sourceLanguage || 'auto-detected'
    }
  } catch (error: any) {
    console.error('Cerebras translation error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to translate text'
    })
  }
})
