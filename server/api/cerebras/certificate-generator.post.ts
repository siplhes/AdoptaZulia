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
    const { pet, adopter, adoptionDate, certificateType } = body

    if (!pet || !adopter) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Pet and adopter information are required'
      })
    }

    const cerebras = new Cerebras({ apiKey })

    let prompt = ''

    if (certificateType === 'adoption') {
      prompt = `Genera el texto para un certificado de adopción con los siguientes datos:

Datos de la mascota:
- Nombre: ${pet.name}
- Tipo: ${pet.type}
- Raza: ${pet.breed || 'No especificada'}
- Edad: ${pet.age || 'No especificada'}
- Género: ${pet.gender || 'No especificado'}

Datos del adoptante:
- Nombre: ${adopter.name}
- Fecha de adopción: ${adoptionDate || new Date().toLocaleDateString('es-VE')}

El certificado debe:
- Tener un título formal y emotivo
- Incluir un mensaje de felicitación
- Ser formal pero cálido
- Estar en español
- Tener entre 100-150 palabras
- Incluir un espacio para firma digital
- Tener un número de certificado único (formato: ADOP-XXXXX)`
    } else if (certificateType === 'foster') {
      prompt = `Genera el texto para un certificado de hogar temporal (foster) con los siguientes datos:

Datos de la mascota:
- Nombre: ${pet.name}
- Tipo: ${pet.type}
- Raza: ${pet.breed || 'No especificada'}
- Edad: ${pet.age || 'No especificada'}

Datos del foster:
- Nombre: ${adopter.name}
- Fecha de inicio: ${adoptionDate || new Date().toLocaleDateString('es-VE')}

El certificado debe:
- Tener un título de agradecimiento
- Reconocer la labor voluntaria
- Ser emotivo y motivador
- Estar en español
- Tener entre 80-120 palabras
- Incluir un espacio para firma
- Tener un número de certificado único (formato: FOST-XXXXX)`
    } else if (certificateType === 'volunteer') {
      prompt = `Genera el texto para un certificado de voluntariado con los siguientes datos:

Datos del voluntario:
- Nombre: ${adopter.name}
- Tipo de voluntariado: ${pet.type || 'General'}
- Fecha de reconocimiento: ${adoptionDate || new Date().toLocaleDateString('es-VE')}

El certificado debe:
- Tener un título de reconocimiento
- Destacar el impacto en la comunidad
- Ser inspirador y formal
- Estar en español
- Tener entre 100-150 palabras
- Incluir un espacio para firma
- Tener un número de certificado único (formato: VOL-XXXXX)`
    }

    const completion = await cerebras.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3.1-8b',
      max_completion_tokens: 400,
      temperature: 0.5,
      top_p: 0.9,
      stream: false
    })

    const content = (completion.choices as any)[0]?.message?.content || ''

    return {
      content,
      certificateType,
      certificateNumber: generateCertificateNumber(certificateType)
    }
  } catch (error: any) {
    console.error('Cerebras certificate generator error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate certificate'
    })
  }
})

function generateCertificateNumber(type: string): string {
  const prefix = type === 'adoption' ? 'ADOP' : type === 'foster' ? 'FOST' : 'VOL'
  const random = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `${prefix}-${random}`
}
