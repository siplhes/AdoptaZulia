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
    const { contentType, topic, tone, keywords, context } = body

    if (!contentType || !topic) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ContentType and topic are required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    let prompt = ''

    if (contentType === 'news') {
      prompt = `Genera una noticia para el blog de AdoptaZulia sobre: ${topic}

Tono: ${tone || 'informativo y positivo'}
Palabras clave: ${keywords?.join(', ') || 'adopción, mascotas, Venezuela'}
Contexto adicional: ${context || 'Plataforma de adopción de mascotas'}

La noticia debe:
- Tener un título atractivo (máximo 80 caracteres)
- Ser informativa pero emotiva
- Incluir un llamado a la acción
- Estar en español
- Tener entre 200-300 palabras
- Incluir sugerencias de hashtags al final`
    } else if (contentType === 'event') {
      prompt = `Genera una descripción para un evento de AdoptaZulia sobre: ${topic}

Tono: ${tone || 'entusiasta y motivador'}
Palabras clave: ${keywords?.join(', ') || 'comunidad, mascotas, voluntariado'}
Contexto adicional: ${context || 'Evento comunitario para la plataforma'}

La descripción del evento debe:
- Tener un título llamativo
- Incluir: fecha sugerida, hora sugerida, ubicación sugerida
- Describir las actividades del evento
- Ser motivadora y persuasiva
- Estar en español
- Tener entre 150-250 palabras
- Incluir un llamado a la acción para inscribirse`
    } else if (contentType === 'social') {
      prompt = `Genera contenido para redes sociales de AdoptaZulia sobre: ${topic}

Tono: ${tone || 'amigable y cercano'}
Palabras clave: ${keywords?.join(', ') || 'amor, adopción, mascotas'}
Contexto adicional: ${context || 'Post para Instagram/Facebook'}

El post debe:
- Ser corto y directo (máximo 150 caracteres para el texto principal)
- Incluir emojis apropiados
- Tener un gancho emocional
- Estar en español
- Incluir 5-10 hashtags relevantes
- Tener un llamado a la acción claro`
    } else if (contentType === 'fundraising') {
      prompt = `Genera una campaña de fundraising para AdoptaZulia sobre: ${topic}

Tono: ${tone || 'urgente pero esperanzador'}
Palabras clave: ${keywords?.join(', ') || 'donación, ayuda, comunidad'}
Contexto adicional: ${context || 'Campaña para recaudar fondos'}

La campaña debe:
- Tener un título impactante
- Explicar claramente el objetivo de la recaudación
- Ser emotiva pero honesta
- Incluir metas específicas (ej: "ayudar a 10 mascotas")
- Estar en español
- Tener entre 200-300 palabras
- Incluir un llamado a la acción claro para donar`
    }

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 500,
      temperature: 0.8,
      top_p: 0.9,
      stream: false
    })

    const content = (completion.choices as any)[0]?.message?.content || ''

    return {
      content,
      contentType
    }
  } catch (error: any) {
    console.error('Cerebras content generator error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate content'
    })
  }
})
